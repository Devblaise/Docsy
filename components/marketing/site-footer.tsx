import Link from "next/link"

import { Container } from "@/components/shared/container"
import { DocsyLogo } from "@/components/shared/logo"
import { footerNav, siteConfig } from "@/config/site"

function SiteFooter() {
  return (
    <footer className="border-t">
      <Container className="py-12 sm:py-16">
        <DocsyLogo className="w-fit" />
        <p className="mt-4 max-w-xs leading-relaxed text-muted-foreground">
          Chat with your documents — with a citation for every answer.
        </p>

        <nav
          aria-label="Footer"
          className="mt-10 grid max-w-3xl grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-4"
        >
          {footerNav.map((group) => (
            <div key={group.title}>
              <h2 className="font-mono text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                {group.title}
              </h2>
              <ul className="mt-4 space-y-3">
                {group.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="rounded-sm text-sm transition-colors outline-none hover:text-brand focus-visible:ring-3 focus-visible:ring-ring/50"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </Container>

      <div className="border-t">
        <Container className="flex flex-col gap-2 py-6 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {siteConfig.name}, Inc. All rights
            reserved.
          </p>
          <p className="font-mono text-xs">
            Built for people who have to be right.
          </p>
        </Container>
      </div>
    </footer>
  )
}

export { SiteFooter }
