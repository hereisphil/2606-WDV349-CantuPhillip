# Project & Portfolio

* **Research Notes**
* **Phillip Cantu**
* **Assignment Due Date:  Nov 29, 2026**

## Main Topic - SEO: Specific Keywords for a Site Search Engines Can Barely Read

In `R11-Notes.md` I picked an analytics tool and wrote that SEO was "next, not now." Next showed up fast. Analytics answers _what do people do once they arrive?_ This week's question comes before that one: _can the right people find Memli at all?_

The honest starting point isn't great. I ran one command against production this week and found out that every page on Memli, including `/robots.txt`, `/sitemap.xml` and pages that don't exist, sends back the exact same 4,249 bytes. Same title ("Memli"), no description, empty body. JavaScript fills everything in afterwards. Google will wait for that. Almost nothing else will. That's the Personal Research section at the bottom, and it shaped the whole plan.

Same deal as last week: **nothing is built yet.** The assignment is the research and a written plan, and the keywords and metadata go in after it's approved. The plan lives in [`dev/lingoblack/docs/seo.md`](../../dev/lingoblack/docs/seo.md) and the work is filed as [#212](https://github.com/hereisphil/2606-WDV349-CantuPhillip/issues/212). These notes are how I got there.

---

### Who Is Actually Searching?

The instructor notes say it plainly: you'll never own the keyword "Developer." For me that word is "Spanish." Duolingo owns "learn Spanish" and it always will.

So I started from the learner instead of the product. The [Project Proposal](../ProjectProposal.md) describes someone who loved old Memrise for its community "mems," thinks Duolingo is too slow, and finds Anki "complicated and boring." That's really four different people at a search box:

| Searcher | What they want | What they type |
| --- | --- | --- |
| The old-Memrise learner | A replacement for something they lost | "app like old memrise" |
| The frustrated Anki user | The same power with less setup | "anki alternative for language learning" |
| The method seeker | A way to make words stick | "how to remember spanish words" |
| The beginner | A first course | "first french words to learn" |

SEO people call this **search intent.** The first two are comparing options (commercial intent). The second two want an answer (informational intent). A comparison page answers one kind and a how-to guide answers the other, and a single landing page can't do both.

---

### What Tools Exist for Picking Keywords?

Plenty, and almost all of the famous ones cost real money. My budget is still $0.

| Tool | What it does | Free? |
| --- | --- | --- |
| Google Keyword Planner | Google's own volume estimates | Needs a Google Ads account with billing details entered |
| Google Trends | Compares interest between phrases on a 0 to 100 scale | Free. Relative only, never a real count |
| Google Search Console | The queries your own site shows up for | Free, once you verify the site |
| Bing Webmaster Tools | Real Bing search volumes and related phrases | Free, once you verify the site |
| Ahrefs | The pro suite | Free keyword generator. Paid plans from $29 a month |
| Semrush | The other pro suite | 10 reports a day free. Paid from $139 a month |
| AlsoAsked | Maps Google's "People also ask" questions | 3 free searches a day |
| AnswerThePublic | Question maps from autocomplete | Its pricing page lists no free plan. From $20 a month |
| Keywords Everywhere | Shows volume right on the results page | $7 a month, billed yearly |
| Autocomplete (Google, Bing, DuckDuckGo) | What people actually type | Free, no account |

I used the last one, on all three engines. I gave each engine 50 starting phrases and wrote down what it suggested back. I did this with Claude Code as a research partner again: it read the search engines' own documentation and ran the lookups, and where a page didn't say something, the notes say "not stated."

**One limit I want to be upfront about: I have no search volume numbers.** Autocomplete proves a phrase gets typed enough to be suggested. It doesn't say how often. The two tools that would tell me for free (Search Console and Bing) only work after my site is verified, so real numbers are step two. I'd rather say that than paste in numbers from a tool I didn't use.

---

### My Rules Before Picking Any Keyword

Same habit as last week. I wrote these first so I wouldn't just pick the phrases that sounded good:

