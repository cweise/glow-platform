# Glow Advice → Multi-Tenant-SaaS

**Architektur- & Migrationsplan**
Stand: 5. Juni 2026 · Status: **Entscheidungen final — bereit für Phase 0**

---

## 1. Ziel & Ausgangslage

**Heute:** `glow-advice` ist eine Single-Tenant-Anwendung, entwickelt für **eine** dermatologisch-ästhetische Praxis. Patient:innen füllen eine Anamnese aus, zahlen via Stripe, ein:e Ärzt:in der Praxis beantwortet den Fall (PDF + Mail).

**Ziel:** Eine **SaaS-Plattform**, auf der sich **beliebig viele Praxen selbst registrieren** können. Jede Praxis bekommt ihren eigenen, gebrandeten Patienten-Workflow, ihr eigenes Team, ihre eigenen Fälle und ihre eigene Abrechnung. Du (Plattform-Betreiber) verwaltest die Praxen zentral.

---

## 2. Ist-Architektur (verifiziert am Code)

| Bereich   | Heute                                                                                                                  |
| --------- | ---------------------------------------------------------------------------------------------------------------------- |
| Framework | Next.js 16 (App Router, React 19, Server Actions), TS, Tailwind 4, shadcn/ui                                           |
| Auth      | Firebase Auth, Session-Cookie (14 Tage), Rollen via **Custom Claims** (`physician`, `assistant`); Patient = ohne Rolle |
| Daten     | Firestore: `physicians`, `assistants`, `cases` (Top-Level-Collections)                                                 |
| Storage   | Firebase Storage: `patients/{userId}/cases/{caseId}/...`                                                               |
| Zahlung   | **Ein** Stripe-Account, Payment Intents; `caseId = paymentIntent.id.slice(3)`                                          |
| Mail/PDF  | Resend (ein Absender), `@react-pdf/renderer`                                                                           |
| Routing   | Route-Groups `(patient)` & `physician`, Parallel/Intercepting Routes (`@case`)                                         |
| Zuweisung | `submit-case` wählt **global** alle `physicians` mit `available == true`                                               |
| Rules     | Firestore-/Storage-Rules hängen an `request.auth.token.role`                                                           |

**Kernproblem für SaaS:** Es gibt nirgends einen Mandanten-Bezug. Jede Collection, jede Rule, jede Query, der Mail-Absender und das Branding sind implizit „die eine Praxis".

---

## 3. Getroffene Entscheidungen (final)

| #   | Thema                 | Entscheidung                                                                                                                                                                                                                                                                                   |
| --- | --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | **Tenant-Resolution** | **Pfad-Präfix** `glow-advice.de/t/{slug}/...` — kein Wildcard-DNS nötig, Subdomains später nachrüstbar                                                                                                                                                                                         |
| 2   | **Daten-Isolation**   | **Shared Collections + `tenantId`-Feld** — wenig Umbau, Filter als feste Konvention erzwungen                                                                                                                                                                                                  |
| 3   | **Auth-Modell**       | **Ein User-Pool + Custom Claims** `{ role, tenantId }` (Personal); Patienten global, ohne `tenantId`-Claim                                                                                                                                                                                     |
| 4a  | **Patient-Zahlung**   | **Stripe Connect (Express-Konten, Destination Charges)** — ein Plattform-Account deines Unternehmens, jede Praxis als verbundenes Konto; automatische Aufteilung & Auszahlung an die Praxis, Plattform behält Provision als `application_fee` ein. Stripe übernimmt KYC/Onboarding der Praxis. |
| 4b  | **SaaS-Gebühr**       | **Abo + Provision** — Provision automatisch via `application_fee` pro Fall; SaaS-Abo separat über Stripe Billing auf dem Plattform-Account                                                                                                                                                     |
| 5   | **Patient-Identität** | **Patient kann mehrere Praxen nutzen** — globaler Account, Praxis-Bezug pro Fall über `tenantId`                                                                                                                                                                                               |
| 6   | **Projekt-Setup**     | **Neues Repo + neues Firebase-Projekt** — bestehende Praxis läuft ungestört weiter, Migration später                                                                                                                                                                                           |

