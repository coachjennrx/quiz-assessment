# Weight Loss Quiz: setup guide

The same funnel as the original: landing page → 13-question assessment → result triangle → RM50 consultation fee → receipt upload → Calendly booking → WhatsApp confirmation. BM and EN.

## Files
- `index.html`: the whole website
- `google-sheet-script.gs`: saves every lead, receipt and booking to your Google Sheet
- `img/results/01.jpg` … `43.jpg`: WDT client results (already in place)

## 1. Fill in your details
Open `index.html` and find **1. EDIT THESE SETTINGS** at the top of the `<script>`. Replace every placeholder:

| Setting | What to put |
|---|---|
| `brand` | Your logo text, e.g. `Coach<span>Aina</span>` |
| `coachShort` | Your name as leads say it in WhatsApp, e.g. `Coach Aina` |
| `coachName` | Your About heading, in EN and BM |
| `social` | Your Instagram and TikTok handles (without @) |
| `stats` | Your own transformation numbers |
| `story` | Your own story, in EN and BM (a line starting with `>` becomes a big quote) |
| `calendly` | Your Calendly event link |
| `payment.whatsapp` | Your WhatsApp number, e.g. `60123456789` |
| `payment` bank fields | Bank, account name, account number and SWIFT. With `accNo` empty, only the DuitNow QR shows |
| `paymentSG` | `"swift"` (current) = Singapore clients transfer to your CIMB account with the SWIFT code. `null` = Malaysian clients only (the +65 option is hidden). To take Singapore clients, set it to `{ fee:50, fullFee:150, cur:"S$", qr:"img/paynow-sg.png", payName:"…", payNo:"…" }` |
| `sheetUrl` | Your Google Sheet web app link (step 3) |

The FAQ mentions RM50 / RM150 and "5 calls a day". If your prices or limits differ, change them under **2. WORDING** in both the `en:` and `ms:` blocks.

## 2. Add your photos
Put these in the `img` folder (JPG, each under ~400 KB):
- `coach.jpg`: hero photo (portrait, 4:5)
- `me-before.jpg`, `me-after.jpg`: your own before/after (3:4)
- `duitnow-qr.png`: your DuitNow QR. `paynow-sg.png`: your PayNow QR (Singapore)

Until you add them, the page shows "Your photo here" boxes and hides the QR codes.

**Client results:** the page says they come from the #WeDoTransformations (WDT) coaching team. Only use them if you coach with WDT and have permission to share them. To add one, export it from Canva at 1080×1350, save it as `44.jpg`, and raise `resultsCount`.

## 3. Save leads to Google Sheets (5 min)
1. Create a new Google Sheet → **Extensions → Apps Script**.
2. Delete the sample code, paste in everything from `google-sheet-script.gs`, and save.
3. **Deploy → New deployment → type: Web app**. Execute as: *Me*. Who has access: *Anyone*. Deploy and approve the permissions (it asks for Sheets and Drive: Drive is where receipts are saved).
4. Copy the Web app link (ends in `/exec`) into `sheetUrl` in `index.html`.

You'll get a **Leads** tab (one row per lead, with a link to their receipt and their booked call) and a **Funnel** tab (every step, so you can see where people drop off). Receipts go into a Drive folder called **Quiz receipts**.

**Optional: show the booked time.** In Apps Script, open **Project Settings → Script properties** and add `CALENDLY_TOKEN` with a Calendly personal access token (Calendly → Integrations → API & Webhooks). Without it, booking still works, but the page and Sheet won't show the date and time.

If you change the script later, use **Deploy → Manage deployments → Edit → New version**, so the link stays the same.

## 4. Calendly (2 min)
Your Calendly event → **Booking questions** → make the **first** custom question "Quiz result" (multi-line, optional). The quiz fills it in, so the booking email shows the lead's scores, struggles and WhatsApp number.

## 5. Put it online (GitHub Pages)
In your repository: **Settings → Pages** → Source: *Deploy from a branch*, Branch: `main` / root → Save. After about a minute your link is live.

## 6. Check every screen
Add `?preview` to your link to click through every screen with sample answers. Nothing is saved or sent in preview mode.

## Links for your bio
Add `?src=` so the Sheet shows where each lead came from: `?src=ig`, `?src=tiktok`, `?src=threads`. Add `lang=ms` or `lang=en` to force a language. The page opens in English by default (`defaultLang`).

## Who sees what
- **Hot leads** (want to start now or within a month) get the booking invitation straight away.
- Everyone else gets a free tip first, then the same invitation. Change the rule in `qualifies()` in `index.html`.
- People who pick **Other** for their country get a WhatsApp waitlist link instead of payment.
