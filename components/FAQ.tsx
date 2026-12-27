import Link from "next/link"
import type { FaqItem } from "@/lib/site-seo"
import { faqAnswerPlainText, siteUrl } from "@/lib/site-seo"
import { SectionIntro } from "@/components/site/section-intro"
import { siteCardPattern } from "@/components/site/dither-patterns"
import { DitherPanel } from "@/components/site/site-dither"

type FAQProps = {
  items: readonly FaqItem[]
  id?: string
  heading?: string
  jsonLdPath?: string
}

function FaqAnswerBody({ item }: { item: FaqItem }) {
  return (
    <>
      {item.answer.map((piece, i) =>
        typeof piece === "string" ? (
          <span key={i}>{piece}</span>
        ) : (
          <Link
            key={i}
            href={piece.href}
            className="text-primary underline underline-offset-2 transition hover:text-primary"
          >
            {piece.label}
          </Link>
        )
      )}
    </>
  )
}

export default function FAQ({
  items,
  id = "knowledge-base",
  heading = "Knowledge base",
  jsonLdPath = "/#knowledge-base",
}: FAQProps) {
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${siteUrl}${jsonLdPath}`,
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faqAnswerPlainText(item),
      },
    })),
  }

  const jsonLdString = JSON.stringify(faqJsonLd)

  return (
    <section id={id} className="page-pad section-space min-w-0" aria-labelledby={`${id}-heading`}>
      <div className="mx-auto w-full min-w-0 site-width">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdString }}
        />
        <div id={`${id}-heading`}>
          <SectionIntro
            eyebrow="FAQ"
            title={heading}
            description="Practical answers about hardware failure, backups, remote access, power cuts, PDPA, and estimate limits."
            align="center"
          />
        </div>
        <div className="card-grid mt-10 lg:grid-cols-2 xl:grid-cols-3">
          {items.map((item, index) => (
            <DitherPanel key={item.question} pattern={siteCardPattern(index)} intensity={0.28} className="surface-card-soft">
              <details className="group">
                <summary className="flex min-h-11 cursor-pointer list-none items-center px-5 py-4 [&::-webkit-details-marker]:hidden">
                  <div className="flex w-full items-center justify-between gap-4">
                    <h3 className="pr-2 text-base font-semibold leading-snug text-heading">{item.question}</h3>
                    <span
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[rgba(15,107,102,0.2)] bg-secondary text-lg text-primary transition-transform group-open:rotate-45"
                      aria-hidden
                    >
                      +
                    </span>
                  </div>
                </summary>
                <div className="border-t border-border px-5 pb-5 text-base leading-[1.6] text-muted-foreground">
                  <p className="pt-5">
                    <FaqAnswerBody item={item} />
                  </p>
                </div>
              </details>
            </DitherPanel>
          ))}
        </div>
      </div>
    </section>
  )
}
