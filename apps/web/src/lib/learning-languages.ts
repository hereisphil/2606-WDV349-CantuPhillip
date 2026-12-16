const languageTagPattern = /^[a-z]{2,3}(-[A-Za-z0-9]{2,8})*$/

/** A search param naming a learning language (`?studying=`, `?language=`): a BCP 47 tag, or `undefined`. */
export function languageTagParam(value: unknown): string | undefined {
  return typeof value === "string" && languageTagPattern.test(value)
    ? value
    : undefined
}

export function learningLanguages(
  courses: readonly { learningLanguage: string }[]
): string[] {
  return [...new Set(courses.map((course) => course.learningLanguage))]
}
