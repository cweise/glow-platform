# Setup — Glow Platform

Einrichtungsanleitung für das neue Plattform-Projekt. Die **Code-seitigen** Schritte sind erledigt (Repo, Umbenennung, Env-Vorlage). Die folgenden Schritte erfordern **deine** Aktion in den jeweiligen Konsolen, weil sie Accounts/Secrets betreffen.

## 1. Abhängigkeiten

```bash
cd ~/Projects/glow-platform
pnpm install
```

## 2. Neues Firebase-Projekt anlegen

1. [Firebase Console](https://console.firebase.google.com/) → **Projekt hinzufügen** (z. B. `glow-platform`).
2. **Authentication** aktivieren → Sign-in-Methoden nach Bedarf (E-Mail/Passwort etc., wie im Altprojekt).
3. **Firestore Database** anlegen — Region `eur3` (wie in `firebase.json`).
4. **Storage** aktivieren.
5. Projekt-ID in `.firebaserc` eintragen (ersetzt `CHANGE_ME_FIREBASE_PROJECT_ID`).
6. **Web-App** registrieren (Projekt-Einstellungen → Allgemein → „App hinzufügen" → Web) und die Config-Werte nach `.env.local` übertragen (`NEXT_PUBLIC_FIREBASE_*`).
7. **Service Account** (Projekt-Einstellungen → Dienstkonten → neuen privaten Schlüssel generieren) → `FIREBASE_CLIENT_EMAIL` und `FIREBASE_PRIVATE_KEY` in `.env.local` setzen.
8. Rules deployen:
   ```bash
   firebase deploy --only firestore:rules,storage --project <PROJECT_ID>
   ```

## 3. Stripe einrichten (Plattform-Account)

1. [Stripe Dashboard](https://dashboard.stripe.com/) → API-Keys → `STRIPE_SECRET_KEY` und `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` in `.env.local`.
2. **Stripe Connect aktivieren** (Dashboard → Connect → Get started). Plattform-Typ: **Express**-Konten.
3. Webhook-Endpoint einrichten (für Connect-/Billing-Events) → `STRIPE_WEBHOOK_SECRET`. *(Wird in Phase 5 implementiert; jetzt nur anlegen, wenn schon vorhanden.)*
4. Provision festlegen: `PLATFORM_FEE_BPS` (Default 1000 = 10 %).

> Die Connect-Onboarding-Logik (Express-Account je Praxis, Destination Charges, `application_fee`) wird in **Phase 5** umgesetzt. Für Phase 0 genügt es, den Account und die Keys bereitzustellen.

## 4. Resend (E-Mail)

1. [Resend](https://resend.com/) → API-Key → `RESEND_API_KEY`.
2. Absenderdomain verifizieren → `ADMIN_EMAIL_FROM` setzen.

## 5. Lokale Entwicklung

```bash
pnpm dev          # Next.js auf http://localhost:3000
pnpm emulators    # Firebase-Emulatoren (Auth 9099, Firestore 8080, Storage 9199)
```

Im Dev-Modus verbindet sich die App automatisch mit den Emulatoren (siehe `src/lib/firebase.ts`).

## 6. Rollen-Skripte

Personal-Rollen werden über Custom Claims gesetzt. **Hinweis:** Diese Skripte werden in Phase 1/2 um `TENANT_ID` erweitert.

```bash
EMAIL=person@praxis.de ROLE=physician TENANT_ID=<tid> pnpm tsx src/scripts/set-user-role.ts
```

---

## Offene Code-Aufgaben aus Phase 0 (für spätere Phasen vorgemerkt)

- Hardcoded `glow-advice.com` in `src/emails/patient-case-completed.tsx`, `src/emails/case-submitted.tsx` und `src/components/process/submission/index.tsx` → in **Phase 4 (Branding)** durch tenant-spezifische Werte ersetzen.
- `set-user-role.ts` / `remove-user-role.ts` → in **Phase 1** um `tenantId`-Claim erweitern.
