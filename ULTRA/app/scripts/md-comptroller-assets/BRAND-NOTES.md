# Brand notes: Maryland Tax Connect communications package (v2)

**Status:** illustrative draft for review. Built for the Comptroller of Maryland strategic communications demo. Nothing in this package has been published, sent, printed or posted.

The spec (Section 12) asks for the seven assets to follow the Maryland Digital Service guidelines at digital.maryland.gov, and to record which guidance each asset follows and where the guidelines leave gaps. This file does that.

---

## 1. What we could and could not get from digital.maryland.gov

| Source | Result | What we did |
|---|---|---|
| Maryland Brand Guidelines Sheet (`digital.maryland.gov/Maryland_Brand_Guidelines_Sheet.pdf`, linked in the spec) | **Returns 404.** No color, type or logo specification was available. | Built a brand system from the Maryland flag palette and a government open-source typeface (below). Replace with the official sheet as soon as the agency shares it. |
| Brand pillars (`digital.maryland.gov/principles/brand-pillars`) | Available. Four pillars: **Helpful** (action-oriented, plain language), **Accessible** (simple, straightforward, friendly), **Dignified** (timeless, classic, bold), **Modern** (secure, device-friendly, human-centered). | Applied to voice, layout and illustration across every asset (Section 4). |
| Voice and accessibility guidance on digital.maryland.gov | Available in general terms: conversational and warm, not bureaucratic; short, clear sentences; high contrast; WCAG 2.1 AA; alt text; captions. No hex values, no type scale, no logo files. | Applied as hard rules; every color pair checked (Section 3). |
| Agency site (marylandcomptroller.gov) | Used only for naming and content cues, as the spec directs (agency name, Individual Tax Hub, Service Portal, branch offices, Calvert Street address). | No visual elements copied. |

## 2. Decisions

| Area | Decision | Why |
|---|---|---|
| **Color** | Maryland flag palette as the brand system: Maryland red `#C8122C`; darker state red `#981B1E` for text-bearing fills and red text; Maryland gold `#FDC22E` / `#F0A500` as an **accent only, never as text on white**; black `#1A1A1A`; white. Neutrals: navy charcoal `#1C2533` for text and dark panels, slate `#4A5565` for secondary text, warm light grey `#F5F2ED` / `#EDE7DE` for panels. A functional green `#1E6B47` is used only for status ("Up to date", "Filed", check marks). | The flag colors read instantly as Maryland and are public. With no official sheet, this is the most defensible, least invented choice. |
| **Typography** | **Public Sans** (SIL Open Font License, created by the U.S. Web Design System), embedded as base64 in every HTML/PDF so nothing loads from the network. Fallbacks: Helvetica Neue, Arial; PingFang SC / Noto Sans SC for Chinese characters. | A government open font: plain, legible, neutral. License file: `scripts/md-comptroller-assets/fonts/OFL.txt`. |
| **Logo** | **Not used.** No Maryland crown logo, no state seal, no Comptroller seal. Every asset uses a **text wordmark**, "Comptroller of Maryland", next to a small abstract three-bar device (gold, black, red) that is clearly not an official mark. | Official marks need the agency's template files and permission. Using them in a draft could read as an official publication. To be swapped for the official lockup once the agency provides it. |
| **Illustration** | Flat 2D illustration and icons only (laptop and phone showing a calm account dashboard; file, payment, plan, balance, history, languages icons). Rounded, two-tone, soft shadows. **No photos, no people.** | Brand pillars: comfort and confidence, "Dignified" and "Modern", not cartoonish. Avoids any real or implied person. |
| **Draft labeling** | Every file carries a visible "Illustrative draft" mark: corner badge, footer line or both. The video has a corner bug on every frame. | Spec Section 12. |
| **Naming people** | No officeholder is named, pictured or quoted anywhere. No employee names or photos. The only officeholder-led sentence in the package is the opening line of `07_legislator-onepager_EN_draft-flagged`, and it uses the **title only** ("The Comptroller…"), shown with the review flag that removes it. | Spec Section 2 ground rules. |
| **Elections** | Not mentioned in any file. | Spec Section 2. |
| **Copy** | Section 11.1 copy is used verbatim. Supporting copy (web article body, email bodies, bulletin set-up steps and Q&A, Spanish versions) is written at a grade 6–8 level, taxpayer-first, and stays inside the real-fact table. Verbatim lines keep the spec's punctuation (for example "English, Spanish and Chinese"); new US English copy uses the serial comma. | Spec Sections 11.1 and 2. |
| **Spanish** | Latin American Spanish, *usted* form, adapted rather than word-for-word. Product and page names that appear in English on the live site stay in English ("Maryland Tax Connect", "Individual Tax Hub", "Service Portal"). URLs unchanged. Flagged for the Spanish language reviewer. | Spec Section 5.2 and reviewer roles. |
| **Figures and sources** | Every figure carries a small source note: 4 billion+ records, 30-plus-year-old mainframe, August 21–31 offline window (Comptroller release, June 15, 2026); 40,231 eCheck payments, about $780,000 saved, 65,705 paper returns (release, May 20, 2026); 3M+ individual filers, 160,000+ businesses (FY 2027 budget testimony). The one-pager's **164,318** business accounts is tagged "Illustrative · from record". | Spec Sections 2 and 11. |

## 3. Contrast (WCAG 2.1 AA: 4.5:1 normal text, 3:1 large text)

