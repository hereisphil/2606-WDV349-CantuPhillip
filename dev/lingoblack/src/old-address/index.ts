/**
 * Stands in for the old memli Workers while the app moves to LingoBlack (#215).
 * Deployed by hand: docs/rebranding/plan.md, Stage 5. Delete it with them.
 */

interface Env {
  /** "moving" while data is copied, then "redirect" for 30 days. */
  MODE: "moving" | "redirect"
  /** Where the app lives now, like https://lingoblack.com. */
  TARGET: string
}

const movingPage = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Moving to LingoBlack</title>
<style>
  body { margin: 0; min-height: 100dvh; display: grid; place-items: center;
    background: #030407; color: #f3f4f6; font: 18px/1.5 system-ui, sans-serif; }
  main { max-width: 28rem; padding: 2rem 1.5rem; text-align: center; }
  h1 { font-size: 1.75rem; margin: 0 0 0.75rem; }
  p { margin: 0.5rem 0; color: #d1d5db; }
</style>
</head>
<body>
<main>
  <h1>Memli is now LingoBlack</h1>
  <p>We are moving your words to lingoblack.com.</p>
  <p>Back in a few minutes. Your progress is safe.</p>
</main>
</body>
</html>`

/** The same path and query on the new address. */
export function redirectTo(requestUrl: string, target: string): string {
  const from = new URL(requestUrl)
  return new URL(`${from.pathname}${from.search}`, target).toString()
}

export default {
  fetch(request: Request, env: Env): Response {
    if (env.MODE === "redirect") {
      return Response.redirect(redirectTo(request.url, env.TARGET), 301)
    }
    // 503 with Retry-After: crawlers come back later instead of dropping pages.
    return new Response(movingPage, {
      status: 503,
      headers: {
        "content-type": "text/html; charset=utf-8",
        "cache-control": "no-store",
        "retry-after": "600",
      },
    })
  },
} satisfies ExportedHandler<Env>
