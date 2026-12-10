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
3. Webhook-Endpoint einrichten (für Connect-/Billing-Events) → `STRIPE_WEBHOOK_SECRET`. _(Wird in Phase 5 implementiert; jetzt nur anlegen, wenn schon vorhanden.)_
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

- ~~Hardcoded `glow-advice.com` in E-Mails und Submission-Seite~~ → in Phase 4 erledigt (Werte kommen aus dem Praxis-Branding, siehe unten).
- `set-user-role.ts` / `remove-user-role.ts` → in **Phase 1** um `tenantId`-Claim erweitern.

---

## Branding pro Praxis (Phase 4)

Das Branding pflegt die Inhaber:in unter `/t/{slug}/owner` (Anzeigename, Logo, Titelbild, Primär-/Akzentfarbe, Kontakt). Zentrale Logik: `src/lib/branding.ts` (`toTenantBranding`).

| Wo                          | Wie                                                                                                                                                                                                                                 |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Web-UI unter `/t/{slug}`    | `src/app/t/[slug]/layout.tsx` setzt `--brand-*` auf `:root` → Tailwind-Farben `brand`, `brand-foreground`, `brand-accent`; Client-Komponenten lesen Logo/Name/Kontakt über `useTenantBranding()`. Seitentitel: `… - {Anzeigename}`. |
| E-Mails                     | `EmailBranding` als Prop; Absender „{Praxis} über Glow“, Reply-To = Kontakt-E-Mail der Praxis. Links per `NEXT_PUBLIC_SITE_URL` + `/t/{slug}/…`.                                                                                    |
| PDF (`/api/cases/[id]/pdf`) | Kopf mit Logo (nur PNG/JPG) bzw. Name in Primärfarbe, Fußzeile mit Kontakt.                                                                                                                                                         |
| Antwortvorlage Ärzt:in      | Telefon bzw. E-Mail + Praxisname aus dem Branding (`src/lib/answer-template.ts`).                                                                                                                                                   |

Ohne gesetzte Farben greift das bisherige Design (neutral-500). Logo- und Titelbild-URLs werden nur akzeptiert, wenn sie aus `tenants/{tenantId}/branding/` im eigenen Storage-Bucket stammen (Schutz vor SSRF beim PDF-Rendering).

**Noch offen:** eigenes Glow-Plattform-Logo (die Plattform-Logins zeigen bis dahin einen Text-Schriftzug); Pilotpraxis-Assets (`src/assets/logo.svg`, `team.jpg`, `reception.jpg`, `public/emails/logo.png`) werden in Phase 6 als Branding von Tenant Zero hochgeladen und danach entfernt; Impressumsangaben/Adresse pro Praxis im E-Mail-Footer (rechtlich prüfen).
