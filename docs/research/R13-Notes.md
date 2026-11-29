# Project & Portfolio

* **Research Notes**
* **Phillip Cantu**
* **Assignment Due Date:  Nov 29, 2026**

## Main Topic - Marketing: Getting the Word Out When I'm Not a Marketer

The last two weeks were about being ready for visitors. `R11-Notes.md` picked a way to count them. `R12-Notes.md` worked out how a search engine would find Memli. Both of those wait for people to show up. This week's question is the active one: _how do I go and get them?_

I'll say the uncomfortable part first. **I'm a developer, not a marketer.** I can tell you why my Worker returns 4,249 bytes for every address. I can't tell you from experience what makes a post travel. So this week I researched two things side by side: the marketing itself, and how to hire someone who knows it better than I do.

Same deal as the last two weeks: **nothing has started.** The assignment is the research and a written plan. The plan lives in [`dev/lingoblack/docs/marketing.md`](../../dev/lingoblack/docs/marketing.md) and the work is filed as [#213](https://github.com/hereisphil/2606-WDV349-CantuPhillip/issues/213).

---

### Who Am I Trying to Reach?

Two groups, and it took me a while to admit the second one.

**Learners.** The [Project Proposal](../ProjectProposal.md) is specific: motivated adult language learners, polyglots and exam students, 18 to 35, tech-literate, a lot of them in tech or international business. The persona, Alex, is a 26 year old junior software engineer who misses old Memrise and finds Anki "complicated and boring."

**Developers and employers.** Memli is also my capstone. The people who care about that side don't want a vocabulary app. They want to see how one person planned, built, secured and shipped one. The assignment calls this the "preferred employer type," and for me that's teams building with TypeScript, React and edge platforms like Cloudflare Workers.

The nice part is how much these overlap. Alex is a developer. When I write about how Memli is built, I'm talking to the second group directly and the first group by accident.

---

### What the Assigned Reading Says

The Forbes article (Pozin, 2012) lists ten ways to market a website. I ran each one through Memli's real situation:

| Pozin's method | For Memli? | Why |
| --- | --- | --- |
| SEO | Yes | Already planned in R12 |
| Blogging and guest posts | Yes | The guides from the SEO plan, plus technical posts |
| Pay-per-click ads | No | $0 budget |
| Retargeting | No, ever | It follows visitors with a tracking cookie. R11 ruled that out |
| Facebook ads | No | $0, and not my platform |
| YouTube videos | Later | Powerful, and the most work to do well |
| Email marketing | Later | Needs an email service and a domain |
| Word of mouth in forums | Yes | Carefully. More on Reddit below |
| Social media | Yes | The core of the plan |
| PR | Later | Nothing to announce while sign-up is invite-only |

Half the list costs money, and one item breaks my own privacy policy. That isn't a knock on the article. It's fourteen years old and it was written for businesses with a budget. The Bluehost piece (Singh, 2026) is closer to my situation. Its low-budget section says to post for free, list the site in free directories, answer questions in niche communities, and add value before sharing a link. That last one became a rule.

---

### My Rules Before Picking a Channel

Same habit as the last two weeks. I wrote these first:

1. **Free to start.** I still haven't spent a dollar on Memli.
2. **Go where the audience already is.** I'm not going to gather learners somewhere new.
3. **Something I'll actually keep doing.** About three and a half hours a week, as one person.
4. **Measurable without a pixel.** Every link gets UTM tags. No tracking scripts from other companies, because R11 promised that.
5. **Honest.** No bought followers. No pretending a paid post isn't one.

I did the research with Claude Code as a research partner again. It read the platforms' own help pages, Pew's survey, the FTC's rules and the vendors' price pages, and where a page didn't say something, or couldn't be opened, the notes say so. That mattered this week, because Fiverr's price pages blocked the lookup. Every Fiverr price below came from a search preview of Fiverr's own pages, and I've marked it as not verified.

---

### Where Is My Audience?

Pew Research Center asked 5,511 US adults in 2026 which platforms they use:

| Platform | All adults | Ages 18 to 29 | Ages 30 to 49 |
| --- | --- | --- | --- |
| YouTube | 84% | 95% | 91% |
| Facebook | 70% | 69% | 78% |
| Instagram | 51% | 79% | 64% |
| LinkedIn | 31% | 41% | 37% |
| Reddit | 25% | 40% | 35% |
| X | 18% | 31% | 20% |

I want to lean on X and LinkedIn. I don't want to lean on Facebook or Instagram. And the first thing this table says is that **my two favorites are at the bottom.** X is the smallest platform on the list, and it dropped from 21% to 18% in a year.

I could have left that out. I'd rather argue with it:

* **Size isn't reach.** One benchmark of brand pages puts the share of followers who see a post at about 3.2% on Instagram and 1.25% on Facebook. I'm holding that number loosely, because the study disagrees with itself in a couple of places. But the direction isn't a secret. Those platforms want businesses to pay.
* **Instagram is a picture channel.** Every post needs a designed image or a video. A mnemonic is a few sentences of text.
* **LinkedIn fits both of my audiences.** 51% of college graduates use it, and it's where an employer looks. LinkedIn's own guidance says Pages that post weekly see twice the engagement. Weekly is something I can do.
* **Rule 3 beats the table.** A channel I post on every week does more than a bigger one I abandon in a month.

What I can't claim is that language learners on X will care about my posts. That's an assumption, and the plan treats it as one to test.

---

### Reddit: The Maybe

Reddit is my least favorite of the three. It's also the one my own documents keep pointing at. The proposal says my audience spends its time on "Reddit, Discord." Its entire primary research plan was one sentence: "I will post on Reddit!" Last week I found learners add "reddit" to their searches because they trust a thread over a top-10 list. And Pew says 40% of 18 to 29 year olds use it.

So "maybe" turned into **"a little, and by the rules."**

* Reddit's own etiquette guide points to a rule of thumb: about one submission in ten can be your own stuff.
* Its spam policy asks businesses to be thoughtful about how often they post, and each community's moderators get the final say.
* Asking for votes gets you banned.

My plan is two helpful comments a week, as a learner. Memli comes up only when it actually answers the question, and when it does, I say I build it. Mostly I'll be reading. The questions people ask there are free research.

And one promise to myself: Reddit gets measured like everything else. If thirty minutes there beats two hours on X, the data wins over my taste.

---

### What Would I Even Post?

This was my real worry. It turned out I already have the material.

| Pillar | Example | For |
| --- | --- | --- |
| Word of the week | One word and its mnemonic story. Memli has 258 of them | Learners |
| Building in public | "Every page on my site answered with the same 4,249 bytes." | Developers, then learners |
| The method | What a mnemonic is. How FSRS decides when a word comes back | Learners |
| Honest comparisons | What old Memrise's mems were. Who should stay on Anki | Learners |

One finding shaped how these get written. X's head of product said in 2025 that links aren't pushed down, they just get less engagement, and outside analyses still report fewer views for posts with links. Either way the lesson is the same: **the post has to be worth reading without a click.** A word of the week is the whole mnemonic, right there. The link sits in my profile.

"Building in public" means sharing the work openly while it happens. I looked for proof that it grows a product and found founder stories, not studies. One article names a real risk: you end up with an audience of other builders instead of customers. For most apps that's a problem. For me, other builders are half the audience.

---

### Offline and Out of the Box

The assignment says not to stay online, and this was the fun part.

* **A handout that teaches a word.** A business card with one word and its mnemonic story on the front, and a QR code on the back. People throw away ads. They might keep a card that just taught them a word. 100 cards cost $14.99 plus $6.99 shipping at Vistaprint. About $22 would be the first money I spend on marketing.
* **Language exchange meetups.** Meetup lists 1,275 language exchange groups worldwide. Mundo Lingo runs free weekly socials in 24 cities. I'd go as a learner, once a month, with cards in my pocket. In one survey, 88% of people said they trust a recommendation from someone they know over any other channel (Nielsen, 2021). That's the argument for showing up in person.
* **Invite codes as the campaign.** Memli is invite-only right now, which sounds like a marketing problem. Gmail launched the same way in 2004, and its invitations ended up selling on eBay. I'm not expecting that. But a code is something I can hand to a person, and if I make codes in labeled batches (one per meetup, one per class), my own database can tell me which batch turned into learners.
* **Class packs.** A one-page email to a language instructor with a batch of codes for one class. The University of Michigan's language resource center publishes a list of vocabulary tools with Quizlet, Memrise and Anki on it. That's one example, not a trend, but it means the door exists.
* **A free Anki deck.** My course content is licensed CC BY 4.0, so I'm allowed to give it away. A Spanish Starter deck on AnkiWeb, mnemonics included, puts Memli's best content inside the app that the "frustrated Anki user" from R12 already has open. Anki's developer has said a deck's description can link to the author's site.
* **A five minute talk.** "How to write a mnemonic that sticks." The Polyglot Gathering lets attendees give lightning talks. Its 2027 dates aren't announced yet.

One trap I'm glad I caught before printing anything: **QR codes come in two kinds.** A static code is just the address drawn as squares. It's free and it works forever. A "dynamic" code sends the scan through the generator's servers first, and when the free trial ends, the code stops working. On a hundred printed cards. So it's static codes only, which also means the address on the card is permanent, which means the cards wait until Memli has a real domain.

---

### The Launch Sites, and Why Most of Them Wait

| Site | What I learned | When |
| --- | --- | --- |
| Show HN | It's for something people can try, ideally with no sign-up in the way | Not while Memli is invite-only |
| Product Hunt | Free, and you launch your own product. "Never ask for upvotes." | After sign-up opens |
| AlternativeTo | Free, but the approval queue is "usually months long" | Submit the week the domain is live |
| BetaList | Every submission is paid now | Skipping it |

That AlternativeTo line answers an open question from last week's SEO plan, and it changed the order of things. A months-long queue means I should get in it early.

---

### What It Costs

| When | What | Cost |
| --- | --- | --- |
| Now | X, LinkedIn, Reddit, meetups, class packs, a volunteer mentor | $0 |
| After the domain | 100 mnemonic cards, shipped | About $22 |
| Before the public launch | One consultation and one plan review by a marketing strategist | About $76 to $377 together |
| Not planned | Ads, X Premium ($8 a month), a social media manager | Later |

The plan can start at $0 and never has to go past about $400. The bigger cost is time, so the plan tracks hours next to dollars.

---

### How Will I Measure It?

| Question | Tool |
| --- | --- |
| Which channel sends visitors? | UTM tags on every link, read in PostHog (the R11 plan) |
| Do those visitors study? | The funnel to `session_completed`, per channel |
| Which channel's sign-ups stay? | Invite batches, counted in my own database |
| Is anyone talking about Memli? | Searches for the name, in Search Console (the R12 plan) |
| Do the cards work? | Scans show up as visits tagged `utm_medium=print` |
| Was it worth it? | A weekly log: hours, dollars, and learners who finished a session |

This is where the three weeks connect. R11 built the counting. R12 made the pages worth landing on. This week is the reason there's anything to count.

It's also why the order matters. **Analytics has to ship before the first campaign.** A post I can't measure is a post I can't learn from. And link previews have to work first too, because right now a Memli link pasted anywhere is a blank card.

The number I'm not chasing is followers. In `R8-Notes.md` I wrote that I wanted real learning metrics "instead of vanity metrics." Same idea here. The target is learners who finish a session, and what each one cost me in hours.

My targets are small on purpose: in the first 90 days of measured posting, 100 visits I can trace to a source, 25 sign-ups, and 10 learners who finish a session. Then keep the channel that earned the most learners per hour.

---

### Where This Leaves Me

- [x] Research marketing methods beyond the assigned reading
- [x] Identify the audience, and admit there are two
- [x] Pick the channels and write down why, including the numbers that argue against me
- [x] Find offline and out-of-the-box methods, with real prices
- [x] Decide how each method gets measured
- [x] Write the plan: [`dev/lingoblack/docs/marketing.md`](../../dev/lingoblack/docs/marketing.md)
- [x] File the work: [#213](https://github.com/hereisphil/2606-WDV349-CantuPhillip/issues/213)
- [ ] Turn the plan into the branded PDF and submit it
- [ ] After approval: decide the brand name, write the first sixteen posts, and ask for a mentor

Three things in the way, named and not hidden:

* **The name.** The roadmap still says Memli might become FluentVine. I can't print cards, claim a handle or make a LinkedIn Page until that's settled.
* **Invite-only sign-up.** Marketing can bring someone to a course page and no further without a code. For now the goal is a small group of real learners, and learning which channel finds them.
* **Me.** Three and a half hours a week is a promise I have to keep. The plan says what gets cut first if I can't.

A few things worth sharing with the class:

* [Pew's social media fact sheet](https://www.pewresearch.org/internet/fact-sheet/social-media/) tells you who actually uses each platform, by age, income and education. It's free, and it's better than anyone's guess.
* [SCORE](https://www.score.org/) gives free mentoring to anyone starting a business in the US, for as long as the business exists.
* [The FTC's endorsement FAQ](https://www.ftc.gov/business-guidance/resources/ftcs-endorsement-guides-what-people-are-asking) is worth ten minutes before you ask a friend to post about your capstone.
* If you print a QR code, make it a static one. Search for a free static generator and skip anything that asks you to start a trial.

---

#### Reference Links

**Assigned Reading**<br />[10 Proven Ways to Market Your Website (Forbes)](https://www.forbes.com/sites/ilyapozin/2012/04/11/10-proven-ways-to-market-your-website/) · [15 Proven Website Promotion Ideas (Bluehost)](https://www.bluehost.com/blog/website-promotion/)

**The Audience**<br />[Americans' Use of Social Media in 2026 (Pew Research Center)](https://www.pewresearch.org/internet/fact-sheet/social-media/) · [Trust in Advertising (Nielsen, 2021)](https://www.nielsen.com/insights/2021/beyond-martech-building-trust-with-consumers-and-engaging-where-sentiment-is-high/) · [Social media reach benchmarks (Socialinsider)](https://www.socialinsider.io/blog/social-media-reach/)

**X, LinkedIn and Reddit**<br />[X Premium](https://help.x.com/en/using-x/x-premium) · [X's authenticity policy](https://help.x.com/en/rules-and-policies/authenticity) · [Nikita Bier on links](https://x.com/nikitabier/status/1980042761819828393) · [LinkedIn Pages best practices](https://business.linkedin.com/marketing-solutions/linkedin-pages/best-practices) · [LinkedIn's Professional Community Policies](https://www.linkedin.com/legal/professional-community-policies) · [Reddiquette](https://support.reddithelp.com/hc/en-us/articles/205926439-Reddiquette) · [Reddit's spam policy](https://support.reddithelp.com/hc/en-us/articles/360043504051-Spam)

**Launch and Listing Sites**<br />[Show HN guidelines](https://news.ycombinator.com/showhn.html) · [How Product Hunt works](https://help.producthunt.com/en/articles/17734306-1-how-product-hunt-works) · [Promoting a Product Hunt launch](https://help.producthunt.com/en/articles/17734384-5-how-to-promote-your-launch-and-what-to-avoid) · [AlternativeTo's FAQ](https://alternativeto.net/faq/) · [BetaList's FAQ](https://betalist.com/faq) · [AnkiWeb shared decks and support links](https://forums.ankiweb.net/t/shared-decks-now-have-a-support-link/85) · [Building in public (Mercury)](https://mercury.com/blog/building-in-public-pros-cons)

**Offline**<br />[Meetup language exchange groups](https://www.meetup.com/topics/language-exchange/) · [Mundo Lingo cities](https://mundolingo.org/cities) · [Polyglot Gathering](https://www.polyglotgathering.com/2026/en/) · [Vistaprint business cards](https://www.vistaprint.com/business-cards/standard) · [QRCode Monkey](https://www.qrcode-monkey.com/) · [What happens to dynamic QR codes after a trial](https://support.qr-code-generator.com/hc/en-us/articles/7665046137613) · [University of Michigan LRC vocabulary tools](https://prod.lsa.umich.edu/lrc/language-learning/vocabulary-tools.html) · [Gmail's invite-only launch (AP, via PBS)](https://www.pbs.org/newshour/nation/20-years-ago-people-thought-googles-gmail-launch-was-an-april-fools-day-joke)

**Memli Internal Documentation**<br />[Marketing plan](../../dev/lingoblack/docs/marketing.md) · [SEO plan](../../dev/lingoblack/docs/seo.md) · [Analytics plan](../../dev/lingoblack/docs/analytics.md) · [Project Proposal](../ProjectProposal.md) · [R8: Metrics, Analysis & Making the Business Case](./R8-Notes.md) · [R11: Analytics](./R11-Notes.md) · [R12: SEO](./R12-Notes.md)

---

## Personal Research: Can I Just Hire Someone?

I value experts. When I don't know how to do something well, my instinct is to find someone who does, and Fiverr and Upwork are right there. So I wanted to know what it really costs, what I'm allowed to buy, and what I should buy first.

**I'm not a lawyer, and this isn't legal advice.** The FTC parts are my reading of the FTC's own pages.

### 1. The Price on the Page Isn't the Price

Both marketplaces add fees on the buyer's side.

| | Upwork | Fiverr |
| --- | --- | --- |
| Fee on top | 5% (3% for eligible US clients paying from a bank account) | 5.5% |
| Extra | A one-time contract fee of $0.99 to $14.99 | $3.50 on orders under $200 |
| How you buy | A conversation, then an hourly or fixed-price contract | A packaged "gig" with a set price |
| Protection | Milestone money is held until the work is submitted and reviewed | Payment releases when you accept the delivery |

### 2. Fiverr Gave Me Two Answers About Its Own Fee

One Fiverr help page says the small-order fee is $3.50 on orders under $200. Another, edited a month later, says $3.00 on orders under $100. Both are live.

It's the same lesson as R11, where a tool's homepage and its privacy policy disagreed. When a company's own pages don't match, I budget for the worse one and check at checkout.

### 3. What a Marketer Costs

Upwork publishes median hourly rates from its own contracts:

| Role | Median rate |
| --- | --- |
| Marketing strategist | $20 to $60 an hour |
| Social media manager | $14 to $35 an hour |
| SEO expert | $15 to $35 an hour |
| Content writer | $15 to $40 an hour |

Fiverr's own cost guides put a marketing strategy project around $144 to $165 and social videos from about $70. Those are the not-verified numbers.

The badges mean something specific. Upwork's "Top Rated" is the top 10% of freelancers with a Job Success Score of 90% or higher. "Top Rated Plus" is the top 3%. "Expert-Vetted" is the top 1%, but that badge is only shown to clients on the paid business plan. "Fiverr Pro" means Fiverr vetted the freelancer itself.

### 4. What I'm Not Allowed to Buy

This is the part I'm most glad I looked up, because the cheapest gigs you'll see are the ones selling followers.

Since October 21, 2024, an FTC rule has made it a violation to buy fake indicators of social media influence, like followers or views from bots, to make a business look bigger than it is. X bans paying anyone to inflate likes, reposts or follows. LinkedIn bans agreeing in advance to like each other's posts. Reddit bans vote manipulation. Fiverr and Upwork both ban those jobs on their own marketplaces.

So it's against the law, against the rules of every platform I'd use, and against the rules of the place I'd buy it. It would also wreck the one number I care about, because a thousand fake followers finish zero study sessions.

### 5. A Paid Post Has to Say So

The FTC's guidance is that someone with a connection to a company should disclose it in the post itself. A line in a profile isn't enough. And the business stays responsible. In the FTC's words: "Your company is ultimately responsible for what others do on your behalf."

That changed what I want to hire for. If I paid a social media manager to post as Memli, every post should be marked. My audience followed old Memrise for jokes written by other learners. A feed of labeled ads is the opposite of that.

So my conclusion: **hire for judgment, not for posting.** An expert reads my plan, tells me what's wrong with it, and teaches me. I keep writing in my own voice.

### 6. The Best Expert Might Be Free

SCORE is a US nonprofit whose volunteer mentors are free for the life of a business. Small Business Development Centers, often hosted by universities, offer no-cost consulting too. A mentor reading my plan costs nothing, and it'll make the paid hour much more useful.

### 7. What I'd Buy, in Order

1. **$0:** a SCORE mentor reads the plan.
2. **About $12 to $47:** a 30 minute paid consultation on Upwork with a strategist who has worked on consumer or education apps.
3. **About $64 to $330:** if the call taught me something, a fixed-price review: critique the plan and write a 30 day content calendar that I post myself. That's 3 to 5 hours at Upwork's median rates, plus fees.
4. **Later, on Fiverr:** one produced thing with a clear spec, like a 30 second demo video.

Upwork for advice, Fiverr for assets. Upwork is built around a conversation, which is what someone who doesn't know marketing needs first. Fiverr is built around a product, which works once I know exactly what to ask for.

Both sites give the same advice about vetting: write the brief before you look at anyone, compare a few people, and start with something small. The question I'm adding to every shortlist is "What would you _not_ do for this product?" Somebody who knows their field has an answer.

The timing matters too. None of this happens until Memli has its domain and analytics, because an expert's first question will be "what do your numbers say," and right now I don't have any.

### Reference Links

**Upwork**<br />[Client Marketplace Fee](https://support.upwork.com/hc/en-us/articles/4660220468499-What-is-the-Client-Marketplace-Fee) · [Contract Initiation Fee](https://support.upwork.com/hc/en-us/articles/26106318334611-What-is-the-Contract-Initiation-Fee-on-Upwork) · [Milestones and fixed-price contracts](https://support.upwork.com/hc/en-us/articles/211063718-How-payments-for-milestones-and-fixed-price-contracts-work) · [Talent badges](https://support.upwork.com/hc/en-us/articles/211063568-Understand-freelancer-talent-badges) · [Consultations](https://support.upwork.com/hc/en-us/articles/4411762251411-How-to-purchase-and-manage-a-consultation-on-Upwork) · [Marketing strategist rates](https://www.upwork.com/hire/marketing-strategists/cost/) · [Social media manager rates](https://www.upwork.com/hire/social-media-managers/cost/) · [SEO expert rates](https://www.upwork.com/hire/seo-experts/cost/) · [Content writer rates](https://www.upwork.com/hire/content-writers/cost/) · [Jobs that aren't allowed](https://support.upwork.com/hc/en-us/articles/1500007578942-What-kind-of-jobs-aren-t-allowed-on-Upwork) · [Scoping a project](https://support.upwork.com/hc/en-us/articles/360048876254-Tips-for-interviewing-freelancers-and-scoping-your-project)

**Fiverr**<br />[Paying for orders](https://help.fiverr.com/hc/en-us/articles/360050216133-Paying-for-orders-extras-or-custom-offers) · [How Fiverr works for clients](https://help.fiverr.com/hc/en-us/articles/360010558038-How-Fiverr-works-for-clients) · [Fiverr Pro](https://help.fiverr.com/hc/en-us/articles/29453001296913-How-to-become-a-Fiverr-Pro-freelancer) · [Community Standards](https://help.fiverr.com/hc/en-us/articles/32242973123985-Our-Community-Standards) · [Marketing strategy cost guide](https://www.fiverr.com/resources/guides/costs/digital-marketer) · [Content creator cost guide](https://www.fiverr.com/resources/guides/costs/content-creator)

**The Rules**<br />[FTC rule on fake reviews and testimonials (16 CFR Part 465)](https://www.govinfo.gov/content/pkg/FR-2024-08-22/html/2024-18519.htm) · [FTC Endorsement Guides: What People Are Asking](https://www.ftc.gov/business-guidance/resources/ftcs-endorsement-guides-what-people-are-asking) · [X's authenticity policy](https://help.x.com/en/rules-and-policies/authenticity) · [LinkedIn's Professional Community Policies](https://www.linkedin.com/legal/professional-community-policies) · [Reddit: Disrupting Communities](https://support.reddithelp.com/hc/en-us/articles/360043066412-Disrupting-Communities)

**Free Help**<br />[SCORE mentoring FAQ](https://www.score.org/score-faqs-business-mentoring-resources-support/) · [America's SBDC](https://americassbdc.org/about-us/)

**My Earlier Research**<br />[R11: Analytics](./R11-Notes.md) · [R12: SEO](./R12-Notes.md)

**Note:**<br />The thing that stuck with me this week is that not being an expert was the most useful fact I had. It made me check Pew before trusting my own taste in platforms, and the table disagreed with me. It made me look up what a freelancer really costs, and what I'm not allowed to buy from one. And it changed what I want from an expert. I don't want someone to be Memli's voice. I want someone to tell me what I'm getting wrong, so that the voice can stay mine.
