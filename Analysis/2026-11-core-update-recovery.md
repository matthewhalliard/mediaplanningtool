# mediaplanningtool.com: November 2026 core update recovery plan

Written 2026-11-29. Data: Google Search Console (domain property), URL inspection, live page fetches, git history.

## What happened

| | Oct 31 to Nov 13 | Nov 14 to Nov 27 |
|---|---|---|
| Impressions per day | ~2,900 | ~550 (−80%) |
| Clicks per day | ~11 | ~1 |
| Average position | ~9 | 25, sliding to 46 |

- The drop starts on **Nov 14**. Google announced the November 2026 core update on Nov 10, it took effect around Nov 13–14 and it finished rolling out on Nov 24.
- **Nothing was deployed between Oct 25 and Nov 16.** The last change before the drop was in July. The site didn't cause the drop with a change; Google re-scored what was already there.
- **It isn't a technical problem.** URL inspection on `/`, `/guide` and `/tools/reach-and-frequency-calculator` shows "Submitted and indexed", fetch successful, robots allowed, and Google's canonical matches ours. Every page that lost traffic still returns 200.
- **The whole site was demoted, not one section.** Brand-name searches that the vendor profiles used to rank for on page 1 are gone or pushed down: "akkio", "bluhorn", "optimine", "freewheel strata", "what is gwi", "adobe advertising cloud" (now around position 55). The calculator went from position 5.5 for "reach calculator" to position 57 for "ad frequency calculator". The homepage went from position 19 to 72.

### Pages that lost the most (impressions, 14 days before → 14 days after)

| Page | Before | After |
|---|---|---|
| /guide | 4,065 | not in the top results |
| / (homepage) | 2,882, position 19 | 907, position 72 |
| /gwi | 1,604 | not in the top results |
| /the-trade-desk | 1,461 | not in the top results |
| /tools/reach-and-frequency-calculator | 1,368 (26 clicks, the site's best page) | not in the top results |
| /simulmedia | 1,270, position 3 | not in the top results |
| /guideline | 1,177 | 183 |
| /criteo | 1,045, position 7 | 160, position 25 |

## Why the site was probably demoted

Core updates score whole sites on whether the content seems written to help the reader or to rank and sell. These are the signals Google would have seen on Nov 13:

1. **A vendor-owned "neutral" directory.** Halliard publishes the site, ranks tools including Halliard, and had 14 "X vs Halliard" articles live until Nov 16. Several old articles redirected visitors to halliardmedia.com with tracking tags. This is the classic self-serving "best tools" pattern core updates target.
2. **Unsupported experience claims.** /guide says "Based on hands-on evaluation of 54 platforms" and "written by people who've built and used these tools at Amazon, at agencies". No named author, no bio, no evidence of testing, and "Last updated: April 2026".
3. **Template-built content at scale.** 104 vendor profiles of about 3,500 words each, with the same skeleton on every page (At a glance, Strengths, Drawbacks, "Illustration of what X does... not the product's own screens"). There are also about 150 generated pSEO pages; 76 resource pages were noindexed in July, but the glossary and taxonomy pages are still live.
4. **Inconsistent claims about the site itself.** The homepage says "47+", "40+" and "56 tools". /guide says "54 platforms". The meta description promises "real reviews", but the site has none.
5. **Duplicate metadata.** /guide uses the homepage's meta description and has two identical H1s.

Search Console also shows a lot of long, synthetic prompt-style queries (e.g. `<brand>gwi (gwi.com)</brand> is criticised for...`, `about me: enterprise growth marketing leader... question: ...`). These come from AI-visibility tracking tools, not people, so they inflate impressions on both sides of the drop. They aren't the cause, but they make the "before" baseline look bigger than real demand.

## What was already done on Nov 16–17 (after the drop)

The Nov 16 batch fixed several of the problems above:

- removed the 14 X vs Halliard articles and redirected them to the vendor profiles
- added ownership disclosure (`OwnershipNote`, footer)
- redesigned the site
- rewrote profile titles
- added new alternatives pages and IndexNow submission

**Risk:** this batch also changed titles and layouts across most pages at once. That's fine, but **stop making site-wide changes for now**. A core update recovery is judged over months, and constant churn makes it impossible to tell what helped.

## Recovery plan

### This week (low effort, high signal)

1. **Fix /guide's claims.** Add a named author with a real bio and LinkedIn link. Either describe exactly how tools were evaluated, or remove "hands-on evaluation of 54 platforms" and "at Amazon". Update "Last updated". Give it its own meta description and a single H1.
2. **Make the tool count consistent.** Pick one number, generate it from the data, and use it everywhere: homepage copy, meta description, guide.
3. **Remove "real reviews" from the homepage meta description,** or add real reviews.
4. **Remove the sitewide footer link "Bionic vs. Halliard"** (it points to halliardmedia.com with UTM tags). Keep one clear "About / who publishes this" page instead.
5. **Check the redirected X vs Halliard URLs** in Search Console after the next crawl. They should drop out of the index; if any 404, fix the redirect.

### Next 4–6 weeks (where the recovery comes from)

6. **Make the calculators the flagship.** They're the most genuinely useful pages on the site and the closest to "helpful content". Add worked examples, show the method and its sources, and link to them from the homepage and the guide. Keep the Halliard CTA to one line.
7. **Prune or merge thin profiles.** For each of the 104 profiles, keep it only if it has information beyond the vendor's own site: verified pricing with a source and date, real screenshots or hands-on notes, named customer examples. Merge or noindex the rest. A smaller site where every page is solid beats a large templated one.
8. **Add first-hand evidence to the 15 profiles that had the most traffic** (GWI, The Trade Desk, Simulmedia, Criteo, Guideline, Strata, Comscore, DV360, Amazon DSP, Camphouse, Akkio, Advantage, Keen, MRI-Simmons, Scarborough): real screenshots, pricing sources, dated checks, and a named reviewer.
9. **Review the glossary and taxonomy pSEO pages** the same way as the July resource-page cleanup. Noindex the ones that only define a term with no example.
10. **Break up the template.** Profiles shouldn't all have the same sections in the same order with the same length. Write to what each tool actually needs.

### What to expect

- Core update recoveries usually show up at the **next core update**, not before. December 2026 is the earliest, and early 2027 is more realistic.
- **Track it:** weekly impressions and position for the 15 pages above, and for "reach calculator" / "reach and frequency calculator". Annotate each deploy in PostHog so changes can be matched to movement.

## Not the cause (checked)

- Indexing, robots.txt, canonicals and status codes are all fine.
- The Nov 16 redesign happened after the drop, so it can't have caused it (though it can affect recovery).
- PostHog moving analytics to the Halliard Network project on Nov 16 has no effect on rankings.
