# Glow Platform

Multi-Tenant-SaaS-Plattform für dermatologisch-ästhetische Online-Beratung. Praxen registrieren sich selbst, erhalten einen gebrandeten Patienten-Workflow (Anamnese → Zahlung → ärztliche Empfehlung als PDF) und werden zentral über die Plattform verwaltet.

> Hervorgegangen aus dem Single-Tenant-Projekt `glow-advice`. Architektur- & Migrationskonzept siehe `SaaS-Architektur-Migrationsplan.md`.

## Stack

Next.js 16 (App Router, Server Actions) · React 19 · TypeScript · Tailwind 4 · shadcn/ui · Firebase (Auth, Firestore, Storage) · Stripe Connect (Express) · Resend · @react-pdf/renderer

## Kern-Entscheidungen (SaaS-Architektur)

- **Tenant-Routing:** Pfad-Präfix `/t/{slug}/...`
- **Daten-Isolation:** Shared Collections + `tenantId`-Feld (Filter als Pflichtkonvention + Firestore Rules)
- **Auth:** Ein Firebase-User-Pool + Custom Claims `{ role, tenantId }`; Patienten global (praxisübergreifend)
- **Zahlung:** Stripe Connect (Express) — automatische Auszahlung an Praxen, Plattform-Provision via `application_fee`
- **SaaS-Gebühr:** Abo (Stripe Billing) + Provision pro Fall

## Setup

1. Voraussetzungen: Node 20+, pnpm, Firebase CLI, Stripe-Account (mit Connect aktiviert).
2. Abhängigkeiten installieren:
   ```bash
   pnpm install
   ```
3. Umgebungsvariablen anlegen — `.env.example` nach `.env.local` kopieren und ausfüllen:
   ```bash
   cp .env.example .env.local
   ```
4. Firebase-Projekt-ID in `.firebaserc` eintragen (Platzhalter `CHANGE_ME_FIREBASE_PROJECT_ID`).
5. Entwicklung starten:
   ```bash
   pnpm dev          # Next.js Dev-Server
   pnpm emulators    # Firebase-Emulatoren (Auth, Firestore, Storage)
   ```

Vollständige Einrichtungsschritte (neues Firebase-Projekt, Stripe Connect): siehe `SETUP.md`.

## Scripts

| Befehl | Zweck |
|---|---|
| `pnpm dev` | Next.js Dev-Server |
| `pnpm build` | Production-Build |
| `pnpm emulators` | Firebase-Emulatoren mit Import/Export |
| `pnpm email:dev` | React-Email-Vorschau |
| `pnpm lint` | ESLint |

## Status

Phase 0 (Repo-Setup) abgeschlossen. Roadmap siehe Architekturplan.
