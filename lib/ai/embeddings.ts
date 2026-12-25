import "server-only"

// Text → vectors through OpenRouter. Server only: the key pays for usage.

const ENDPOINT = "https://openrouter.ai/api/v1/embeddings"

/**
 * Paid, from providers that keep nothing. Adding ":free" gives the same model
 * from NVIDIA, which logs what's sent to it and asks for no confidential or
 * personal data. Documents indexed with one work with the other.
 */
const DEFAULT_MODEL = "nvidia/nemotron-3.5-embed-1b"

const model = process.env.OPENROUTER_EMBEDDING_MODEL || DEFAULT_MODEL
const isFree = model.endsWith(":free")

/** Stored with each document: only vectors from the same model compare. */
export const embeddingModel = model.replace(/:free$/, "")

/**
 * Size of the database column. The model returns 2,048 numbers and is trained
 * to be cut short; cosine distance doesn't need the result normalized again.
 */
const DIMENSIONS = 1024

/** Free models allow 20 requests a minute, so send many texts in each. */
const BATCH_SIZE = 64
const REQUEST_TIMEOUT_MS = 45_000
const RETRY_WAIT_MS = 15_000
const QUERY_TIMEOUT_MS = 10_000

/** The service can't answer now (outage, limits, credit). Worth trying later. */
export class EmbeddingUnavailableError extends Error {}

async function requestBatch(
  texts: string[],
  {
    inputType,
    timeoutMs,
  }: { inputType: "search_document" | "search_query"; timeoutMs: number }
): Promise<number[][]> {
  const key = process.env.OPENROUTER_API_KEY
  if (!key) throw new EmbeddingUnavailableError("OPENROUTER_API_KEY is not set")

  const response = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      input: texts,
      input_type: inputType,
      encoding_format: "float",
      // Paid providers must not keep or train on the text. No free provider
      // agrees to that, so asking would leave none.
      ...(!isFree && { provider: { zdr: true, data_collection: "deny" } }),
    }),
    signal: AbortSignal.timeout(timeoutMs),
  })
  const body = await response.json().catch(() => null)
  // OpenRouter can also report a provider's error inside a 200.
  if (!response.ok || !Array.isArray(body?.data)) {
    const reason = String(body?.error?.message ?? "no details").slice(0, 200)
    throw new Error(`OpenRouter answered ${response.status}: ${reason}`)
  }

  const vectors: number[][] = []
  for (const { index, embedding } of body.data) {
    vectors[index] = embedding.slice(0, DIMENSIONS)
  }
  if (texts.some((_, i) => vectors[i]?.length !== DIMENSIONS)) {
    throw new Error(`${model} didn't return ${DIMENSIONS} numbers per text`)
  }
  return vectors
}

/**
 * One vector per text, in order. Waits and retries while there's time before
 * `deadline` (a timestamp), then throws EmbeddingUnavailableError.
 */
export async function embedDocuments(texts: string[], deadline: number) {
  const vectors: number[][] = []
  for (let i = 0; i < texts.length; i += BATCH_SIZE) {
    const batch = texts.slice(i, i + BATCH_SIZE)
    for (let attempt = 1; ; attempt++) {
      try {
        vectors.push(
          ...(await requestBatch(batch, {
            inputType: "search_document",
            timeoutMs: REQUEST_TIMEOUT_MS,
          }))
        )
        break
      } catch (error) {
        const canWait = Date.now() + RETRY_WAIT_MS < deadline
        if (
          attempt === 3 ||
          !canWait ||
          error instanceof EmbeddingUnavailableError
        ) {
          throw new EmbeddingUnavailableError("Embedding failed", {
            cause: error,
          })
        }
        await new Promise((resolve) => setTimeout(resolve, RETRY_WAIT_MS))
      }
    }
    if (Date.now() > deadline) {
      throw new EmbeddingUnavailableError("Ran out of time")
    }
  }
  return vectors
}

/** The vector to search with. Someone is waiting, so it gives up quickly. */
export async function embedQuery(text: string) {
  for (let attempt = 1; ; attempt++) {
    try {
      const [vector] = await requestBatch([text], {
        inputType: "search_query",
        timeoutMs: QUERY_TIMEOUT_MS,
      })
      return vector
    } catch (error) {
      if (attempt === 2 || error instanceof EmbeddingUnavailableError) {
        throw new EmbeddingUnavailableError("Embedding failed", {
          cause: error,
        })
      }
    }
  }
}
