type LearnMoreLink = {
  to: "/study/$courseId"
  params: { courseId: string }
  search: { mode: "learn"; extra: number }
}

/**
 * Where a "Learn N more" button goes: a learn session with `extra` new words
 * past today's limit (#258). Spread it into a `<Link>`.
 */
export function learnMoreLink(courseId: string, extra: number): LearnMoreLink {
  return {
    to: "/study/$courseId",
    params: { courseId },
    search: { mode: "learn", extra },
  }
}
