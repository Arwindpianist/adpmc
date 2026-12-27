import { Badge } from "@/components/ui/badge"
import { formatDisplayDate } from "@/lib/format"
import type { UpdatePost } from "@/lib/updates"

export function categoryLabel(category: UpdatePost["category"]) {
  if (category === "focus") return "Focus"
  if (category === "notes") return "Notes"
  return "Offerings"
}

export default function UpdateBadges({ post }: { post: Pick<UpdatePost, "isNew" | "isUpdated" | "lastMajorUpdateAt"> }) {
  if (!post.isNew && !post.isUpdated) return null
  return (
    <div className="flex flex-wrap gap-2">
      {post.isNew ? <Badge className="normal-case tracking-normal">New</Badge> : null}
      {post.isUpdated && post.lastMajorUpdateAt ? (
        <Badge variant="secondary" className="normal-case tracking-normal">
          Updated {formatDisplayDate(post.lastMajorUpdateAt)}
        </Badge>
      ) : null}
    </div>
  )
}