1. **Specific.** Three words or more, or it names a competitor or a language. "Flashcards" fails.
2. **Seen.** At least one search engine suggested it on its own.
3. **True.** Memli can honestly answer it. "Anki alternative ios" fails, because there's no iOS app.
4. **One page each.** Every keyword belongs to exactly one page, so my own pages don't compete.

---

### What the Research Found

A few things I didn't expect:

* **People still search for old Memrise.** Google suggests "app like old memrise," "what happened to the old memrise," and "memrise community courses alternative." That's my proposal's whole problem statement, typed into a search box by strangers.
* **"Anki alternative" is a trap.** Its suggestions are "ios," "iphone," "ipad," and "android." Those people want a phone app, and I don't have one. "Anki alternative for language learning" is the version that fits.
* **Nobody is claiming mnemonics.** I read the titles and descriptions of ten competitors. Only WaniKani (Japanese kanji) and Drops mention mnemonics. Meanwhile Google suggests "learn spanish vocabulary with mnemonics" and "spanish mnemonics app." That's open ground.
* **DuckDuckGo's suggestions are Bing's.** For nearly every phrase, DuckDuckGo gave me Bing's list, cut off at eight. More on why below.
* **People add "reddit" to everything.** "Memrise alternative reddit," "anki alternative reddit," "spaced repetition app reddit." My audience trusts a thread over a top-10 list.
* **The top-10 lists own "memrise alternative."** On DuckDuckGo the whole first page is AlternativeTo, G2, FluentU and seven more lists. I'm not outranking those. Getting listed on them is the realistic move.

That last one came from a single search, by the way. DuckDuckGo flagged my other lookups as a bot and stopped answering, so I only have ranking data for one phrase.

---

### The Specific Keywords

Fourteen phrases, each with one page that owns it. G, B and D mean Google, Bing or DuckDuckGo suggested it.

| Keyword | Seen on | Page |
| --- | --- | --- |
| learn vocabulary with mnemonics | G | Home |
| spaced repetition vocabulary app | G | Home |
| spanish mnemonics app | G | Spanish Starter course |
| first spanish words to learn | G, B, D | Spanish Starter course |
| beginner spanish vocabulary | G, B, D | Spanish Starter course |
| french visual mnemonics | G | French Starter course |
| first french words to learn | G | French Starter course |
| beginner french vocabulary | G, B, D | French Starter course |
| app like old memrise | G | New page: `/alternatives/memrise` |
| memrise community courses alternative | G | New page: `/alternatives/memrise` |
| anki alternative for language learning | G | New page: `/alternatives/anki` |
| how to remember spanish words | G, B, D | New guide |
| how to remember french words | G, B, D | New guide |
| fsrs algorithm | G, B | New guide |

And the ones I'm deliberately leaving alone:

* **"learn spanish," "language learning app," "flashcards."** Generic, and owned by companies with marketing departments.
* **"duolingo alternative."** Wrong crowd. My proposal already says casual Duolingo learners aren't who Memli is for.
* **"most common spanish words."** People searching that want a list or a PDF. I don't have that page, so I'd be bringing them somewhere that doesn't answer the question.

One side effect I liked: Bing suggests "how to memorize japanese vocabulary" and "how to memorize korean vocabulary," and Google suggests "hiragana mnemonic flashcards." Memli has French and Spanish. Keyword research just told me which course to write next.

---

### How Can I Stand Out From the Competition?

Not by being bigger. Three things I can do that Duolingo and Memrise can't or won't:

1. **Tell the old-Memrise story.** It's the reason Memli exists, people are searching for it, and Memrise isn't going to write that page.
2. **Publish content nobody else has.** Every word in a Memli course has a mnemonic story written for it. That's 258 small pieces of original writing today. Nobody else's site has them.
3. **Be specific and honest.** My landing page currently says "Our proprietary algorithm." It isn't proprietary. Memli uses FSRS, an open algorithm that Anki also ships, and "fsrs algorithm" is something my exact audience searches for. The true sentence is also the better keyword. That was my favorite finding of the week.

