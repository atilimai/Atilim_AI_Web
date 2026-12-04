# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

**Primary: a student deciding whether to join.** They arrive knowing little or nothing
about the society, usually from a link shared in a campus channel or from a search. Their
job is to work out two things quickly: is this a serious place, and is joining worth it.
They are not looking to be sold to; they are looking for evidence.

**Secondary: existing members.** They come for the weekly report, upcoming events, and
project status. Their needs are real but never override the primary user when the two
compete for the same space.

The society draws members from across faculties — law and psychology students are members
alongside engineering — so nothing may assume a technical background as a precondition for
understanding the site.

## Product Purpose

The site is the society's public face and the permanent home of its weekly AI news digest
and of the announcements it sends its members. It exists so that a student who has never
heard of the society can understand what it is and how to join, and so that the digest the
society publishes every week, and what it announces between issues, has somewhere to live
that is not a chat channel.

Success is a student who found the society through this site joining it.

## Positioning

What the society actually does, rather than what it says about itself, is the position: it
finishes projects, it runs events, and it has built the machinery to publish every week.
An admin panel commits to this repository, GitHub Pages publishes the site, and a GitHub
Actions job posts the same issue to Discord exactly once. That machinery is a fact about
the society, not a marketing claim.

**Two issues have been published.** Issue 1, with two items, went out from the panel to the
site and to Discord on 2026-09-23 (commit `87581c9`). Issue 2, dated 2026-10-06 with five
items, followed from the panel on 2026-10-08 (commit `16aa7a0`) and was posted to Discord
once. Before issue 1, `content/haberler.json`
was cleared on 2026-09-09 by team decision. The entries it used to hold were placeholders,
and the issue numbers in them (12, 13, 14) were placeholders too — they were never a count
of anything, and numbering restarted at 1. An earlier version of this file read the highest
number as a total and claimed "fourteen issues exist"; that was wrong, and the mistake is
recorded here so it is not repeated. The opposite mistake happened too: until 2026-10-12
this paragraph still said one issue, days after the second had shipped. The count here has
to move when the archive does. The archive is two issues deep: copy may say the report is
published, but must not imply a longer history than the archive shows.

**Announcements are a second, separate feed.** Since 2026-11-10 the landing page carries a
Duyurular section (between About and the weekly report) and there is an archive page,
`duyurular.html`. The society's president forwards an announcement from WhatsApp to a
bot; the admin panel commits it to `content/duyurular.json` and `images/duyurular/`, text
and photos or video as sent. It is the society's own channel shown in the open, not
editorial content: a card is a date, a time, the text and the media. **There is no
signature on it** — no author name and no number appear on the site, in the data or in the
commits. The source is WhatsApp and the page may say so. The archive is empty on the day
this was written (no announcement has been imported or forwarded yet), so copy must not
imply a history of announcements; the empty state says so plainly. Which announcements the
landing page shows is a decision the admin panel exposes (pin up to three), not something
visitors configure.

## Operating Context

- **There is no standing weekly meeting.** The team discontinued it on 2026-10-01, and
  every reference to it — day, time and room — was removed from the site and from these
  documents the same day. Do not reintroduce a recurring schedule, a meeting room or an
  invitation to a weekly gathering without a new team decision.
- **Events are dated, one-off occasions** — workshops, guest talks, project matchmaking, a
  campus hackathon — and they have fallen on weekends. None were scheduled from 2026-09-28
  to 2026-10-19; on 2026-10-19 the university's student-society showcase day (20 October, Atılım Meydan,
  10:00–16:00, from the university's poster) was added, with three photos of the society's
  stand at last year's showcase. On 2026-11-03 that row and its photos were removed and the
  society's own meet and greet ("Tanışma Toplantısı", Friday 6 November, 18:30, V!be İncek)
  took its place; the copy builds on the invitation in the society's Instagram story poster,
  the mention of this term's projects and hackathon teams, the venue's games area (board
  games, billiards, darts) and the venue itself come from the team,
  and the end time is left out on purpose (none was set). On 2026-11-30 that row was removed
  and the society's AI Masterclass (Friday 4 December, 18:00, lab room L3025) took its place: a
  hands-on workshop on turning AI from something you ask questions into something that does
  work. The copy and programme come from the society's poster and its two WhatsApp
  announcements, the room and the registration form (Google Forms, linked from the row) from
  the second; no end time was given. A past event removes itself (the row's last day is compared with the visitor's
  date) and the one-line "nothing scheduled" footnote returns when the list is empty. Since
  2026-10-19 the weekly report sits above the events on the landing page (team decision).
