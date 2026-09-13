# Content licensing policy

Resolves gap #1 from [15-gap-audit-round-2.md](15-gap-audit-round-2.md). Several game modes fundamentally depend on third-party copyrighted media — "Guess the Song" plays music clips, "Guess the Screenshot"/"Guess the Cover"/"Guess the Face" show game/movie/celebrity imagery ([04-game-modes-catalog.md](04-game-modes-catalog.md), entries 2–6, 9–12). That's harmless on a private LAN at a birthday party; it's a different legal picture the moment [00-assumptions.md §1](00-assumptions.md#1-project-goal) puts the same app on a public, hosted, portfolio-visible domain.

## 1. The actual risk, stated precisely

There is no realistic risk in **playing** a 10-second clip of a copyrighted song for a private group of friends who all know each other — that's just how the party game genre (Jackbox, Kahoot-style trivia nights) has always worked, LAN or not. The risk is specific to **public hosting**: a domain anyone can reach, serving copyrighted audio/images on demand, indexable and screenshot-able, is a meaningfully different exposure than a moderator's laptop at a party. The policy below targets that gap specifically, not gameplay itself.

## 2. Policy

- **Every session is private-by-default and join-by-code-only** — already the stance from [14-appendix-notes.md §2](14-appendix-notes.md#2-content-moderation-for-user-generated-quizzesthemes). This is the first and cheapest mitigation: a hosted session serving a copyrighted clip is not meaningfully different from a private LAN one if nobody outside the invited group can ever reach it. No public quiz directory, no discoverable session list, ever.
- **The demo/showcase content that ships with the hosted portfolio deployment itself (as opposed to content any user later authors) uses only royalty-free or explicitly licensed clips and images.** The portfolio deployment is the one surface guaranteed to be publicly linked (from a CV, a GitHub README) — it is held to a stricter standard than an arbitrary user's private session, precisely because it's the one instance guaranteed to get outside eyes.
- **User-uploaded quiz media is the uploading user's responsibility, stated explicitly in the quiz creator UI at upload time** (a short, plain-language notice — not a wall of legal text) — consistent with how effectively every UGC platform handles this (a Kahoot-style ToS clause), scaled down to what a small portfolio project actually needs: one sentence, not a legal department.
- **No content is ever transcoded, cached long-term, or re-served outside the session that uploaded it.** Media referenced by `QUESTION.mediaRefs` ([06-data-model.md](06-data-model.md)) is treated as ephemeral to that quiz's lifetime — this keeps the hosted deployment from becoming an unintentional general-purpose media host, which is a materially worse position to be in than "a private party game that happens to reference an external clip."
- **A takedown path exists even without a public gallery to police**: since sessions are join-by-code, the practical remedy for any complaint is simply deleting the offending `Quiz`/`Theme` row — already possible via ordinary data deletion, no special mechanism needed.

## 3. What this deliberately does not solve

This is not legal advice, and no architecture document can substitute for it — if the hosted deployment ever grows beyond a personal portfolio project (real user growth, ad revenue, a public gallery), a proper legal review is the correct next step, not a longer version of this document. The policy above is scoped to "keep a personal portfolio project's risk proportionate to what it actually is," nothing more.
