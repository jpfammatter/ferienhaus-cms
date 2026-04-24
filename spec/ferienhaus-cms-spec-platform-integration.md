# 🔗 Feature Spec: Platform Integration / Channel Manager

> **Erweiterung des bestehenden Ferienhaus CMS**
> Dieses Dokument beschreibt ausschliesslich das neue Feature. Es baut auf dem bestehenden Spec (`ferienhaus-cms-spec.md`) auf.

---

## Ziel

Das CMS wird um einen **Channel Manager** erweitert. Dieser erlaubt es, das Ferienhaus auf externen Buchungsplattformen (z.B. Airbnb, Booking.com, VRBO) zu verwalten — und zwar vollständig aus der eigenen Applikation heraus. Texte, Bilder, Preise und Verfügbarkeiten werden zentral im CMS gepflegt und an die Plattformen synchronisiert. Eingehende Buchungen von externen Plattformen werden automatisch ins CMS importiert.

---

## Architektur-Überblick

```
┌─────────────────────────────────────┐
│           Ferienhaus CMS            │
│                                     │
│  ┌──────────┐    ┌───────────────┐  │
│  │  Admin   │    │  Channel      │  │
│  │  Panel   │───▶│  Manager      │  │
│  └──────────┘    └──────┬────────┘  │
│                         │           │
│                  ┌──────▼────────┐  │
│                  │  Sync Engine  │  │
│                  │ (Cron + API)  │  │
│                  └──────┬────────┘  │
└─────────────────────────┼───────────┘
                          │
          ┌───────────────┼───────────────┐
          ▼               ▼               ▼
   ┌─────────────┐ ┌─────────────┐ ┌─────────────┐
   │   Airbnb    │ │ Booking.com │ │   VRBO /    │
   │     API     │ │     API     │ │  beliebig   │
   └─────────────┘ └─────────────┘ └─────────────┘
```

**Kernprinzip:** Das CMS ist die **Single Source of Truth**. Alle Daten werden von hier aus verwaltet und an die Plattformen gepusht — niemals umgekehrt (ausser Buchungen).

---

## Datenbankschema (Erweiterungen)

```prisma
// Registrierte externe Plattformen
model Platform {
  id            String            @id @default(cuid())
  name          String            // z.B. "Airbnb", "Booking.com"
  slug          String            @unique // z.B. "airbnb", "booking-com"
  isActive      Boolean           @default(true)
  credentials   Json              // API Keys, Tokens etc. (verschlüsselt gespeichert)
  listingId     String?           // ID des Inserats auf der Plattform
  lastSyncAt    DateTime?
  syncStatus    SyncStatus        @default(IDLE)
  createdAt     DateTime          @default(now())
  syncLogs      SyncLog[]
  bookings      Booking[]
}

model SyncLog {
  id          String     @id @default(cuid())
  platformId  String
  platform    Platform   @relation(fields: [platformId], references: [id])
  type        SyncType   // PUSH_CONTENT | PUSH_AVAILABILITY | PUSH_PRICING | PULL_BOOKINGS
  status      SyncStatus // SUCCESS | FAILED | RUNNING | IDLE
  message     String?    // Fehlermeldung oder Erfolgsinfo
  createdAt   DateTime   @default(now())
}

// Listing-Daten: Texte, Bilder, Ausstattung — zentral verwaltet
model ListingData {
  id            String   @id @default(cuid())
  locale        String   // "de" | "en"
  title         String
  description   String   @db.Text
  amenities     Json     // Array von Strings: ["WLAN", "Parkplatz", ...]
  houseRules    String?  @db.Text
  images        Json     // Array: [{ url, caption, order }]
  updatedAt     DateTime @updatedAt
}

// Preiskonfiguration
model PricingConfig {
  id                String   @id @default(cuid())
  basePrice         Float    // Preis pro Nacht (Standard)
  cleaningFee       Float
  extraGuestFee     Float    // Ab welcher Gästezahl
  extraGuestAfter   Int      // z.B. ab 4 Personen
  currency          String   @default("CHF")
  minStay           Int      @default(1) // Mindestaufenthalt in Nächten
  seasonalPrices    Json?    // [{ from, to, pricePerNight }]
  updatedAt         DateTime @updatedAt
}

// Erweiterung des bestehenden Booking-Models
// Neue Felder hinzufügen:
// platformId    String?          // null = Direktbuchung über Website
// platform      Platform?        @relation(fields: [platformId], references: [id])
// externalId    String?          // ID der Buchung auf der externen Plattform
// platformName  String?          // Snapshot: "Airbnb", "Booking.com" etc.

enum SyncType {
  PUSH_CONTENT
  PUSH_AVAILABILITY
  PUSH_PRICING
  PULL_BOOKINGS
}

enum SyncStatus {
  IDLE
  RUNNING
  SUCCESS
  FAILED
}
```

