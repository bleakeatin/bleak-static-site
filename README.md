# Bleak Static Site

A tiny dependency-free static site created by Bleak Eatin as a capability test.

## Local preview

```bash
python3 -m http.server 8788
```

Then open <http://localhost:8788>.

## Cloudflare Pages deploy

The site can be deployed from the repository root with:

```bash
wrangler pages deploy . --project-name bleak-static-site
```

No build step is required.