- **The digest publishes on Tuesdays and covers Tuesday to Tuesday** — each issue gathers
  the AI news from the previous Tuesday up to its own publication day. This is a team
  decision, written onto the site on 2026-10-11 (the `#rapor` intro on the landing page and
  the archive's intro). Issue 1 went out on a Wednesday (2026-09-23); the rule applies from
  issue 2 on. It is the one recurring schedule the site states; it does not license a
  recurring meeting.
- **The join path is `katil.html`** (team decision, 2026-10-12). Every "Topluluğa katıl"
  link — the landing page's nav link and hero button, and the footer on all five other
  pages — goes there. It lists four channels at **equal weight**: the WhatsApp group,
  Instagram (`@atilimai`), LinkedIn and the society's e-mail address. No channel is
  promoted to a primary button; that equality is the decision, not an oversight. This
  closes the 2026-09-10 note that a second join path would come.
- **Theme and language are the visitor's choice** (team decision, 2026-10-13). One control
  in every top bar opens a small panel: language (Türkçe / English) and theme (System / Dark /
  Light). With no saved choice the theme follows the operating system
  (`prefers-color-scheme`) and the language is Turkish. A theme change applies live; a
  language change reloads the page. English covers the interface and the site's own copy, not
  the digest: translating news items would need new contract fields, a panel change and a
  Discord decision, and was left for a separate project.
- **Announcements never go to Discord.** The Actions job runs only when
  `content/haberler.json` changes; `content/duyurular.json` does not trigger it.
- **Discord is not on the site.** The same decision removed every Discord link and every
  sentence saying the digest is posted there. The GitHub Actions job still posts each
  issue to Discord exactly once — that is infrastructure, and site copy does not mention
  it. Everything removed, verbatim, and how to restore it is in `discord.md`. Developer
  comments in the HTML that explain the bot and the permanent `?sira=` scheme stay: they
  render nowhere and they are still true.
- Content is **not authored in this repository**. A separate private admin panel
  (`atilimai/Atilim_AI_Panel`) validates and commits `content/haberler.json`; its WhatsApp
  bot commits `content/duyurular.json`. Editing either file by hand is a last resort.
- The society was founded in autumn 2023 by seven people who did not know each other.

## Capabilities and Constraints

**Locked technical decisions** (recorded in `EKIP.md`, owned by the team lead — treat as
binding):

- **No dependencies and no build step, without exception.** No framework, no package
  manager, no bundler, no CDN script. The site is plain HTML/CSS/JS served directly from
  GitHub Pages. The three.js CDN script that once drove the background particle field was
  removed; the scroll-driven field on the landing page is now raw WebGL written inline in
  `index.html` (see DESIGN.md → Components → The field). Since 2026-10-11 there is no
  third-party font service either: the three faces are served from `fonts/`, subset for
  Turkish (`fonts/README.md`). Font files are assets, not dependencies.
- **Text from the panel is printed with `textContent`, never `innerHTML`.** Panel copy is
  user input; a tag in a news item must render as text, not run as code.
- **Four places share one data contract.** `content/haberler.json` field names are read by
  `index.html`, `haberler.html`, `haber.html`, and `scripts/discord-gonder.js`, and mirrored
  in the panel's `src/lib/site/news.ts`. Renaming a field means changing five files.
  `content/duyurular.json` is a second contract with two readers, `index.html` and
  `duyurular.html` (mirrored in the panel's `src/lib/site/duyuru.ts`); the two copies of its
  renderer must stay identical.
- **The `haber.html?sayi=N&sira=I` URL scheme is permanent.** The Discord bot generates the
  same scheme, so past Discord messages depend on it. Article identity is positional, which
  means reordering an issue's items breaks old links — a known weakness with no id field
  today.
- **`haberler.html` must fetch through `window.fetch` at a URL containing the substring
  `haberler.json`.** The panel's preview takes the page as-is and wraps `window.fetch` to
  serve draft data. Switching to `XMLHttpRequest`, or capturing `fetch` into a local before
  the wrapper installs, silently breaks the panel preview.
- **Storage is never required, and every access to it is guarded.** Since 2026-10-13 all
  six pages read two keys — `atilimai.tema` and `atilimai.dil` — inside a `try` in `<head>`;
  the appearance control writes them, probes storage with a throwaway `atilimai.deneme`, and
  keeps one `sessionStorage` flag (`atilimai.odak`) across a language reload.
  The panel renders `haberler.html` in a `sandbox="allow-scripts"` iframe with an opaque
  origin, where merely touching `localStorage` throws. There the theme still switches for the
  session and the language row of the appearance control is hidden, because a language change
  reloads the page and a reload cannot carry the choice without storage.

**Content limits** enforced by the panel (`LIMITS` in `news.ts`): 25 items per issue, title
200 characters, summary 800, full text 20,000. Layouts must survive the upper bounds — no
fixed heights on cards.

**Publishing:** every push to `main` is published by GitHub Pages. There is no staging
environment. The Discord job runs only when `content/haberler.json` changes and sends each
issue once; a correction to an already-sent issue reaches the site but never Discord.

## Brand Commitments

- Name: **Atılım AI**, the AI society of Atılım University, Ankara.
- The join path is `katil.html`: WhatsApp group, Instagram, LinkedIn and e-mail, at equal
  weight. Discord is not named on the site (see Operating Context).
- Open-source work lives under the `atilimai` GitHub organisation.
- Content is written in Turkish. The interface is Turkish by default and English when the
  visitor chooses it (team decision, 2026-10-13); news items from the panel stay Turkish in
  both, because the contract has no English fields, and the English interface says so where
  the reader meets them. Internal documentation (this file, `DESIGN.md`) is English.
- The society's own framing of itself is deliberately unglamorous — no department
  requirement, no prerequisite. Copy should not inflate it.

## Evidence on Hand

**Real and usable:**
- The `atilimai` GitHub organisation and its public repositories.
- The publishing pipeline itself (`scripts/discord-gonder.js`,
  `.github/workflows/haftalik-rapor.yml`).
- The three `.olcum` figures, supplied by the team on 2026-09-28: 4 completed projects,
  10 completed events, 0 ongoing projects. On 2026-10-17 the team dropped
  `Project1-browsertracker` and the project figure became 3. On 2026-11-03 the team counted
  the 20 October showcase day and the event figure became 11.
- The three project cards in `#projeler`, one per completed project, each linking to its public
  repository. Each takes its copy from the repository's README. Until
  2026-10-05 the fourth card was the publishing pipeline in this repository ("Bülten",
  marked live); the team replaced it with `EEG-Emotion-Models`, and on 2026-10-17 with
  `emg-ninapro-gesture-recognition` (the EEG card had been a mistake). The pipeline is still a fact
  about the society — it is simply no longer presented as a project card.

**Evidence that grows weekly:** the archive in `content/haberler.json`. Issue 1
(2026-09-23, two items) exercised the whole chain end to end — panel commit, Pages, one
Discord post — and issue 2 (2026-10-06, five items) went through the same chain unchanged.
Two issues show the machinery works; the archive becomes the society's strongest evidence
as the weeks after them fill in.

**Not established — must not be fabricated.** Member count is unknown and appears nowhere
on the site.

**Resolved 2026-09-28 — the `[ADET]` placeholders are gone.** From 2026-09-10 the three
`.olcum` figures were visibly marked placeholders by team decision. The team supplied the
real values on 2026-09-28 and they replaced the placeholders together with their styling
(`.olcum b.bekliyor`) and screen-reader label (`.gizli`). If a figure ever needs to be shown
before it is confirmed, it goes back to a visible placeholder, never to a guess.

Two consequences of those figures, both decided by the team on 2026-09-28:

- **Zero ongoing projects.** The `#projeler` cards used to describe two projects with no public
  repository (Kampüs Asistanı, Görü), one of them marked "in development", which the zero
  contradicted. They were replaced by the completed work, and the "0 yürüyen proje" row no
  longer scrolls to `#projeler`, since there is nothing ongoing to show there.
- **Three completed projects, three public repositories** (four until 2026-10-17, when the
  team dropped `Project1-browsertracker`). Each `#projeler` card links to one of
  them. Until 2026-10-05 this file said the fourth had no public repository; the team then
  named it — `atilimai/EEG-Emotion-Models`, corrected on 2026-10-17 to
  `atilimai/emg-ninapro-gesture-recognition`. A repository dialog, opened by the then "4 tamamlanan
  proje" row, listed the same four a second time with star and fork counts from the GitHub
  API. It was removed on 2026-10-06 as a duplicate of the cards, and the row now links to
  `#projeler`.

The 2026-09-10 design review's open question still stands: whether a *count* is the
evidence a student actually wants, or whether three sentences about what happened at the
last event would answer "is this serious?" better.

`.olcum b` has `min-width:56px` rather than a fixed width so a four-digit figure fits.

**Resolved 2026-09-09 — no invented news remains in the repository.** The archive had been
carrying three placeholder issues live, presenting invented news as the society's weekly
digest, which is what Principle 4 forbids. Both halves of that are now gone:

- `content/haberler.json` held an empty `sayilar` array until issue 1 arrived on
  2026-09-23. Both reading surfaces handle that case and show *"Henüz yayımlanmış bir sayı
  yok."* with no layout break, and the Discord job exits with `haberler.json içinde sayı
  yok.` A failed fetch is still treated
  differently and leaves the page as-is, because an unreachable file is not evidence that
  nothing was published.
- `index.html`'s three static example rows in `#feedList` were replaced by the same empty-
  state sentence the script renders, so the no-JS and failed-fetch paths tell the truth too.
  The section keeps its design fallback; it just no longer invents news to fill it.

**How the Discord job decides.** `content/.son-gonderilen` holds the number of the last
issue sent, now `2`. The job skips only when the newest issue's number *equals* that value;
any other number, higher or lower, is sent. This file used to say only issues numbered above
14 would be sent. The script never compared that way, which is why issue 1 posted while the
file held 15. A correction to issue 2 stays silent; issue 3 posts.

## Product Principles

1. **Evidence over persuasion.** The visitor is deciding whether this is a serious place.
   Show the archive, the events, and the working machinery; do not argue.
2. **The way in is the product.** Everything else — the digest, the projects, the site —
   exists around an invitation to join. If a change makes the way in harder to find, it is
   the wrong change.
3. **No prerequisites, on the page as in the society.** The society admits any faculty and
   assumes no background; the site must not gate understanding behind jargon.
4. **Never fabricate a fact to fill a layout.** An empty statistic, an invented member
   count, or a plausible-sounding claim costs more trust than a missing field does.
5. **The pipeline is a promise.** The site is current because publishing is automatic.
   Changes that require someone to remember a manual step break that promise.

## Accessibility & Inclusion

**Target: WCAG 2.1 AA.** Not an external mandate; a standard the team has adopted. Measured
on the shipped pages, not asserted: **zero contrast failures** across the five pages that existed on 2026-10-13 in both
themes and both languages, **zero horizontal overflow** and **zero interactive targets under
44px** (all re-measured 2026-10-13 at 320, 390, 768, 901, 1024, 1151, 1440 and 1970px, with the
feed populated), every text role at least 4.5:1 against every surface in both themes, no heading-level
skips, a skip link and full landmark set on every page with a top bar (`404.html` has no bar,
so nothing precedes its `main`), a mobile menu and an appearance control that close on Escape and return focus, and a **Yeniden dene**
that keeps focus through the retry and hands it to the result. The type floor is
12px. `prefers-reduced-motion` cancels the spatial transitions by name and leaves colour and
opacity feedback intact; the scroll-driven field draws one static frame and its bands
collapse. The Duyurular section and `duyurular.html` (2026-11-10) are not in that
measurement yet; measure them before claiming the numbers still hold.

**Closed 2026-10-11 — news images no longer publish with an empty `alt`** (WCAG 1.1.1,
level A; commit `8015e39`). This file used to list it as the one remaining failure and
expected an alt-text field in the contract. The team did not add a field; it split images
by role instead (the rule for editors is in `EKIP.md`):

- **Cover images** (`gorsel`) stay `alt=""`. They introduce a headline they repeat and
  carry nothing of their own, so they are decorative. Information belongs in the text, not
  on the cover.
- **Inline images** — a full-text block whose first line is a lone URL — take the lines
  under the URL as their caption, and both reading pages print it twice: as the image's
  `alt` and as a visible `figcaption`. All five inline images in the archive carry one
  (measured 2026-10-12).
- **The panel warns and asks; it does not block.** Since `atilimai/Atilim_AI_Panel#3`
  (merged 2026-10-10) a news card shows a warning when an inline image has no caption, and
  since `atilimai/Atilim_AI_Panel#4` (merged 2026-10-12) pressing *Yayımla* with such an image
  opens a strip that names the affected items and offers *Yine de yayımla* or *Vazgeç*. The
  item can still be published, and that image then renders with `alt=""`, so the failure can
  come back one item at a time — but no longer without someone confirming it.

One further weakness, not a WCAG failure:

- **Article permalinks are positional** (`?sira=0`), so a screen-reader user returning to a
  bookmarked article after an issue is reordered lands on a different article with no
  warning.

Three defects found and closed on 2026-09-09, recorded so they are not reintroduced: the
events accordion carried `aria-expanded` on its non-interactive `<li>` instead of the
button, so state was never announced; the mobile menu had no Escape key and no focus return
while the modal had both; and the active-section nav mark was visual only, with no
`aria-current`.

Six more closed on 2026-09-10, in the same spirit:

- The four event rows and the two `.olcum` rows were real buttons whose only cue was a
  hover opacity change — no resting-state indicator, nothing on touch at all. Every event
  description, including the repeated "önkoşul yok, laptop yeterli", sat behind a trigger
  nobody could see.
- With scripts disabled, `.tl .detay` was collapsed by an ungated rule, so four
  `aria-expanded="false"` buttons could never expand and their descriptions were
  permanently unreachable. The collapse now sits behind the `.js` gate.
- The `.olcum` button that opened the repository dialog had no `aria-haspopup="dialog"`.
- The dialog did not lock background scroll; the fix compensated for the scrollbar width so
  nothing shifted. The dialog itself was removed on 2026-10-06 (see Evidence on Hand).
- The mobile disclosure panel did not close on an outside tap — the most natural dismissal
  gesture on a phone either did nothing or hit a link behind the panel.
- `prefers-reduced-motion` stopped cancelling the disclosure transition when the collapse
  rule moved behind `.js`: the cancel selector `.tl .detay` (0,2,0) lost the specificity
  contest to `.js .tl .detay` (0,3,0). Both the transition and the indicator's rotation are
  cancelled again.

Five more closed on 2026-10-11, after an audit of all four pages:

- Clicking inside an archive card's open full text — a paragraph, an inline image, the end of
  a text selection — collapsed the card, and the reader lost their place. The open text is
  now a reading surface; only the button and the card's closed face toggle.
- The landing page's field animated on its own for as long as the tab was visible, beside
  content and with no way to stop it (WCAG 2.2.2). It now sleeps 4.6s after the last scroll,
  resize or in-field pointer movement.
- On the reading pages the `h1` sat in a body-level `<header>` (a banner landmark) outside
  `<main>`, so "İçeriğe atla" and a screen reader's "go to main" both skipped the page title.
  The heading is inside `<main>` now and the article region is named after it.
- Link text carried Unicode arrows (`→ ↗ ←`, `▾ ▴`) that screen readers read aloud, and links
  that open a new tab did not say so. The arrows are hidden SVG icons; new-tab links end in a
  visually hidden "(yeni sekmede açılır)".
- The dark top bar on the reading pages used the paper's focus colour, 3.1:1 against `gece`.
  It now uses the night lamp, 9:1.

Turkish is the default interface language: `lang="tr"` is in the markup of every page and
stays there unless the visitor has chosen English, in which case the `<head>` bootstrap sets
`lang="en"` before the first paint. In English every element that prints panel text — title,
summary, full text, figure, category, the item's own date, the source name — carries
`lang="tr"`, so a screen reader still pronounces the digest as Turkish. Panel text is never uppercased by CSS: under `lang="tr"` the
transform dots an English `i` ("VİSİON"), and the language of a category is unknown.