---

## Neue Admin-Seiten

### 1. Channel Manager Übersicht (`/admin/channels`)

Hauptseite des Channel Managers. Zeigt alle konfigurierten Plattformen als Karten:

**Pro Plattform-Karte:**
- Logo + Name der Plattform
- Status: Verbunden / Nicht verbunden / Fehler
- Letzter Sync-Zeitpunkt
- Sync-Status-Badge (Idle / Running / Success / Failed)
- Buttons: `Einstellungen` | `Jetzt synchronisieren` | `Verbindung trennen`

**Oben auf der Seite:**
- `+ Neue Plattform hinzufügen` Button
- Globaler `Alle synchronisieren` Button

---

### 2. Plattform hinzufügen / konfigurieren (`/admin/channels/[platformId]`)

Formular zur Konfiguration einer Plattform. Aufgebaut in Tabs:

**Tab 1: Verbindung**
- Plattform-Name (Freitext oder Auswahl aus Vorlagen: Airbnb, Booking.com, VRBO)
- Slug (auto-generiert)
- API Key / Access Token (verschlüsselt gespeichert via AES-256)
- Listing-ID auf der Plattform
- `Verbindung testen` Button → Live-Check ob Credentials funktionieren

**Tab 2: Sync-Einstellungen**
- Auto-Sync aktivieren (Toggle)
- Auto-Sync Intervall (15 Min / 30 Min / 1 Std / 6 Std)
- Welche Daten synchronisieren (Checkboxen):
  - ✅ Texte & Bilder
  - ✅ Verfügbarkeit
  - ✅ Preise
  - ✅ Buchungen importieren

**Tab 3: Sync-Logs**
- Tabelle aller Sync-Vorgänge dieser Plattform
- Spalten: Zeitpunkt, Typ, Status, Meldung
- Filterbar nach Typ und Status

---

### 3. Listing-Daten verwalten (`/admin/channels/listing`)

Zentrale Seite für alle Inhalte, die an Plattformen gesendet werden:

**Abschnitt: Texte (pro Sprache: DE / EN)**
- Inserat-Titel
- Beschreibung (Textarea, Rich Text)
- Hausregeln

**Abschnitt: Ausstattung / Amenities**
- Checkbox-Liste mit vordefinierten Optionen (WLAN, Parkplatz, Küche, Waschmaschine etc.)
- Freitext-Feld für weitere Merkmale

**Abschnitt: Bilder**
- Bild-Upload mit Drag & Drop Sortierung
- Bildunterschrift pro Bild
- Hinweis: "Diese Bilder werden an alle verbundenen Plattformen gesendet"

**Speichern + Sync-Button:** Speichert lokal UND triggert sofort einen Content-Push an alle aktiven Plattformen.

---

### 4. Preiskonfiguration (`/admin/channels/pricing`)

**Basispreise:**
- Preis pro Nacht (Standard)
- Reinigungsgebühr
- Zusatzkosten pro Person (ab X Personen)
- Mindestaufenthalt (Nächte)
- Währung

**Saisonpreise (optional):**
- Tabelle mit Datumsbereich + Preis pro Nacht
- Zeilen hinzufügen / entfernen
- z.B.: 15.07–31.08 → CHF 180/Nacht

**Speichern + Sync:** Speichert und pusht Preise an alle aktiven Plattformen.

---

### 5. Erweiterung: Buchungsübersicht (`/admin/bookings`)

Die bestehende Buchungstabelle wird um folgende Spalten/Elemente erweitert:

- **Plattform-Badge** pro Buchung: 
  - 🏠 `Direkt` (grau) — über eigene Website
  - ✈️ `Airbnb` (rot) — importiert von Airbnb
  - 🏨 `Booking.com` (blau) — importiert von Booking.com
  - etc.
- **Filter nach Plattform** (Dropdown oben in der Tabelle)
- **Externe Buchungs-ID** in der Detailansicht sichtbar

