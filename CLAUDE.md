# CLAUDE.md

## Git workflow

- Commit and push all changes directly to `main`. Do not create feature branches or pull requests unless explicitly asked.
- Push automatically after each change: `git push origin main`.

## Skills

- `.claude/skills/frontend-design/` — Anthropic's official frontend-design skill. Use it when building or restyling UI.

## Tracking

- Every page must include this Google Tag Manager snippet in `<head>`, directly after the viewport meta tag:

```html
<!-- Google Tag Manager -->
<script async src="https://www.googletagmanager.com/gtm.js?id=GTM-PJ8DKMTT"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
</script>
<!-- End Google Tag Manager -->
```