### Wichtige Konsequenzen aus der Kombination

- **Shared Collections + Multi-Praxis-Patient passen gut zusammen:** Patient sieht eigene Fälle per _Ownership_ (`patient.id == uid`), Personal sieht Fälle per `tenantId == token.tenantId`. Kein `tenantId`-Claim am Patienten nötig.
- **Filter-Disziplin ist sicherheitskritisch:** Da alle Tenants dieselben Collections teilen, muss **jede** Personal-Query zwingend `where("tenantId", "==", tid)` enthalten. → zentrale Query-Helper-Schicht + Rules als zweite Verteidigungslinie.
- **Provision ist automatisiert:** Über Stripe Connect wird die Provision pro Fall als `application_fee` automatisch einbehalten; der Rest geht per automatischer Auszahlung an das Express-Konto der Praxis. Keine Handarbeit.
- **KYC liegt bei Stripe:** Express bedeutet, Stripe übernimmt die gesetzlich nötige Verifizierung jeder Praxis — du musst das nicht selbst stemmen. Charge-Typ: **Destination Charges** (Zahlung läuft über den Plattform-Account, Stripe transferiert automatisch an die Praxis).
- **Neues Firebase-Projekt:** sauberer Schnitt, kein Risiko für Produktivdaten der bestehenden Praxis; Migration als eigener, kontrollierter Schritt (Phase 6).

---

## 4. Ziel-Architektur

### 4.1 Rollen

| Rolle            | Claim                                | Beschreibung                                                          |
| ---------------- | ------------------------------------ | --------------------------------------------------------------------- |
| `platform_admin` | `{ role: "platform_admin" }`         | **Du.** Verwaltet alle Tenants, Abos, Sperren, Metriken.              |
| `tenant_owner`   | `{ role: "tenant_owner", tenantId }` | Inhaber:in einer Praxis. Verwaltet Branding, Team, Abo, Behandlungen. |
| `physician`      | `{ role: "physician", tenantId }`    | Wie heute, an einen Tenant gebunden.                                  |
| `assistant`      | `{ role: "assistant", tenantId }`    | Wie heute, an Tenant gebunden.                                        |
| Patient          | _kein role/tenantId-Claim_           | Globaler Account; Praxis-Bezug pro Fall.                              |

### 4.2 Datenmodell (Firestore, Shared Collections + `tenantId`)

```
tenants/{tenantId}
  ├─ slug                       // für /t/{slug}
  ├─ name, status: "trial"|"active"|"suspended"
  ├─ branding: { logoUrl, primaryColor, accentColor, displayName }
  ├─ contact: { email, phone, address }
  ├─ supportedTreatments: AnamnesisValues["step1"]   // Praxis-Ebene
  ├─ stripe: { connectAccountId, subscriptionId, plan, commissionRate }
  ├─ mail: { fromName, replyTo }
  └─ owner: uid

physicians/{uid}     → { ...Physician, tenantId }
assistants/{uid}     → { ...Assistant, tenantId }
cases/{caseId}       → { ...Case, tenantId }          // patient.id = Owner
patientTenants/{uid}_{tenantId}   (optional)          // „welche Praxen nutzt dieser Patient"
```

> `Case`, `Physician`, `Assistant` (`src/lib/types/firestore.ts`) bekommen ein Pflichtfeld `tenantId`. `supportedTreatments` zieht auf Tenant-Ebene (welche Behandlungen bietet die Praxis an). Ein optionaler `patientTenants`-Eintrag erleichtert das Auflisten „meiner Praxen" für Multi-Praxis-Patient:innen.

### 4.3 Storage (gescoped)

```
tenants/{tenantId}/patients/{userId}/cases/{caseId}/...
tenants/{tenantId}/branding/logo.png
```

### 4.4 Routing (Pfad-Präfix)

