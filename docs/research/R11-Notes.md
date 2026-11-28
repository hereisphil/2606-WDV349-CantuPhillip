# Project & Portfolio

* **Research Notes**
* **Phillip Cantu**
* **Assignment Due Date:  Nov 30, 2026**

## Main Topic - Analytics: Picking a Tool Without a Cookie Banner

Last week in `R10-Notes.md`, the beta went live. Memli has real sign-in, a public course catalog, and a production URL. Which means I now have a brand-new problem: I have no idea if anyone visits it. I can see accounts in the database, but I can't see the people who opened the landing page, looked around, and left.

There's a funny callback here. Back in `R8-Notes.md` I wrote that I wanted to track real learning metrics "instead of vanity metrics like total page views." I still believe that. But R8 was answering _does Memli work for a learner?_ This week's question is different: _do learners find Memli in the first place?_ And for that question, page views and traffic sources are exactly the thing.

I want to be honest about where this sits. **Nothing is tracking anything yet.** The assignment this week is the research and a written plan, and the integration happens after it's approved. The plan lives in [`dev/lingoblack/docs/analytics.md`](../../dev/lingoblack/docs/analytics.md) and the work is filed as [#211](https://github.com/hereisphil/2606-WDV349-CantuPhillip/issues/211). These notes are the research that got me there, including the part where my first pick was wrong for me.

---

### What I Actually Need to Measure

The [Project Proposal](../ProjectProposal.md) says Memli is for motivated, independent adult language learners, polyglots, and exam students, roughly 18 to 35. So the marketing question is whether the people who show up look like that, and whether they do the one thing that matters: start studying.

I wrote it as a funnel, because each step is a place someone can quit:

| Stage | The question | What answers it |
| --- | --- | --- |
| Reach | How many people visit, and from where? | Visitors, referrers, campaign tags, device |
| Interest | Which courses pull people in? | Views of `/courses` and each course page |
| Intent | Who decides to try it? | Views of `/signup`, clicks on the main buttons |
| Conversion | Who makes an account? | A `signup_completed` event |
| Activation | Who studies at least once? | `session_started` and `session_completed` events |
| Retention | Who comes back? | **My own database**, not an analytics tool |

That last row surprised me, and I'll explain it further down. The short version: Memli already saves every review with a timestamp, so "did this learner come back on day 7" is a query I can already run.

---

### My Rules Before Looking at Any Tool

I wrote these down first so I wouldn't just pick whatever had the nicest homepage:

1. **No cookie banner, if at all possible.** Memli's whole Privacy Policy is written in plain language and promises "We do not use cookies from other companies." A consent popup on the first visit would undo that.
2. **It has to fit my stack.** Vite, React 19, TanStack Router, all served from a Cloudflare Worker.
3. **Well maintained.** I don't want to depend on something a solo dev abandoned in 2023.
4. **Usable from React Native later.** The mobile app is Phase 4 on the roadmap, and I'd rather not pick twice.
5. **Helps with SEO, if it can.** Knowing analytics and SEO are two separate jobs.

There was a sixth rule I didn't know I had until the end: **free.** More on that below.

I did this comparison with Claude Code as a research partner. It read each tool's pricing page, docs, and privacy policy, and where a page didn't say something, the notes said "not stated" instead of guessing. That mattered, because a couple of these tools say one thing on the homepage and another in the fine print.

---

### What Tools Are Available?

A lot more than I expected. They fall into a few groups:

| Group | Tools | The trade |
| --- | --- | --- |
| The default | Google Analytics 4 | Free and powerful. Sets cookies, so it needs a banner |
| Privacy-first, paid | Plausible, Fathom, Simple Analytics | No cookies, tiny scripts, simple dashboards. Cost money |
| Free and open source | PostHog, Umami, GoatCounter | No cookies (PostHog needs a setting). Free tiers that are actually usable |
| From your host | Cloudflare Web Analytics, Vercel Web Analytics | Free and already there. Very basic |
| Mobile-first | Aptabase | Built for apps. Its own site recommends Plausible for websites |
| Small indie tools | TinyAnalytics, Lite Analytics, MicroAnalytics, Analytic Accelerator | Cheap or free. Maintenance is the question |

Here's how the serious ones compared on my rules:

