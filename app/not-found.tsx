import Link from "next/link"

import { DitherPanel } from "@/components/site/site-dither"
import { Button } from "@/components/ui/button"

export default function NotFound() {
  return (
    <div className="px-4 py-20 sm:px-6 lg:px-10 xl:px-12">
      <DitherPanel pattern="eclipse" className="surface-card mx-auto w-full max-w-2xl rounded-[2.5rem] px-6 py-10 text-center">
        <p className="section-kicker">404</p>
        <h1 className="mt-3 text-4xl font-semibold text-heading">Page not found</h1>
        <p className="mt-4 text-base leading-7 text-muted-foreground">
          That address is not a published page. Try the homepage, Go Local, or Focus & Updates.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Button asChild>
            <Link href="/">Home</Link>
          </Button>
          <Button asChild variant="secondary">
            <Link href="/go-local">Go Local</Link>
          </Button>
          <Button asChild variant="secondary">
            <Link href="/updates">Focus & Updates</Link>
          </Button>
        </div>
      </DitherPanel>
    </div>
  )
}
