# Operations Runbook

This repository intentionally has an overbuilt pipeline for a tiny static site. The point is to demonstrate quality gates, review flow, and deployment hygiene.

## Value stream

1. Open a pull request.
2. GitHub Actions runs the quality gate:
   - format check
   - HTML validation
   - CSS linting
   - JavaScript linting
   - Node test runner tests
   - HTTP integration tests against the built `dist/` artifact
   - Playwright browser E2E tests
   - static accessibility checks
   - local asset/link checks
   - secret scanning
   - dependency audit
   - build artifact upload
3. Pull request branches can produce a Cloudflare Pages preview deployment when Cloudflare secrets are available.
4. Merging to `main` deploys production with Wrangler.

## Rollback

Cloudflare Pages keeps immutable deployments. To roll back, use the Cloudflare dashboard or Wrangler to promote a prior known-good deployment.

This is not a full blue-green setup with two named live environments and an explicit traffic switch. It does provide the most important rollback property for this static site: production can move back to a previous immutable deployment quickly.

## Required GitHub secrets

- `CLOUDFLARE_API_TOKEN`
- `CLOUDFLARE_ACCOUNT_ID`

## Local verification

```bash
npm ci
npm run verify
```
