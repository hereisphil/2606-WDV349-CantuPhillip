# Rebranding: Memli becomes LingoBlack

**Related:** [roadmap.md](../roadmap.md) · [seo.md](../seo.md) · [aeo.md](../aeo.md) · [marketing.md](../marketing.md) · [architecture.md](../architecture.md) · issue #215 · issue #175

**Status:** decided 2026-11-28, and the domain was bought the same day. **Live since 2026-11-29:** https://lingoblack.com serves production, staging moved to its new address, and both old `memli` addresses redirect (#215). Left: telling the beta learners, the off-site work in Stage 6, Klopo's art, and deleting the old Workers and databases after 2026-12-29.

The product's name changes from Memli to **LingoBlack**. Its mascot is **Klopodo**, "Klopo" for short, a blacksmith. This folder holds the research behind that choice, the decision itself, and the plan to carry it through the app, the code, Cloudflare and the docs.

On the `215-branding-lingoblack_rebrand` branch, everything a learner sees says LingoBlack. The code's internal names, the Cloudflare Workers and the addresses still say Memli until Stages 4 and 5, and the live beta keeps the old name until this work is deployed.

---

## At a glance

| Question | Answer |
| --- | --- |
| Product name | **LingoBlack**. One word, capital L and capital B. Short form "LB" |
| What "Black" means | The black diamond: the sign for an expert run on a ski trail. Green is the easy run |
| The mark | A black diamond, drawn and in the app. The identity is documented in [`docs/designs/identity/`](../../../../docs/designs/identity/README.md) |
| Mascot | **Klopodo**, "Klopo". A blacksmith. *Klopodo* is Esperanto for effort |
| Easter egg | Zamenhof's proverb "Forĝu feron dum ĝi estas varmega": forge the iron while it is hot |
| Who it is for | Serious learners who accept that recall is hard work. The name sets the standard, Klopo makes it welcoming |
| Names dropped | Mnemno (2026), Memli, FluentVine (planned, never used), and the runners-up IronLingo and Klopodo as the product name |
| Domain | `lingoblack.com`, bought 2026-11-28 through Cloudflare Registrar |
| Checked 2026-11-28 | No trademark for LINGOBLACK or KLOPODO in classes 9 and 41. A South African musician performs as Lingo Black, and @LingoBlack is taken on X ([decision.md](./decision.md)) |
| Handle | `lingoblackapp`, on every network |
| Still open | The read-aloud test |
| Cost | The domain, 11.17 USD a year. Everything else is 0 USD |

---

## The documents

| Doc | What it holds |
| --- | --- |
| [research.md](./research.md) | How more than 1,000 names were screened, what search engines return for the finalists, whether "lingo" hurts SEO or AEO, the names from other languages, and every source |
| [decision.md](./decision.md) | The decision record: the name, the mascot, the proverb, how each is written and said, what was rejected, the risks accepted, and what is still open |
| [plan.md](./plan.md) | Everything named Memli today, the owner's decisions on the open questions, the six stages from trademark check to old Workers deleted, the cutover steps and how to roll back |

---

## Reading order

1. **Deciding or explaining the name:** [decision.md](./decision.md), then [research.md](./research.md) for the evidence.
2. **Doing the work:** [plan.md](./plan.md), then the stage's tasks in #215.
3. **Writing copy or drawing anything:** the naming rules and the mascot rules in [decision.md](./decision.md).
