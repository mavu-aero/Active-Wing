<#
.SYNOPSIS
    Parses the Active Rear Wing repository's source-of-truth Markdown, CSV, and Git history
    into docs/data.json so the web dashboard stays live and synchronized.
#>

$ErrorActionPreference = "Stop"
$RepoRoot = Resolve-Path (Join-Path $PSScriptRoot "..")
$OutDir = Join-Path $RepoRoot "docs"
$OutFile = Join-Path $OutDir "data.json"

if (-not (Test-Path $OutDir)) {
    New-Item -ItemType Directory -Path $OutDir | Out-Null
}

# 1. Parse BOM_COST_TRACKER.csv
$BomPath = Join-Path $RepoRoot "01_docs/bom_and_cost/BOM_COST_TRACKER.csv"
$BomItems = @()
if (Test-Path $BomPath) {
    $CsvRows = Import-Csv $BomPath
    foreach ($row in $CsvRows) {
        $qty = if ($row.Qty -match '^\d+(\.\d+)?$') { [double]$row.Qty } else { 1 }
        $estUnit = if ($row.Est_Unit_SGD -match '^\d+(\.\d+)?$') { [double]$row.Est_Unit_SGD } else { 0 }
        $actUnit = if ($row.Actual_Unit_SGD -match '^\d+(\.\d+)?$') { [double]$row.Actual_Unit_SGD } else { $null }
        $actTotal = if ($row.Actual_Total_SGD -match '^\d+(\.\d+)?$') { [double]$row.Actual_Total_SGD } else { $null }
        $estMass = if ($row.Est_Mass_g -match '^\d+(\.\d+)?$') { [double]$row.Est_Mass_g } else { 0 }
        $actMass = if ($row.Actual_Mass_g -match '^\d+(\.\d+)?$') { [double]$row.Actual_Mass_g } else { $null }

        $BomItems += [ordered]@{
            id = $row.Item_ID
            phase = $row.Phase
            subsystem = $row.Subsystem
            component = $row.Component
            spec = $row.Spec_or_Fallback
            qty = $qty
            estUnitSgd = $estUnit
            estTotalSgd = [math]::Round($qty * $estUnit, 2)
            actualUnitSgd = $actUnit
            actualTotalSgd = $actTotal
            estMassG = $estMass
            actualMassG = $actMass
            vendor = $row.Vendor
            status = $row.Status
            notes = $row.Notes
        }
    }
}

# 2. Parse DECISION_LOG.md
$DecPath = Join-Path $RepoRoot "01_docs/DECISION_LOG.md"
$Decisions = @()
if (Test-Path $DecPath) {
    $decLines = Get-Content $DecPath -Encoding UTF8
    $current = $null
    foreach ($line in $decLines) {
        if ($line -match '^###\s+(DEC-\d+)\s+[—-]\s+(.+)$') {
            if ($current) { $Decisions += $current }
            $current = [ordered]@{
                id = $Matches[1].Trim()
                title = ($Matches[2].Trim() -replace '`', '')
                date = ""
                status = ""
                summary = ""
                rationale = ""
            }
        } elseif ($current) {
            if ($line -match '^\-\s+\*\*Date:\*\*\s*([^|]+)\|\s*\*\*Status:\*\*\s*(.+)$') {
                $current.date = $Matches[1].Trim()
                $current.status = $Matches[2].Trim()
            } elseif ($line -match '^\-\s+\*\*Decision:\*\*\s*(.+)$') {
                $current.summary = $Matches[1].Trim() -replace '\*\*', '' -replace '`', ''
            } elseif ($line -match '^\-\s+\*\*Rationale:\*\*\s*(.+)$') {
                $current.rationale = $Matches[1].Trim() -replace '\*\*', '' -replace '`', ''
            }
        }
    }
    if ($current) { $Decisions += $current }
}

