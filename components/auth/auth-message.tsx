import { CircleAlertIcon, InfoIcon } from "lucide-react"

import { Alert, AlertDescription } from "@/components/ui/alert"

/** A message shown at the top of the auth dialog. */
type AuthMessage = { text: string; variant: "error" | "info" }

function AuthMessageAlert({ message }: { message: AuthMessage | null }) {
  if (!message) return null
  const Icon = message.variant === "error" ? CircleAlertIcon : InfoIcon
  return (
    <Alert
      variant={message.variant === "error" ? "destructive" : "default"}
      role={message.variant === "error" ? "alert" : "status"}
    >
      <Icon />
      <AlertDescription>{message.text}</AlertDescription>
    </Alert>
  )
}

export { AuthMessageAlert }
export type { AuthMessage }