| Tool | No banner | Cost | React Native | Search Console | What ruled it in or out |
| --- | --- | --- | --- | --- | --- |
| Google Analytics 4 | No | Free | Through Firebase | Yes | `_ga` cookies that last 2 years |
| Plausible | Yes | $9/mo for 10k pageviews, no free plan | No SDK, but a documented events API | Built in | The best fit on everything except price |
| Fathom | Yes | $15/mo, no free plan | Not stated | Built in | Costs more than Plausible and is closed source |
| PostHog | Yes, in cookieless mode | Free to 1M events a month | Official Expo SDK | As a data source you connect | **Picked** |
| Umami | Yes | Free to 100k events a month | Not stated | No | Solid, but nothing for mobile |
| GoatCounter | Yes | Free | HTTP API only | No | One maintainer, and route changes are manual |
| Cloudflare Web Analytics | Yes | Free | No | No | No custom events, so it can't count a sign-up |

---

### Is Google Analytics the Best Tool for Memli?

No, and it wasn't close. But I want to give the real reasons instead of just saying "privacy."

* **It sets cookies.** Google's own help page lists them: `_ga` to tell users apart and `_ga_<container-id>` to keep the session, both lasting 2 years by default. In the EU, cookies that aren't strictly necessary need consent first, and that's the banner. Rule 1, gone.
* **It would make my Privacy Policy a lie.** The policy says we don't use cookies from other companies. I'd have to rewrite the promise to fit the tool, which is backwards.
* **Information overload.** The assignment notes call this out, and it's true for me. Memli needs to answer six questions (the funnel above). I need seven events, not an enterprise reporting suite.
* **Who gets the data.** With Google Analytics, my visitors' behavior goes to an advertising company. Memli doesn't show ads and never will, so there's no upside for me in that trade.

To be fair to it: GA4 is free, it's everywhere, and it's made by the same company as Search Console. If Memli ran paid ads, I'd probably need it. It doesn't, so I don't.

---

### Reading a Tool's Pulse (The Small Ones)

Four of the tools I started with were small indie products, and checking them taught me more than the big names did. Rule 3 ("well maintained") turned out to be something you can actually check:

* **Analytic Accelerator** says "No cookies" on its homepage. Its own privacy policy lists the cookies it uses, and was last updated in March 2023. When the marketing and the policy disagree, I believe the policy.
* **Lite Analytics** has a docs link that loads an empty page, and a footer that still says 2024.
* **MicroAnalytics** has an About page last updated in June 2023, and no changelog I could find.
* **TinyAnalytics** is the opposite problem. It's clearly active and has a generous free plan, but it's brand new, and its events can only come from a browser, which rules out the mobile app.

Compare that to the two finalists: Plausible has been running since 2018 with a team of 11, and its docs were updated the same week I read them. PostHog's main repo has about 41k stars on GitHub, and its JavaScript package was published the day before I checked.

The lesson I'm keeping: **before trusting a privacy tool, read its privacy policy and check its dates.** It takes five minutes and it ruled out half my list.

---

### The Final Two: Plausible vs. PostHog

My first pick was **Plausible**. It's honestly a beautiful product: no cookies by default, a script around 2.6 KB, an official package that tracks route changes on its own, Search Console built into the dashboard, and data hosted in the EU. If you asked me which tool fits Memli best with money out of the picture, it's still Plausible.

Then I had to be honest about the sixth rule. I haven't spent a single dollar on Memli yet. The first dollars are probably going to be the domain name. Plausible has no free plan: after the 30-day trial the dashboard locks, it stops collecting, and the stats are eventually deleted. Starting a tool I'd have to abandon in a month isn't a plan.

So I went back and looked harder at **PostHog**:

| | PostHog (free cloud) | Plausible |
| --- | --- | --- |
| Cost | $0 up to 1M events a month, no card | $9/mo after a 30-day trial |
| No banner | Yes, with `cookieless_mode: "always"` | Yes, by default |
| Script size | About 125 KB gzipped | About 2.6 KB gzipped |
| React Native | Official Expo SDK | You call the events API yourself |
| Funnels | Free | On the $19/mo plan |
| Search Console | A data source you set up | Built in |
| Open source | Yes | Yes |
| Hosting | EU (Frankfurt) | EU |

