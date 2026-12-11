import type { JSX } from "react"
import { ChevronDown } from "lucide-react"
import { HomeSection, SectionHeading } from "./HomeSection"

/** Each answer is true today. Pricing after the beta isn't decided, so it names no price or date (Phil, 2026-12-11). */
export const faqMessages = {
  eyebrow: "Questions",
  title: "Questions, answered",
  items: [
    {
      question: "Do I need an account to look around?",
      answer: "No. Browse every course, and try a word right here first.",
    },
    {
      question: "How do I join?",
      answer:
        "LingoBlack is in an invite-only beta. You need an invite code to sign up.",
    },
    {
      question: "How much does it cost?",
      answer: "The beta is free. Pricing after the beta isn't decided yet.",
    },
    {
      question: "Which languages can I learn?",
      answer: "Spanish and French, from English, for now.",
    },
    {
      question: "What is a memory story?",
      answer: "A short story that links a new word to one you already know.",
    },
    {
      question: "Can I share the courses?",
      answer: "Yes. Every course is licensed CC BY 4.0. Share it with credit.",
    },
  ],
} as const

/**
 * Six questions as native disclosures (#292): one open at a time through `name`, and each opens with no
 * script. The first starts open, so the section never looks empty.
 */
export function Faq(): JSX.Element {
  return (
    <HomeSection labelledBy="faq-title">
      <div className="grid gap-10 lg:grid-cols-[20rem_minmax(0,1fr)] lg:gap-16">
        <SectionHeading
          id="faq-title"
          eyebrow={faqMessages.eyebrow}
          title={faqMessages.title}
        />
        <div className="border-t">
          {faqMessages.items.map((item, index) => (
            <details
              key={item.question}
              name="home-faq"
              open={index === 0}
              className="group border-b"
            >
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 text-lg font-semibold text-foreground-strong marker:content-none [&::-webkit-details-marker]:hidden">
                {item.question}
                <ChevronDown
                  aria-hidden="true"
                  className="size-5 shrink-0 text-muted-foreground transition-transform group-open:rotate-180 motion-reduce:transition-none"
                />
              </summary>
              <p className="max-w-2xl pb-5 text-base leading-relaxed text-muted-foreground">
                {item.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </HomeSection>
  )
}
