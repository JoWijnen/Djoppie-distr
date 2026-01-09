# 🎉 Djoppie Dashboard v0.2.0 - Nieuwe Features

## Overzicht

Versie 0.2.0 brengt krachtige nieuwe functionaliteit naar Djoppie Dashboard, waardoor je meerdere computers tegelijk kunt beheren, real-time monitoring kunt opzetten, en data kunt exporteren voor rapportage.

---

## 📋 Bulk Operations

Beheer meerdere computers tegelijk met de bulk operations functionaliteit.

### Gebruik

1. Klik op **"Bulk Operaties"** in het hoofdmenu
2. Voer hostnamen in (één per regel) of laad een tekstbestand
3. Kies een actie:
   - **Status Check** - Controleer ping en WinRM status
   - **Bulk Enforce** - Installeer software op alle computers
   - **Software Inventaris** - Verzamel software data van alle computers

### Features

- ✅ Tekstbestand inladen (.txt)
- ✅ Real-time voortgangsbalk met animatie
- ✅ Resultaten in overzichtelijke tabel
- ✅ Direct exporteren naar CSV
- ✅ Configureerbare throttle (1-20 gelijktijdige acties)

### Voorbeeld Workflow

```
1. Maak targets.txt met hostnames:
   PC-0123
   PC-0124
   PC-0125

2. Laad bestand in dashboard
3. Klik "Bulk Enforce"
4. Wacht tot alle computers klaar zijn
5. Exporteer resultaten voor rapportage
```

**Voordelen:**

- Tijd besparen bij grote rollouts
- Overzichtelijk resultatenrapport
- Geen handmatige herhaling nodig

---

## 📊 Real-time Monitoring

Monitor de status van meerdere computers automatisch met configureerbare intervals.

### Gebruik

1. Klik op **"Monitoring"** in het hoofdmenu
2. Voer hostnamen in (één per regel)
3. Stel refresh interval in (standaard: 30 seconden)
4. Klik **"Start Monitoring"**

### Features

- ✅ Automatische updates op ingesteld interval
- ✅ Live statistieken dashboard (Online/Offline/Partial/Total)
- ✅ Kleurgecodeerde status cards per computer
- ✅ Laatste check timestamp per computer
- ✅ Start/Stop functionaliteit
- ✅ Handmatige refresh optie

### Dashboard Statistieken

- **Online** - Ping én WinRM bereikbaar (groen)
- **Offline** - Ping niet bereikbaar (rood)
- **Partial** - Ping wel, WinRM niet (oranje)
- **Total** - Totaal aantal gemonitorde computers

### Voorbeeld Use Cases

- **Ochtend check** - Controleer welke computers online zijn
- **Rollout monitoring** - Track computers tijdens software installatie
- **Uptime monitoring** - Houd kritieke systems in de gaten
- **Troubleshooting** - Volg computer status tijdens fixes

**Tips:**

- Gebruik korte intervals (10-15s) voor kritieke monitoring
- Gebruik lange intervals (60-120s) voor algemeen overzicht
- Export monitoring data voor historische analyse

---

## 💾 Export/Import Center

Exporteer en importeer data in verschillende formaten voor rapportage en backup.

### Export Opties

#### 1. Profielen Export

- **JSON** - Volledige profiel data inclusief packages
- **CSV** - Tabelformaat voor Excel/spreadsheets

#### 2. Toewijzingen Export

- **JSON** - Computer-profiel mapping
- **CSV** - Platte structuur (target, profile)

#### 3. Monitoring Data Export

- **JSON** - Huidige monitoring resultaten met timestamps
- **CSV** - Status overzicht voor rapportage

#### 4. Software Inventaris Export

- **CSV** - Export vanuit software inventaris sectie
- Bevat: Name, Version, Publisher, InstallDate

#### 5. Bulk Results Export

- **CSV** - Exporteer bulk operatie resultaten
- Direct na bulk actie beschikbaar

### Import Functionaliteit

- Importeer assignments.json backup
- Restore profielen configuratie
- **Let op:** Import overschrijft bestaande data!

