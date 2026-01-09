# 🐾 Djoppie Web Dashboard - Gebruikershandleiding

## Overzicht

Het Djoppie Web Dashboard is een moderne, gebruiksvriendelijke web interface voor het beheren van software distributie binnen Gemeente Diepenbeek. Met een vriendelijk design en intuïtieve bediening maakt het software beheer eenvoudig en overzichtelijk.

## Starten van het Dashboard

### Eenvoudig starten
```powershell
.\Start-Djoppie-Web.ps1
```

Het dashboard opent automatisch in je browser op `http://localhost:8080`

### Geavanceerde opties

**Aangepaste poort:**
```powershell
.\Start-Djoppie-Web.ps1 -Port 8081
```

**Zonder automatische browser:**
```powershell
.\Start-Djoppie-Web.ps1 -NoBrowser
```

## Interface Onderdelen

### 1. Snel Starten
Op de hoofdpagina vind je vier hoofdfuncties:

- **💻 Computer Status** - Check de status van een toestel (Ping + WinRM)
- **📦 Profielen** - Bekijk beschikbare software profielen
- **🔗 Toewijzingen** - Beheer welke profielen toegewezen zijn aan computers
- **⚡ Enforce** - Installeer software op basis van toegewezen profielen

### 2. Computer Status Check

**Gebruik:**
1. Klik op "Computer Status"
2. Voer de hostnaam in (bv: PC-0123)
3. Klik op "Status Controleren"

**Resultaat:**
- ✓ Ping status (online/offline)
- ✓ WinRM beschikbaarheid
- ✗ Eventuele foutmeldingen

### 3. Profielen Beheren

**Bekijken:**
1. Klik op "Profielen"
2. Klik op "Profielen Laden"
3. Zie overzicht met alle beschikbare profielen

**Details:**
- Profielnaam
- Type (baseline/addon)
- Aantal packages
- Details knop voor volledige package lijst

**Standaard Profielen:**
- **Core-Client** - Basis software (7zip, Chrome, Notepad++)
- **Laptop-Client** - Extra's voor laptops (PowerShell 7)
- **IT-Tools** - IT tooling (VSCode, Git, PowerShell 7)

### 4. Toewijzingen

**Toewijzingen bekijken:**
1. Klik op "Toewijzingen"
2. Voer hostnaam in
3. Klik op "Bekijken"

**Profiel toewijzen:**
1. Voer hostnaam in (bv: PC-0123)
2. Voer profielnaam in (bv: Core-Client)
3. Klik op "Toewijzen"

**Profiel verwijderen:**
1. Voer hostnaam en profielnaam in
2. Klik op "Verwijderen"

### 5. Software Installeren (Enforce)

**Belangrijk:** Dit installeert alle software van toegewezen profielen!

**Gebruik:**
1. Klik op "Enforce"
2. Voer hostnaam in
3. Klik op "Enforce Starten"
4. Bevestig de actie

**Resultaat:**
- ✓ Installed - Software nieuw geïnstalleerd
- ✓ AlreadyInstalled - Software al aanwezig
- ✗ Failed - Installatie mislukt (zie details)

**Duur:** Enkele minuten tot 10+ minuten afhankelijk van aantal packages

### 6. Software Inventaris

**Gebruik:**
1. Scroll naar "Software Inventaris"
2. Voer hostnaam in
3. Klik op "Software Laden"

**Resultaat:**
Overzicht van alle geïnstalleerde software met:
- Naam
- Versie
- Uitgever
- Installatie datum

## Tips & Trucs

### Keyboard Shortcuts
- **Enter** in invoervelden = Actie uitvoeren
- **Ctrl+C** in server console = Server stoppen

### Toast Notificaties
Rechts bovenin verschijnen meldingen voor:
- ✓ Succesvolle acties (groen)
- ℹ Informatieve berichten (blauw)
- ⚠ Waarschuwingen (geel)
- ✗ Fouten (rood)

### Typische Workflow

**Nieuwe computer inrichten:**
1. Check status (Ping + WinRM)
2. Wijs Core-Client profiel toe
3. Wijs eventueel extra profielen toe (Laptop-Client, IT-Tools)
4. Run enforce
5. Verifieer met software inventaris

**Bestaande computer controleren:**
1. Check status
2. Bekijk toegewezen profielen
3. Bekijk software inventaris
4. Vergelijk met profiel requirements

## Troubleshooting

### "Port already in use"
Poort 8080 is bezet. Probeer:
```powershell
.\Start-Djoppie-Web.ps1 -Port 8081
```

### "WinRM not available"
Computer is niet bereikbaar via WinRM:
- Check firewall settings
- Verifieer WinRM service status
- Run Enable-WinRM script via GPO/Intune

### "No profiles assigned"
Computer heeft geen profielen:
- Wijs eerst profiel(en) toe via "Toewijzingen"
- Minimaal één profiel nodig voor enforce

### API Errors
Bij API fouten:
- Check netwerk connectiviteit
- Verifieer credentials/permissions
- Check logs in `logs/` directory

## Design Thema

**Kleuren:**
- 🔵 Primair Blauw - Hoofdacties en primaire elementen
- 🟠 Secundair Oranje - Accenten en hover states
- 🟢 Groen - Success states en positieve feedback
- 🔴 Rood - Errors en waarschuwingen
- ⚪ Grijs - Neutrale elementen en borders

**Iconen:**
- 🐾 Paw prints - Djoppie branding
- 💻📦🔗⚡ - Functie iconen voor duidelijkheid

**Animaties:**
- Smooth hover effects
- Toast slide-ins
- Loading spinner
- Button lift on hover

## Technische Details

**Stack:**
- Backend: PowerShell HttpListener
- Frontend: Vanilla HTML/CSS/JavaScript
- API: RESTful JSON endpoints
- Styling: Modern CSS with gradients

**Browser Compatibility:**
- Chrome/Edge (Recommended)
- Firefox
- Safari
- IE11 niet ondersteund

**Performance:**
- Lightweight (geen frameworks)
- Snelle responstijden
- Real-time feedback
- Efficient API calls

## Security Overwegingen

**Huidige Setup (Localhost):**
- ✓ Alleen toegankelijk vanaf je eigen PC
- ✓ Geen externe connecties
- ✓ Veilig voor development/testing

**Productie Deployment:**
- ⚠ HTTPS implementeren
- ⚠ Authenticatie toevoegen
- ⚠ CORS policies instellen
- ⚠ Rate limiting
- ⚠ Input validatie versterken

## Support & Feedback

**Logs:**
- Server logs: Console output
- DistCtl logs: `logs/distctl-YYYYMMDD.jsonl`
- Browser console: F12 Developer Tools

**Contact:**
- IT Team Gemeente Diepenbeek
- Via interne ticketing systeem

---

**Versie:** 0.1.0
**Laatste update:** 2026-01-09
**Gemaakt met:** 🐾 en ❤️ voor Gemeente Diepenbeek
