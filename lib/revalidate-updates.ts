import { revalidatePath, revalidateTag } from "next/cache"

import { UPDATES_CACHE_TAG } from "@/lib/updates"

export function revalidateUpdateSurfaces(slugs: string[] = []) {
  revalidateTag(UPDATES_CACHE_TAG, { expire: 0 })
  revalidatePath("/")
  revalidatePath("/updates")
  revalidatePath("/newsletter")
  revalidatePath("/updates/rss.xml")
  revalidatePath("/sitemap.xml")
  revalidatePath("/llms.txt")
  revalidatePath("/markdown/home")
  revalidatePath("/markdown/updates")
  revalidatePath("/updates/[slug]", "page")
  revalidatePath("/markdown/updates/[slug]", "page")

  for (const slug of slugs.filter(Boolean)) {
    revalidatePath(`/updates/${slug}`)
    revalidatePath(`/updates/${slug}.md`)
    revalidatePath(`/updates/${slug}/opengraph-image-s7pzs1`)
    revalidatePath(`/markdown/updates/${slug}`)
  }
}
