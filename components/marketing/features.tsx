import {
  BookOpenIcon,
  CommandIcon,
  FileIcon,
  LayersIcon,
  MessageSquareIcon,
  Share2Icon,
  type LucideIcon,
} from "lucide-react"

import { FeatureCard } from "@/components/marketing/feature-card"
import { SectionHeading } from "@/components/marketing/section-heading"
import { SnapScrollList } from "@/components/marketing/snap-scroll-list"
import { Container } from "@/components/shared/container"

const features: {
  icon: LucideIcon
  title: string
  description: string
}[] = [
  {
    icon: MessageSquareIcon,
    title: "Chat with citations",
    description:
      "Streaming answers where every claim links to the exact line it's based on. If the source isn't there, Docsy says so.",
  },
  {
    icon: BookOpenIcon,
    title: "Side-by-side source reader",
    description:
      "The passage behind each answer highlighted next to your chat — read it in context without leaving the conversation.",
  },
  {
    icon: LayersIcon,
    title: "Multi-document search",
    description:
      "Ask across your whole library at once. Docsy retrieves from the right files by meaning, not just keywords.",
  },
  {
    icon: FileIcon,
    title: "40+ formats & OCR",
    description:
      "PDFs, Word, slides, spreadsheets, plain text — even scanned documents, read automatically with built-in OCR.",
  },
  {
    icon: CommandIcon,
    title: "⌘K command palette",
    description:
      "Search, ask, or jump anywhere from the keyboard. Chat history, shortcuts, and a workflow built for power users.",
  },
  {
    icon: Share2Icon,
    title: "Export & integrate",
    description:
      "Export any conversation to Markdown or a shareable link. Connect Google Drive and Notion to keep sources in sync.",
  },
]

function Features() {
  return (
    <section
      id="product"
      aria-labelledby="product-title"
      className="scroll-mt-16 border-y bg-muted/40 py-24"
    >
      <Container className="flex flex-col gap-12">
        <SectionHeading
          id="product-title"
          eyebrow="Everything in one workspace"
          title="Built for people who have to be right — and prove it."
        />

        <SnapScrollList
          label="Features"
          items={features}
          getKey={(feature) => feature.title}
          className="sm:grid-cols-2 sm:gap-5 lg:grid-cols-3"
          renderItem={({ icon: Icon, title, description }) => (
            <FeatureCard
              className="bg-background"
              marker={
                <span className="flex size-10 items-center justify-center rounded-lg border bg-muted text-brand">
                  <Icon className="size-[18px]" />
                </span>
              }
              title={title}
              description={description}
            />
          )}
        />
      </Container>
    </section>
  )
}

export { Features }