---

### What Metadata Will Attract My Audience?

First, the thing I assumed and got wrong. I thought "SEO keywords" meant the `<meta name="keywords">` tag. Google's documentation says that tag "has no effect on indexing and ranking at all." Bing's current guidelines don't even mention it. So **Memli won't have a keywords tag.** The keywords go where people and search engines actually read them: the title, the description, the headings and the page itself.

What each page does get:

* **A title.** Main keyword first, brand last. Home becomes "Memli: Learn Vocabulary with Mnemonics and Spaced Repetition" instead of just "Memli."
* **A description.** One or two plain sentences. For the French course: "Your first French words: people, food, home, getting around, and the verbs to use them. 128 words, each with a mnemonic and spaced repetition reviews."
* **A canonical URL**, so `?invite=...` and campaign tags don't make one page look like five.
* **Link-preview tags** (Open Graph), so a link pasted into Discord or iMessage shows a title, a sentence and an image. My audience lives on Discord and Reddit, so this is the metadata they'll actually see.
* **A favicon that exists.** Mine points at `/vite.svg`, which isn't there.

Two myths I can stop repeating: Google says there's "no limit" on title or description length. The famous 60 and 155 characters are just roughly where the screen cuts them off. I'm still keeping to them, as a rule of thumb. And Google rewrites titles when it thinks it knows better, so what I write is a request.

All thirteen titles and descriptions are written out in the plan, character counts checked.

---

### How Does Page Content Affect Results?

More than the metadata does. Google builds the snippet "primarily" from the page content, and Bing asks for the important information early on the page.

So the content changes in the plan are:

* **Fix the landing page copy.** Put the real keywords in the first paragraph, and remove three claims that aren't true yet: "crowdsourced," "thousands of community-generated images," and "vetted by native speakers." The beta has two courses and no community features. A keyword that brings someone to a page that oversells is a wasted visit.
* **Show the mnemonics on the course pages.** The public course page lists the first words but not their stories. The stories are the thing people searching "french visual mnemonics" want to see.
* **Add five pages:** two honest comparison pages (Memrise and Anki) and three guides. The Anki page will say who should stay on Anki. I think that's the kind of page that gets linked on Reddit.
* **Hide the placeholders.** `/about`, `/pricing`, `/blog`, `/community` and `/contact` are one sentence each. They stay out of search until they're real.

---

### Don't Just Think Google

The instructor notes pushed on this, and it turned out to matter more than I expected.

| Engine | US share (Oct 2026) | Where its results come from |
| --- | --- | --- |
| Google | 85.45% | Its own index |
| Bing | 9.78% | Its own index |
| Yahoo | 2.54% | Bing |
| DuckDuckGo | 1.74% | "Largely" Bing, by its own help page |
| Brave Search | Not listed | Its own independent index |

Add up Bing, Yahoo and DuckDuckGo and it's about **14% of US search, all running on Bing's index.** That explains the identical autocomplete. It also means one free tool, Bing Webmaster Tools, covers three engines, and it can import my site straight from Google Search Console.

How they rank differs too. Bing publishes its factors in order: relevance, quality and credibility, user engagement, freshness, location and language, then page load time. Google doesn't publish a list like that. It talks about helpful, people-first content.

Then there are the AI answer engines, which my audience definitely uses. Copilot searches Bing. Google's AI Overviews use Google's index and need "no additional requirements." Claude's web search goes through Brave, according to Anthropic's own vendor list. So a small engine like Brave matters more than its market share suggests.

I also checked `llms.txt`, the file that's supposed to help AI tools read your site. Google says it doesn't use it, and an Ahrefs study found about 97% of those files never get requested. Skipping it.

The engines I'm not targeting: Yandex, Baidu and Naver. Even my learners studying Korean search for study tools in English.

---

### How Will I Measure the Results?

