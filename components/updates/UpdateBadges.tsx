import { Badge } from "@/components/ui/badge"
import { formatDisplayDate } from "@/lib/format"
import type { UpdatePost } from "@/lib/updates"

export function categoryLabel(category: UpdatePost["category"]) {
  if (category === "focus") return "Focus"
  if (category === "notes") return "Notes"
  return "Offerings"
}

export default function UpdateBadges({
  post,
}: {
  post: Pick<UpdatePost, "isNew" | "isUpdated" | "publishedAt" | "lastMajorUpdateAt">
}) {
  const updatedAt = post.isUpdated ? post.lastMajorUpdateAt : null
  if (!post.isNew && !updatedAt) return null
  const showUpdated = updatedAt !== null && (!post.isNew || new Date(updatedAt) > new Date(post.publishedAt))
  return (
    <div className="flex flex-wrap gap-2">
      {showUpdated ? (
        <Badge variant="secondary" className="normal-case tracking-normal">
          Updated {formatDisplayDate(updatedAt)}
        </Badge>
      ) : (
        <Badge className="normal-case tracking-normal">New</Badge>
      )}
    </div>
  )
}
