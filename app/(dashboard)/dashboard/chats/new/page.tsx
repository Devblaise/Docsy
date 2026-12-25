import type { Metadata } from "next"

import { NewChat } from "@/components/dashboard/chat/new-chat"
import { DashboardHeader } from "@/components/dashboard/dashboard-header"
import { IndexingWatcher } from "@/components/dashboard/library/indexing-watcher"
import { dashboardPaths } from "@/config/dashboard"
import { requireOrganization } from "@/lib/auth/organization"
import { MAX_QUESTION_LENGTH } from "@/lib/chat/types"
import { getDocumentChoices, getIndexingState } from "@/lib/documents/queries"

export const metadata: Metadata = {
  title: "New chat",
  robots: { index: false, follow: false },
}

function first(value: string | string[] | undefined) {
  return (Array.isArray(value) ? value[0] : value) ?? ""
}

/** `?q=` and `?documents=` fill it in, from the search page. */
export default async function NewChatPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const { user, organization } = await requireOrganization(
    dashboardPaths.newChat
  )
  const [params, documents, indexing] = await Promise.all([
    searchParams,
    getDocumentChoices(organization.id),
    getIndexingState(organization.id),
  ])
  const question = first(params.q).slice(0, MAX_QUESTION_LENGTH)
  const documentIds = first(params.documents)

  return (
    <>
      <DashboardHeader title="New chat" user={user} />
      {indexing.pending ? <IndexingWatcher active={indexing.active} /> : null}
      <NewChat
        // "New chat" in the sidebar clears what a link filled in.
        key={`${organization.id} ${question} ${documentIds}`}
        documents={documents}
        initialQuestion={question}
        initialDocumentIds={documentIds.split(",").filter(Boolean)}
      />
    </>
  )
}
