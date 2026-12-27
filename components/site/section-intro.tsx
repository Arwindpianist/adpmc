import { cn } from "@/lib/utils"

type SectionIntroProps = {
  eyebrow?: string
  title: string
  description?: string
  align?: "left" | "center"
  className?: string
  headingLevel?: "h1" | "h2"
}

export function SectionIntro({
  eyebrow,
  title,
  description,
  align = "left",
  className,
  headingLevel = "h2",
}: SectionIntroProps) {
  const Heading = headingLevel
  return (
    <div className={cn("space-y-4", align === "center" && "mx-auto max-w-3xl text-center", className)}>
      {eyebrow ? <p className="section-kicker">{eyebrow}</p> : null}
      <div className="space-y-3">
        <Heading className={headingLevel === "h1" ? "page-title" : "section-title"}>{title}</Heading>
        {description ? <p className="lead-copy">{description}</p> : null}
      </div>
    </div>
  )
}
