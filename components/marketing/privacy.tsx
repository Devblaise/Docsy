import { Fragment } from "react"
import Link from "next/link"
import {
  ArrowRightIcon,
  CheckIcon,
  LockIcon,
  ShieldIcon,
  Trash2Icon,
  type LucideIcon,
} from "lucide-react"

import { SectionHeading } from "@/components/marketing/section-heading"
import { Container } from "@/components/shared/container"
import { Card } from "@/components/ui/card"
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemSeparator,
  ItemTitle,
} from "@/components/ui/item"
import { siteConfig } from "@/config/site"

const guarantees: {
  icon: LucideIcon
  title: string
  description: string
}[] = [
  {
    icon: LockIcon,
    title: "Encrypted in transit and at rest",
    description: "AES-256 storage in an isolated, per-workspace vector store.",
  },
  {
    icon: ShieldIcon,
    title: "Never used to train models",
    description: "Your content is yours. We don't train on it — ever.",
  },
  {
    icon: Trash2Icon,
    title: "Delete anything, anytime",
    description:
      "Remove a document or a conversation and its embeddings go with it.",
  },
  {
    icon: CheckIcon,
    title: "SOC 2 & audit-ready",
    description: "Independently audited, with an activity log of every action.",
  },
]

function Privacy() {
  return (
    <section
      id="security"
      aria-labelledby="security-title"
      className="scroll-mt-16 py-16"
    >
      <Container>
        <Card className="grid gap-0 py-0 lg:grid-cols-2">
          <div className="flex flex-col items-start gap-8 p-8 sm:p-12">
            <SectionHeading
              id="security-title"
              eyebrow="Privacy by default"
              title="Your documents stay yours."
              description="Trustworthy answers start with trustworthy handling. Docsy is built so sensitive files never leave your control."
            />
            <Link
              href={siteConfig.links.security}
              className="group/link flex items-center gap-2 rounded-sm font-medium text-brand outline-none hover:underline hover:underline-offset-4 focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              Read the security overview
              <ArrowRightIcon
                aria-hidden="true"
                className="size-4 transition-transform group-hover/link:translate-x-0.5"
              />
            </Link>
          </div>

          <div className="border-t bg-muted/40 p-8 sm:p-12 lg:border-t-0 lg:border-l">
            <ItemGroup className="gap-0">
              {guarantees.map(({ icon: Icon, title, description }, index) => (
                <Fragment key={title}>
                  {index > 0 ? <ItemSeparator className="my-0" /> : null}
                  <Item role="listitem" className="gap-3 px-0 py-5">
                    <ItemMedia className="text-brand">
                      <Icon aria-hidden="true" className="size-5" />
                    </ItemMedia>
                    <ItemContent>
                      <ItemTitle className="text-base">{title}</ItemTitle>
                      <ItemDescription className="line-clamp-none text-[15px]">
                        {description}
                      </ItemDescription>
                    </ItemContent>
                  </Item>
                </Fragment>
              ))}
            </ItemGroup>
          </div>
        </Card>
      </Container>
    </section>
  )
}

export { Privacy }
