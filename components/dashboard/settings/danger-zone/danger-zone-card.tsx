import { ClearHistoryDialog } from "@/components/dashboard/settings/danger-zone/clear-history-dialog"
import { ClearLibraryDialog } from "@/components/dashboard/settings/danger-zone/clear-library-dialog"
import { DeleteAccountDialog } from "@/components/dashboard/settings/danger-zone/delete-account-dialog"
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemTitle,
} from "@/components/ui/item"

/** Red outline button, as in the mockup (Clear history, Clear library). */
const outlineDestructive =
  "h-10 border-destructive/60 px-4 text-destructive hover:bg-destructive/10 hover:text-destructive"

const rowClassName =
  "gap-4 rounded-none border-0 border-border px-6 py-5 not-last:border-b"

function DangerZoneCard({
  email,
  canClearLibrary,
  documentCount,
  chatCount,
}: {
  email: string
  canClearLibrary: boolean
  documentCount: number
  chatCount: number
}) {
  return (
    <Card className="gap-0 py-0 ring-destructive/50">
      <CardHeader className="gap-1 border-b border-destructive/30 bg-destructive/5 px-6 py-5!">
        <CardTitle className="text-lg font-semibold text-destructive">
          Danger zone
        </CardTitle>
        <CardDescription>
          These actions are permanent and cannot be undone.
        </CardDescription>
      </CardHeader>
      <ItemGroup className="gap-0">
        <Item role="listitem" className={rowClassName}>
          <ItemContent className="min-w-48">
            <ItemTitle className="text-[15px]">Clear chat history</ItemTitle>
            <ItemDescription>
              Delete all your chats in this organization. Documents stay
              indexed.
            </ItemDescription>
          </ItemContent>
          <ItemActions>
            <ClearHistoryDialog
              chatCount={chatCount}
              className={outlineDestructive}
            />
          </ItemActions>
        </Item>
        {/* The library is shared by the organization: owners and admins only. */}
        {canClearLibrary ? (
          <Item role="listitem" className={rowClassName}>
            <ItemContent className="min-w-48">
              <ItemTitle className="text-[15px]">Clear all documents</ItemTitle>
              <ItemDescription>
                Delete every document in your organization&apos;s library.
              </ItemDescription>
            </ItemContent>
            <ItemActions>
              <ClearLibraryDialog
                documentCount={documentCount}
                className={outlineDestructive}
              />
            </ItemActions>
          </Item>
        ) : null}
        <Item role="listitem" className={rowClassName}>
          <ItemContent className="min-w-48">
            <ItemTitle className="text-[15px]">Delete account</ItemTitle>
            <ItemDescription>
              Permanently remove your account, documents, and chat history.
            </ItemDescription>
          </ItemContent>
          <ItemActions>
            <DeleteAccountDialog email={email} />
          </ItemActions>
        </Item>
      </ItemGroup>
    </Card>
  )
}

export { DangerZoneCard }
