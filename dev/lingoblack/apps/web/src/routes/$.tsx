import { createFileRoute } from "@tanstack/react-router"
import { NotFound } from "@/components/not-found"
import { NOT_FOUND_SEO, seoHead } from "@/lib/seo"

/** Unknown paths. Keeps the proverb screen and sets noindex from the SEO table. */
export const Route = createFileRoute("/$")({
  head: () => seoHead(NOT_FOUND_SEO),
  component: NotFound,
})
