# Djoppie DistCtl - Gemeente Diepenbeek

PowerShell-native CLI voor:

- online check (ping + WinRM)
- remote exec via WinRM (Invoke-Command)
- reboot/shutdown
- installed software inventory
- profiles (baseline + add-ons) via winget/choco
- bulk acties met throttle
- (optioneel) boot-time agent (Scheduled Task)
- **🤖 Djoppie Web Dashboard** - Moderne web interface voor eenvoudig beheer

## Vereisten

- Windows domain omgeving (diepenbeek.be)
- WinRM enabled op endpoints (zie scripts/Enable-WinRM-GPOFriendly.ps1)
- Permissions: je account moet remote PS kunnen uitvoeren
- Package managers: winget (App Installer), choco (bootstrap script voorzien)

## Quick start

1) WinRM aanzetten op endpoints (via Intune/GPO):
   - scripts/Enable-WinRM-GPOFriendly.ps1

2) Test een toestel:
   .\distctl.ps1 status PC-0123
   .\distctl.ps1 software PC-0123

3) Profielen:
   .\distctl.ps1 profile list
   .\distctl.ps1 assign PC-0123 Core-Client
   .\distctl.ps1 assign PC-0123 Laptop-Client
   .\distctl.ps1 enforce PC-0123

4) Bulk (targets.txt met hostnames):
   .\distctl.ps1 bulk enforce .\targets.txt --throttle 10

## 🤖 Djoppie Web Dashboard

Start de moderne web interface voor eenvoudig beheer:

```powershell
.\Start-Djoppie-Web.ps1
```

De browser opent automatisch op <http://localhost:8080>

**Features:**

- 📊 Real-time computer status check
- 📦 Profiel beheer en overzicht
- 🔗 Toewijzingen beheren
- ⚡ Software installatie (enforce)
- 💻 Software inventaris per toestel
- 🎨 Moderne, gebruiksvriendelijke interface
- 🐾 Djoppie-style design met vriendelijke kleuren
- **✨ NIEUW:** 📋 Bulk Operations - meerdere computers tegelijk beheren
- **✨ NIEUW:** 📊 Real-time Monitoring - automatische status updates
- **✨ NIEUW:** 💾 Export/Import - data exporteren naar CSV/JSON

**Andere poort gebruiken:**

```powershell
.\Start-Djoppie-Web.ps1 -Port 8081
```

**Zonder browser:**

```powershell
.\Start-Djoppie-Web.ps1 -NoBrowser
```

## Data model

- src/Data/packages.json: catalog van packages (winget/choco)
- src/Data/profiles/*.json: baseline/addon profielen
- src/Data/assignments.json: endpoint -> [profielen]

## Veiligheid (aanrader)

- Log alles (logs/ distctl-*.jsonl)
- Later: WinRM HTTPS voor servers + JEA endpoints
