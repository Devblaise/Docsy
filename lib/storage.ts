import "server-only"

import {
  DeleteObjectsCommand,
  GetObjectCommand,
  HeadObjectCommand,
  ListObjectsV2Command,
  NoSuchKey,
  NotFound,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3"
import { createPresignedPost } from "@aws-sdk/s3-presigned-post"
import { getSignedUrl } from "@aws-sdk/s3-request-presigner"

// Documents live in a private S3-compatible bucket (Neon Object Storage).
// Browsers upload to and download from it directly with short-lived signed
// requests, so files never pass through a Vercel function (4.5 MB body limit).

/** Long enough to start a large upload; one form only works for one key. */
const UPLOAD_SECONDS = 10 * 60
const DOWNLOAD_SECONDS = 5 * 60

/**
 * Named STORAGE_*, not AWS_*: Vercel's runtime sets its own AWS_REGION and
 * credentials, which would silently replace ours.
 */
function createStorage() {
  const {
    STORAGE_ENDPOINT: endpoint,
    STORAGE_REGION: region,
    STORAGE_ACCESS_KEY_ID: accessKeyId,
    STORAGE_SECRET_ACCESS_KEY: secretAccessKey,
    STORAGE_BUCKET: bucket,
  } = process.env
  if (!endpoint || !region || !accessKeyId || !secretAccessKey || !bucket) {
    return null
  }
  const client = new S3Client({
    endpoint,
    region,
    credentials: { accessKeyId, secretAccessKey },
    forcePathStyle: true, // Neon doesn't support bucket subdomains
    requestChecksumCalculation: "WHEN_REQUIRED",
  })
  return { client, bucket }
}

const storage = createStorage()

export const isStorageConfigured = storage !== null

function requireStorage() {
  if (!storage) throw new Error("STORAGE_* environment variables are not set")
  return storage
}

type DocumentRef = { id: string; organizationId: string }

function organizationPrefix(organizationId: string) {
  return `organizations/${organizationId}/`
}

/** Built from ids only: a user's file name never reaches the key. */
function documentKey({ id, organizationId }: DocumentRef) {
  return `${organizationPrefix(organizationId)}${id}`
}

/** A form the browser can post one file with: this key, size and type only. */
export async function signUpload(
  document: DocumentRef,
  { size, contentType }: { size: number; contentType: string }
) {
  const { client, bucket } = requireStorage()
  return createPresignedPost(client, {
    Bucket: bucket,
    Key: documentKey(document),
    Fields: { "Content-Type": contentType },
    Conditions: [
      ["content-length-range", size, size],
      ["eq", "$Content-Type", contentType],
    ],
    Expires: UPLOAD_SECONDS,
  })
}

/** Whether the upload arrived. The signed form already fixed its size and type. */
export async function isStored(document: DocumentRef) {
  const { client, bucket } = requireStorage()
  try {
    await client.send(
      new HeadObjectCommand({ Bucket: bucket, Key: documentKey(document) })
    )
    return true
  } catch (error) {
    if (error instanceof NotFound) return false
    throw error
  }
}

/** RFC 5987, so names with accents or quotes survive. */
function contentDisposition(type: "inline" | "attachment", name: string) {
  const encoded = encodeURIComponent(name).replace(
    /['()*]/g,
    (char) => `%${char.charCodeAt(0).toString(16).toUpperCase()}`
  )
  return `${type}; filename*=UTF-8''${encoded}`
}

/** Check that the viewer may read the document before calling this. */
export async function signDownload(
  document: DocumentRef & { name: string },
  disposition: "inline" | "attachment"
) {
  const { client, bucket } = requireStorage()
  return getSignedUrl(
    client,
    new GetObjectCommand({
      Bucket: bucket,
      Key: documentKey(document),
      ResponseContentDisposition: contentDisposition(
        disposition,
        document.name
      ),
    }),
    { expiresIn: DOWNLOAD_SECONDS }
  )
}

/** The whole file in memory, for indexing (at most MAX_FILE_BYTES). */
export async function getStoredDocument(document: DocumentRef) {
  const { client, bucket } = requireStorage()
  const { Body } = await client.send(
    new GetObjectCommand({ Bucket: bucket, Key: documentKey(document) })
  )
  if (!Body) throw new Error("Storage returned an empty response")
  return Body.transformToByteArray()
}

/** Throws if anything is left, so callers keep the rows and can try again. */
async function deleteKeys(keys: string[]) {
  const { client, bucket } = requireStorage()
  // S3 accepts up to 1,000 keys per request.
  for (let i = 0; i < keys.length; i += 1000) {
    const { Errors } = await client.send(
      new DeleteObjectsCommand({
        Bucket: bucket,
        Delete: {
          Objects: keys.slice(i, i + 1000).map((Key) => ({ Key })),
          Quiet: true,
        },
      })
    )
    if (Errors?.length) {
      throw new Error(
        `Couldn't delete ${Errors.length} files: ${Errors[0].Code}`
      )
    }
  }
}

export async function deleteStoredDocuments(documents: DocumentRef[]) {
  if (documents.length > 0) await deleteKeys(documents.map(documentKey))
}

async function listKeys(prefix: string) {
  const { client, bucket } = requireStorage()
  const keys: string[] = []
  let token: string | undefined
  do {
    const page = await client.send(
      new ListObjectsV2Command({
        Bucket: bucket,
        Prefix: prefix,
        ContinuationToken: token,
      })
    )
    for (const object of page.Contents ?? []) {
      if (object.Key) keys.push(object.Key)
    }
    token = page.NextContinuationToken
  } while (token)
  return keys
}

/** Every file of an organization, including unfinished uploads. */
export async function deleteOrganizationFiles(organizationId: string) {
  // Without storage nothing was ever uploaded: don't block account deletion.
  if (!storage) return
  await deleteKeys(await listKeys(organizationPrefix(organizationId)))
}

function avatarPrefix(userId: string) {
  return `avatars/${userId}/`
}

export async function storeAvatar(
  userId: string,
  file: string,
  bytes: Uint8Array
) {
  const { client, bucket } = requireStorage()
  await client.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: avatarPrefix(userId) + file,
      Body: bytes,
      ContentType: "image/webp",
    })
  )
}

/** Null if it's been replaced or removed. */
export async function getStoredAvatar(userId: string, file: string) {
  if (!storage) return null
  try {
    const { Body } = await storage.client.send(
      new GetObjectCommand({
        Bucket: storage.bucket,
        Key: avatarPrefix(userId) + file,
      })
    )
    return Body ? new Uint8Array(await Body.transformToByteArray()) : null
  } catch (error) {
    if (error instanceof NoSuchKey) return null
    throw error
  }
}

/** Deletes a user's profile photos, except the one to keep. */
export async function deleteUserAvatars(userId: string, keepFile?: string) {
  if (!storage) return
  const prefix = avatarPrefix(userId)
  const keys = await listKeys(prefix)
  await deleteKeys(keys.filter((key) => key !== prefix + keepFile))
}
