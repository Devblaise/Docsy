"use client"

import { useSyncExternalStore } from "react"

function getGreeting(hour: number) {
  if (hour < 5) return "Good evening"
  if (hour < 12) return "Good morning"
  if (hour < 18) return "Good afternoon"
  return "Good evening"
}

const subscribe = () => () => {}

/**
 * "Good afternoon, Ada", by the visitor's own clock. The server doesn't know
 * their time zone, so it renders "Welcome back" and the browser swaps it in.
 */
function Greeting({ name }: { name: string }) {
  const greeting = useSyncExternalStore(
    subscribe,
    () => getGreeting(new Date().getHours()),
    () => "Welcome back"
  )
  const firstName = name.trim().split(/\s+/)[0]

  return (
    <h2 className="text-3xl font-semibold tracking-tight">
      {firstName ? `${greeting}, ${firstName}` : greeting}
    </h2>
  )
}

export { Greeting }
