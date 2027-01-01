# Security

## Content Security Policy

All pages include a Content Security Policy delivered via `<meta http-equiv>` tag. The policy restricts script execution, style loading, form submissions, and resource origins.

- `script-src 'self'` — only same-origin scripts are executed; no inline scripts
- `style-src 'self' 'unsafe-inline' https://fonts.googleapis.com` — styles from same origin and Google Fonts
- `font-src https://fonts.gstatic.com` — font files from Google Fonts only
- `img-src 'self' data: https:` — images from same origin and HTTPS sources
- `connect-src 'self' https://voranex-contact-api.voranexai.workers.dev` — network requests limited to same origin and the contact form endpoint (homepage only)
- `form-action 'self' https://voranex-contact-api.voranexai.workers.dev` — form submissions restricted (homepage only)
- `base-uri 'self'` — prevents base tag hijacking
- `object-src 'none'` — blocks plugin-based content

The healthcare and privacy pages use equivalent policies without the contact form endpoint.

## Referrer Policy

All pages set `strict-origin-when-cross-origin` via `<meta name="referrer">`, limiting referrer information sent to external services.

## JavaScript Runtime Protections

The homepage includes client-side protections in `script.js`:

- Overrides `window.open` to block unauthorized popups
- Validates link click destinations against an allowed domain list
- Monitors for injected `<meta refresh>` tags via MutationObserver
- Intercepts unauthorized `history.pushState` and `history.replaceState` calls

These are defense-in-depth measures. The primary protection is the Content Security Policy.

## Form Security

The contact form submits to a Cloudflare Worker endpoint over HTTPS. JavaScript prevents default form submission and uses `fetch()` with `FormData`. Client-side validation checks required fields and email format. A hidden honeypot field provides basic spam prevention.

## Known Limitations

- Security headers that require HTTP response delivery (HSTS, X-Frame-Options, X-Content-Type-Options, Permissions-Policy) are not currently set. GitHub Pages does not support custom response headers. Adding these headers requires a CDN proxy or equivalent infrastructure.
- `frame-ancestors` cannot be set via meta tag CSP. Clickjacking protection requires HTTP-delivered CSP or X-Frame-Options.
- `'unsafe-inline'` remains in `style-src` for inline style attributes.

## External Dependencies

- **Google Fonts** — CSS and font files loaded from `fonts.googleapis.com` and `fonts.gstatic.com`
- **Cloudflare Workers** — contact form processing endpoint

No other third-party JavaScript, analytics, or tracking services are used.

## Security Contact

Report vulnerabilities to: security@voranex.ai

See also: https://www.voranex.ai/.well-known/security.txt