```
glow-advice.de
  /                      → Landingpage / Plattform
  /register              → Praxis-Registrierung (Tenant-Onboarding)
  /admin                 → platform_admin: Tenant-Verwaltung
  /t/{slug}/             → Patient-Dashboard der Praxis (gebrandet)
  /t/{slug}/login | /form | /cases     → Patienten-Workflow, tenant-scoped
  /t/{slug}/physician/...               → Ärzte-/Personal-Portal der Praxis
  /t/{slug}/owner/...                   → Praxis-Verwaltung (Branding, Team, Abo)
```

Eine **Middleware** liest `{slug}` aus dem Pfad, löst die `tenantId` auf und reicht sie an Server-Komponenten/Actions durch. Unbekannter Slug → 404.

---

## 5. Sicherheits-Rules (Kernumbau)

Shared Collections → jede Regel prüft `tenantId` **und** Ownership. Skizze:

```js
function tid() { return request.auth.token.tenantId; }
function role() { return request.auth.token.role; }

match /cases/{caseId} {
  // Patient sieht eigene Fälle (praxisübergreifend), Personal die der eigenen Praxis
  allow read: if request.auth.uid == resource.data.patient.id
            || (resource.data.tenantId == tid() &&
                (role() == "physician" || role() == "assistant" || role() == "tenant_owner"))
            || role() == "platform_admin";
  allow update: if resource.data.tenantId == tid() &&
                   (role() == "physician" || role() == "assistant");
  // create läuft serverseitig über das Admin SDK (umgeht Rules) → dort tenantId setzen
}

match /physicians/{uid} {
  allow read: if resource.data.tenantId == tid() || role() == "platform_admin";
  allow update: if request.auth.uid == uid && role() == "physician"
             || (resource.data.tenantId == tid() && role() == "tenant_owner");
}

match /tenants/{tenantId} {
  allow read: if request.auth.token.tenantId == tenantId || role() == "platform_admin";
  allow write: if role() == "platform_admin"
             || (request.auth.token.tenantId == tenantId && role() == "tenant_owner");
}
```

Storage-Rules analog mit `tenantId` im Pfad. **Kritisch:** Custom Claims müssen `tenantId` für Personal zuverlässig tragen (beim Anlegen jedes Personal-Users setzen).

---

## 6. Was sich pro Feature ändert

| Feature                                   | Änderung                                                                                                                                                                                        |
| ----------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Middleware (neu)                          | `/t/{slug}` → `tenantId` auflösen, durchreichen; unbekannt → 404                                                                                                                                |
| `submit-case.ts`                          | Physician-Query auf `where("tenantId","==",tid)` + `available`; Case mit `tenantId` ablegen; Mail mit Tenant-Absender/Branding                                                                  |
| `login.ts` / `session.ts`                 | `Session` um `tenantId` erweitern; Personal-Login prüft Tenant; Patient-Login tenant-frei                                                                                                       |
| Query-Layer (neu)                         | zentrale Helper, die `tenantId`-Filter erzwingen (gegen Datenlecks)                                                                                                                             |
| Stripe (`stripe.ts`, `payment-intent.ts`) | **Stripe Connect** (Express): Payment Intent als Destination Charge auf das `connectAccountId` der Praxis routen, `application_fee_amount` = Provision; separates Stripe-Billing-Abo pro Praxis |
| Connect-Onboarding (neu)                  | Express-Onboarding-Link generieren, `connectAccountId` am Tenant speichern, Account-Status (Charges/Payouts aktiv) prüfen                                                                       |
| Branding                                  | Theme-Provider liest Tenant-Branding (Logo, Farben) → Patient-UI, E-Mails, PDF                                                                                                                  |
| E-Mails (`resend.ts`, `src/emails/*`)     | Absendername/Reply-To/Logo pro Tenant                                                                                                                                                           |
| PDF (`api/cases/[id]/pdf`)                | Praxis-Logo & -Name im Dokument                                                                                                                                                                 |
| Scripts (`set-user-role.ts`)              | Claims um `tenantId`; neue Onboarding-Skripte                                                                                                                                                   |
| Firestore-Indexe                          | Neu für `tenantId`-gefilterte Queries                                                                                                                                                           |

