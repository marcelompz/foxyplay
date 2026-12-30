# AGENTS.md — Foxyplay

> Proyecto: frontend de casino headless sobre Openora. Backend: `@openora/core` (Hono, oRPC, Zod, Drizzle, better-auth, PostgreSQL).
> Stack: Next.js 15 + React 19 + Tailwind CSS v4. Repositorio independiente de openora.

## Stack & layout

- `/opt/foxyplay` — consumidor frontend (Next.js App Router, output standalone).
- `/opt/openora` — monorepo upstream de Openora (tercero, no se anida aquí).
- `@openora/core@^0.4.0` — SDK publicado, consumido vía npm.
- `better-auth@^1.7.32` — sesión del servidor Openora (cookies HTTP-only).
- `@tanstack/react-query@^5.109.0` — caché de servidor.
- Node.js 26.13.1+, pnpm 12.21+.

## Comandos (cwd: /opt/foxyplay)

```bash
npm install                 # install deps
npx tsc --noEmit            # typecheck (CI gate)
npm run build               # next build (standalone output)
npm run dev                 # next dev (:3000)
```

## Arquitectura

- **Autenticación:** pipeline único `better-auth` del servidor Openora. Endpoints oRPC: `/identity/login`, `/identity/register`, `/identity/logout`, `/identity/me`. Cookies `credentials: 'include'`. No JWT en localStorage.
- **Wallet / dinero:** contratos oRPC `@openora/core/wallet/contracts`: `getBalance`, `deposit`, `withdraw`, `listTransactions`. Todo el dinero/RNG resuelve en backend.
- **Capa de servicios:** `lib/api-client.ts` compone `identityContract` + `walletContract` vía `createClient`/`composeContract`. `lib/api.ts` re-exporta con compatibilidad legacy (fetch para games/slots/promotions/admin).
- **Regla de dinero:** el frontend solo emite intenciones de transacción. Nunca deducir/adicionar/pre-calcular balances en estado de React ni localStorage.

## Despliegue

- Staging: `homeserver` → `/srv/foxyplay` + `/srv/openora` (docker compose, `network_mode: host`, sandbox en `:3011`, frontend en `:3000`). POC sin dinero real (Hito A).
- Producción: `hetzner-orderflow` → `/srv/foxyplay` + `/srv/openora`. Requiere autorización explícita (Regla 9) antes de `docker compose up`.

## Guardrails técnicos

- No usar `new PrismaClient()` / no mezclar repositorios Git (`.git` dentro de submódulos).
- `NEXT_TELEMETRY_DISABLED=1` en despliegues.
- Tipado: inferir de esquemas Zod de `@openora/core/contracts`; no duplicar tipos a mano.
- Sin comentarios en código (nombres, tipos y tests llevan el significado).
- Zero `any`, `interface`, decoradores, supuestos casts (salvo `plugin.ts`/`drizzle.config.ts`).

## Checklist de inicio

- [ ] Node 26.13.1 + pnpm 12.21 instalados.
- [ ] `npm install` y `npx tsc --noEmit` limpios.
- [ ] `npm run build` exitoso (standalone).
- [ ] `.env.local` con `OPENORA_API_URL`, `NEXT_PUBLIC_API_URL`, `BETTER_AUTH_*`.
- [ ] Licencia AGPL-3.0 vs comercial de Blurify resuelta antes de despliegue comercial.
