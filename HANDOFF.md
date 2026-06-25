# EisnerAmper Digital Health - Handoff & Go-Live Runbook

This folder is the complete website: the **Digital Health homepage** and the **AI Readiness Scorecard** (with its email function). It was prepared by PitchKitchen for SalesSparx to host and own.

You do **not** need to be technical to do this. None of it was built by a developer. It was built with Claude Code as a co-pilot, one step at a time. You can do every stage the same way: paste the step into Claude Code, ask it to walk you through slowly, and paste back any error you hit. Ready-made prompts are at the bottom.

---

## Who does what

- **SalesSparx (you)** - does almost everything: creates the accounts, uploads the files, sets it live. You own it from here.
- **EisnerAmper IT** - does exactly one thing: adds one DNS record. Two minutes, then never involved again.
- **PitchKitchen (Greg)** - handed over this clean copy, then removes the old version so nothing is duplicated.

---

## What's in this folder

| File | What it is |
|---|---|
| `index.html` | The Digital Health homepage |
| `ai-readiness-scorecard.html` | The interactive scorecard, served at `/ai-readiness-scorecard.html` |
| `functions/api/submit-scorecard.js` | The code that emails the scorecard results (runs on Cloudflare) |
| `_headers`, `robots.txt`, `sitemap.xml` | Hosting + search settings, set so Google can find the live page |
| `favicon-*.png` | Browser/tab icons |

Everything serves as **one website**: the homepage at `/`, the scorecard at `/ai-readiness-scorecard.html`. The homepage's "Get your score" button already links to it internally.

---

## Before go-live: fill in the placeholders

Search the files for these and replace them. There are 7 in total.

- **`REPLACE_WITH_SALESSPARX_BOOKING_URL`** (5 spots, in `index.html` and `ai-readiness-scorecard.html`, including the "Book a 30-Min Discussion" button on the scorecard results screen) - your "book a meeting" link, e.g. your Calendly URL.
- **`CHANGE-ME-your-domain` / `CHANGE-ME@your-domain`** (in `functions/api/submit-scorecard.js`) - these are only safety fallbacks; the real values come from the environment variables you set in Step 6, so you can leave the code as-is once those are set.

---

## The steps, in order

You don't do most of these by hand. Open Claude Code in your project folder and ask it ... it creates the repo, puts the files in, deploys, edits the pages, wires the email, and runs the test. You only handle the account sign-ups, the "approve" when it connects each account (GitHub, then Cloudflare), pasting your Resend key, and picking your booking link. The steps Claude Code can do are marked **(Claude Code does this)**. Only Step 9 involves EisnerAmper. First time on a computer, Claude Code may install a few free helper tools (Git and the GitHub/Cloudflare helpers); say yes, and if your system asks permission to install, click Install/Allow ... that is normal.

