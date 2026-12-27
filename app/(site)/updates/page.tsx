import UpdatesIndex from "@/components/updates/UpdatesIndex"
import { getFocus } from "@/lib/focus"
import { getPublishedUpdates } from "@/lib/updates"

export default function UpdatesPage() {
  return <UpdatesIndex focus={getFocus()} posts={getPublishedUpdates()} />
}
