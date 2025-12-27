# Deploying Anistream to Cloudflare Pages (2025 Guide)

This project has been updated to be fully compatible with Cloudflare Pages using the `@cloudflare/next-on-pages` adapter. All API routes have been converted to the **Edge Runtime** to ensure maximum performance and compatibility with Cloudflare's global network.

## Prerequisites

1.  A Cloudflare account.
2.  The Cloudflare Wrangler CLI installed (`npm install -g wrangler`).

## Deployment Steps

### 1. Project Configuration
The project is now a Next.js application optimized for Cloudflare.
- **Framework**: Next.js (App Router)
- **Runtime**: Edge Runtime (for API & Server Actions)
- **Adapter**: `@cloudflare/next-on-pages`

### 2. Local Build & Test
You can test the Cloudflare build locally using these commands:
```bash
# Install dependencies
bun install

# Build the project for Cloudflare Pages
bun run pages:build

# Preview the Cloudflare build locally
bun run pages:dev
```

### 3. Manual Deployment via CLI
To deploy directly from your terminal:
```bash
bun run pages:deploy
```

### 4. Continuous Deployment (Recommended)
Connect your GitHub repository to Cloudflare Pages in the Cloudflare Dashboard:
1.  Go to **Workers & Pages** > **Create application** > **Pages** > **Connect to Git**.
2.  Select your repository.
3.  Set the **Build settings**:
    *   **Framework preset**: `Next.js`
    *   **Build command**: `npx @cloudflare/next-on-pages`
    *   **Build output directory**: `.vercel/output/static`
4.  Add the following **Environment Variables** in the Cloudflare Dashboard:
    *   `NODE_VERSION`: `18` or higher.
5.  In **Settings** > **Functions** > **Compatibility flags**:
    *   Add `nodejs_compat` to both Production and Preview.
    *   Ensure Compatibility Date is set to `2024-11-18` or later.

## Required Environment Variables

Paste these variables into the Cloudflare Pages dashboard (**Settings > Variables and Secrets**) to make the app functional:

| Variable | Value |
| :--- | :--- |
| `VITE_SUPABASE_URL` | `https://dohglfcrnxufisvpkowk.supabase.co` |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...` |

> **Note**: These are also included in your `wrangler.toml` for local development.

## Edge API Routes
The stream proxy is now running on the Edge at `/api/proxy`. This replaces the previous Supabase function and provides:
- Lower latency for stream requests.
- Automatic CORS handling for premium streams.
- Header manipulation (Cookie/Referer) required for IPTV providers.

## Troubleshooting
- If you see a `500 Internal Server Error` on streams, ensure the `nodejs_compat` flag is enabled in your Cloudflare project settings.
- For Next.js 15 compatibility, ensure your Cloudflare build environment is using Node.js 18+.