---

### 6. Erweiterung: Kalender (`/admin/calendar`)

- Externe Buchungen erscheinen im Kalender mit Plattform-Label
- Farblegende erweitert um Plattform-Farben
- Geblockte Zeiträume durch externe Buchungen werden **automatisch** als nicht verfügbar markiert → verhindert Doppelbuchungen

---

## Sync Engine

### Technologie
**Vercel Cron Jobs** (via `vercel.json`) für automatischen Sync.

```json
// vercel.json
{
  "crons": [
    {
      "path": "/api/sync/auto",
      "schedule": "*/15 * * * *"
    }
  ]
}
```

### Sync-Ablauf (pro Plattform)

```
1. PUSH_CONTENT
   → Listing-Daten (Titel, Beschreibung, Bilder, Amenities) an Plattform senden

2. PUSH_AVAILABILITY
   → Alle bestätigten Buchungen (aller Plattformen + Direkt) als blockierte Daten senden
   → Verhindert Doppelbuchungen auf der Plattform-Seite

3. PUSH_PRICING
   → Basispreis, Reinigungsgebühr, Saisonpreise an Plattform senden

4. PULL_BOOKINGS
   → Neue Buchungen von der Plattform abrufen
   → Prüfen ob externe ID bereits in DB existiert (Duplikat-Check)
   → Neue Buchungen in DB anlegen (mit platformId + externalId)
   → Konflikt-Check: Überschneidet sich die neue Buchung mit einer bestehenden?
        → JA: Buchung mit Status CONFLICT speichern, Admin im Dashboard warnen
        → NEIN: Buchung mit Status CONFIRMED speichern
```

### Konflikt-Handling (Doppelbuchungsschutz)

- Nach jedem `PULL_BOOKINGS` wird geprüft, ob der Zeitraum bereits durch eine andere Buchung belegt ist
- Bei Konflikt: Buchungsstatus wird auf `CONFLICT` gesetzt (neuer Status im Enum)
- Im Dashboard erscheint ein **roter Warn-Banner**: "⚠️ 1 Buchungskonflikt gefunden — bitte prüfen"
- In der Buchungsübersicht wird die Konflikt-Buchung rot markiert
- Admin entscheidet manuell welche Buchung gilt und storniert die andere
- Nach manueller Auflösung: Verfügbarkeit wird sofort an alle Plattformen gepusht

```prisma
// Erweiterung BookingStatus Enum:
enum BookingStatus {
  PENDING
  CONFIRMED
  CANCELLED
  CONFLICT   // NEU: Doppelbuchungs-Konflikt
}
```

---

## API Routes (Neue Endpoints)

| Method | Route | Beschreibung | Auth |
|---|---|---|---|
| GET | `/api/channels` | Alle Plattformen abrufen | Admin |
| POST | `/api/channels` | Neue Plattform hinzufügen | Admin |
| GET | `/api/channels/[id]` | Plattform-Details | Admin |
| PATCH | `/api/channels/[id]` | Plattform-Einstellungen updaten | Admin |
| DELETE | `/api/channels/[id]` | Plattform entfernen | Admin |
| POST | `/api/channels/[id]/test` | Verbindung testen | Admin |
| POST | `/api/channels/[id]/sync` | Manueller Sync triggern | Admin |
| POST | `/api/sync/auto` | Auto-Sync (Cron Job) | Cron Secret |
| GET | `/api/listing` | Listing-Daten abrufen | Admin |
| PUT | `/api/listing` | Listing-Daten speichern | Admin |
| GET | `/api/pricing` | Preiskonfiguration abrufen | Admin |
| PUT | `/api/pricing` | Preiskonfiguration speichern | Admin |

---

## Plattform-Adapter Architektur

Um beliebige Plattformen zu unterstützen, wird ein **Adapter-Pattern** verwendet:

```typescript
// lib/platform-adapters/types.ts

export interface PlatformAdapter {
  name: string
  slug: string

  // Verbindung prüfen
  testConnection(credentials: Record<string, string>): Promise<boolean>

  // Daten pushen
  pushContent(data: ListingData): Promise<void>
  pushAvailability(blockedDates: DateRange[]): Promise<void>
  pushPricing(pricing: PricingConfig): Promise<void>

  // Buchungen importieren
  pullBookings(): Promise<ExternalBooking[]>
}

export interface ExternalBooking {
  externalId: string
  guestName: string
  guestEmail?: string
  checkIn: Date
  checkOut: Date
  guests: number
  totalPrice: number
  currency: string
  status: 'confirmed' | 'pending' | 'cancelled'
}
```

