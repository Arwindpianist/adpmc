import ArticleJsonLd from "@/components/ArticleJsonLd"
import BreadcrumbJsonLd from "@/components/BreadcrumbJsonLd"
import UpdatesIndex from "@/components/updates/UpdatesIndex"
import { getFocus } from "@/lib/focus"
import { getPublishedUpdates } from "@/lib/updates"

export default async function UpdatesPage() {
  return (
    <>
      <BreadcrumbJsonLd page="updates" />
      <ArticleJsonLd page="/updates" />
      <UpdatesIndex focus={getFocus()} posts={await getPublishedUpdates()} />
    </>
  )
}
