# Gmail API setup

Gmail integration is **disabled by default**. Set `GMAIL_API_ENABLED=true` in `.env` after configuring credentials below.

When enabled, support tickets use the **Gmail API** (not SMTP) for:

- **Outbound** — admin replies emailed to the customer (`gmail.send`)
- **Inbound** — import customer replies from the support mailbox into the ticket thread (`gmail.readonly`)

Implementation lives under [`lib/gmail/`](../lib/gmail/). Account verification and password reset still use **Nodemailer SMTP** (`SMTP_*` in `.env`).

---

## Prerequisites

- A **Google account** that will send and receive support mail (e.g. `support@yourdomain.com` or a Gmail address).
- A **[Google Cloud project](https://console.cloud.google.com/)** with billing enabled (Gmail API itself is free; the project may still need a billing account depending on your org).

Use a **dedicated mailbox** for support. The refresh token is tied to that account; `GMAIL_SENDER` must match it.

---

## 1. Enable the Gmail API

1. Open [Google Cloud Console](https://console.cloud.google.com/) and select your project.
2. Go to **APIs & Services → Library**.
3. Search for **Gmail API** and click **Enable**.

---

## 2. Configure the OAuth consent screen

1. **APIs & Services → OAuth consent screen**.
2. Choose **External** (or **Internal** if all users are in your Google Workspace).
3. Fill in app name, support email, and developer contact.
4. **Scopes → Add or remove scopes** — add:
   - `https://www.googleapis.com/auth/gmail.send`
   - `https://www.googleapis.com/auth/gmail.readonly`
5. If the app is in **Testing**, add your support Google account under **Test users** (only those users can authorize until you publish).

---

## 3. Create OAuth client credentials

1. **APIs & Services → Credentials → Create credentials → OAuth client ID**.
2. Application type: **Desktop app** (simplest for a refresh token used only on the server).
3. Copy the **Client ID** and **Client secret**.

Store them as `GMAIL_CLIENT_ID` and `GMAIL_CLIENT_SECRET` in `.env` (never commit real values).

---

## 4. Obtain a refresh token

The server uses a **refresh token** to get short-lived access tokens. You only do this once per mailbox (re-run if you rotate credentials or revoke access).

### Option A — OAuth 2.0 Playground (recommended)

1. Open [OAuth 2.0 Playground](https://developers.google.com/oauthplayground).
2. Click the **gear** icon → enable **Use your own OAuth credentials** → paste Client ID and Client secret.
3. In the scope list (left), find **Gmail API v1** and select:
   - `https://www.googleapis.com/auth/gmail.send`
   - `https://www.googleapis.com/auth/gmail.readonly`
   Or paste both into **Input your own scopes** (space-separated).
4. Click **Authorize APIs** and sign in as the **support mailbox** user.
5. Click **Exchange authorization code for tokens**.
6. Copy the **Refresh token** into `GMAIL_REFRESH_TOKEN` in `.env`.

If no refresh token appears, revoke app access at [Google Account → Security → Third-party access](https://myaccount.google.com/permissions), then authorize again with **prompt=consent** (Playground usually handles this on first connect).

### Option B — Desktop app flow

You can use Google’s OAuth libraries or a small local script with redirect URI `http://localhost` and the same two scopes. The Playground is equivalent and faster for one-off setup.

---

## 5. Environment variables

Add to `.env` (see [`.env.example`](../.env.example)):

| Variable | Required | Description |
|----------|----------|-------------|
| `GMAIL_CLIENT_ID` | Yes | OAuth client ID |
| `GMAIL_CLIENT_SECRET` | Yes | OAuth client secret |
| `GMAIL_REFRESH_TOKEN` | Yes | Refresh token for the support account |
| `GMAIL_SENDER` | Yes | Email address of that account (e.g. `support@company.com`) |
| `GMAIL_SENDER_NAME` | No | Display name in the From header (default: use `EMAIL_FROM`) |
| `APP_URL` | No | Public site URL for links in emails (e.g. `https://shop.example.com`) |

Example:

```env
GMAIL_CLIENT_ID="123....apps.googleusercontent.com"
GMAIL_CLIENT_SECRET="GOCSPX-..."
GMAIL_REFRESH_TOKEN="1//0g..."
GMAIL_SENDER="support@yourdomain.com"
GMAIL_SENDER_NAME="Shop Support"
APP_URL="http://localhost:3000"
```

Restart the dev server after changing `.env`.

---

## 6. Verify in the app

1. Sign in as an **admin**.
2. Open **Admin → Support tickets**.
3. **Send reply** on a ticket — the customer should receive mail from `GMAIL_SENDER`.
4. **Sync all from Gmail** or **Import customer emails from Gmail** on a ticket — messages from the ticket owner’s address (matching subject / date rules) appear as **Customer (email)** replies.

If send or sync returns a configuration error, check the server logs and the troubleshooting section below.

---

## How inbound sync works

For each ticket, the app searches the support mailbox with a query like:

`from:{customer@email.com} after:{ticket created date}`

Messages are linked to the ticket when:

- The **From** address matches the ticket owner’s email
- The **subject** matches the ticket subject (ignoring `Re:` / `Fwd:`)
- The message is not already stored (`gmailMessageId` unique)

Customer email replies should use the same subject line as the ticket (normal email thread behavior).

---

## Troubleshooting

| Symptom | What to check |
|---------|----------------|
| `Gmail API is not configured` | All `GMAIL_*` variables set; server restarted |
| `403` / insufficient permissions | Scopes include **both** `gmail.send` and `gmail.readonly`; re-issue refresh token after adding scopes |
| `invalid_grant` on refresh | Token revoked or client secret rotated — generate a new refresh token |
| Send works, import finds nothing | Customer replied from a different address; subject doesn’t match; mail is older than ticket `after:` date; mail is in a different inbox than the authorized account |
| `Error: unauthorized_client` | Playground credentials don’t match the OAuth client ID/secret in `.env` |
| Consent screen blocks sign-in | Add the account under **Test users** while app is in Testing |

**Google Workspace:** Admins may need to allow the OAuth app for the domain, or use an Internal app type.

**Production:** Publish the OAuth consent screen or keep testing users updated. Restrict who can access admin routes; protect `.env` and rotate secrets if leaked.

---

## Security notes

- Treat `GMAIL_REFRESH_TOKEN` like a password — full send/read access to that mailbox within the granted scopes.
- Use one OAuth client per environment (dev/staging/prod) when possible.
- Revoke tokens at [Google Account permissions](https://myaccount.google.com/permissions) if compromised.

---

## Related code

| Path | Purpose |
|------|---------|
| `lib/gmail/config.ts` | Env validation, sender address |
| `lib/gmail/oauth-client.ts` | OAuth2 client + refresh token |
| `lib/gmail/send-message.ts` | Send outbound mail |
| `lib/gmail/fetch-messages.ts` | List and fetch messages |
| `lib/gmail/parse-message.ts` | Parse MIME bodies and headers |
| `lib/support-ticket-reply-email.ts` | Support reply HTML + send |
| `lib/support-ticket-gmail-sync.ts` | Import inbound mail into tickets |