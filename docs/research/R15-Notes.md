# Project & Portfolio

* **Research Notes**
* **Phillip Cantu**
* **Assignment Due Date:  Not assigned. Extra research, Dec 11, 2026**

## Main Topic - Rendering: Real HTML for Every Public Page, in Every Language

Three earlier notes ended on the same sentence. R12 (SEO), R13 (marketing) and R14 (AEO) all said the fix that matters most is real HTML for the public pages, and all three pointed at [#178](https://github.com/hereisphil/2606-WDV349-CantuPhillip/issues/178). This is that research.

LingoBlack today is one React app. Every page, the landing page included, is an empty `<div>` until JavaScript runs. My roadmap has said for months that Phase 3 fixes this with a second app built in Astro. Then I asked Gemini how the same thing would work if I stayed in React, and it gave me a tidy plan: prerender the static pages, render the dynamic ones on the Worker, hydrate in the browser.

So now there are two plans. To pick one I gave myself a harder version of the question: **imagine LingoBlack is popular worldwide, with its interface in several major languages.** Which plan still holds up then, and which one can one person at $0 actually build now?

Same deal as the last four notes: **nothing is built yet.** This note is the first task of #178. The decision gets written into [`architecture.md`](../../dev/lingoblack/docs/architecture.md) and [`roadmap.md`](../../dev/lingoblack/docs/roadmap.md) next.

---

### The Short Answer

| Question | Answer |
| --- | --- |
| Which tool? | **Stay in React, through TanStack Start.** One app, not two. Not hand-wired the way Gemini drew it, and not Astro for now |
| Static or server-rendered? | **Static.** Every public page is built to an HTML file at build time. Nothing is rendered per request on the free plan |
| The catalog? | Static too, built from the public catalog API. Importing a course ends with a rebuild |
| Signed-in pages? | Unchanged. Sign-in, sign-up, the dashboard, study sessions and settings stay client-rendered |
| Languages? | One folder per language on the same site: `/es/pricing`. English stays where it is. No redirects by browser language |
| A second frontend to deploy? | No |
| What would change this? | Three things, listed under "What Would Change My Mind". Astro is the named fallback |

The rest of this note is how I got there.

---

### What I Measured First

Before reading anything, I looked at what LingoBlack sends today.

| What | Number | Where it comes from |
| --- | --- | --- |
| JavaScript a visitor downloads before the home page shows any text | About 187 KB gzipped (580 KB unpacked) | The build in `apps/web/dist`, 2026-12-10 |
| Requests to load the home page | 49, and each one runs the Worker | `docs/security.md`, measured 2026-12-02 |
| Page loads a day before the free plan runs out | About 2,000 | 100,000 Worker requests a day, divided by 49 |
| Public page files that lean on the React app's own plumbing | 18 of 26 | They import the router, the data cache, the formatters or the session |
| Files that touch the browser directly (`window`, `localStorage`) | 22, and 11 of them are in the study session | `apps/web/src` |

Two of these numbers shaped everything after.

**18 of 26.** Most of my public pages are not plain markup. They use the router's `Link`, my `useFormatters()` hook for numbers and plurals, and the session to know who is looking. Any tool that isn't my React app has to get those pages rewritten, or get the components stripped down until they need nothing.

**2,000 page loads a day.** That is the ceiling right now, and it has nothing to do with rendering. The Worker runs for every file so it can add the security headers. A popular site can't live under that, so the answer to #178 has to lift it too.

---

### What "Worldwide" Changes

I read what Google, Bing, Apple and the W3C say about sites in more than one language. Six rules came out, and each one is a requirement on whatever tool I pick.

1. **Each language gets its own address.** Google says to use a different URL per language and not to switch the language by cookie or browser setting. Its crawler sends no `Accept-Language` header and mostly visits from the United States, so a page that switches by itself may only ever be seen in English.
2. **No forced redirects.** Google says not to redirect by the language it thinks a visitor speaks. Offer a link to the other version.
3. **The language links have to be complete.** Each version lists itself and every other version (`hreflang`), plus one fallback (`x-default`). If page A names page B and B doesn't name A, the pair is ignored. They can go in the page's head or in the sitemap.
4. **It all has to be in the first response.** The title, the canonical address, the preview image and the text. Apple's own technical note says iMessage previews don't run JavaScript. The one study of AI crawlers found none of the big ones ran it. Bing lists content hidden behind client rendering as a thing to avoid.
5. **The page says its own language and direction.** `<html lang>` always, and `dir="rtl"` in the markup for Arabic, never only in CSS.
6. **Phones are slow where I'd be growing.** The 2026 baseline for a typical phone worldwide is a 250 dollar Android on a 9 Mbps connection, and low-end Androids are about 9 times slower than a current iPhone. Fewer than half of mobile sites pass Google's Core Web Vitals (48% in the 2025 Web Almanac).

I also looked at how four language apps do it. Memrise and Busuu use folders (`/es/`, `/pt-br/`) and send real HTML. Babbel uses a subdomain per language and sends real HTML. Duolingo uses subdomains and sends an empty shell, but with its language links already in the head. Three of four send the page itself.

Folders are the cheapest of the three structures Google describes, and they keep my one-hostname rule.

---

### The Four Tools

The issue names four. All of them run on Cloudflare Workers.

| | TanStack Start | Astro | Hand-wired React (Gemini's plan) | HTML from the Hono API |
| --- | --- | --- | --- | --- |
| What it is | My router's own full framework. Stable since 2026-10-13 | A separate site builder. Owned by Cloudflare since January 2026, still MIT | The same pieces Start uses, wired by me | A third way to write pages |
| Builds static HTML | Yes, and can crawl links to find pages | Yes, it's the default | Yes, if I write the script | No, per request only |
| JavaScript on a public page | React and the router, always. TanStack's own small app is 109 KB gzipped | None by default | Same as Start | None |
| My components and hooks | Work as they are | Only as separate "islands" with no shared context | Work as they are | Not usable |
| Apps to build and test | One | Two | One | Two |
| Landing page to sign-up | Instant, same app | A full page load every time | Instant | A full page load |
| Language routing | An optional `/es` segment in the router. Language links are mine to write | Built-in routing. Strings and language links are mine to write | Mine to write | Mine to write |
| Who maintains the glue | TanStack | Astro | Me | Me |

Two are easy to drop.

**HTML from the API** would mean a third way of writing a page, with none of my components. Nothing gained.

**Hand-wired React** works, and it's the plan Gemini gave me, so it gets its own section below. The short version: TanStack's docs say Start is the recommended way to do this, and still label the manual pieces as experimental.

That leaves the real choice, Start or Astro.

---

### Why Start, and Not Astro

Both would work at any size. Neither would have to be thrown away later. So I decided on what each one costs me.

**1. The catalog is the tiebreaker.** If the public site were only a landing page and a blog, Astro would win easily. But my course pages are public pages *and* app pages. A visitor reads one to decide. A learner uses the same page to add the course. In Astro the public version is written once in Astro and the learner's version stays in React, so the same course is drawn by two codebases. At scale, course pages and word pages would be most of the public site, so the doubled part is the big part.

**2. My language safety net lives in the React app.** I already have a lint rule that refuses hard-coded text, one place for every number and date format, and a pseudo-translation mode that stretches text and flips the page right to left. "Several major languages" is exactly where those pay off. Pages moved to Astro would sit outside all three until I rebuilt them there.

**3. There's no seam to hide.** Astro's smooth page changes only work between two Astro pages, so moving from an Astro page into a separate app is a full page load. "Start learning" on a course page would load the React app cold, on a slow phone, at the moment a visitor decides to sign up. In one app it's an instant move, and the code is already there.

**4. One app is the answer to "cost of two frontends."** One build, one test suite, one accessibility run, one deploy, the same staging gate.

**5. It's the smaller step.** Astro's first step is building a second app. Start's first step is switching on a mode in the app I have, and my existing browser tests tell me if it broke.

---

### What Astro Does Better

I don't want to pretend this was one-sided.

- **Weight.** An Astro page ships no JavaScript. A Start page shows its text without JavaScript, but then always downloads React and the router to wake the page up. On the 250 dollar phone that is a second or two of a busy page. Links still work while it happens, because they're plain links.
- **It's built for content.** Routing by language, blog posts as files, and a sitemap that knows about languages all come with it.
- **It's the host's own framework.** Cloudflare bought the company in January. The Worker support is first-class.
- **It can't break the app.** A second app is separate. Converting my live app to Start touches the thing learners use.

That last one is why the first build step below is a trial with a way out.

### What Would Change My Mind

1. **The trial fails.** Start can't keep my Content Security Policy strict on a static page, or the app can't pass its browser tests after the switch, or a public page ships more JavaScript than today's 187 KB. Then Astro, as the roadmap first said.
2. **Word pages become the front door.** If "how to remember *bonjour*" pages become most of the traffic and real visitors' phones fail Core Web Vitals in a market I care about, that one section moves to a zero-JavaScript builder. The gate Worker already sits in front of every path, so one folder can come from a different builder without touching the rest. Choosing Start now doesn't close that door. Choosing Astro now pays for two apps from day one.
3. **Start keeps breaking.** It has been stable for two months, and it changed names and removed things on the way there. If upgrades keep costing days, that's a reason too.

---

### The Eight Questions

These are the questions #178 asks, in its order.

**1. Static, server-rendered, or both?** Static, for every public page. A static file is free and unlimited on Cloudflare, and it's what the platform's docs recommend for prerendered pages. Rendering per request is out for now: Cloudflare's guide says server rendering typically uses 10 to 20 ms of CPU, and the free plan allows 10. The catalog is static too. Courses only change when I import one, so the build reads the public catalog API and the import ends by starting a build. Cloudflare has had deploy hooks for that since April, and a GitHub workflow can do the same.

That stops being right in three cases: the plan is paid, courses change without me (community courses), or the site passes the file limit (20,000 files free, 100,000 paid). Then the course and word pages render on demand behind Workers Cache, which Cloudflare launched in July on every plan and which can be cleared by tag when a course changes. The page code doesn't change. Only where it runs.

**2. Which tool?** TanStack Start. See above.

**3. One page, two audiences.** A static course page is always the visitor's version, so nothing about a learner is ever in a file or a cache. For a learner there are two choices. Send the visitor's page and let "Added" and **Continue** fill in a moment later, with the marketing header swapping to the app sidebar on screen. Or let the gate look for a session cookie and send the app, as today, when there is one. I recommend the second. A learner keeps the catalog inside the sidebar, and a crawler never has a cookie. The cookie isn't checked, only seen, so a stale one just means the app draws the visitor's version itself.

**4. Where the boundary sits.** The app owns `/signin` and `/signup`. They stay client-rendered, out of search results, and without a language folder. Since it's one app, **Start learning** needs no handoff. It's the same in-app link it is today.

**5. Shared look.** One app, so one set of tokens, one logo, one theme control and the same `packages/ui`. One thing moves: the small script that sets dark mode before the first paint goes from `index.html` into the root route, and the test that checks its hash has to follow it.

**6. Languages.** A folder per language, with English left at the root so no address that exists today changes: `/pricing` and `/es/pricing`. The router has an optional segment made for this. Sign-in and the app carry no folder. They use the language saved on the account, and a visitor who signs up from `/es/` starts in Spanish.

- `<html lang="es-419">` on the page, but `hreflang="es"` in the language links. Google's codes are a language plus an optional two-letter country, and `419` is neither. With one Spanish version, plain `es` is correct.
- Language links and the sitemap come from one table of routes, the same one the SEO plan already uses for titles.
- No redirect by browser language. A link to the other version at most.
- Path words stay in English at first (`/es/pricing`, not `/es/precios`). Google prefers the reader's language in a URL, so translated paths are a later improvement.
- My proposal, not something I read: **a course page exists in one language, the one its answers are written in.** A French course for Spanish speakers is a Spanish page. Only the hand-written pages multiply by the number of languages.
- The string library is still Phase 2's choice. This research adds one rule for it: it has to work at build time, with no browser. Paraglide is the one with an official Start example.

**7. Caching and security.**

- Pages are static files. The API stays `no-store` for anything with a session.
- A visitor's first view of the catalog no longer calls the API at all, because the data is in the page. That removes most of the database write per request that rate limiting costs today, without caching anything.
- Stop running the Worker for every file. Cloudflare lets `run_worker_first` name only some paths, and a `_headers` file can put the security headers on static files. That takes a page load from 49 Worker requests to about one, which is the 2,000-a-day ceiling gone.
- Don't turn Workers Cache on for the front Worker. With it on, every request is billed, static files included. If it's needed later, it goes on the API side only.
- The Content Security Policy is the open risk. See the next section.

**8. Cost of two frontends.** None, because there's one. The build gets a prerender step, and it needs the catalog API reachable while it builds.

---

### What I Couldn't Verify

I'd rather list these than find them later.

- **Start under my Content Security Policy.** My policy allows no inline scripts except one, by its hash. A hydrated page carries its data in an inline script. Start has nonce support for pages rendered per request, but a static file has no request. I found no official word on hashes for prerendered pages. This is the first thing the trial has to settle.
- **Whether `_headers` applies when the Worker itself fetches a file.** Cloudflare's docs don't say.
- **Whether Workers Cache hits count against the free 100,000 a day.** The docs say they're billed like requests and stop there.
- **Baidu and Naver.** No reachable first-party page on whether they run JavaScript. Third parties say they don't.
- **The React-island figure for Astro** (about 60 KB) comes from a vendor's own benchmark.
- **D1 read replicas** are still marked as a beta with no word on the free plan, so I'm not counting on them.

---

### What Gets Built, in Order

None of this has a date. The beta is invite-only and the SEO work is parked on purpose, and real HTML is the thing that makes a site findable. This is the order for when I open the door.

1. **The trial.** Convert `apps/web` to Start with every page still client-rendered. It passes when the browser tests are green, one public page builds to static HTML under the current security policy, and that page ships less JavaScript than today. If it fails, the plan is Astro.
2. **Static landing and legal pages,** with titles and descriptions from the SEO table.
3. **Static catalog and course pages,** a rebuild at the end of a course import, and the gate's cookie check.
4. **The Worker only where it's needed:** security headers from a `_headers` file, `run_worker_first` narrowed.
5. **Language folders,** language links and a sitemap, together with the Phase 2 string library.
6. **The word count fix** already listed in #178: stop counting every card of every course on each catalog request.

---

#### Reference Links

**TanStack and React**<br />[TanStack Start 1.0](https://tanstack.com/blog/tanstack-start-1-0) · [Static prerendering](https://tanstack.com/start/latest/docs/framework/react/guide/static-prerendering) · [Selective SSR](https://tanstack.com/start/latest/docs/framework/react/guide/selective-ssr) · [SPA mode](https://tanstack.com/start/latest/docs/framework/react/guide/spa-mode) · [ISR](https://tanstack.com/start/latest/docs/framework/react/guide/isr) · [Router SSR guide](https://tanstack.com/router/latest/docs/framework/react/guide/ssr) · [Set up SSR](https://tanstack.com/router/latest/docs/how-to/setup-ssr) · [Internationalization](https://tanstack.com/router/latest/docs/framework/react/guide/internationalization-i18n) · [Deferred hydration](https://tanstack.com/start/latest/docs/framework/react/guide/deferred-hydration) · [React `prerender`](https://react.dev/reference/react-dom/static/prerender)

**Astro**<br />[Astro 7](https://astro.build/blog/astro-7/) · [Astro joins Cloudflare](https://blog.cloudflare.com/astro-joins-cloudflare/) · [Cloudflare adapter](https://docs.astro.build/en/guides/integrations-guide/cloudflare/) · [Islands](https://docs.astro.build/en/concepts/islands/) · [Framework components](https://docs.astro.build/en/guides/framework-components/) · [Internationalization](https://docs.astro.build/en/guides/internationalization/) · [View transitions](https://docs.astro.build/en/guides/view-transitions/)

**Cloudflare**<br />[Workers limits](https://developers.cloudflare.com/workers/platform/limits/) · [Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/) · [Static assets billing](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/) · [Static assets headers](https://developers.cloudflare.com/workers/static-assets/headers/) · [`run_worker_first` patterns](https://developers.cloudflare.com/changelog/post/2025-06-17-advanced-routing/) · [How the cache works](https://developers.cloudflare.com/workers/reference/how-the-cache-works/) · [Workers Cache](https://blog.cloudflare.com/workers-cache/) · [TanStack Start on Workers](https://developers.cloudflare.com/workers/framework-guides/web-apps/tanstack-start/) · [Deploy hooks](https://developers.cloudflare.com/workers/ci-cd/builds/deploy-hooks/) · [Microfrontends](https://developers.cloudflare.com/workers/framework-guides/web-apps/microfrontends/)

**Languages and Search**<br />[Google: multi-regional and multilingual sites](https://developers.google.com/search/docs/specialty/international/managing-multi-regional-sites) · [Google: locale-adaptive pages](https://developers.google.com/search/docs/specialty/international/locale-adaptive-pages) · [Google: localized versions](https://developers.google.com/search/docs/specialty/international/localized-versions) · [Google: JavaScript SEO basics](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics) · [Google: URL structure](https://developers.google.com/search/docs/crawling-indexing/url-structure) · [Bing Webmaster Guidelines](https://www.bing.com/webmasters/help/webmaster-guidelines-30fba23a) · [Apple TN3156: rich previews](https://developer.apple.com/documentation/technotes/tn3156-create-rich-previews-for-messages) · [The rise of the AI crawler (Vercel and MERJ)](https://vercel.com/blog/the-rise-of-the-ai-crawler) · [W3C: declaring language](https://www.w3.org/International/questions/qa-html-language-declarations) · [W3C: text direction](https://www.w3.org/International/questions/qa-html-dir)

**Speed**<br />[Core Web Vitals](https://web.dev/articles/vitals) · [Web Almanac 2025: performance](https://almanac.httparchive.org/en/2025/performance) · [The Performance Inequality Gap, 2026](https://infrequently.org/2025/11/performance-inequality-gap-2026/)

**My Earlier Research**<br />[R12: SEO](./R12-Notes.md) · [R14: AEO](./R14-Notes.md)

---

## Personal Research: Checking an AI's Architecture Advice, Line by Line

Gemini's answer came as a table and a list, and it read like it knew what it was talking about. That's exactly when I should check. So I took each claim to the primary docs.

### 1. What It Said

Three pieces. Prerender the pages that don't depend on who's asking, with React's `prerender`, into the Worker's static files. Render the pages that do depend on the request inside the Worker, with TanStack Router's server functions. Then attach React in the browser with `hydrateRoot`. Plus two warnings: make a new data cache for every request, and don't assume Cloudflare caches what a Worker sends.

### 2. Claim by Claim

| Gemini said | What the docs say | Verdict |
| --- | --- | --- |
| React's `prerender` waits for all the data before it returns HTML | React's reference says the same, and that it doesn't stream | Right |
| Streaming sends the page early and fills in the rest | True of `renderToReadableStream` | Right |
| Static files are served without running the Worker | True by default, and those requests are free | Right, but not true of LingoBlack today. I turned that off for the security headers |
| Render per-request pages with the router's `createRequestHandler` | Those functions exist. The router's docs call them experimental and say to use them only to fit an existing server | Right, with a warning it left out |
| A fresh data cache per request, never a shared one | Standard advice, and it matters: a shared one leaks one visitor's data to the next | Right |
| Guard browser-only code, since loaders run in both places | True. I have 22 files that would need a look | Right |
| Workers run in front of the cache, so `Cache-Control` alone caches nothing | True | Right, and out of date. Workers Cache has done this since July 2026 |

Seven claims, seven correct. I didn't expect that.

### 3. What It Left Out

Being right about every part wasn't the same as giving me the right plan.

- **It never mentioned TanStack Start.** Everything in its plan is the plumbing that Start packages. TanStack's own page says "TanStack Start is the recommended way to set up SSR." Gemini gave me the parts list for a thing I can install.
- **It never mentioned the free plan's CPU limit.** Its "dynamic routes" row is the one that can fail on my plan. Cloudflare says server rendering typically needs 10 to 20 ms, and I get 10.
- **It gave me a row I don't need.** Rendering in the Worker for pages that depend on "cookies/auth" describes my dashboard. My dashboard is staying client-rendered on purpose.
- **Nothing about languages.** No folders, no language links, no direction. That turned out to be half the decision.
- **Nothing about my security policy,** which is the one thing I couldn't verify.

### 4. Why It Missed Those

I don't think it was wrong so much as unasked. I asked how React rendering fits on Cloudflare Workers, and it answered that. It didn't know I'm on the free plan, that my catalog is public, or that my policy blocks inline scripts, because I didn't say so.

It also answered the question I asked, "how would React do this?", and not the one I had, "should React do this?" Those needed different research. The first one is in React's docs. The second one was in my own build folder: 18 of 26, and 49 requests a page.

### 5. What I'm Keeping

1. **Check the parts, then check the plan.** Every sentence can be true and the advice can still not fit.
2. **Ask what's missing.** The most useful finding here was a product name that never appeared in the answer.
3. **Give it my constraints first.** Plan, budget, what's public, what's locked down. The answer can only be as specific as the question.
4. **Measure my own thing before reading about anyone else's.** Two numbers from my build decided more than any doc did.

### Reference Links

**The Claims**<br />[React `prerender`](https://react.dev/reference/react-dom/static/prerender) · [TanStack Router SSR guide](https://tanstack.com/router/latest/docs/framework/react/guide/ssr) · [Set up SSR](https://tanstack.com/router/latest/docs/how-to/setup-ssr) · [How the cache works](https://developers.cloudflare.com/workers/reference/how-the-cache-works/) · [Workers Cache](https://blog.cloudflare.com/workers-cache/) · [Static assets billing](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/)

**Note:**<br />I went in expecting to choose between React and Astro, and I thought the question was about speed. Astro is faster, and I'm still not picking it. What decided it was a page I'd already built: the course page that a stranger reads and a learner uses. One tool draws it once. The other draws it twice, in every language I ever add. The speed difference is a second on a slow phone, and I can measure that and change my mind. The doubled page I'd be paying for every week.