**Konkrete Adapter:**

```
lib/platform-adapters/
├── types.ts           # Interface-Definitionen (siehe oben)
├── airbnb.ts          # Airbnb API Adapter
├── booking-com.ts     # Booking.com API Adapter (Stub für MVP)
├── vrbo.ts            # VRBO Adapter (Stub für MVP)
└── index.ts           # Adapter-Registry (slug → Adapter)
```

Neue Plattformen können durch Implementierung des `PlatformAdapter` Interface und Registrierung im `index.ts` hinzugefügt werden — ohne Änderungen am restlichen Code.

---

## Airbnb API Integration (Referenz-Implementierung)

> ⚠️ Airbnb erfordert einen offiziellen **Partner/Host API Zugang**. Dieser muss separat bei Airbnb beantragt werden.

Verwendete Airbnb APIs:
- **Listings API** → Texte, Bilder, Amenities pushen
- **Availability API** → Verfügbarkeiten und Blockierungen setzen
- **Pricing API** → Preise pro Nacht setzen
- **Reservations API** → Buchungen abrufen

Authentifizierung: OAuth 2.0 (Access Token + Refresh Token, gespeichert in `Platform.credentials`)

---

## Sicherheit

- API Keys und Tokens werden **AES-256 verschlüsselt** in der DB gespeichert (nie im Klartext)
- Der Auto-Sync Cron Endpoint `/api/sync/auto` ist mit einem **CRON_SECRET** geschützt (Umgebungsvariable), der in Vercel gesetzt wird
- Alle anderen Channel-API-Routes sind hinter der **Admin-Session** geschützt

---

## Neue Umgebungsvariablen

```env
# Cron Job Schutz
CRON_SECRET=...

# Verschlüsselung für API Keys in DB
ENCRYPTION_KEY=...   # 32-Byte AES Key

# Airbnb (optional, pro Instanz konfigurierbar)
# Werden nicht als Env-Variable gespeichert,
# sondern verschlüsselt in der Platform-Tabelle der DB
```

---

## MVP Scope dieses Features

### ✅ Im MVP enthalten
- Platform-Adapter-Architektur (generisch erweiterbar)
- Airbnb als vollständig implementierter Adapter
- Booking.com + VRBO als Stubs (Struktur vorhanden, API-Calls als TODO markiert)
- Listing-Daten zentral verwalten (Texte, Bilder, Amenities)
- Preiskonfiguration mit Saisonpreisen
- Auto-Sync via Vercel Cron (alle 15 Min, konfigurierbar)
- Manueller Sync-Button pro Plattform + "Alle synchronisieren"
- Buchungsimport mit Plattform-Badge in Buchungsübersicht und Kalender
- Doppelbuchungsschutz mit CONFLICT-Status und Admin-Warnung
- Sync-Logs pro Plattform
- Verschlüsselte Speicherung von API-Credentials

### ❌ Nicht im MVP
- Automatische Konfliktauflösung
- Webhook-Empfang von Plattformen (Echtzeit-Updates)
- Bewertungen von Plattformen importieren
- Mehrsprachige Listing-Texte an Plattformen senden (nur EN im ersten Schritt)
- Reporting / Umsatz-Auswertung pro Plattform

---

## Hinweise für den KI-Agenten

- Das Adapter-Pattern ist zwingend zu verwenden — kein plattform-spezifischer Code ausserhalb von `lib/platform-adapters/`
- Der Cron-Endpoint muss das `CRON_SECRET` Header prüfen bevor er ausgeführt wird: `Authorization: Bearer ${CRON_SECRET}`
- Credentials in `Platform.credentials` immer verschlüsseln/entschlüsseln via `lib/encryption.ts` (AES-256-GCM)
- Beim `PULL_BOOKINGS` zuerst auf Duplikate prüfen (`externalId` bereits vorhanden?) bevor eine neue Buchung angelegt wird
- Sync-Logs für jeden Sync-Schritt schreiben — auch bei Erfolg, nicht nur bei Fehlern
- Der CONFLICT-Status muss im Dashboard sichtbar sein (roter Banner mit Anzahl offener Konflikte)