---

## 7. Tenant-Onboarding-Flow (neu)

1. Praxis registriert sich auf `/register` (Name, Inhaber-E-Mail, Wunsch-Slug).
2. System legt `tenants/{tid}` (Status `trial`) an, erstellt `tenant_owner`-User + Claims `{ role, tenantId }`.
3. **Stripe-Connect-Onboarding (Express):** Express-Account anlegen → Onboarding-Link → Praxis durchläuft KYC bei Stripe → `connectAccountId` am Tenant speichern, Status prüfen.
4. Praxis konfiguriert: Branding (Logo/Farben), angebotene Behandlungen, Team (Ärzt:innen/Assistenz einladen → Claims setzen).
5. **SaaS-Abo** abschließen (Stripe Billing) + Provisionssatz hinterlegen → Status `active`.
6. Patienten-Workflow live unter `/t/{slug}`.

---

## 8. Migration der bestehenden Praxis (Tenant Zero)

Da **neues Firebase-Projekt**: kontrollierter Umzug statt In-Place.

1. Tenant-Dokument für die bestehende Praxis im neuen Projekt anlegen.
2. Migrationsskript: `physicians`, `assistants`, `cases` ins neue Projekt kopieren, jeweils `tenantId = tid0` setzen; Storage-Objekte unter `tenants/{tid0}/…` umhängen.
3. Custom Claims aller bestehenden Personal-User um `tenantId = tid0` ergänzen (im neuen Projekt neu anlegen/migrieren).
4. Stripe: bestehende Historie bleibt; für die Praxis ein Express-Connect-Konto anlegen, künftige Zahlungen laufen als Destination Charges mit automatischer Auszahlung.
5. Cutover planen (keine offenen Fälle verlieren, Parallelbetrieb bis Freigabe).

---

## 9. Phasen-Roadmap

Stand Dezember 2026: Phasen 0–4 umgesetzt (Phase 4: siehe `SETUP.md`, Abschnitt „Branding pro Praxis“). Stripe Connect aus Phase 3 ist nach Phase 5 gewandert.

| Phase | Inhalt                                                                                                                  | Ergebnis                             |
| ----- | ----------------------------------------------------------------------------------------------------------------------- | ------------------------------------ |
| **0** | Neues Repo aus `glow-advice` forken, neues Firebase-Projekt, Env/Naming-Setup                                           | Lauffähige Kopie                     |
| **1** | Tenant-Datenmodell + Middleware (`/t/{slug}`) + Claims-Erweiterung + Query-Helper                                       | Requests sind tenant-aware           |
| **2** | Bestehende Flows tenant-scopen (`tenantId` überall), Rules umbauen                                                      | App läuft tenant-scoped              |
| **3** | Tenant-Onboarding (`/register`) + Stripe-Connect-Onboarding (Express) + Owner-Verwaltung (Branding, Team, Behandlungen) | Neue Praxen anlegbar & zahlungsfähig |
| **4** | Branding/Theming durchziehen (UI, Mail, PDF)                                                                            | Gebrandeter Patienten-Workflow       |
| **5** | Connect Destination Charges + `application_fee` (Provision) + Stripe Billing (Abo) + Plattform-Admin-Bereich            | Geld- & Verwaltungsebene             |
| **6** | Migration Tenant Zero + Härtung/Tests + Cutover                                                                         | Produktionsreif                      |

---

## 10. Nächster Schritt

Alle Leitentscheidungen sind getroffen. **Phase 0** kann starten: neues Repo forken + neues Firebase-Projekt aufsetzen. Sag Bescheid, dann lege ich los — oder wir verfeinern vorab einzelne Phasen (z. B. die Rules oder den Onboarding-Flow) im Detail.
