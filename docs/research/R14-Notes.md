# Project & Portfolio

* **Research Notes**
* **Phillip Cantu**
* **Assignment Due Date:  Not assigned. Extra research, Nov 28, 2026**

## Main Topic - AEO: Getting Named by an Answer Engine at $0

Nobody asked for this one. The last three weeks covered analytics (`R11-Notes.md`), SEO (`R12-Notes.md`) and marketing (`R13-Notes.md`), and all three are due as plans. But while I was writing R12 I kept tripping over a fourth topic. A learner who wants "an app like old Memrise" might not open a search engine at all. They might ask ChatGPT, Claude or Gemini, get three names back, and never see a results page. If Memli isn't one of the three names, the 14 keywords I picked last week never get a chance.

That's **Answer Engine Optimization**, or AEO. Some people call it GEO, for "generative engine." Same idea: being the thing an AI assistant names, links to, and describes correctly.

Two things pushed me to do it now. Cloudflare, which hosts Memli, announced a feature three days ago called Search for Agents. And a company that sells AEO software posted a 63-line list on X of everything you'd have to do to handle AEO yourself, ending with a price: $144 a month. My budget is $0. I wanted to know how much of that list survives.

Same deal as the last three weeks: **nothing is built yet.** The plan lives in [`dev/lingoblack/docs/aeo.md`](../../dev/lingoblack/docs/aeo.md) and the work is filed as [#214](https://github.com/hereisphil/2606-WDV349-CantuPhillip/issues/214).

---

### Is AEO Even a Real Thing?

I went in skeptical, because every few years marketing gets a new three-letter word. So I started with the company that has the most to say about it.

Google published a guide this year that answers the question directly: "From Google Search's perspective, optimizing for generative AI search is optimizing for the search experience, and thus still SEO." It goes further and lists what you don't need: no new machine-readable files, no "AI text files," no special markup, no breaking your content into chunks, and no writing "in a specific way just for generative AI search."

So for Google, R12 already was my AEO plan. That would have been a short week.

But Google is only talking about Google. When I looked at how the other assistants find pages, three things showed up that the SEO plan doesn't cover:

1. **They have their own crawlers.** ChatGPT's search doesn't read Google's index. It has its own bot. So does Perplexity. Claude searches through Brave. Copilot uses Bing. A site Google can read and they can't is invisible to them.
2. **An answer is built from the whole web.** A search result is a link to my page. An answer is a paragraph assembled from many pages, and most of them aren't mine.
3. **An answer can be wrong.** A search engine can rank me badly. It can't invent a price for me. An answer engine can.

So my conclusion: AEO is mostly SEO, plus those three things. The plan is short because it leans on the last two weeks instead of starting over.

---

### Who Answers, and Where Do They Look?

I read each company's own page about its crawlers.

| Assistant | Where it finds pages | What I have to do |
| --- | --- | --- |
| ChatGPT | Its own crawler, OAI-SearchBot | Not block it. Sites that opt out "will not be shown in ChatGPT search answers" |
| Claude | Brave Search, plus its own bots | Be in Brave's index, and not block its bots |
| Perplexity | Its own crawler, PerplexityBot | Not block it |
| Gemini and Google's AI Overviews | Google's index | Be indexed. "No additional requirements" |
| Copilot | Bing | Be indexed in Bing |

The Bing row is R12 paying off again. Last week I learned Bing feeds Yahoo, DuckDuckGo and Copilot. Bing Webmaster Tools also has a free report, added this February, that shows when Copilot cites your pages and which phrases it searched to find them. I didn't know that existed.

One more thing these pages have in common, and it took me a while to notice because it's an absence. **None of them says whether its crawler runs JavaScript.** Not OpenAI's, not Anthropic's, not Perplexity's. Memli is a JavaScript app. I'll come back to that in the Personal Research section.

---

### My Rules Before Reading the Checklist

Same habit as the last three weeks. I wrote these first:

1. **Free.** Still $0.
2. **Honest.** No planted mentions, no fake reviews, nothing written to trick a model. R13 already ruled those out for people. Same rule for machines.
3. **By hand before by tool.** If I can't explain what I'm measuring with a notebook, a dashboard won't help.
4. **No second universe.** Anything R12 or R13 already planned stays there. This plan only adds.
5. **Label who's selling.** Almost all the AEO research comes from companies with an AEO product. I'll use it, and I'll say so every time.

I did the research with Claude Code as a research partner again. It read the engines' crawler pages, Google's guide, Cloudflare's docs, the vendor's site and four studies, and where a page didn't say something, the notes say "not stated." Two lookups failed, and I'd rather name them: one citation study refused the request, so I'm not using it, and OpenAI's help page about referral links returned a different article, so that one fact comes from a search preview.

And yes, one of the five engines I'm planning to test helped research how to test it. It doesn't get to grade itself. The monthly run is me, by hand, in the free apps.

---

### The $144 Checklist, at $0

The post is from Jam (@spreadjam), and it opens with "yeah we can handle AEO ourselves" followed by "oh good luck." Then 43 steps, 11 more for developer tools, and 9 tools you'd need. It's a sales pitch. It's also the most complete AEO checklist I found anywhere, so I went through all 63 lines.

| Their steps | At $0, for Memli |
| --- | --- |
| Find what buyers ask ChatGPT, from sales calls, support tickets and Reddit | **Do.** I have no sales calls or tickets. I have Reddit, R12's autocomplete research and the proposal's persona |
| Split prompts by persona, budget, country and use case | **Shrink.** Four personas from R12. One country, one language |
| Test "best X," "X vs Y," alternatives and pricing questions | **Do.** They're in my 20 questions |
| Keep branded prompts out of the discovery score. Check them for wrong prices and made-up features | **Do.** My favorite two lines in the post. More below |
| Run hundreds of questions on five engines, compare APIs with the apps, test countries, rerun regularly | **Shrink.** 20 questions on 5 engines is 100 answers, once a month, in the free apps |
| Track mentions, citations and recommendations separately, and where you appear | **Do.** It's three columns in a table. That costs nothing |
| Share of voice against every competitor. Find competitors you weren't tracking | **Shrink.** One column: "who got recommended instead" |
| Save every URL the AI cites. Find the domains that dominate. Get into the "best X" articles and email the authors | **Do the saving now.** The emailing waits until people can sign up |
| Check G2, Capterra and GitHub for outdated information. Keep your description consistent. Catch the AI confusing you with another company | **Do.** This one found a real problem. More below |
| Check robots.txt and Cloudflare for blocked crawlers. Make content work without JavaScript. Fix canonicals and dead URLs | **Already planned** in R12 ([#212](https://github.com/hereisphil/2606-WDV349-CantuPhillip/issues/212) and [#178](https://github.com/hereisphil/2606-WDV349-CantuPhillip/issues/178)) |
| Inspect server logs for AI bot activity | **Do,** once my Worker handles page requests. Today it can't see them |
| Make pricing and limits readable. Build pages around real questions. Write honest comparisons | **Mostly planned** in R12. I'm adding one "at a glance" facts table |
| Trace wrong AI claims to their source and get them corrected | **Do,** when it happens |
| Track AI referrals and sign-ups | **Do.** PostHog from R11 already can |
| The 11 steps for developer tools and coding agents | **Skip.** Memli is a vocabulary app |
| API access, location testing, SERP data, a crawler, backlink tools, somewhere to store thousands of answers, writers, engineers and a manager | **Two of the nine lines are free and already planned:** analytics (PostHog, from R11) and Search Console with Bing Webmaster Tools (from R12). Storage is a Markdown table. The team is me |

The honest summary: about two thirds of the list is either free or already in my SEO plan. What $144 actually buys is **volume and repetition.** Their cheapest plan runs 50 prompts every week across six engines, about 1,300 answers a month. I'll run 100. For a two-course beta that nobody has heard of, I think 100 is enough to see whether the number is zero.

---

### Reading the Vendor's Pulse

R11 taught me to read a tool's own fine print before trusting its homepage, so I did the same here.

* **The price is real.** $144 a month is on the pricing page, for 50 prompts scanned weekly on six engines. Claude is $30 extra. There's a 14-day trial, and "Checkout asks for a card."
* **Their definitions are useful.** The docs record, for each answer, whether the brand was mentioned or recommended, its position, and the URLs cited. Three different things. I borrowed that.
* **Branded questions don't count.** In their docs, questions that name your brand "are tracked" but don't count toward visibility. That's the smartest idea I took from them. If I ask "What is Memli?" and Memli shows up, I've learned nothing about discovery.
* **Some things aren't stated.** The post says to "compare API answers with the actual consumer apps." The docs I read never say which one Jam itself uses. Not a criticism, just a blank.
* **The homepage numbers are a mock-up.** A chart shows "Review sites 31%, Reddit 22%." It's an illustration of the product, with no source. I'm not quoting it as data.

To be fair to them: the checklist is good, the definitions are clear, and if Memli had revenue and 200 competitors, paying someone to run 1,300 answers a month would make sense. It doesn't, so I'm not.

---

### The Twenty Questions

R12 gave me 14 keywords. This week I turned the same four searchers into prompts. The difference is in how people talk. A keyword is "app like old memrise." A prompt is "I used to love the community mems on old Memrise. Is there an app like that now?" People tell an assistant *why*.

Sixteen are discovery questions, four per searcher. Here's one from each:

| Searcher | A question they'd ask |
| --- | --- |
| The old-Memrise learner | What happened to Memrise's community courses, and what can I use instead? |
| The frustrated Anki user | Is there an app that uses FSRS like Anki but comes with ready-made courses? |
| The method seeker | Do mnemonics really work for learning French vocabulary? |
| The beginner | I'm starting Spanish from zero. Which words should I learn first, and with what? |

The other four name Memli on purpose:

* What is Memli?
* Is Memli free, and does it have a mobile app?
* What is the difference between Memli and Anki?
* Which languages can I learn on Memli?

Those four aren't scored. They're a lie detector. If an assistant says Memli costs $9.99 or has an iPhone app, I want to know, and I want to know which page it got that from.

All twenty are in the plan, each with the page that's supposed to answer it. Every one of those pages was already in the SEO plan. I didn't have to invent a single new page, which felt like a good sign that the two plans agree.

---

### What Actually Works? (The Evidence Is Thin)

I looked for proof, and I want to be upfront about how little there is.

| Source | Who ran it | What it found |
| --- | --- | --- |
| GEO paper (Aggarwal et al., 2024) | Researchers at IIT Delhi and Princeton | Adding quotations, statistics and cited sources raised a page's share of an AI answer by up to about 40%. Keyword stuffing made it worse |
| Pew Research Center (2025) | A nonprofit that sells nothing | With an AI summary on the page, people clicked a normal result 8% of the time, against 15% without one |
| Ahrefs (2025) | A company that sells SEO tools | Mentions of a brand on other websites correlated most with showing up in Google's AI Overviews (0.664). Backlinks were far behind (0.218) |
| Semrush (2025) | A company that sells SEO tools | ChatGPT cited Reddit in close to 60% of answers in August 2025, and about 10% a month later |

Some honest notes on that table:

* **The one real experiment is old.** The GEO paper tested a simulated engine built on GPT-3.5. That's about two years ago, which in this field is a long time. I'm using its direction and not its numbers.
* **The Pew number is the one that scared me.** Clicks cut roughly in half. And only 1% of visits clicked a link inside the summary. If the answer doesn't name Memli, the learner probably never sees Memli.
* **Ahrefs says so itself:** "correlation ≠ causation," and every factor was "moderate to very weak."
* **The Semrush number is my favorite, for a strange reason.** Reddit went from 60% to 10% in a month, and Semrush's own article says the data "doesn't tell us exactly why." Nobody outside these companies knows how the answers get picked, and it can change in a month. Anyone who promises a ranking in an AI answer is guessing.

What I took from it is modest. Put sources and real numbers in the pages. Don't stuff keywords. Care about what other sites say. That's also just good writing, and R12 and R13 already planned it.

---

### Cloudflare's Search for Agents

On November 25, Cloudflare announced that any site can get a search endpoint for AI agents "with one toggle." Turn it on, and Cloudflare indexes your site and answers at `/.well-known/search?q=your+question`. What comes back is pieces of your own pages as Markdown, "not a generated answer."

I had one question going in: is it on the free plan? I assumed it wouldn't be.

| My question | The answer |
| --- | --- |
| Is it on the free plan? | Yes. "Available in beta on all plans." Free gets 1,000 semantic and 1,000 full-text queries a month |
| Do I need the $5 Workers plan? | No |
| So can I turn it on today? | **No.** "Your domain must be onboarded to your Cloudflare account." Memli lives on a `workers.dev` address, which isn't a domain I own |
| Can it read a JavaScript app? | Maybe. The crawler has a "Rendered sites" mode that uses a headless browser. Which mode the toggle picks isn't stated |
| How does an agent find it? | Cloudflare adds meta tags to the page (`agent:endpoint` and three more) |
| Which agents look for those tags? | Not stated |
| Is `/.well-known/search` a standard? | Not stated |

So I had the wrong worry. **The plan isn't what blocks it. The domain is.** That's the same answer I got for Search Console's Domain property in R12 and for printed cards in R13. The domain in [#175](https://github.com/hereisphil/2606-WDV349-CantuPhillip/issues/175) keeps turning out to be the first real purchase.

I also checked the neighbors. Markdown for Agents, which serves any page as Markdown, needs the Pro plan, and it works by converting the HTML you already serve. Mine is empty, so it would convert nothing. AI Crawl Control, which shows which AI bots visit, is on every plan, but it needs a domain too.

My decision: turn Search for Agents on the week Memli has a domain. It's free, it's my own host, and it's a bet I can measure. But it is a bet. Nothing I read says which agents actually call it yet.

One caution I wrote into the plan: the endpoint is public, and the docs don't mention a rate limit. On the free plan the worst case is running out of queries. On a paid plan, extra queries are billed. I want that answered before I upgrade.

---

### How Will I Measure It?

| Question | Tool | Cost |
| --- | --- | --- |
| Is Memli mentioned, cited or recommended? | 20 questions on 5 assistants, by hand, once a month. A table with one row per answer | $0, about 2 hours |
| Does Copilot cite my pages? | Bing Webmaster Tools, AI Performance report | $0 |
| Does Google's AI show my pages? | Search Console | $0 |
| Does anyone arrive from an assistant? | PostHog referrers (the R11 plan) | $0 |
| Which AI bots visit? | A count in my own Worker, then Cloudflare's AI Crawl Control | $0 |

Two details I liked:

* **R11 already handles ChatGPT.** OpenAI says ChatGPT adds `utm_source=chatgpt.com` to the links it gives people. In R11, I decided to scrub every address down to just its `utm_` tags to protect invite codes. So the one tag I need survives, by accident.
* **Google gave me two answers.** Its new guide names a "Generative AI performance report" in Search Console. Its older page says AI traffic is counted inside the normal report. Both pages are live. It's the Fiverr fee from R13 again, and the fix is the same: I'll see which one I get.

The rule I set for the monthly run is that **one run proves nothing.** The same question can get a different answer an hour later. So I'm looking at three months or more, and not celebrating or panicking over one.

My targets are small on purpose. First, get the baseline, which I expect to be zero. Then: "What is Memli?" answered correctly on three of five assistants a month after the domain is live, and a mention for two of the sixteen discovery questions within ninety days. Being *recommended* isn't even a target yet. While sign-up needs an invite code, the correct answer about Memli is "it's in an invite-only beta."

---

### Where This Leaves Me

- [x] Research AEO from the engines' own documentation, not only from vendors
- [x] Go through a full-size checklist and decide what survives at $0
- [x] Write the 20 questions, each with the page that answers it
- [x] Find out whether Cloudflare's Search for Agents is on the free plan (it is, and that wasn't the catch)
- [x] Measure what an AI agent gets from production today
- [x] Write the plan: [`dev/lingoblack/docs/aeo.md`](../../dev/lingoblack/docs/aeo.md)
- [x] File the work: [#214](https://github.com/hereisphil/2606-WDV349-CantuPhillip/issues/214)
- [ ] Run the baseline: 100 answers, by hand
- [ ] Fix my own README (see below)
- [ ] After the SEO work ships: the facts table, the bot count, and the domain

Three things in the way:

* **Everything R12 named.** The empty first response, the domain, the invite-only sign-up. AEO inherits all three.
* **The name.** If "Memli" already means something else, an assistant will describe that something else, confidently. I still haven't checked.
* **My own README.** This is the one I didn't expect. The checklist says to check GitHub for outdated information. My repository is public, and its first paragraph says learners "write and share their own mnemonics." They can't yet. That feature is [#187](https://github.com/hereisphil/2606-WDV349-CantuPhillip/issues/187). In R12 I caught my landing page claiming things that weren't true. I never thought to check the README, because I didn't think of it as marketing. To a crawler, it's just another page about Memli.

A few things worth sharing with the class:

* Try `curl -A "GPTBot" https://your-site.com/` to see what an AI crawler gets from your capstone. Mine is in the next section.
* [Google's AI optimization guide](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide) has a mythbusting section. Read it before anyone sells you an `llms.txt` file.
* [Bing Webmaster Tools](https://blogs.bing.com/webmaster/February-2026/Introducing-AI-Performance-in-Bing-Webmaster-Tools-Public-Preview) shows which phrases Copilot searched when it cited you. I haven't seen that anywhere else for free.
* The [GEO paper](https://arxiv.org/abs/2311.09735) is the one piece of AEO research I found that isn't selling anything.

---

#### Reference Links

**What Started This**<br />[Cloudflare: Search for Agents changelog](https://developers.cloudflare.com/changelog/post/2026-11-25-search-for-agents/) · [Jam's checklist post](https://x.com/spreadjam/status/2126441489412808894)

**Google**<br />[Optimizing your website for generative AI features](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide) · [AI features and your website](https://developers.google.com/search/docs/appearance/ai-features) · [Google's common crawlers](https://developers.google.com/search/docs/crawling-indexing/google-common-crawlers)

**The Other Engines**<br />[OpenAI's crawlers](https://developers.openai.com/api/docs/bots) · [Anthropic's crawlers](https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler) · [Perplexity's crawlers](https://docs.perplexity.ai/guides/bots) · [Anthropic's subprocessor list](https://trust.anthropic.com/subprocessors) · [AI Performance in Bing Webmaster Tools](https://blogs.bing.com/webmaster/February-2026/Introducing-AI-Performance-in-Bing-Webmaster-Tools-Public-Preview) · [OpenAI publishers and developers FAQ](https://help.openai.com/en/articles/12627856-publishers-and-developers-faq)

**Cloudflare**<br />[Search for Agents blog post](https://blog.cloudflare.com/search-for-agents) · [How-to](https://developers.cloudflare.com/ai-search/how-to/search-for-agents/) · [AI Search limits and pricing](https://developers.cloudflare.com/ai-search/platform/limits-pricing/) · [Website data source](https://developers.cloudflare.com/ai-search/configuration/data-source/website/) · [Markdown for Agents](https://developers.cloudflare.com/fundamentals/reference/markdown-for-agents/) · [AI Crawl Control](https://developers.cloudflare.com/ai-crawl-control/)

**The Evidence**<br />[GEO: Generative Engine Optimization (Aggarwal et al.)](https://arxiv.org/abs/2311.09735) · [Pew Research Center on AI summaries and clicks](https://www.pewresearch.org/short-reads/2025/07/22/google-users-are-less-likely-to-click-on-links-when-an-ai-summary-appears-in-the-results/) · [Ahrefs: AI Overview brand visibility factors](https://ahrefs.com/blog/ai-overview-brand-correlation/) · [Semrush: the most-cited domains in AI](https://www.semrush.com/blog/most-cited-domains-ai/)

**The Vendor**<br />[Jam](https://www.spreadjam.com/) · [Pricing](https://www.spreadjam.com/pricing) · [Docs](https://docs.spreadjam.com/) · [Concepts](https://docs.spreadjam.com/get-started/concepts.md) · [Plans and credits](https://docs.spreadjam.com/billing/plans-and-credits.md)

**Memli Internal Documentation**<br />[AEO plan](../../dev/lingoblack/docs/aeo.md) · [SEO plan](../../dev/lingoblack/docs/seo.md) · [Marketing plan](../../dev/lingoblack/docs/marketing.md) · [Analytics plan](../../dev/lingoblack/docs/analytics.md) · [Project Proposal](../ProjectProposal.md) · [R11: Analytics](./R11-Notes.md) · [R12: SEO](./R12-Notes.md) · [R13: Marketing](./R13-Notes.md)

---

## Personal Research: What Does an Agent Get When It Asks My Site a Question?

In R12 I asked my own site for a file and read what came back. That turned out to be the most useful thing I did that week, so I did it again, this time pretending to be an AI.

### 1. Ten Bots, One Answer

`curl` lets you set the name a request announces itself with. I asked for Memli's home page as ten different crawlers. Production, Nov 28:

| I said I was | I got |
| --- | --- |
| GPTBot, OAI-SearchBot, ChatGPT-User (OpenAI) | 200 OK, 4,249 bytes |
| ClaudeBot, Claude-SearchBot, Claude-User (Anthropic) | 200 OK, the same 4,249 bytes |
| PerplexityBot, Perplexity-User | 200 OK, the same 4,249 bytes |
| Googlebot, bingbot | 200 OK, the same 4,249 bytes |

The good news is that nothing blocks them. Some sites and some hosts turn AI crawlers away, and Memli doesn't.

The bad news is the same 4,249 bytes from R12. I stripped out the tags to see what words are actually in it. There aren't any. The title says "Memli" and the body is empty until JavaScript runs.

### 2. Then I Asked It a Question

Cloudflare's new feature puts a search endpoint at `/.well-known/search`. I don't have it turned on, but I wanted to see what an agent would get if it tried.

| I asked for | I got |
| --- | --- |
| `/.well-known/search?q=how+do+I+remember+spanish+words` | 200 OK, the same 4,249 bytes, as HTML |
| `/llms.txt` | 200 OK, the same 4,249 bytes, as HTML |
| `/` and asked for Markdown instead of HTML | 200 OK, the same 4,249 bytes, as HTML |

So an agent that asks my site how to remember Spanish words gets a polite "200 OK, everything is fine" and an empty app. It's the soft 404 from R12, in a new place.

### 3. The One Thing That Answered

There was one exception.

| I asked for | I got |
| --- | --- |
| `/api/catalog` | 200 OK, 486 bytes of JSON: both courses, their descriptions and their word counts |

The most machine-readable thing on my whole site is an API route I built for my own front end. It has more real information in 486 bytes than the home page has in 4,249. I'm not going to point crawlers at it, but it made the problem obvious. The facts exist. They're just not in the page.

### 4. Three Kinds of Bot

I'd been saying "AI crawlers" like they were one thing. Each company runs up to three, and they follow different rules.

| Kind | What it does | Examples | Obeys `robots.txt`? |
| --- | --- | --- | --- |
| Training | Collects pages to train the model | GPTBot, ClaudeBot | Yes |
| Search | Builds the index that answers come from | OAI-SearchBot, Claude-SearchBot, PerplexityBot | Yes |
| User request | Fetches one page because a person just asked about it | ChatGPT-User, Claude-User, Perplexity-User | Not always |

That last column surprised me. Perplexity says its user-request fetcher "generally ignores robots.txt rules," since a person asked for the page. OpenAI says the rules "may not apply" to ChatGPT-User.

Two things follow from that:

* **Blocking training doesn't block search.** OpenAI says each setting "is independent of the others." A site can say no to GPTBot and still appear in ChatGPT's answers.
* **`robots.txt` is not a lock.** I already knew that from R12, where I learned it controls crawling and not indexing. This is a second reason. Memli's signed-in pages are private because of the sign-in, and not because of a text file asking nicely.

### 5. The Thing Nobody Says

I mentioned this above. I looked on all three crawler pages for one sentence about JavaScript and found none. The only evidence is the 2024 study from R12, which watched the bots and found they didn't run it.

Then I realized my own plan can answer it. A course page only shows its words after JavaScript calls `/api/catalog`. So if a bot asks for a course page and then, a moment later, asks for `/api/catalog`, it ran my JavaScript. If it never does, it didn't. Once my Worker is counting bot visits, I'll have my own data on a question the companies don't answer.

### 6. Should I Let Them Train on Memli?

R12 left this open. Here's where I landed, though it's still my call to make later.

The case for blocking is that a model might use my course content and give me no credit. The case for allowing is that what a model says *without* searching comes from its training. A product that isn't in there doesn't exist to it. My course content is already licensed CC BY 4.0, which lets people reuse it. And Memli is new. Right now, being unknown is a bigger problem than being copied.

So I'm leaning toward allowing all of them. I'd feel differently if Memli had ten thousand mnemonics written by learners. Then it would be their work too, and their decision as much as mine.

### 7. What I'm Doing About It

Smallest first, like last week:

1. **Now:** ask the five assistants my 20 questions and write down what they say. Fix the README.
2. **With the SEO work:** one "at a glance" table of facts on the About page, in real text. Price, platforms, courses, and a row for what isn't built yet.
3. **When the Worker handles page requests:** count which AI bots visit, and whether anything asks for `/llms.txt` or `/.well-known/search`. That tells me if either is worth building before I build it.
4. **When the domain exists:** turn on Search for Agents and AI Crawl Control. Both free.
5. **Later:** real HTML for the public pages ([#178](https://github.com/hereisphil/2606-WDV349-CantuPhillip/issues/178)). This is still the fix that matters most, and now it has a third reason behind it.

### Reference Links

**The Crawlers**<br />[OpenAI's crawlers](https://developers.openai.com/api/docs/bots) · [Anthropic's crawlers](https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler) · [Perplexity's crawlers](https://docs.perplexity.ai/guides/bots) · [Google's common crawlers](https://developers.google.com/search/docs/crawling-indexing/google-common-crawlers) · [The rise of the AI crawler (Vercel and MERJ)](https://vercel.com/blog/the-rise-of-the-ai-crawler)

**Cloudflare**<br />[Search for Agents how-to](https://developers.cloudflare.com/ai-search/how-to/search-for-agents/) · [Single-page application routing](https://developers.cloudflare.com/workers/static-assets/routing/single-page-application/) · [AI crawler and agent access policies](https://developers.cloudflare.com/bots/additional-configurations/block-ai-bots/)

**My Earlier Research**<br />[R12: SEO](./R12-Notes.md) · [R11: Analytics](./R11-Notes.md)

**Note:**<br />The thing that stuck with me this week is that an answer engine doesn't have a first page. With search, I could aim for position eight and still be on the screen. With an answer, Memli is either in the paragraph or it isn't, and nobody can tell me how the paragraph gets written. That sounded like a reason to buy a tool. It turned out to be a reason to do the boring things well: say the same true facts everywhere, including in a README I'd forgotten was public, and then go ask the question myself and read what comes back.
