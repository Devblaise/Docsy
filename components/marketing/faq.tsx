import { PlusIcon } from "lucide-react"

import { SectionHeading } from "@/components/marketing/section-heading"
import { Container } from "@/components/shared/container"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"

// Answers are drafted from claims made elsewhere on the page — review before launch.
const faqs = [
  {
    question: "How does Docsy make sure answers are accurate?",
    answer:
      "Every answer is grounded in your documents. Each claim links to the exact passage it came from, so you can open the source and check it in one click. If the answer isn't in your files, Docsy says so instead of guessing.",
  },
  {
    question: "What file types can I upload?",
    answer:
      "Over 40 formats, including PDFs, Word documents, slides, spreadsheets and plain text. Scanned documents are read automatically with built-in OCR.",
  },
  {
    question: "Is my data private?",
    answer:
      "Yes. Files are encrypted in transit and at rest, stored in an isolated per-workspace vector store, and never used to train models. Delete a document or conversation and its embeddings are removed with it.",
  },
  {
    question: "Can Docsy search across many documents at once?",
    answer:
      "Yes. Ask a question across a single file or your whole library. Docsy retrieves from the right files by meaning, not just keywords, and cites each source it uses.",
  },
  {
    question: "Does it integrate with my existing tools?",
    answer:
      "You can connect Google Drive and Notion to keep sources in sync, and export any conversation to Markdown or a shareable link. API access is included on Pro and Business.",
  },
  {
    question: "What's the difference between plans?",
    answer:
      "The main difference is how many questions you can ask each month: 5 on Free, 50 on Pro and unlimited on Business. Paid plans also include unlimited documents, multi-document search and integrations.",
  },
]

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((faq) => ({
    "@type": "Question",
    name: faq.question,
    acceptedAnswer: { "@type": "Answer", text: faq.answer },
  })),
}

function Faq() {
  return (
    <section
      id="faq"
      aria-labelledby="faq-title"
      className="scroll-mt-16 py-24"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <Container className="flex flex-col items-center gap-12">
        <SectionHeading
          id="faq-title"
          eyebrow="FAQ"
          title="Questions, answered."
          align="center"
        />

        <Accordion className="max-w-3xl border-y">
          {faqs.map((faq) => (
            <AccordionItem key={faq.question} value={faq.question}>
              <AccordionTrigger className="items-center gap-4 px-1 py-6 text-base hover:no-underline **:data-[slot=accordion-trigger-icon]:hidden">
                {faq.question}
                <PlusIcon
                  aria-hidden="true"
                  className="ml-auto size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-aria-expanded/accordion-trigger:rotate-45"
                />
              </AccordionTrigger>
              <AccordionContent className="px-1 pb-6 text-[15px] leading-relaxed text-muted-foreground">
                {faq.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </Container>
    </section>
  )
}

export { Faq }
