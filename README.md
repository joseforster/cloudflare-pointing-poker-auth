# Custom OIDC Provider (Cloudflare Workers)

Minimal OpenID Connect (OIDC) identity provider built on **Cloudflare Workers** and **Durable Objects**.

This project implements the **Authorization Code flow** for personal use and is published for reference and learning.

---

## Features

* `/authorize`, `/token` and `/certificate` endpoints
* Authorization Code flow
* Access token + ID token (JWT)
* JWKS endpoint
* Durable Objects for one-time authorization codes
* Client authentication and redirect URI validation

---

## Architecture

```
Client → / → login → code
Client → /token → tokens

Worker
  └─ Durable Objects (authorization codes)
```

Durable Objects are used to ensure strong consistency and single-use codes.

---

## Development

```bash
npm install
npm run dev
```

Worker runs at:

```
http://localhost:8787
```

---

## Deployment

```bash
npm run deploy
```

---

## Notes

* Production configuration, secrets, and user storage are not included.

---

## License

MIT