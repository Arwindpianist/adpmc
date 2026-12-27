import UpdatesIndex from "@/components/updates/UpdatesIndex"
import { getFocus } from "@/lib/focus"
import { getPublishedUpdates } from "@/lib/updates"

export default async function UpdatesPage() {
  return <UpdatesIndex focus={getFocus()} posts={await getPublishedUpdates()} />
}