PostHog won on price and on mobile. But it isn't a free lunch. To skip the banner it has to run in **cookieless mode**, and that mode turns off some of the features PostHog is famous for:

* No session replay and no surveys.
* No tracking one person over time, so no retention charts and no funnels that span more than a day.
* Possibly no country data. The docs say cookieless events don't carry an IP address when they're processed. I'll confirm that on the real project.
* A script almost 50 times heavier than Plausible's, which I'll deal with by loading it after the page is already on screen.

I decided I can live with all of that. In cookieless mode, PostHog is basically "Plausible, but free and heavier," and that's enough to answer the funnel.

#### What about hosting it myself?

The assignment notes mention "locally integrated tools," and both finalists are open source, so I checked. Neither is realistic for me right now. Plausible's self-hosted edition needs Docker, PostgreSQL, and ClickHouse with about 2 GB of RAM. PostHog's wants a 16 GB server and is officially unsupported. Neither one runs on a Cloudflare Worker, so both mean renting a server, which costs more than Plausible's $9.

What open source actually gets me is the right to read the code and the ability to leave. That's still worth something.

And the most "locally integrated" tool turned out to be the one I already have. **Retention comes from Memli's own database.** PostHog can't measure it in cookieless mode because a visitor has no lasting identity. But every review is already saved with its time, so day 1 and day 7 retention are a SQL query, with no third party involved at all.

---

### How the Tool Gets Implemented

The full plan is in [`analytics.md`](../../dev/lingoblack/docs/analytics.md). The short version:

