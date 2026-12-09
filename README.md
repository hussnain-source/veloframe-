# VeloFrame

Live animated avatar frames and 3D profile loops.

## Local development

```bash
pnpm install
pnpm dev
```

## Tumblr login setup

The **Connect with Tumblr** button uses Tumblr OAuth 2.0.

1. Create an OAuth app at <https://www.tumblr.com/oauth/apps>.
2. Add this callback URL to the app:
   `https://your-domain.com/api/auth/tumblr/callback`
3. Set these environment variables locally and in Vercel:

```bash
TUMBLR_CLIENT_ID=your_client_id
TUMBLR_CLIENT_SECRET=your_client_secret
NEXT_PUBLIC_SITE_URL=https://your-domain.com
```

Optional:

```bash
# Override the callback URL exactly as registered in Tumblr
TUMBLR_REDIRECT_URI=https://your-domain.com/api/auth/tumblr/callback

# OAuth scopes (default: basic)
TUMBLR_SCOPES=basic
```

Copy `.env.example` to `.env.local` to get started. After the user approves access on
Tumblr, they are redirected back to VeloFrame and their Tumblr handle is connected
automatically.

## Deploy

Push to `main`; Vercel builds and deploys the project automatically.
