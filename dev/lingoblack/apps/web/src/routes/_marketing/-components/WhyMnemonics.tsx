import type { JSX } from "react"
import { marketingSections } from "@/components/marketing-sections"
import { FlashcardDemo } from "./FlashcardDemo"
import { MarketingSection } from "./MarketingSection"

export function WhyMnemonics(): JSX.Element {
  return (
    <MarketingSection
      id={marketingSections.whyMnemonics}
      title="The Mnemonic Magic"
      lede="A mnemonic ties a new word to a picture or a story you already know. Here is one from the Spanish course."
      className="border-y border-border bg-secondary"
    >
      <FlashcardDemo />
    </MarketingSection>
  )
}