1. **One file knows about PostHog.** A small `analytics.ts` module in the web app is the only place that imports `posthog-js`. Everything else calls its `track()` function. If I ever switch to Plausible, I rewrite that one file and the proxy below.
2. **It loads late.** The script is imported after the first paint, so it never slows down the page a visitor is waiting for.
3. **The browser only talks to Memli.** Events go to a route on my own API, which forwards them to PostHog. The browser never contacts a PostHog address. That keeps my future Content Security Policy simple ([#168](https://github.com/hereisphil/2606-WDV349-CantuPhillip/issues/168)), and ad blockers don't eat the data.
4. **Production only.** The project key is only given to the production build. No key means the module does nothing, so local work, CI, and staging never send a thing.
5. **The Privacy Policy changes in the same commit.** Right now it says "We do not use analytics or tracking tools." That line has to go the moment this ships, and PostHog gets named under "Who else sees it."

---

### How Quickly Is the Data Available?

| Data | How fast |
| --- | --- |
| Visits and events in PostHog | The live view refreshes about every 30 seconds |
| Search queries from Google Search Console | 24 to 36 hours behind, and that's Google's delay, not the tool's |
| Retention from my own database | Right away. It's my data |

For comparison, Plausible's real-time dashboard also updates every 30 seconds, and GoatCounter says a pageview shows up in about 10 seconds. For a weekly check on how a post did, all of them are fast enough.

---

### Do I Need to Customize the Tool?

Yes, quite a bit, and almost all of it is turning things **off**:

* **Cookieless mode on.** Both in the code and in a project setting. If the setting is off, PostHog throws the events away.
* **Autocapture off.** By default PostHog records clicks all over the page. Memli is an app where people type answers, and my Privacy Policy says we don't store what they type. So I'm sending a short list of named events instead.
* **Seven events, on purpose.** Page views, plus `cta_clicked`, `invite_link_opened`, `signup_completed`, `course_added`, `session_started`, and `session_completed`. None of them carry a name, an email, or a user ID.
* **Never identify anyone.** PostHog can tie events to a signed-in user. I'm switching that off completely.
* **Campaign tags.** Every link I share gets `utm_source`, `utm_medium`, and `utm_campaign`, so a post in the class Slack and a post on Reddit show up as different channels.

And the customization I'm most glad I caught before writing any code: **invite codes.** A beta invite link keeps its code in the address (`?invite=...`), and an analytics tool records the address of every page. Without a fix, I'd be shipping every invite code to a third party. So captured addresses get scrubbed down to just the campaign tags before anything leaves the browser, with a test to prove it.

That one wasn't in any tool's setup guide. It only came up because I looked at how my own app uses URLs.

---

### A Quick Word on SEO

I was hoping one tool would cover both. It doesn't, really. Analytics tells me what people do once they arrive. SEO is about whether they can find me at all, and the source of truth for that is Google Search Console, which is free and separate.

Memli's real SEO gaps aren't something an analytics tool can fix either. The public pages are rendered in the browser, and there's no `sitemap.xml` or `robots.txt` yet. That's already its own research issue ([#178](https://github.com/hereisphil/2606-WDV349-CantuPhillip/issues/178)), and Search Console needs a real domain first ([#175](https://github.com/hereisphil/2606-WDV349-CantuPhillip/issues/175)). So SEO is written into the plan as "next," not "now."

---

### Where This Leaves Me

- [x] Research several tools, not just Google Analytics
- [x] Pick one and write down why, including what I'm giving up
- [x] Write the plan: [`dev/lingoblack/docs/analytics.md`](../../dev/lingoblack/docs/analytics.md) (methodology, privacy rules, and implementation)
- [x] File the work: [#211](https://github.com/hereisphil/2606-WDV349-CantuPhillip/issues/211), with 20 tasks
- [ ] Turn the plan into the branded PDF and submit it
- [ ] After approval: build it, update the Privacy Policy, and verify on production

A few things I found that are worth sharing with the class:

* [Bundlephobia](https://bundlephobia.com/) shows what any npm package costs your users in download size. It's how I found out one script was almost 50 times heavier than the other.
* [Plausible's data policy](https://plausible.io/data-policy) is the clearest explanation I've read of how a tool can count visitors without cookies.
* [GDPR.eu's cookie guide](https://gdpr.eu/cookies/) explains which law the cookie banner actually comes from. It isn't the one I thought.

---

#### Reference Links

**Assigned Reading**<br />[It's Time to Ditch Google Analytics (Fast Company)](https://www.fastcompany.com/90300072/its-time-to-ditch-google-analytics)

**Google Analytics**<br />[GA4 cookie usage on websites](https://support.google.com/analytics/answer/11397207)

**PostHog**<br />[Pricing](https://posthog.com/pricing) · [Data collection and cookieless mode](https://posthog.com/docs/privacy/data-collection) · [GDPR compliance](https://posthog.com/docs/privacy/gdpr-compliance) · [React Native SDK](https://posthog.com/docs/libraries/react-native) · [Cloudflare reverse proxy](https://posthog.com/docs/advanced/proxy/cloudflare) · [Self-hosting](https://posthog.com/docs/self-host)

**Plausible**<br />[Data policy](https://plausible.io/data-policy) · [Subscription plans](https://plausible.io/docs/subscription-plans) · [Trial](https://plausible.io/docs/trial) · [Events API](https://plausible.io/docs/events-api) · [Self-hosted Community Edition](https://plausible.io/self-hosted-web-analytics)

**Other Tools I Compared**<br />[Fathom](https://usefathom.com/) · [Umami](https://umami.is/) · [GoatCounter](https://www.goatcounter.com/) · [Cloudflare Web Analytics](https://www.cloudflare.com/web-analytics/) · [Aptabase](https://aptabase.com/) · [Simple Analytics](https://www.simpleanalytics.com/) · [TinyAnalytics](https://tinyanalytics.io/) · [Lite Analytics](https://liteanalytics.com/) · [MicroAnalytics](https://microanalytics.io/) · [Analytic Accelerator](https://analyticaccelerator.com/)

**Privacy & Cookies**<br />[Cookies, the GDPR, and the ePrivacy Directive (GDPR.eu)](https://gdpr.eu/cookies/)

**Memli Internal Documentation**<br />[Analytics plan](../../dev/lingoblack/docs/analytics.md) · [Project Proposal](../ProjectProposal.md) · [R8: Metrics, Analysis & Making the Business Case](./R8-Notes.md) · [R9: Innovation, Compliance & Security](./R9-Notes.md) · [R10: Beta Release, Staging & Clean Code](./R10-Notes.md)

---

## Personal Research: Do I Actually Need a Cookie Banner?

My first rule this week was "no cookie banner," and halfway through the research I realized I didn't actually know what makes a banner required. I just knew I didn't want one. So I went and found out.

**I'm not a lawyer, and this isn't legal advice.** It's my understanding as a developer after reading the sources below.

### 1. The Banner Doesn't Come From the GDPR

I always assumed cookie banners were "a GDPR thing." They mostly aren't. The consent rule comes from an older law, the **ePrivacy Directive** (2002, updated in 2009), which people call the "cookie law." [GDPR.eu](https://gdpr.eu/cookies/) puts it this way: the ePrivacy Directive supplements the GDPR, and in some cases overrides it. The GDPR itself only mentions cookies directly once.

The rule, in plain terms: get the visitor's consent before using any cookie, **except the strictly necessary ones.**

### 2. "Strictly Necessary" Is Why Memli's Sign-In Cookie Is Fine

Memli sets exactly one cookie: the session cookie from Better Auth that keeps you signed in. Without it, the app can't work, which is what "strictly necessary" means. No consent needed, though you still have to tell people about it. The Privacy Policy already does.

An analytics cookie is the opposite. The site works perfectly well without it, so it needs a yes first. That's the whole reason Google Analytics comes with a banner.

### 3. So How Do You Count Visitors Without a Cookie?

This was the part I found genuinely clever. A cookie exists so the tool can recognize "this is the same person as five minutes ago." Cookieless tools get the same answer a different way. Plausible's data policy spells out the recipe:

```text
hash(daily_salt + website_domain + ip_address + user_agent)
```

The server takes things your browser already sends with every request, mixes in a random value (the salt), and scrambles it into an ID. Same visitor, same day, same ID. The raw IP address isn't stored, and the salt is thrown away and replaced every 24 hours, so yesterday's IDs can't be matched to today's. Nothing is ever saved on your device.

PostHog's cookieless mode works the same way in spirit: it counts users with a hash calculated on its servers. Its docs don't say how long a hash lasts, so I'm assuming a day until I can check.

### 4. It's Not Only About Cookies

One thing I noticed: both tools are careful to say they avoid **local storage and session storage** too, not just cookies. PostHog's docs describe cookieless mode as storing nothing in cookies or in local or session storage. Plausible says its script writes nothing to the device. They treat every kind of on-device storage the same way, so I'm doing the same. "Just use localStorage instead of a cookie" isn't a loophole I want to build on.

### 5. What It Costs

The privacy isn't free. A visitor ID that resets every day means:

* **No returning visitors.** Someone who comes back tomorrow looks brand new.
* **No retention, no multi-day funnels.** A person who visits Monday and signs up Wednesday looks like two people.
* **Slightly fuzzy counts.** Two people on the same network with the same browser can look like one.

For Memli that's a trade I'm happy with. The marketing question ("which posts bring people in, and do they sign up?") mostly happens in one visit. And the long-term question ("do learners come back?") is answered by my own review log, which knows exactly who studied when, because those are signed-in learners who agreed to the Terms.

### 6. No Banner Doesn't Mean No Rules

Skipping the banner doesn't mean skipping the GDPR. People still have the right to know what's collected. PostHog's own GDPR page is clear that you still need to inform visitors, and that anything you tie to an identified person is personal data. That's why the plan has "update the Privacy Policy in the same commit" as a hard rule, and why I'm never identifying anyone in analytics.

It also depends on the whole site, not one tool. PostHog's docs say cookieless mode doesn't need a banner "unless something else on your website uses cookies." Memli's only other cookie is the strictly necessary one, so I'm in the clear. Add one marketing pixel someday and that changes.

### Reference Links

**Privacy & Cookies**<br />[Cookies, the GDPR, and the ePrivacy Directive (GDPR.eu)](https://gdpr.eu/cookies/)

**How the Tools Do It**<br />[Plausible data policy](https://plausible.io/data-policy) · [PostHog data collection and cookieless mode](https://posthog.com/docs/privacy/data-collection) · [PostHog GDPR compliance](https://posthog.com/docs/privacy/gdpr-compliance) · [GA4 cookie usage](https://support.google.com/analytics/answer/11397207)

**My Earlier Research**<br />[R9: Innovation, Compliance & Security](./R9-Notes.md)

**Note:**<br />The thing that stuck with me this week is that the best tool and the right tool weren't the same. Plausible is the better fit. PostHog is the one I can actually start with at $0, and keeping it behind one small file means I'm not locked in if that changes. Picking a tool I can afford today, with a clean way out, felt like a more honest decision than picking the nicest one and hoping.
