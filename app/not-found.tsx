import Link from "next/link"

import SiteChrome from "@/components/SiteChrome"
import { DitherPanel } from "@/components/site/site-dither"
import { Button } from "@/components/ui/button"

export default function NotFound() {
  return (
    <SiteChrome>
      <div className="page-pad py-16">
        <DitherPanel pattern="eclipse" className="surface-card mx-auto w-full max-w-2xl px-5 py-10 text-center md:px-6">
          <p className="section-kicker">404</p>
          <h1 className="page-title mt-3">Page not found</h1>
          <p className="lead-copy mx-auto mt-4">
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
    </SiteChrome>
  )
}
