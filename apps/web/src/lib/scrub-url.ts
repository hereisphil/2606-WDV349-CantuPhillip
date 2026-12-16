/**
 * Keeps only `utm_*` query params on a captured URL (#211). Invite codes and
 * other params never leave the browser.
 */
export function scrubCapturedUrl(url: string): string {
  try {
    const parsed = new URL(url, "https://lingoblack.com")
    const kept = new URLSearchParams()
    for (const [key, value] of parsed.searchParams) {
      if (key.startsWith("utm_")) kept.set(key, value)
    }
    const query = kept.toString()
    parsed.search = query.length > 0 ? `?${query}` : ""
    return parsed.toString()
  } catch {
    return url.split("?")[0] ?? url
  }
}
