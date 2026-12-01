import type { JSX } from "react"
import { createFileRoute } from "@tanstack/react-router"
import { getSeo, seoHead } from "@/lib/seo"
import { Hero } from "./-components/Hero"
import { WhyMnemonics } from "./-components/WhyMnemonics"
import { Features } from "./-components/Features"

export const Route = createFileRoute("/_marketing/")({
  head: () => seoHead(getSeo("/")),
  component: Index,
})

function Index(): JSX.Element {
  return (
    <>
      <Hero />
      <WhyMnemonics />
      <Features />
    </>
  )
}
