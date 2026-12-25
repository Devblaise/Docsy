import "server-only"

// Writes answers through OpenRouter. Server only.

const ENDPOINT = "https://openrouter.ai/api/v1/chat/completions"

/**
 * Tried in order: free models are often busy. Both have a provider that agrees
 * not to train on what it's sent, which few free models do.
 */
const DEFAULT_MODELS = "z-ai/glm-5.3:free,recursive/flint-v1.1:free"

/** OpenRouter accepts at most three. */
const models = (process.env.OPENROUTER_CHAT_MODELS || DEFAULT_MODELS)
  .split(",")
  .map((model) => model.trim())
  .filter(Boolean)
  .slice(0, 3)
const usesFreeModel = models.some((model) => model.endsWith(":free"))

const TIMEOUT_MS = 120_000
/** Includes the model's own reasoning. */
const MAX_TOKENS = 6000

/** The service can't answer now (outage, limits, credit). Worth trying later. */
export class ChatUnavailableError extends Error {}

export type PromptMessage = {
  role: "system" | "user" | "assistant"
  content: string
}

function failure(status: number, error: unknown) {
  const { message, metadata } = (error ?? {}) as {
    message?: string
    metadata?: { raw?: string }
  }
  const reason = [message, metadata?.raw].filter(Boolean).join(": ")
  return new ChatUnavailableError(
    `OpenRouter answered ${status}: ${(reason || "no details").slice(0, 300)}`
  )
}

/** The answer in pieces, as it's written. Throws ChatUnavailableError. */
export async function* streamAnswer(messages: PromptMessage[]) {
  const key = process.env.OPENROUTER_API_KEY
  if (!key) throw new ChatUnavailableError("OPENROUTER_API_KEY is not set")

  let wrote = false
  try {
    const response = await fetch(ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        models,
        messages,
        stream: true,
        max_tokens: MAX_TOKENS,
        reasoning: { effort: "low" },
        // Never a provider that trains on documents. Paid ones must not keep
        // them either; asking that of the free ones would leave almost none.
        provider: {
          data_collection: "deny",
          ...(!usesFreeModel && { zdr: true }),
        },
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    if (!response.ok || !response.body) {
      const body = await response.json().catch(() => null)
      throw failure(response.status, body?.error)
    }

    // Server-sent events: "data: {json}" lines, and comments to keep it open.
    let buffer = ""
    const reader = response.body
      .pipeThrough(new TextDecoderStream())
      .getReader()
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      buffer += value
      const lines = buffer.split("\n")
      buffer = lines.pop() ?? ""
      for (const line of lines) {
        const data = line.startsWith("data:") ? line.slice(5).trim() : ""
        if (!data || data === "[DONE]") continue
        const event = JSON.parse(data)
        // Once it's streaming, errors arrive as events.
        if (event.error) throw failure(response.status, event.error)
        const content = event.choices?.[0]?.delta?.content
        if (content) {
          wrote = true
          yield content as string
        }
      }
    }
  } catch (error) {
    if (error instanceof ChatUnavailableError) throw error
    throw new ChatUnavailableError("The answer stopped", { cause: error })
  }
  if (!wrote) throw new ChatUnavailableError("The answer was empty")
}