| Question | Tool |
| --- | --- |
| Are my pages indexed? | Google Search Console and Bing Webmaster Tools |
| Do I show up for the 14 keywords, and where? | The Performance reports in both |
| Do people click? | Click-through rate per page. Lots of impressions and no clicks means a weak title |
| Which search engine sends people who actually study? | PostHog, from last week's plan |
| Do link previews work? | Paste a link into Discord and look |

That fourth row is where R11 and R12 meet. Search Console tells me someone clicked. PostHog tells me whether they started a study session.

My targets are small on purpose. Google says changes take anywhere from "a few hours" to "several months." So: every public page indexed on Google and Bing 30 days after I submit the site, and impressions for at least 5 of the 14 keywords by 90 days. I'm not promising a ranking. Nobody honestly can.

One correction to last week: in R11 I wrote that Search Console "needs a real domain first." That's only true for one kind of property. The other kind can be verified by putting a file on the site, so it should work on my `workers.dev` address today. Google's docs don't mention that address specifically, so I'll know for sure when I try it.

---

### Where This Leaves Me

- [x] Research how several search engines build their results, not just Google
- [x] Pick specific keywords and write down why, with what each engine suggested
- [x] Write the actual titles and descriptions
- [x] Write the plan: [`dev/lingoblack/docs/seo.md`](../../dev/lingoblack/docs/seo.md) (methodology, keywords and metadata, content updates)
- [x] File the work: [#212](https://github.com/hereisphil/2606-WDV349-CantuPhillip/issues/212)
- [ ] Turn the plan into the branded PDF and submit it
- [ ] After approval: add the metadata, fix the landing page copy, and verify with Search Console

Three things still in the way, and I'd rather name them than hide them:

* **The domain.** I can get indexed on `memli.thereisphil.workers.dev`, but that isn't the address to promote. Every link I earn there has to be redirected later.
* **Sign-up is invite-only.** Someone who finds Memli on Google can browse the courses but can't join without a code. For now the goal of SEO is to get indexed and learn which keywords work.
* **How pages are rendered.** That's its own research issue ([#178](https://github.com/hereisphil/2606-WDV349-CantuPhillip/issues/178)), and it's what the section below is about.

A few things worth sharing with the class:

* [Google's JavaScript SEO basics](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics) is required reading if your capstone is a React app. It explains exactly what Google does with a page that needs JavaScript.
* [StatCounter](https://gs.statcounter.com/search-engine-market-share/all/united-states-of-america) shows search engine market share by country, free.
* [IndexNow](https://www.indexnow.org/documentation) lets you tell Bing and a few other engines about a new page the moment you publish it. Google isn't part of it.
* Try `curl -s https://your-site.com/robots.txt`. If you get HTML back, you have the same problem I do.

---

#### Reference Links

**Google Search Central**<br />[SEO Starter Guide](https://developers.google.com/search/docs/fundamentals/seo-starter-guide) · [Creating helpful content](https://developers.google.com/search/docs/fundamentals/creating-helpful-content) · [Title links](https://developers.google.com/search/docs/appearance/title-link) · [Snippets and meta descriptions](https://developers.google.com/search/docs/appearance/snippet) · [Meta tags Google supports](https://developers.google.com/search/docs/crawling-indexing/special-tags) · [Sitemaps](https://developers.google.com/search/docs/crawling-indexing/sitemaps/overview) · [Canonical URLs](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls) · [AI features and your website](https://developers.google.com/search/docs/appearance/ai-features)

**Bing**<br />[Webmaster Guidelines](https://www.bing.com/webmasters/help/webmaster-guidelines-30fba23a) · [How Bing delivers search results](https://support.microsoft.com/en-us/topic/how-bing-delivers-search-results-d18fc815-ac37-4723-bc67-9229ce3eb6a3) · [Add and verify a site](https://www.bing.com/webmasters/help/add-and-verify-site-12184f8b) · [IndexNow](https://www.indexnow.org/documentation)

**Other Search Engines**<br />[StatCounter market share](https://gs.statcounter.com/search-engine-market-share/all/united-states-of-america) · [DuckDuckGo's sources](https://duckduckgo.com/duckduckgo-help-pages/results/sources) · [Brave Search's index](https://search.brave.com/help/index) · [Anthropic's subprocessor list](https://trust.anthropic.com/subprocessors) · [Ahrefs llms.txt study](https://ahrefs.com/blog/llmstxt-study/)

**Keyword Tools**<br />[Google Keyword Planner](https://support.google.com/google-ads/answer/7337243) · [Google Trends](https://support.google.com/trends/answer/4365533) · [Ahrefs pricing](https://ahrefs.com/pricing) · [Semrush pricing](https://www.semrush.com/pricing/) · [AlsoAsked](https://alsoasked.com/) · [AnswerThePublic](https://answerthepublic.com/pricing) · [Keywords Everywhere](https://keywordseverywhere.com/pricing.html) · [Search intent (Ahrefs)](https://ahrefs.com/blog/search-intent/)

**Competitors I Read**<br />[Anki](https://apps.ankiweb.net/) · [Memrise](https://www.memrise.com/) · [Duolingo](https://www.duolingo.com/) · [WaniKani](https://www.wanikani.com/) · [Clozemaster](https://www.clozemaster.com/) · [Lingvist](https://lingvist.com/) · [Mochi](https://mochi.cards/) · [Brainscape](https://www.brainscape.com/) · [Linkword](https://www.linkwordlanguages.com/) · [Drops](https://languagedrops.com/)

**Memli Internal Documentation**<br />[SEO plan](../../dev/lingoblack/docs/seo.md) · [Analytics plan](../../dev/lingoblack/docs/analytics.md) · [Project Proposal](../ProjectProposal.md) · [R11: Analytics](./R11-Notes.md)

---

## Personal Research: Who Actually Runs My JavaScript?

Memli is a single-page app. The server sends a nearly empty page, and React builds everything in the browser. I knew that was "bad for SEO" the way everybody knows it. I didn't know what it actually looked like from the other side, so I checked.

### 1. One Command, Six Identical Answers

`curl` fetches a page the way a simple crawler does: it downloads the HTML and stops. It doesn't run JavaScript. Here's production on Nov 27:

| I asked for | I got |
| --- | --- |
| `/` | 200 OK, 4,249 bytes, title "Memli" |
| `/courses/french-starter` | 200 OK, the same 4,249 bytes |
| `/robots.txt` | 200 OK, the same 4,249 bytes, as HTML |
| `/sitemap.xml` | 200 OK, the same 4,249 bytes, as HTML |
| `/vite.svg` (my favicon) | 200 OK, the same 4,249 bytes, as HTML |
| `/this-page-does-not-exist` | 200 OK, the same 4,249 bytes |

One setting causes all of it. My Cloudflare config says to answer any unknown address with the app's `index.html`. That's what makes the app's own links work on refresh. It also means my "robots file" is a web page, my favicon is a web page, and a page that doesn't exist cheerfully reports that everything is fine.

### 2. Google Will Wait

Googlebot works in three steps: crawl, render, index. It downloads the page, puts it in a queue to be rendered in a real browser engine, and then indexes what it sees after the JavaScript has run. Google's docs say a page may sit in that queue "for a few seconds, but it can take longer."

So Google can read Memli. It also means a title set by JavaScript counts, which is how the course pages get their names today.

Even so, the same page from Google says "server-side or pre-rendering is still a great idea."

### 3. Bing Is Blunter

Bing's guidelines list "hiding critical content behind client-side rendering" as a thing to avoid, and say "content that cannot be reliably rendered may not be indexed."

And remember who runs on Bing: Yahoo, DuckDuckGo, and Copilot. That's the 14% from earlier, reading a page that is mostly empty.

### 4. Link Previews Don't Run Anything

This one hit closest to home, because Discord and Reddit are where my audience is. Discord's developer docs say it makes one request and parses the HTML: "No code is executed, so tags added by a client-side script after load are never seen." Apple says the same about iMessage. Slack, WhatsApp and LinkedIn don't say either way, but each one fetches the page once and reads the top of it.

So if a learner pastes a Memli course link into a Discord server today, the preview is a blank card that says "Memli." Every title I set with JavaScript is invisible there.

### 5. AI Crawlers, Probably Not Either

I couldn't find an official answer. OpenAI's, Perplexity's and Anthropic's crawler docs don't say whether their bots run JavaScript. The best evidence is a study from Vercel and MERJ in December 2024, which watched the bots' traffic and found that none of the major AI crawlers rendered JavaScript. That's one study, two years old, from a company that sells server rendering. I'm treating it as "probably" and not as fact.

### 6. The Soft 404

A page that doesn't exist should answer with status 404. Mine answers 200 and shows "Page not found" in the browser. Google has a name for that: a **soft 404.**

Its docs give two fixes for a single-page app: redirect to an address where the server really does answer 404, or have the JavaScript add a `noindex` tag on the error screen. I can do the second one right away. The better fix is for the server to send the right status in the first place.

### 7. Two Traps I Almost Walked Into

* **Putting `noindex` in the base page and removing it with JavaScript.** It sounds tidy: hide everything by default, then un-hide the public pages. But Google may never render a page whose source says `noindex`, so the un-hiding never happens.
* **Blocking `/api/` in `robots.txt`.** That was my first instinct, since API responses shouldn't be search results. Then I thought about how Google reads a course page: it runs my JavaScript, and my JavaScript calls `/api/catalog`. Block that, and Google renders every course page as "We couldn't load this course." The right tool is a response header that says "don't index this" while still letting it be fetched. `robots.txt` controls crawling, not indexing.

### 8. What I'm Doing About It

In three steps, smallest first:

1. **Now:** real `robots.txt` and favicon files, a title and description on every page, and `noindex` on the error screens. This makes Google right.
2. **Next:** the small Worker that already sits in front of Memli writes each page's title, description and preview tags into the HTML before it leaves, and answers a real 404 for pages that don't exist. This makes Bing, Discord and iMessage right, at least for the metadata.
3. **Later:** the public pages arrive as real HTML with their content in them. That's the decision in [#178](https://github.com/hereisphil/2606-WDV349-CantuPhillip/issues/178), and now I have a much better reason for it than "SEO."

### Reference Links

**How Crawlers Read JavaScript**<br />[JavaScript SEO basics (Google)](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics) · [Dynamic rendering (Google)](https://developers.google.com/search/docs/crawling-indexing/javascript/dynamic-rendering) · [Bing Webmaster Guidelines](https://www.bing.com/webmasters/help/webmaster-guidelines-30fba23a) · [The rise of the AI crawler (Vercel and MERJ)](https://vercel.com/blog/the-rise-of-the-ai-crawler)

**Link Previews**<br />[Discord link previews](https://docs.discord.com/developers/link-previews/overview) · [Apple TN3156: rich previews for Messages](https://developer.apple.com/documentation/technotes/tn3156-create-rich-previews-for-messages) · [WhatsApp link previews](https://developers.facebook.com/docs/whatsapp/link-previews/) · [The Open Graph protocol](https://ogp.me/)

**Crawler Files**<br />[robots.txt introduction (Google)](https://developers.google.com/search/docs/crawling-indexing/robots/intro) · [OpenAI's crawlers](https://developers.openai.com/api/docs/bots) · [Perplexity's crawlers](https://docs.perplexity.ai/guides/bots)

**My Earlier Research**<br />[R11: Analytics](./R11-Notes.md) · [R10: Beta Release, Staging & Clean Code](./R10-Notes.md)

**Note:**<br />The thing that stuck with me this week is that the SEO work and the honesty work turned out to be the same work. The best keyword on my landing page was hiding behind a claim that wasn't true ("proprietary algorithm" instead of FSRS). The pages worth ranking are the ones where I say what Memli doesn't do yet. And the most useful research tool I used wasn't a keyword tool at all. It was asking my own site for a file and reading what came back.