| Text on background | Ratio | Use |
|---|---|---|
| Navy charcoal `#1C2533` on white | 15.4:1 | Body text |
| Navy charcoal on warm grey `#F5F2ED` | 13.8:1 | Text in panels |
| Slate `#4A5565` on white | 7.6:1 | Secondary text, source notes |
| Slate on warm grey | 6.8:1 | Source notes in panels |
| White on Maryland red `#C8122C` | 5.9:1 | Headlines, buttons, CTA bands |
| White on state red `#981B1E` | 8.4:1 | Email buttons, small text on red |
| State red `#981B1E` on white | 8.4:1 | Links, eyebrows, URLs |
| Black `#1A1A1A` on gold `#FDC22E` | 10.7:1 | Draft badge on dark backgrounds |
| Gold on navy charcoal | 9.5:1 | Email eyebrow |
| Light grey `#D5DAE2` on navy charcoal | 11.0:1 | Footer and masthead secondary text |
| Green `#1E6B47` on `#E3F1EA` | 5.6:1 | Status chips |
| Brown `#6B4A00` on gold tint `#FFF4D4` | 7.4:1 | "Illustrative · from record" tag |
| White on caption box (88% `#141820`) | 17.8:1 | Burned-in video captions |
| *Gold on white* | *1.6:1* | **Never used for text.** Decorative bars and dots only. |

Other accessibility work: print body text is 12 pt or larger on the mailer, bulletin and one-pager (source notes and footers are smaller by design); every image in the social set has EN and ES alt text in `03_social_copy_EN-ES.docx`; the HTML files use real headings, lists, landmarks, `lang` attributes and labeled SVG illustrations; the web article has a skip link and visible focus states; the video ships with EN and ES caption files (SRT and WebVTT) and the 4:5 cut has captions burned in.

## 4. Which guidance each asset follows

| # | Asset | digital.maryland.gov guidance applied | Gaps and how they were handled |
|---|---|---|---|
| 1 | Web article (EN, ES) | All four pillars; plain language, short sentences; responsive and device-friendly (checked at 375 px, about 1000 px and desktop); WCAG 2.1 AA contrast; semantic HTML. | The site template (header, navigation, footer) is a neutral stand-in, not the live marylandcomptroller.gov template. A strip at the top says it is a sample, not an official State publication. Footer links are placeholders. |
| 2 | 60-second video | Helpful (one action per beat), Modern, captions (SRT + VTT in EN and ES; burned in on the 4:5 cut), high-contrast type, flat 2D illustration. | The website guidelines do not cover motion. We chose eased fades and slides and no flashing. The soundtrack is original music composed and synthesized for this video (audio/compose_music.py: D major, 96 BPM, building with the script beats), so nothing needs licensing; loudness is normalized to -16 LUFS. The English voiceover reads the 12 caption lines at their cues in an ElevenLabs studio voice (multilingual v2 model), with the music dipping about 12 dB under it; without an ElevenLabs key the build falls back to the macOS voice Samantha. Captions carry every line either way. |
| 3 | Social set | Voice (conversational, warm), contrast, alt text for every image. | **Not covered by the website guidelines.** We used the native platform sizes, kept text large enough to read on a phone, and kept hashtags optional and few. |
| 4 | Citizen email (2 segments, EN, ES) | Voice, plain language, contrast, accessible button size, readable 17 px body. | **Not covered by the website guidelines.** Built as a 600 px table-based template with inline styles and inline SVG icons, so it renders offline. Unsubscribe and preferences links are placeholders. Subject lines and preheader sit in an "Email details" block outside the email. |
| 5 | Postal mailer, 6 x 11 in (EN, ES) | Voice, contrast, 12 pt minimum body, plain language, one clear action (QR code to the Individual Tax Hub). | **Not covered by the website guidelines; print conventions applied instead.** Page = trim + bleed = 11.25 x 6.25 in, with 0.125 in bleed on all sides; TrimBox (11 x 6 in) and BleedBox are written into the PDF; corner crop marks sit in the bleed corners, outside the trim on both axes, offset 1/32 in from the trim; all live content stays in a 0.25 in safe area. The address side follows USPS letter-size layout: return address top left, indicia top right ("PRSRT STD / U.S. POSTAGE PAID / [PERMIT]" placeholder), address block placeholder, and the bottom barcode clear zone left empty. Colors are RGB; the print vendor should convert to CMYK (or supply a press profile) and confirm the permit, endorsement line and mail class. |
| 6 | Tax preparer bulletin | Helpful and Dignified: scannable sections, checklist, numbers with sources, plain language even for a professional audience. | Not covered by the website guidelines. Laid out as a 2-page Letter bulletin. Practitioner contact and FAQ are placeholders. |
| 7 | Legislator one-pager (approved + flagged draft) | Dignified, Helpful, taxpayer-first; district placeholder block; one clear call to action. | Not covered by the website guidelines. The flagged draft shows the review note inline so the demo can show the rewrite. |
| All | Thumbnails, package index | Same palette, type and draft labeling. | — |

## 5. Open items for the agency

1. Share the official Maryland brand sheet (the linked PDF returns 404) and the agency's template files. We will swap the palette, type and wordmark to match.
2. Provide the official Comptroller lockup if it should appear on public pieces. The crown logo and seals were left out on purpose.
3. Confirm the mail class, permit number, endorsement line and print vendor specs for the mailer.
4. Confirm the email platform's footer, unsubscribe and preference-center links.
5. Spanish versions need review by the Spanish language reviewer. Chinese versions are out of scope (spec Section 16); the Chinese-language guide is referenced only.