### Gebruik

1. Klik op **"Export Center"** in het hoofdmenu
2. Kies data type (Profielen/Toewijzingen/Monitoring)
3. Klik **JSON** of **CSV** knop
4. Bestand wordt automatisch gedownload

### Bestandsnamen

Alle exports krijgen automatisch een timestamp:

- `profiles-1704816000000.json`
- `assignments-1704816000000.csv`
- `monitoring-1704816000000.json`
- `bulk-results-1704816000000.csv`
- `software-PC-0123-1704816000000.csv`

---

## 🎨 UI Verbeteringen

### Nieuwe Visuele Elementen

- **Animated Progress Bar** - Met gestreept patroon tijdens bulk operaties
- **Monitoring Stat Cards** - Gradient colored statistieken
- **Export Cards** - Hover effecten en duidelijke iconen
- **Textarea Support** - Monospace font voor hostname lijsten
- **File Input Styling** - Dashed border met hover states

### Kleuren Schema Uitgebreid

- **Roze** (#ec4899) - Bulk Operations card
- **Cyan** (#06b6d4) - Monitoring card
- **Groen** (#10b981) - Export Center card

### Animaties

- Progress bar stripe animation
- Pulsing effect voor active monitoring
- Smooth transitions op alle interactieve elementen

---

## 🔧 Technische Details

### Nieuwe API Endpoints

```
GET  /api/assignments-all     - Alle toewijzingen
```

### JavaScript Functies

- `bulkCheckStatus()` - Bulk status check
- `bulkEnforce()` - Bulk enforce
- `bulkGetSoftware()` - Bulk software inventaris
- `startMonitoring()` - Start monitoring loop
- `stopMonitoring()` - Stop monitoring
- `refreshMonitoring()` - Manual refresh
- `exportProfiles(format)` - Export profielen
- `exportAssignments(format)` - Export toewijzingen
- `exportMonitoring(format)` - Export monitoring data
- `exportSoftware()` - Export software inventaris
- `exportBulkResults()` - Export bulk resultaten
- `convertToCSV(data)` - CSV conversie
- `downloadFile()` - File download helper

### Performance

- Client-side CSV generation (geen server load)
- Efficient interval management (clearing on stop)
- Progress tracking zonder performance impact
- Lazy loading van monitoring data

---

## 📖 Quick Reference

### Keyboard Shortcuts

- **Enter** in hostname velden - Actie uitvoeren
- **Ctrl+C** in server console - Server stoppen

### Best Practices

**Bulk Operations:**

- Test eerst met kleine groep (3-5 computers)
- Gebruik throttle 5-10 voor optimale performance
- Monitor eerst, dan enforce

**Monitoring:**

- Start met 30-60 seconden interval
- Gebruik niet teveel targets (max 20-30)
- Stop monitoring wanneer niet in gebruik

**Export:**

- Exporteer regelmatig backups van assignments
- Gebruik CSV voor rapportage in Excel
- Gebruik JSON voor backup/restore

---

## 🚀 Komende Features (Roadmap)

Mogelijke toekomstige uitbreidingen:

- Scheduling van bulk operations
- Email notificaties bij monitoring events
- Grafische status geschiedenis
- Advanced filtering en sorting
- Bulk profile assignment
- Custom monitoring intervals per target
- Export naar PDF rapportage

---

## 🐛 Troubleshooting

### Bulk Operations te langzaam

- Verhoog throttle waarde
- Check netwerk latency naar computers
- Gebruik PowerShell 7 voor betere parallel performance

### Monitoring blijft hangen

- Stop en herstart monitoring
- Check of computers bereikbaar zijn
- Verlaag aantal targets

### Export werkt niet

- Check browser console voor errors (F12)
- Verifieer dat data geladen is
- Probeer andere browser (Chrome/Edge aanbevolen)

---

**Versie:** 0.2.0
**Release Datum:** 2026-01-09
**Compatibiliteit:** PowerShell 5.1+, Moderne browsers

🐾 **Djoppie Dashboard** - Gemeente Diepenbeek IT
