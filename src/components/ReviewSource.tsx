import { Instagram } from "./Icons";
import type { ApiReview } from "@/lib/api";

/**
 * "From Instagram" badge under a review. Renders nothing unless the admin
 * chose to label it, so unlabelled reviews look like any other.
 */
export default function ReviewSource({ review }: { review: Pick<ApiReview, "via"> }) {
  if (review.via !== "instagram") return null;
  return (
    <span className="lx-rev-src">
      <Instagram size={12} stroke="currentColor" width={1.6} />
      From Instagram
    </span>
  );
}
