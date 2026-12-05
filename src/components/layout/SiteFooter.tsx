import { Link } from 'react-router'
import { footerColumns } from '@/data'
import { NewsletterForm } from './NewsletterForm'

export function SiteFooter() {
  return (
    <footer className="mt-auto overflow-hidden bg-sunken">
      <div className="page-container pt-16 md:pt-24">
        {/* Newsletter */}
        <section
          aria-labelledby="newsletter-heading"
          className="grid gap-8 border-b border-line pb-12 md:pb-16 lg:grid-cols-12 lg:items-end"
        >
          <div className="lg:col-span-6">
            <p className="text-label text-subtle">Newsletter</p>
            <h2 id="newsletter-heading" className="mt-3 text-h2">
              Notes from the studio
            </h2>
            <p className="mt-3 max-w-md text-copy">
              New drops, care guides and first access to the sale. Once a month, no spam.
            </p>
          </div>
          <div className="lg:col-span-5 lg:col-start-8">
            <NewsletterForm />
          </div>
        </section>

        {/* Link columns: 2 columns on phones, 4 from tablet */}
        <nav
          aria-label="Footer"
          className="grid grid-cols-2 gap-x-4 gap-y-10 py-12 md:grid-cols-4 md:gap-6 md:py-16"
        >
          {footerColumns.map((column) => (
            <div key={column.title}>
              <h2 className="text-label text-subtle">{column.title}</h2>
              <ul className="mt-4 flex flex-col">
                {column.links.map((link) => (
                  <li key={link.to}>
                    <Link
                      to={link.to}
                      className="inline-flex min-h-11 items-center text-small text-ink underline-offset-4 hover:underline md:min-h-9"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        {/* Small print */}
        <div className="flex flex-col gap-2 border-t border-line py-6 text-small text-subtle md:flex-row md:justify-between">
          <p>© {new Date().getFullYear()} Hue &amp; Co. A fictional brand made for a portfolio.</p>
          <p>Demo store: no real orders, payments or accounts.</p>
        </div>
      </div>

      {/* Oversized wordmark, cropped by the bottom edge */}
      <p
        aria-hidden="true"
        className="page-container -mb-[0.2em] font-heading text-[clamp(4rem,19vw,17rem)] leading-[0.8] font-semibold tracking-[-0.04em] whitespace-nowrap text-ink select-none"
      >
        HUE&amp;CO
      </p>
    </footer>
  )
}