# 3. Parse SIM_LOG.md (CFD & FEA tables)
$SimPath = Join-Path $RepoRoot "03_simulation/SIM_LOG.md"
$CfdRuns = @()
$FeaCases = @()
if (Test-Path $SimPath) {
    $simLines = Get-Content $SimPath -Encoding UTF8
    foreach ($line in $simLines) {
        if ($line -match '^\|\s*`(CFD-\d+)`\s*\|') {
            $cols = ($line.Trim('|') -split '\|') | ForEach-Object { $_.Trim() -replace '`', '' -replace '\*\*', '' -replace '\$C_L,\s*C_D\$', 'CL, CD' -replace '\$Re\$', 'Re' }
            if ($cols.Count -ge 11) {
                $CfdRuns += [ordered]@{
                    id = $cols[0]
                    dim = $cols[1]
                    study = $cols[2]
                    velocity = $cols[3]
                    aoa = $cols[4]
                    cl = $cols[5]
                    cd = $cols[6]
                    ld = $cols[7]
                    downforceN = $cols[8]
                    dragN = $cols[9]
                    notes = $cols[10]
                    status = if ($cols[5] -eq '—' -or $cols[5] -eq '-') { "Queued" } else { "Verified" }
                }
            }
        } elseif ($line -match '^\|\s*`(FEA-\d+)`\s*\|') {
            $cols = ($line.Trim('|') -split '\|') | ForEach-Object { $_.Trim() -replace '`', '' -replace '\*\*', '' -replace '\$C_L,\s*C_D\$', 'CL, CD' -replace '\$Re\$', 'Re' }
            if ($cols.Count -ge 9) {
                $FeaCases += [ordered]@{
                    id = $cols[0]
                    component = $cols[1]
                    loadCase = $cols[2]
                    material = $cols[3]
                    vonMisesMpa = $cols[4]
                    safetyFactor = $cols[5]
                    deflectionMm = $cols[6]
                    massDeltaG = $cols[7]
                    notes = $cols[8]
                    status = if ($cols[4] -eq '—' -or $cols[4] -eq '-') { "Queued" } else { "Verified" }
                }
            }
        }
    }
}

# Detect aerofoil selection progress from actual files in 03_simulation/cfd/01_Aerofoil-Selection
$ProcessedDir = Join-Path $RepoRoot "03_simulation/cfd/01_Aerofoil-Selection/01_Aerofoil-Shapes/02_Processed"
$ProcessedAirfoils = @()
if (Test-Path $ProcessedDir) {
    $ProcessedAirfoils = @(Get-ChildItem $ProcessedDir -File | ForEach-Object { $_.BaseName })
}
if ($ProcessedAirfoils.Count -gt 0) {
    foreach ($run in $CfdRuns) {
        if ($run.id -eq "CFD-001" -and $run.status -eq "Queued") {
            $run.status = "Active"
            $run.notes = "$($ProcessedAirfoils.Count) profiles processed ($($ProcessedAirfoils -join ', '))"
        }
    }
}

# 4. Parse CAD_LOG.md
$CadPath = Join-Path $RepoRoot "02_cad/CAD_LOG.md"
$CadParts = @()
if (Test-Path $CadPath) {
    $cadLines = Get-Content $CadPath -Encoding UTF8
    foreach ($line in $cadLines) {
        if ($line -match '^\|\s*`(ARW-\d+)`\s*\|') {
            $cols = ($line.Trim('|') -split '\|') | ForEach-Object { $_.Trim() -replace '`', '' -replace '\*\*', '' -replace '\$C_L,\s*C_D\$', 'CL, CD' -replace '\$Re\$', 'Re' }
            if ($cols.Count -ge 8) {
                $CadParts += [ordered]@{
                    id = $cols[0]
                    name = $cols[1]
                    rev = $cols[2]
                    material = $cols[3]
                    maxDimMm = $cols[4]
                    massG = $cols[5]
                    status = $cols[6]
                    notes = $cols[7]
                }
            }
        }
    }
}

# 5. Parse Git commits (last 15)
$Commits = @()
try {
    $gitRaw = git -C $RepoRoot log -n 15 --date=short --format="%h|%ad|%s" 2>$null
    foreach ($entry in $gitRaw) {
        $parts = $entry -split '\|', 3
        if ($parts.Count -eq 3) {
            $Commits += [ordered]@{
                hash = $parts[0]
                date = $parts[1]
                message = $parts[2]
            }
        }
    }
} catch {}