### Phase A - Move the files to your GitHub
1. Create a free **GitHub** account (if you don't have one) and a new **private repository**, e.g. `salessparx/eisneramper-digital-health`.
2. **(Claude Code does this)** Open Claude Code in your unzipped folder and ask it to create the repo and put the files in, keeping the `functions/api` structure intact. You approve the GitHub connection once. To do it by hand instead: GitHub's **"Add file → Upload files"**, drag the whole unzipped folder in (not the individual files).

### Phase B - Host it on your Cloudflare
3. Create a free **Cloudflare** account.
4. **(Claude Code does this)** Ask Claude Code to deploy this folder to Cloudflare Pages; it returns the temporary `name.pages.dev` address it's live at. You create the account and approve the connection. By hand: **Workers & Pages → Create → Pages**, then upload your folder or connect your repo.

### Phase C - Point the scorecard emails to you
5. Create a **Resend** account (the email-sending service). Verify a SalesSparx sending address and copy the API key. Heads up: to send from your own domain, Resend gives you a couple of DNS records (SPF/DKIM) to add to the SalesSparx domain. That is separate from the EisnerAmper record, and the Phase C prompt walks you through it.
6. **(Claude Code does this)** Paste your Resend key to Claude Code and ask it to set these three and redeploy (by hand: **Settings → Environment variables** in your Cloudflare project):
   ```
   RESEND_API_KEY        = (your key from Resend)
   SCORECARD_FROM        = Scorecard <noreply@your-salessparx-domain>
   SCORECARD_NOTIFY_TO   = the inbox that should receive lead alerts
   ```

### Phase D - Give it the EisnerAmper address
7. Agree the subdomain with EisnerAmper: **digitalhealth.eisneramper.com**.
8. **(You, one click; Claude Code reads the record)** In your Cloudflare project: **Custom domains → Set up a domain**, type the subdomain. Cloudflare shows the DNS record needed - usually one CNAME, sometimes a short TXT to verify ownership. Ask Claude Code to read it back in plain form so you forward the exact record to EisnerAmper IT.
9. Send that record to **EisnerAmper IT**. They add it in their DNS. It does **not** touch their main website or servers. Example:
   ```
   Type:  CNAME
   Name:  digitalhealth
   Value: name.pages.dev   (Cloudflare gives you the exact target)
   ```
10. Cloudflare auto-issues the security certificate and the subdomain goes live (minutes to a couple of hours).

### Phase E - Go live & test
11. **(Claude Code does this)** Give Claude Code your booking link and ask it to add it to the pages. The pages already ship index-ready, with the SEO tags pointed at `digitalhealth.eisneramper.com`, so there is nothing to un-hide ... Google can find it as soon as the subdomain is live.
12. **(Claude Code does this)** Ask Claude Code to submit a **test scorecard** and confirm the email lands in your inbox.

---

## What "done" looks like

- [ ] The page loads at `digitalhealth.eisneramper.com` with a valid padlock.
- [ ] Google can see the page (no noindex; canonical points at the subdomain).
- [ ] The GitHub repo and Cloudflare project are both in SalesSparx accounts.
- [ ] A test scorecard emails SalesSparx (not PitchKitchen).
- [ ] The "Book a meeting" button points to the SalesSparx calendar.

---

## Use Claude Code for any step - copy these prompts

Use Claude Code, not the Claude.ai chat. The chat can only tell you what to click, but Claude Code works right inside your project folder, so it can actually run the steps with you ... connect to GitHub, deploy to Cloudflare, and edit the files. The easiest way in is the Claude Code desktop app for Mac or Windows, at claude.com/claude-code. Open it, point it at your project folder, and **paste this whole runbook in first** so it has the full picture. Then paste the phase prompt you're on. If anything errors, paste the exact message and ask "what does this mean and what do I do?"

**Phase A - GitHub**
> I'm using Claude Code in the folder with my unzipped website files (HTML pages plus a Cloudflare Pages function in a /functions folder). I've never used GitHub. Help me get these files into a new private GitHub repo. Do the parts you can from here, and walk me through anything I need to do in the browser, like creating the GitHub account and authorizing access. Keep the functions/api folder structure intact. One step at a time.

**Phase B - Cloudflare hosting**
> I'm in Claude Code in my project folder, and my files are already in a GitHub repo. Help me deploy this folder to Cloudflare Pages. Walk me through creating the Cloudflare account and authorizing access, then deploy it for me and tell me the temporary address it's live at. One step at a time.

**Phase C - Scorecard emails (Resend)**
> I'm in Claude Code. My site has a function at functions/api/submit-scorecard.js that sends email through Resend using three environment variables: RESEND_API_KEY, SCORECARD_FROM, SCORECARD_NOTIFY_TO. Help me set up Resend (create the account, verify my sending domain with the DNS records it gives me, get the API key) and add those three variables to my Cloudflare Pages project, then redeploy. Do what you can and walk me through the browser parts. One step at a time.

**Phase D - The EisnerAmper subdomain**
> I'm in Claude Code. My site is live on Cloudflare Pages and I want it at digitalhealth.eisneramper.com. Walk me through adding that custom domain in the Cloudflare dashboard (Custom domains, Set up a domain), then read me back the exact DNS record to send to EisnerAmper IT, since they manage the domain's DNS. One step at a time.

**Phase E - Go live & test**
> I'm in Claude Code in my project folder. Confirm the site is set up to be found by Google: no noindex anywhere, and the canonical, description, and sitemap all point at digitalhealth.eisneramper.com. Then help me test that the scorecard form (it posts to /api/submit-scorecard) sends its emails. One step at a time.

---

## Glossary

- **DNS** - the internet's address book; decides which server an address points to. EisnerAmper IT controls EisnerAmper's.
- **CNAME record** - one line in that address book that says "this name points over here." The one thing EisnerAmper IT adds.
- **Cloudflare Pages** - the service that hosts and serves your site. Claude Code deploys your files to it.
- **Resend** - the service that sends the scorecard emails.
- **Subdomain** - an address in front of the main one, like digitalhealth.eisneramper.com. Still the EisnerAmper brand.
