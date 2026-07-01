import Link from "next/link"
import { Mail, MapPin, Phone } from "lucide-react"

import { fa } from "@/lib/i18n/fa"

const quickLinks = [
  { href: "/jobs", label: fa.footer.links.jobs },
  { href: "/how-it-works", label: fa.footer.links.howItWorks },
  { href: "/faq", label: fa.footer.links.faq },
  { href: "/about", label: fa.footer.links.about },
  { href: "/contact", label: fa.footer.links.contact },
  { href: "/login", label: fa.footer.links.signIn },
  { href: "/register/seeker", label: fa.footer.links.registerSeeker },
  { href: "/register/employer", label: fa.footer.links.registerEmployer },
]

const legalLinks = [
  { href: "/terms", label: fa.footer.links.terms },
  { href: "/privacy", label: fa.footer.links.privacy },
]

export function SiteFooter() {
  return (
    <footer className="mt-auto w-full border-t border-primary/15 bg-gradient-to-t from-highlight/50 to-card">
      <div className="grid w-full grid-cols-1 gap-y-12 gap-x-10 px-6 py-12 sm:px-10 md:grid-cols-2 lg:grid-cols-4 lg:gap-y-14 lg:px-16 xl:px-24">
        <section className="space-y-5">
          <h2 className="text-lg font-bold brand-gradient-text">{fa.app.name}</h2>
          <p className="max-w-sm text-sm leading-7 text-muted-foreground">{fa.footer.about}</p>
        </section>

        <section className="space-y-5">
          <h3 className="text-sm font-semibold text-primary">{fa.footer.quickLinksTitle}</h3>
          <ul className="space-y-3 text-sm">
            {quickLinks.map((link) => (
              <li key={link.href}>
                <Link
                  className="text-muted-foreground transition-colors hover:text-primary"
                  href={link.href}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="space-y-5 md:col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between gap-4">
            <h3 className="text-sm font-semibold text-primary">{fa.footer.faqTitle}</h3>
            <Link
              className="text-xs font-medium text-primary transition-colors hover:text-accent"
              href="/faq"
            >
              {fa.footer.viewAllFaq}
            </Link>
          </div>
          <ul className="space-y-6 text-sm">
            {fa.footer.faqItems.map((item) => (
              <li className="space-y-2" key={item.question}>
                <p className="font-medium text-foreground">{item.question}</p>
                <p className="leading-7 text-muted-foreground">{item.answer}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="space-y-5">
          <h3 className="text-sm font-semibold text-primary">{fa.footer.contactTitle}</h3>
          <ul className="space-y-4 text-sm text-muted-foreground">
            <li className="flex items-start gap-3">
              <Mail aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
              <a className="transition-colors hover:text-primary" href="mailto:support@jobino.ir">
                support@jobino.ir
              </a>
            </li>
            <li className="flex items-start gap-3">
              <Phone aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
              <span dir="ltr">+98 21 0000 0000</span>
            </li>
            <li className="flex items-start gap-3">
              <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
              <span>{fa.footer.address}</span>
            </li>
          </ul>
          <ul className="space-y-3 pt-2 text-sm">
            {legalLinks.map((link) => (
              <li key={link.href}>
                <Link
                  className="text-muted-foreground transition-colors hover:text-primary"
                  href={link.href}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="w-full border-t border-primary/10">
        <div className="flex w-full flex-col gap-3 px-6 py-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-10 lg:px-16 xl:px-24">
          <p>{fa.footer.copyright}</p>
          <div className="flex flex-wrap gap-4">
            {legalLinks.map((link) => (
              <Link className="transition-colors hover:text-primary" href={link.href} key={link.href}>
                {link.label}
              </Link>
            ))}
            <p>{fa.footer.brandTagline}</p>
          </div>
        </div>
      </div>
    </footer>
  )
}