# 6. Build structured project model (synced with PROJECT_PLAN.md & STATUS.md)
$GeneratedAt = (Get-Date).ToUniversalTime().ToString("yyyy-MM-ddTHH:mm:ssZ")

$DashboardData = [ordered]@{
    meta = [ordered]@{
        projectName = "Active Rear Wing"
        subtitle = "1:2.5 Scale HIL Adaptive Split-Flap Aero Rig"
        repo = "mavu-aero/Active-Wing"
        lead = "Aadit"
        generatedAt = $GeneratedAt
        startDate = "2026-12-13"
        v1FreezeDate = "2027-02-12"
        sydneyFlightDate = "2027-02-13"
        skiWeekStart = "2027-01-12"
        skiWeekEnd = "2027-01-18"
        p2sArrivalDate = "2026-12-18"
        wipLimit = 2
        processedAirfoils = $ProcessedAirfoils
    }
    sprints = @(
        [ordered]@{ id = "P0"; name = "Phase 0: Baseline & Architecture"; start = "2026-12-13"; end = "2026-12-13"; phase = "V1"; isOff = $false; status = "done" },
        [ordered]@{ id = "S1"; name = "Sprint 1: Setup, Breadboard HIL & Stage 0"; start = "2026-12-13"; end = "2026-12-20"; phase = "V1"; isOff = $false; status = "active" },
        [ordered]@{ id = "S2"; name = "Sprint 2: Stage 1 Iron Bird Single-Flap Rig"; start = "2026-12-21"; end = "2027-01-03"; phase = "V1"; isOff = $false; status = "queued" },
        [ordered]@{ id = "S3"; name = "Sprint 3: Full Wing CAD Freeze, FEA & TopOpt"; start = "2027-01-04"; end = "2027-01-11"; phase = "V1"; isOff = $false; status = "queued" },
        [ordered]@{ id = "SKI"; name = "Switzerland Ski Week Off (+ Offline Flights)"; start = "2027-01-12"; end = "2027-01-18"; phase = "V1"; isOff = $true; status = "queued" },
        [ordered]@{ id = "S4"; name = "Sprint 4: Full V1.0 Assembly & V1.1 Iteration"; start = "2027-01-19"; end = "2027-02-01"; phase = "V1"; isOff = $false; status = "queued" },
        [ordered]@{ id = "S5"; name = "Sprint 5: Hardware Verification, Video & Pack"; start = "2027-02-02"; end = "2027-02-12"; phase = "V1"; isOff = $false; status = "queued" },
        [ordered]@{ id = "P2"; name = "Phase 2: UNSW V2 CNC 6061-T6 Upgrade"; start = "2027-02-15"; end = "2027-04-30"; phase = "V2"; isOff = $false; status = "queued" }
    )
    trlSubsystems = @(
        [ordered]@{ id = "aero"; name = "Aero / CFD"; trl = 2; targetTrl = 5; stageNote = "4 airfoil profiles processed; 2D Fluent trade study active" },
        [ordered]@{ id = "mech"; name = "Mechanical / CAD"; trl = 1; targetTrl = 5; stageNote = "15/15 baselines locked; Stage 0 tolerance coupons next" },
        [ordered]@{ id = "elec"; name = "Electrical / Firmware"; trl = 1; targetTrl = 5; stageNote = "ESP32 owned; PlatformIO setup & PWM smoke test queued" },
        [ordered]@{ id = "hil"; name = "HIL Telemetry / Controls"; trl = 1; targetTrl = 5; stageNote = "FastF1 cache & 4-mode state machine queued" },
        [ordered]@{ id = "mfg"; name = "Mfg / Hardware Rig"; trl = 1; targetTrl = 5; stageNote = "Bambu Lab P2S arriving ~Dec 18; SG hardware run planned" }
    )
    tasks = @(
        # Phase 0 (Done)
        [ordered]@{ id = "T-001"; title = "Lock 15 project baselines, ICD, BOM & GitHub repo"; swimlane = "Systems"; sprint = "P0"; status = "done"; weight = 3; critical = $true; offline = $false; completedDate = "2026-12-13"; notes = "DEC-001 to DEC-007 locked" },
        [ordered]@{ id = "T-002"; title = "Aerofoil literature review & 2-element combo screening"; swimlane = "CFD / FEA"; sprint = "S1"; status = "done"; weight = 3; critical = $true; offline = $false; completedDate = "2026-12-15"; notes = "CFD001 reviews in 01_docs/" },
        [ordered]@{ id = "T-003"; title = "Pre-process 4 candidate aerofoil profiles for Fluent"; swimlane = "CFD / FEA"; sprint = "S1"; status = "done"; weight = 2; critical = $true; offline = $false; completedDate = "2026-12-16"; notes = "4 profiles in 02_Processed/" },

        # Sprint 1
        [ordered]@{ id = "T-004"; title = "Run CFD-000 (2D Re-independence) & CFD-001 (2D airfoil trade)"; swimlane = "CFD / FEA"; sprint = "S1"; status = "active"; weight = 5; critical = $true; offline = $false; completedDate = $null; notes = "30/50/80 m/s; TE >= 1.2 mm" },
        [ordered]@{ id = "T-005"; title = "Pre-cache Monza, Silverstone & Suzuka in FastF1 + mode logic"; swimlane = "HIL Coding"; sprint = "S1"; status = "queued"; weight = 3; critical = $false; offline = $false; completedDate = $null; notes = "05_hil_software/fastf1_cache/" },
        [ordered]@{ id = "T-006"; title = "Init ESP32 PlatformIO project; verify USB-Serial & PWM test"; swimlane = "Electrical"; sprint = "S1"; status = "queued"; weight = 3; critical = $false; offline = $false; completedDate = $null; notes = "framework = arduino" },
        [ordered]@{ id = "T-007"; title = "Model & print Stage 0 tolerance coupons on Bambu P2S"; swimlane = "Mechanical"; sprint = "S1"; status = "queued"; weight = 3; critical = $true; offline = $false; completedDate = $null; notes = "Bearing seats, M3/M4 inserts, AS5600 mount (gated by ~Dec 18 P2S)" },
        [ordered]@{ id = "T-008"; title = "Execute SG hardware run (servos, AS5600, 6V 5A PSU, iron, PETG)"; swimlane = "Mfg / Test"; sprint = "S1"; status = "queued"; weight = 4; critical = $true; offline = $false; completedDate = $null; notes = 'Est. S$196; confirm servo dims for DRS pod CAD' },

        # Sprint 2
        [ordered]@{ id = "T-009"; title = "Design & print Stage 1 Iron Bird (40 mm single-flap slice)"; swimlane = "Mechanical"; sprint = "S2"; status = "queued"; weight = 5; critical = $true; offline = $false; completedDate = $null; notes = "1 hinge, 1 bellcrank, 1 servo, 1 pushrod, 1 encoder" },
        [ordered]@{ id = "T-010"; title = "Close HIL loop on Iron Bird: FastF1 -> ESP32 -> Servo -> AS5600"; swimlane = "HIL Coding"; sprint = "S2"; status = "queued"; weight = 5; critical = $true; offline = $false; completedDate = $null; notes = "Tune end-stops & slew limits; log backlash fixes" },
        [ordered]@{ id = "T-011"; title = "Finalize 2D airfoil + slot geometry; start 3D 4-mode Fluent map"; swimlane = "CFD / FEA"; sprint = "S2"; status = "queued"; weight = 5; critical = $true; offline = $false; completedDate = $null; notes = "CFD-002 to CFD-005 at 40-50 m/s" },

        # Sprint 3
        [ordered]@{ id = "T-012"; title = "Full 400 mm split-flap wing CAD freeze & lock Interfaces A/B/C"; swimlane = "Mechanical"; sprint = "S3"; status = "queued"; weight = 8; critical = $true; offline = $false; completedDate = $null; notes = "Size primary spar (BOM-07); flat-pack 2x200 mm halves" },
        [ordered]@{ id = "T-013"; title = "Run FEA-001/002 peak loads & Topology Optimization (CNC draw)"; swimlane = "CFD / FEA"; sprint = "S3"; status = "queued"; weight = 5; critical = $true; offline = $false; completedDate = $null; notes = "Swan-neck bracket (Int. A) & bellcrank (Int. B)" },
        [ordered]@{ id = "T-014"; title = "Start early P2S prints of base enclosure & endplates"; swimlane = "Mfg / Test"; sprint = "S3"; status = "queued"; weight = 2; critical = $false; offline = $false; completedDate = $null; notes = "Before Jan 12 departure" },

        # Ski Week Offline Flight blocks
        [ordered]@{ id = "T-015"; title = "Offline flight block: CSWA prep, MATLAB Onramp & CFD CSV post-proc"; swimlane = "Systems"; sprint = "SKI"; status = "queued"; weight = 3; critical = $false; offline = $true; completedDate = $null; notes = "SIN<->ZRH flights; draft Canva booklet + LaTeX" },

        # Sprint 4
        [ordered]@{ id = "T-016"; title = "Print full V1.0 wing, swan-neck, DRS pod & base on Bambu P2S"; swimlane = "Mfg / Test"; sprint = "S4"; status = "queued"; weight = 6; critical = $true; offline = $false; completedDate = $null; notes = "PETG / PETG-CF / ASA matte black" },
        [ordered]@{ id = "T-017"; title = "Assemble V1.0: heat-set inserts, bearings, spars & soldered harness"; swimlane = "Electrical"; sprint = "S4"; status = "queued"; weight = 5; critical = $true; offline = $false; completedDate = $null; notes = "Zero exposed wire mess; 1x USB-C + 1x 6V DC exit" },
        [ordered]@{ id = "T-018"; title = "Calibrate L/R AS5600 zero-points, full-lap replays & V1.1 fixes"; swimlane = "HIL Coding"; sprint = "S4"; status = "queued"; weight = 5; critical = $true; offline = $false; completedDate = $null; notes = "Monza + Silverstone/Suzuka closed-loop replays" },

        # Sprint 5
        [ordered]@{ id = "T-019"; title = "Execute TEST_PLAN_V1 (Step-response, Lap RMSE, Static Load vs FEA)"; swimlane = "Mfg / Test"; sprint = "S5"; status = "queued"; weight = 6; critical = $true; offline = $false; completedDate = $null; notes = "Save raw CSVs in 06_testing/logs/" },
        [ordered]@{ id = "T-020"; title = "Finalize actual BOM/mass, shoot Unlisted YouTube demo & flat-pack"; swimlane = "Systems"; sprint = "S5"; status = "queued"; weight = 4; critical = $true; offline = $false; completedDate = $null; notes = "V1 Hardware Freeze Feb 12; Flight Feb 13" },
        [ordered]@{ id = "T-021"; title = "Offline flight block: Author V1 Engineering Design Booklet (Canva/LaTeX)"; swimlane = "Systems"; sprint = "S5"; status = "queued"; weight = 3; critical = $false; offline = $true; completedDate = $null; notes = "Feb 13 SIN->SYD flight" },

        # Phase 2
        [ordered]@{ id = "T-022"; title = "UNSW Kirby Makerspace CNC induction & 6061-T6 CAM toolpaths"; swimlane = "Mechanical"; sprint = "P2"; status = "queued"; weight = 4; critical = $false; offline = $false; completedDate = $null; notes = "Interfaces A & B drop-in swap" },
        [ordered]@{ id = "T-023"; title = "Machine V2 aluminium parts, re-test V1 vs V2 & publish portfolio"; swimlane = "Mfg / Test"; sprint = "P2"; status = "queued"; weight = 5; critical = $false; offline = $false; completedDate = $null; notes = "Weight, stiffness & backlash delta + Simulink fit" }
    )
    interfaces = @(
        [ordered]@{ id = "INT-A"; name = "Swan-Neck Pylon-to-Mainplane Bracket"; datum = "4x M4 + 2x Ø4 mm pins"; v1 = "PETG + M4 heat-set"; v2 = "CNC 6061-T6 tapped M4"; lockTarget = "2027-01-11"; status = "TBD" },
        [ordered]@{ id = "INT-B"; name = "Flap Bellcrank & Hinge Axis"; datum = "5.0 mm planar 2.5D, Ø5 mm MR105ZZ"; v1 = "PETG + ball-link"; v2 = "CNC 6061-T6 2.5-axis"; lockTarget = "2027-01-11"; status = "TBD" },
        [ordered]@{ id = "INT-C"; name = "Rig Baseplate Mount"; datum = "4x M5 per pylon foot"; v1 = "6-10 mm acrylic/printed"; v2 = "CNC aluminium baseplate"; lockTarget = "2027-01-11"; status = "TBD" }
    )
    tests = @(
        [ordered]@{ id = "TEST-01"; name = "Step-Response & DRS Actuation Dynamics"; metrics = "10-90% rise time, settling (+/-1°), overshoot, L/R symmetry"; status = "Queued" },
        [ordered]@{ id = "TEST-02"; name = "Full-Lap FastF1 HIL Replay (Monza & Silverstone)"; metrics = "Commanded vs Actual RMSE (°), phase lag (ms), 0 dropped packets"; status = "Queued" },
        [ordered]@{ id = "TEST-03"; name = "Static Dead-Weight Structural Load Test"; metrics = "Measured vs FEA deflection (mm), angle drift (°), 0 mm permanent set"; status = "Queued" }
    )
    risks = @(
        [ordered]@{ id = "RSK-01"; title = "Bambu Lab P2S delivery delay"; category = "Lead Time"; likelihood = 2; impact = 3; mitigation = "Pre-model Stage 0 coupons & progress CFD/ESP32 in parallel"; target = "2026-12-18" },
        [ordered]@{ id = "RSK-02"; title = "Servo dimensions mismatch DRS pod envelope"; category = "Procurement"; likelihood = 2; impact = 2; mitigation = "Confirm physical SKU dims during Sprint 1 SG hardware run before freezing pod CAD"; target = "2026-12-20" },
        [ordered]@{ id = "RSK-03"; title = "Interface A/B/C tolerance drift between V1 & V2"; category = "Design TBD"; likelihood = 2; impact = 3; mitigation = "Validate press-fits on Stage 0 coupons; freeze ICD by Jan 11"; target = "2027-01-11" },
        [ordered]@{ id = "RSK-04"; title = "Primary spar sizing blocked until 2D airfoil + 3D loads"; category = "Design TBD"; likelihood = 1; impact = 2; mitigation = "Complete CFD-001 in Sprint 1; size CF vs alu rod in Sprint 3"; target = "2027-01-11" },
        [ordered]@{ id = "RSK-05"; title = "Parallel cert load vs hardware build schedule"; category = "Scope"; likelihood = 2; impact = 2; mitigation = "Timebox cert modules into ~40 hrs of [OFFLINE FLIGHT] blocks"; target = "Ongoing" }
    )
    certs = @(
        [ordered]@{ id = "CERT-01"; name = "Ansys CFD (Fluent)"; window = "Early V1"; progress = 15; status = "Active" },
        [ordered]@{ id = "CERT-02"; name = "SOLIDWORKS CSWA"; window = "Early V1"; progress = 0; status = "Queued" },
        [ordered]@{ id = "CERT-03"; name = "MATLAB Onramp"; window = "Mid V1 / Flights"; progress = 0; status = "Queued" },
        [ordered]@{ id = "CERT-04"; name = "Ansys FEA (Mechanical)"; window = "Mid V1 / Flights"; progress = 0; status = "Queued" },
        [ordered]@{ id = "CERT-05"; name = "MATLAB Simulink"; window = "Late V1 / V2"; progress = 0; status = "Queued" }
    )
    bom = $BomItems
    decisions = $Decisions
    cfdRuns = $CfdRuns
    feaCases = $FeaCases
    cadParts = $CadParts
    commits = $Commits
}

$Json = $DashboardData | ConvertTo-Json -Depth 10
[System.IO.File]::WriteAllText($OutFile, $Json, [System.Text.UTF8Encoding]::new($false))
$JsFile = Join-Path $OutDir "data.js"
[System.IO.File]::WriteAllText($JsFile, "window.ARW_DATA = $Json;`n", [System.Text.UTF8Encoding]::new($false))
Write-Host "Synced dashboard data to $OutFile and $JsFile."
