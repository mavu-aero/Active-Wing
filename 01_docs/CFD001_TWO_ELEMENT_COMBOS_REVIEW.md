# CFD-001 Phase 2 — 2-Element (Mainplane + Split Flap) Wing Combinations Deep Dive & Shortlist

> **Document ID:** `CFD-001-2E-LIT` | **Status:** Ready for CFD Trade-Study Planning  
> **Project:** 1:2.5-Scale HIL Adaptive Split-Flap Active Aero Rear Wing (`mavu-aero/Active-Wing`)  
> **Companion Document:** [`CFD001_AIRFOIL_LITERATURE_REVIEW.md`](CFD001_AIRFOIL_LITERATURE_REVIEW.md) (Single-Element Dossier)  
> **Linked Baselines:** [`PROJECT_PLAN.md`](../PROJECT_PLAN.md) · [`DECISION_LOG.md`](DECISION_LOG.md) (`DEC-003`–`DEC-006`) · [`INTERFACE_CONTROL.md`](INTERFACE_CONTROL.md)  
> **Date:** 2026-12-15

---

## 1. Executive Summary

Following the single-element literature screening ([`CFD001_AIRFOIL_LITERATURE_REVIEW.md`](CFD001_AIRFOIL_LITERATURE_REVIEW.md)), this dossier establishes the aerodynamic, kinematic, packaging, and actuator-torque engineering framework for our **2-element (fixed Mainplane + active left/right Split Flap)** Formula 1–architecture rear wing (`400 mm` span, `~200 mm` projected total chord, `50 m/s` FIA wind-tunnel baseline).

Key engineering findings established prior to Ansys Fluent simulation:

1. **Optimal Chord Split Locked at `65:35` (`135 mm` Mainplane + `70 mm` Split Flap, `~2–5 mm` Overlap):** Moving the flap chord from `60 mm` (70:30) up to **`70 mm` (65:35)** increases flap thickness into the **`9.1–9.6 mm`** band—providing a robust **$\ge 2.0\text{ mm}$ PETG wall** around the Ø5.0 mm Interface B pivot shaft, lifting flap Reynolds number to **$Re_{\text{flap}} = 2.40\times 10^5$**, and reducing the `1.2 mm` FDM trailing-edge bluntness ratio from `2.0%` down to `1.71%`—while preserving **`17.6–18.5 mm`** mainplane depth for the flat-pack spar and 6.0 mm deep M4 heat-set inserts.
2. **Active-Aero Pivot Kinematics (`30%c` Aerodynamically Balanced Hinge vs. F1 Rear-TE Hinge):** Real F1 rear wings hinge near the flap trailing edge (`~85%c`) for hydraulic fail-safe closing, but at `50 m/s` on our `1:2.5` wing a rear-TE pivot produces **~13.5–15.8 kg·cm** of hinge torque (stalling compact `6–10 kg·cm` servos) and collides with the mainplane in Airbrake (`65°`). Placing the Ø5.0 mm pivot at **`~30%` flap chord** (`21 mm` aft of flap LE) cuts peak Airbrake holding torque to **`~5.2–7.5 kg·cm`**, opens the DRS slot gap cleanly from `~6 mm` to `~15–17 mm`, clears the mainplane TE across the entire `5°–70°` sweep, and passes straight through the thickest structural core of the flap.
3. **4 Shortlisted 2-Element Combinations** spanning the full active-aero trade space (from low-drag F1 efficiency to extreme low-$Re$ cornering downforce):
   * **Combo 1 (F1 Homogeneous):** **`NASA LS(1)-0413` Mainplane + `NASA LS(1)-0413` Split Flap** *(1998 Tyrrell 026 F1 / NASA CR-145139 lineage — lowest DRS drag & lowest servo torque)*
   * **Combo 2 (Balanced F1 Hybrid — Pre-CFD Front-Runner):** **`NASA LS(1)-0413` Mainplane + `Wortmann FX 63-137` Split Flap** *(F1 low-drag mainplane + thickest, high-turning low-$Re$ flap)*
   * **Combo 3 (High-Downforce Motorsport Hybrid):** **`Wortmann FX 63-137` Mainplane + `Eppler E423` Split Flap** *(deepest mainplane spar box + aggressive low-$Re$ flap)*
   * **Combo 4 (Extreme Downforce Ceiling):** **`Eppler E423` Mainplane + `Selig S1223 RTL` Split Flap** *(peak cornering $C_L$ upper bound & servo/FDM stress test)*
   * *(Plus **`NACA 4412` + `NACA 4412`** documented as our classical 2-element literature control.)*

---

## 2. Multi-Element Architecture & Parameter Sizing

### 2.1 Why Mainplane and Split Flap Have Asymmetrical Design Jobs
In a 2-element active rear wing, the two planes play fundamentally different physical and mechanical roles:

| Engineering Role | Fixed Mainplane (`c ≈ 135 mm`) | Active Split Flap (`c ≈ 70 mm`, 2× `200 mm` halves) |
| :--- | :--- | :--- |
| **Local Reynolds Number (`50 m/s`)** | **$Re_{\text{main}} = 4.62\times 10^5$** (fully clear of LSBs) | **$Re_{\text{flap}} = 2.40\times 10^5$** (lower-$Re$ transitional zone) |
| **DRS Mode (`5°–10°`)** | **Never moves** — sets the irreducible straight-line drag floor! | Flattens & opens slot gap to decouple circulation and dump drag. |
| **High-Speed Downforce (`30°–35°`)** | Generates ~65–75% of total downforce via flap-induced circulation boost. | Acts as a flow-turning pump; induces suction peak on mainplane TE (dumping effect). |
| **Asymmetric Cornering (`±10°–15°`)** | Rigid structural backbone bridging left & right flow fields. | Independent L/R deflection creates differential downforce, roll, and yaw trim moments. |
| **Airbrake (`60°–70°`)** | Remains attached or partially separated depending on flap back-pressure. | Stalls deliberately into a steep bluff-body braking wall, spiking $C_D$. |
| **Packaging & Loads** | Carries Ø8–10 mm flat-pack spar + **Interface A** (4× M4 brass heat-set inserts, `OD 6 mm × L 6 mm`). | Carries **Ø5.0 mm** pivot shaft (**Interface B**) + coaxial Ø6 × 2.5 mm AS5600 magnet; drives **6–10 kg·cm** servo torque directly. |
| **Ideal Airfoil Traits** | Moderate camber (low DRS drag), max thickness at `30–40%c` (`≥ 17.5 mm`), blunt/robust TE. | Higher camber (strong turning at $Re = 2.4\times 10^5$), thick at `30%c` (`≥ 9.0 mm`), moderate $C_m$, soft stall. |

---

### 2.2 Chord-Split Trade Study (`~200 mm` Total Projected Chord)
Motorsport multi-element literature (**Katz**, *Race Car Aerodynamics*; **Zhang & Zerihan**, *AIAA J.* 2003; **Wentz**, NASA CR-145139 / CR-2443) places effective 2-element flap chords between **25% and 40%** of total chord. Mapping three splits onto our `200 mm` chord (`c_total = c_main + c_flap − ov`) with `13.0%–13.7%` thick sections (`LS(1)-0413` / `FX 63-137`) and `1.2 mm` FDM TE:

| Chord Split (`Main : Flap`) | $c_{\text{main}}$ / $c_{\text{flap}}$ (`ov ≈ 3–5 mm`) | $Re_{\text{main}}$ / $Re_{\text{flap}}$ (`50 m/s`) | Mainplane Max Depth (`13.0–13.7%`) | Flap Max Depth (`13.0–13.7%`) | Wall Around Ø5 mm Shaft | Flap `1.2 mm` TE ($h/c_{\text{flap}}$) | 1-Flap Area ($S_{\text{flap}}$) | Verdict |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **70 : 30** | `145` / `60 mm` | $4.96\times 10^5$ / $2.05\times 10^5$ | `18.9–19.9 mm` | `7.8–8.2 mm` | `1.4–1.6 mm` *(thin)* | `2.00%` *(high)* | `0.012 m²` | ❌ Flap too thin for Ø5 mm shaft & high TE bluntness. |
| **65 : 35** | **`135` / `70 mm`** | **$4.62\times 10^5$ / $2.40\times 10^5$** | **`17.6–18.5 mm`** | **`9.1–9.6 mm`** | **`2.05–2.30 mm`** ✅ | **`1.71%`** | **`0.014 m²`** | ✅ **OPTIMAL:** Fits spar, 6 mm inserts, Ø5 mm shaft & servos cleanly. |
| **60 : 40** | `125` / `80 mm` | $4.28\times 10^5$ / $2.74\times 10^5$ | `16.3–17.1 mm` *(tight)* | `10.4–11.0 mm` | `2.7–3.0 mm` | `1.50%` | `0.016 m²` *(+33% torque)* | ⚠️ Mainplane gets tight for inserts; flap torque rises ~30%. |

> **Baseline Lock for CFD-001 Phase 2:** **`c_main = 135 mm` + `c_flap = 70 mm`** (`65:35` split, projected total chord `~200–203 mm` in High-Speed Downforce mode).

---

### 2.3 Slot Geometry Baseline (Gap, Overlap & Endplate Clearance)
Scaling **FIA Formula 1 Technical Regulations** directly to `1:2.5` scale (`0.40×`) aligns remarkably well with NASA and AIAA multi-element wind-tunnel optima:

| Slot Parameter | Full-Scale F1 / Literature Value | `1:2.5` Scaled Value (`c_total = 200 mm`) | Starting Value for CFD-001 Phase 2 |
| :--- | :---: | :---: | :---: |
| **Closed Slot Gap ($g$, Downforce Mode)** | FIA F1: `10–15 mm` · Katz / Zhang & Zerihan: `2%–5% c` | **`4.0–6.0 mm`** (`2.0%–3.0% c`) | **`6.0 mm`** (`3.0% c`) *(cleared for 65° Airbrake arc)* |
| **Flap Overlap ($ov$, Downforce Mode)** | NASA CR-145139 / Zhang & Zerihan: `1%–4% c` | **`2.0–8.0 mm`** (`1.0%–4.0% c`) | **`2.0–3.0 mm`** (`1.0%–1.5% c`) *(zero-collision sweep)* |
| **DRS Open Slot Gap ($g_{\text{DRS}}$)** | FIA F1 max legal opening: `85 mm` | Max cap `34 mm`; decoupling occurs above `~12–15 mm` | **`~15–17 mm`** (achieved naturally by 25° rotation about `30%c` pivot) |
| **Mainplane Fixed AoA ($\alpha_{\text{main}}$)** | Katz / McBeath / F1 rear wing: `4°–10°` | `4°–8°` (low enough to prevent DRS drag spike) | **`6°`** baseline (checked at `4°` and `8°` on winner) |
| **Flap-to-Endplate Clearance (3D Note)** | Penner (SAE 2020-01-0685): `1–10 mm` gap causes leakage losses | Keep mechanical clearance tight: **`0.8–1.0 mm`** per side | Accounted for in Sprint 2–3 3D Fluent aero map! |

---

## 3. Active-Aero Hinge Kinematics & Servo Torque Engineering

This is a critical mechanical-aerodynamic coupling point for any **4-mode active wing** (especially one that must sweep **both ways** from High-Speed Downforce `32°` → DRS `7°` *and* → Airbrake `65°`).

### 3.1 Why We Cannot Copy F1's Rear-TE Pivot — And Why `30%c` Works Better
* **Real F1 Rear-TE Pivot (`~85%` flap chord):** In F1, the DRS flap hinges near its upper trailing edge so that aerodynamic downforce acts as a mechanical **fail-safe** (if hydraulic pressure fails, the flap snaps shut into high downforce). However:
  1. The moment arm from the flap center of pressure (`~35–42%c`) to an `85%c` pivot is **$\Delta x \approx 31\text{–}35\text{ mm}$**, creating **`~13.5–15.8 kg·cm`** of hinge torque at `50 m/s`—stalling our compact `6–10 kg·cm` servos!
  2. Real F1 cars do **not** have a `65°` Airbrake mode; pitching a rear-hinged flap *down* to `65°` swings its leading edge straight into the mainplane trailing edge.
* **Aerodynamically Balanced `30%c` Pivot (`r_LE = 21.0 mm` on a `70 mm` flap):**
  1. **Zero-Collision Full `5°–70°` Sweep:** Placing the Ø5.0 mm pivot at `30%` flap chord with High-Speed Downforce (`32°`) set to `g = 6.0 mm` and `ov = 2.0 mm` puts the mainplane TE at radial distance **$D_{\text{TE}} = 23.3\text{ mm} > r_{\text{LE}} = 21.0\text{ mm}$** from the pivot center. Let's verify the flap LE trajectory across every operating mode:
     * **DRS (`7°`):** Flap LE swings **UP** away from mainplane TE → slot gap opens from `6.0 mm` to **`~16 mm`** (decoupling the slot jet cleanly!).
     * **High-Speed Downforce (`32°`):** Optimal closed slot (`g = 6.0 mm`, `ov = 2.0 mm`) → peak slot-jet dumping effect.
     * **Transition (`45°`, closest point):** Flap LE clears mainplane TE cleanly (adjust `g = 6.5 mm` / `ov = 1.5 mm` in CAD to account for exact LE nose radius + `≥ 1.5 mm` clearance margin).
     * **Airbrake (`65°`):** Flap LE swings **+10 mm aft** behind mainplane TE while the trailing edge pitches steeply upward into a high-drag bluff wall—zero collision!
  2. **Passes Through Thickest Structural Core:** At `30%c`, `FX 63-137` (`9.6 mm`) and `LS(1)-0413` (`~8.9–9.1 mm`) are near peak thickness—giving **`~2.0–2.3 mm`** of solid PETG wall around the Ø5.0 mm pivot shaft.

### 3.2 First-Principles Flap Hinge-Torque Budget (`50 m/s`, 1 Split Flap)
For one `200 mm × 70 mm` split flap ($S_{\text{flap}} = 0.014\text{ m}^2$, $c_{\text{flap}} = 0.070\text{ m}$) at `50 m/s` ($q = 1,531\text{ Pa}$, $q S_{\text{flap}} c_{\text{flap}} = 1.50\text{ N}\cdot\text{m} = 15.3\text{ kg}\cdot\text{cm}$):

$$M_{\text{hinge}} = \underbrace{q\, S_{\text{flap}}\, c_{\text{flap}}\, |C_{m,c/4}|}_{\text{Camber pitching moment } M_0} \;+\; \underbrace{q\, S_{\text{flap}}\, C_{N,\text{flap}}\, (x_{cp} - x_{\text{pivot}})}_{\text{Normal-force offset moment}}$$

Evaluating worst-case **Airbrake (`65°`)** where $C_{N,\text{flap}} \approx 1.7$ ($F_N \approx 36.4\text{ N} = 3.7\text{ kgf}$) and $x_{cp}$ shifts rearward to `~43%c` ($\Delta x \approx 0.13 \times 7.0 = 0.91\text{ cm} \implies M_{\text{offset}} \approx 3.4\text{ kg}\cdot\text{cm}$):

| Flap Airfoil | $|C_{m,c/4}|$ | Camber Torque $M_0$ | Peak Airbrake Torque (`30%c` Pivot) | Peak Downforce Torque (`32°`, $x_{cp} \approx 33\%c$) | Compatibility with `6–10 kg·cm` Servo (`DEC-005`) |
| :--- | :---: | :---: | :---: | :---: | :--- |
| **`NACA 4412`** *(control)* | ~0.10 | `1.5 kg·cm` | **`~4.9 kg·cm`** | `~2.3 kg·cm` | ✅ High margin even on a `6–8 kg·cm` servo |
| **`NASA LS(1)-0413`** | ~0.12 | `1.8 kg·cm` | **`~5.2 kg·cm`** | `~2.6 kg·cm` | ✅ Comfortable margin on `8–10 kg·cm` servo |
| **`Wortmann FX 63-137`** | ~0.16 | `2.4 kg·cm` | **`~5.8 kg·cm`** | `~3.2 kg·cm` | ✅ Solid margin on `10 kg·cm` servo |
| **`Eppler E423`** | ~0.22 | `3.4 kg·cm` | **`~6.8 kg·cm`** | `~4.2 kg·cm` | ⚠️ Needs `≥ 10 kg·cm` servo or slight bellcrank gear-down |
| **`Selig S1223` *(RTL)*** | ~0.27 | `4.1 kg·cm` | **`~7.5 kg·cm`** | `~4.9 kg·cm` | ❌ Tight after 1.5× safety factor; stresses `10 kg·cm` servo |
| *Ref: Any flap w/ F1 `85%c` TE pivot* | ~0.12–0.27 | `1.8–4.1` | **`13.5–15.8 kg·cm`** | `~10–13 kg·cm` | ❌ Stalls compact low-profile servos |

> **Note:** In CFD-001 Phase 2, Ansys Fluent will directly compute exact 2D **moment about the exact `(x_pivot, y_pivot)` coordinates** for every mode (`DRS`, `Downforce`, `Airbrake`)—giving us real simulated torque curves before we buy servos at the Singapore shop!

---

## 4. Screening of 2-Element Combinations (9 Evaluated → 4 Shortlisted)

Pairing our 5 airfoils as `Mainplane + Split Flap` yields 25 theoretical pairs; applying aerodynamic logic (mainplane camber $\le$ flap camber to keep DRS drag low and accelerate flow smoothly through the slot, per A.M.O. Smith and F1 design practice) narrows this to 9 serious candidates:

| # | Mainplane (`135 mm`) | Split Flap (`70 mm`) | Type | Screening Decision | Rationale |
| :---: | :--- | :--- | :---: | :---: | :--- |
| **1** | **NASA LS(1)-0413** | **NASA LS(1)-0413** | Homogeneous | **SHORTLISTED (Combo 1)** | Direct 1998 Tyrrell 026 F1 & NASA CR-145139 lineage; best DRS efficiency, native blunt TE, lowest servo torque. |
| **2** | **NASA LS(1)-0413** | **Wortmann FX 63-137** | Hybrid | **SHORTLISTED (Combo 2)** | **Pre-CFD #1:** F1 low-drag mainplane + thickest (`9.6 mm`) balanced high-turning low-$Re$ flap; optimal packaging & DRS range. |
| **3** | **Wortmann FX 63-137** | **Eppler E423** | Hybrid | **SHORTLISTED (Combo 3)** | High-downforce motorsport hybrid: deepest spar box (`18.5 mm`) + aggressive low-$Re$ turning flap (`9.5%` camber). |
| **4** | **Eppler E423** | **Selig S1223 RTL** | Hybrid | **SHORTLISTED (Combo 4)** | Absolute max-downforce ceiling (using thickened `13.5%` RTL flap so Ø5 mm pivot fits); stress-tests DRS drag & servo limits. |
| **5** | **NACA 4412** | **NACA 4412** | Homogeneous | **BASELINE CONTROL** | Universal textbook 2-element CFD control (Yu 2026 / FSAE baselines); outperformed by Combo 1 in modern F1 multi-element lift & packaging. |
| **6** | **NASA LS(1)-0413** | **Eppler E423** | Hybrid | *Reserve Variant* | Strong alternative to Combo 2 if CFD shows FX 63-137 lacks turning power; slightly higher servo torque & tighter flap shaft wall. |
| **7** | **Wortmann FX 63-137** | **Wortmann FX 63-137** | Homogeneous | *Subsumed by #2/#3* | Sits directly between Combo 2 and Combo 3; higher DRS drag than Combo 2, less peak $C_L$ than Combo 3. |
| **8** | **Eppler E423** | **Eppler E423** | Homogeneous | *Subsumed by #3/#4* | High DRS drag floor (~10% mainplane camber) and narrower mid-chord spar depth than FX 63-137. |
| **9** | **Selig S1223** | **Selig S1223** | Homogeneous | *Eliminated* | Mainplane peaks at `19.8%c` (too thin at mid-chord for Interface A inserts), severe DRS drag, worst FDM TE distortion, highest servo load. |

---

## 5. Detailed Dossiers — The 4 Shortlisted 2-Element Combinations

---

### Combo 1: `NASA LS(1)-0413` Mainplane + `NASA LS(1)-0413` Split Flap
> **Archetype:** *Authentic Formula 1 / Low-Drag Efficiency Benchmark*

* **Scientific Pedigree:** Direct aerodynamic descendant of the **1998 Tyrrell 026 Formula 1** double-element wing (**Zhang & Zerihan**, *AIAA Journal* 2003; **Mahon & Zhang**, *ASME J. Fluids Eng.* 2006) and **NASA CR-145139** (Wentz et al. 1977: `LS(1)-0413` + single-slotted flap achieving $C_{L,\max} > 3.35$).
* **Geometry & Packaging (`65:35` Split):**
  * Mainplane (`135 mm`): **`17.6 mm`** max depth at **`40%c`** → effortlessly fits Ø10 mm flat-pack spar + 4× M4 brass heat-set inserts (`6 mm` deep) + internal wire channel. Native `0.78%` TE (`1.05 mm`) needs only `+0.15 mm` for FDM!
  * Split Flap (`70 mm`): **`9.1 mm`** max depth at `40%c` (`~8.9 mm` at `30%c` pivot) → **`~2.0 mm` PETG wall** around Ø5.0 mm shaft; clean `1.2 mm` blunt TE matches Whitcomb's blunt-TE philosophy.
* **4-Mode Active-Aero Behavior (Expected):**
  * **DRS (`7°`):** **Best in class** — lowest mainplane drag floor (`2.4%` camber) + cleanest drag drop ($\Delta C_D \approx 45\text{–}60\%$).
  * **High-Speed Downforce (`32°`):** High efficiency ($L/D$), very smooth trailing-edge stall, zero sudden downforce cliff on asymmetric cornering or DRS closure.
  * **Airbrake (`65°`):** Lowest servo holding torque (**`~5.2 kg·cm`**), cleanest reattachment when braking ends.
* **Key Question for CFD-001:** At $Re_{\text{flap}} = 2.40\times 10^5$, does the `2.4%`-camber `LS(1)-0413` flap generate enough peak downforce ($C_L$), or does it underperform higher-camber flaps by >15%?

---

### Combo 2: `NASA LS(1)-0413` Mainplane + `Wortmann FX 63-137` Split Flap *(Pre-CFD Front-Runner)*
> **Archetype:** *Balanced Active-Aero F1 Hybrid ("Low-Drag Spine + High-Turning Low-$Re$ Flap")*

* **Scientific Pedigree:** Combines F1/NASA mainplane aerodynamics (**McGhee & Beasley**, NASA TM X-72697; **Zhang & Zerihan**, *AIAA J.* 2003) with one of the most heavily wind-tunnel-validated low-$Re$ high-lift sections (**Althaus & Wortmann**, *Stuttgarter Profilkatalog 1*, 1981; **Selig et al.**, *UIUC Vol. 1*, 1995) tuned specifically for $Re_{\text{flap}} = 2.40\times 10^5$.
* **Why This Hybrid Works Physically (A.M.O. Smith Coupling):**
  * During **DRS (`7°`)**, the low-camber `LS(1)-0413` mainplane keeps straight-line drag near the Combo 1 minimum.
  * During **High-Speed Downforce (`32°`)** and **Asymmetric Cornering**, the `6.0%`-camber `FX 63-137` flap generates significantly stronger bound circulation than a `2.4%`-camber flap—which **induces extra suction back onto the LS(1)-0413 mainplane** (Smith's circulation-enhancement & dumping effects), boosting total wing downforce *without* paying a permanent mainplane DRS drag penalty!
* **Geometry & Packaging (`65:35` Split):**
  * Mainplane (`135 mm`): **`17.6 mm`** at `40%c`, native `1.05 mm` blunt TE (virtually zero FDM distortion).
  * Split Flap (`70 mm`): **`9.6 mm`** max depth right at **`30.9%c`** — the **exact location of our Ø5.0 mm pivot shaft** (`2.30 mm` solid PETG wall on both sides — strongest flap hub of all 4 combos!).
* **4-Mode Active-Aero Behavior (Expected):**
  * **DRS (`7°`):** Near-best low drag (only slightly higher flap drag than Combo 1, huge $\Delta C_D$ swing).
  * **High-Speed Downforce (`32°`):** Stronger peak downforce than Combo 1 with soft, forgiving UIUC-proven stall at $Re = 2.4\times 10^5$.
  * **Asymmetric Cornering (`±15°`):** High roll/yaw control authority per degree of flap differential without risking abrupt inner-flap stall.
  * **Airbrake (`65°`):** Strong braking drag wall; manageable servo torque (**`~5.8 kg·cm`**).
* **Key Question for CFD-001:** Quantify exact $\Delta C_L$ gain over Combo 1 in Downforce mode vs. any DRS-open drag penalty from `FX 63-137`'s `6%` camber and `1.2 mm` thickened TE.

---

### Combo 3: `Wortmann FX 63-137` Mainplane + `Eppler E423` Split Flap
> **Archetype:** *High-Downforce "Monaco-Spec" Motorsport Hybrid*

* **Scientific Pedigree:** Pairs the thickest motorsport workhorse (**Althaus & Wortmann**, 1981; **Selig et al.**, *UIUC Vol. 1*) on the mainplane with the proven FSAE high-downforce flap specialist (**Eppler**, 1990; **Lyon et al.**, *UIUC Vol. 3*, 1998; **Selig & Guglielmo**, *J. Aircraft* 1997).
* **Geometry & Packaging (`65:35` Split):**
  * Mainplane (`135 mm`): **`18.5 mm`** max depth at `30.9%c` — the **deepest mainplane structural box** of all 4 combos (effortless spar + 6 mm M4 heat-set inserts), though requires blunting the sharp theoretical TE to `1.2 mm`.
  * Split Flap (`70 mm`): **`8.8 mm`** max depth at `23.7%c` (drops to `~8.4 mm` at `30%c` pivot → `~1.7 mm` PETG wall around Ø5.0 mm shaft; workable, slightly tighter than Combos 1 & 2). Cleaner aft thickness than S1223 for `1.2 mm` FDM printing.
* **4-Mode Active-Aero Behavior (Expected):**
  * **High-Speed Downforce (`32°`):** Substantially higher raw downforce than Combos 1 & 2; E423's `9.5–10%` camber delivers intense flow turning and strong slot suction at $Re_{\text{flap}} = 2.4\times 10^5$.
  * **DRS (`7°`):** Noticeably higher drag floor (mainplane carries `6%` camber permanently, and E423's `10%` camber can suffer pressure-side separation at `7°` incidence—making DRS $\Delta C_D$ heavily dependent on exact open angle).
  * **Airbrake (`65°`):** Massive drag spike, but servo torque rises to **`~6.8 kg·cm`** (requires `≥ 10 kg·cm` servo or slight bellcrank mechanical advantage).
* **Key Question for CFD-001:** Does the extra High-Speed Downforce justify the higher DRS drag floor, `1.2 mm` TE drag on both sharp-origin profiles, and higher servo torque?

---

### Combo 4: `Eppler E423` Mainplane + `Selig S1223 RTL` Split Flap
> **Archetype:** *Extreme Low-$Re$ Downforce Ceiling & Engineering Stress Test*

* **Scientific Pedigree:** Combines the two highest-lift low-$Re$ profiles benchmarked in **Selig & Guglielmo (1997)** (*Journal of Aircraft* 34(1), pp. 72–79) and **UIUC *Summary of Low-Speed Airfoil Data* Vols. 1–3**, upgrading the flap to Richard T. LaSalle's **`S1223 RTL`** (`13.5%` thickness) so the `70 mm` flap can physically accept our Ø5.0 mm pivot shaft.
* **Geometry & Packaging (`65:35` Split):**
  * Mainplane (`135 mm`): **`16.9 mm`** max depth at `23.7%c` — fits a forward spar, but tapers behind `45%c` (tighter for mid-aft Interface A M4 insert spacing).
  * Split Flap (`70 mm`): **`9.5 mm`** max depth near `~25%c` (RTL variant), but retains S1223's deep concave aft cove—forcing the largest geometric modification of any candidate to meet the mandatory `1.2 mm` (`1.71%c`) FDM trailing edge!
* **4-Mode Active-Aero Behavior (Expected):**
  * **High-Speed Downforce (`32°`):** Potential absolute maximum 2D $C_L$ if the slot jet prevents boundary-layer separation over the heavily cambered concave flap—or risks premature **confluent wake bursting** if over-cambered!
  * **DRS (`7°`):** Worst straight-line efficiency (`10%` mainplane camber + `8.1%` concave flap camber creates severe pressure-side drag at low AoA).
  * **Airbrake (`65°`):** Highest servo holding torque (**`~7.5 kg·cm`**), pushing our compact `6–10 kg·cm` actuator envelope to its limit.
* **Key Question for CFD-001:** Does extreme camber actually win in a **2-element** wing once `1.2 mm` FDM TE thickening and slot-wake interaction are modeled, or does excessive adverse pressure gradient stall the slot early and let Combo 2/3 match its downforce with half the DRS drag?

---

## 6. Master Comparison & Pre-CFD Weighted Decision Matrix (2-Element Combos)

### 6.1 Quantitative Side-by-Side Comparison (`c_main = 135 mm`, `c_flap = 70 mm`, `V = 50 m/s`)

| Metric | **Combo 1**<br>`LS(1)-0413 + LS(1)-0413` | **Combo 2**<br>`LS(1)-0413 + FX 63-137` | **Combo 3**<br>`FX 63-137 + E423` | **Combo 4**<br>`E423 + S1223 RTL` | *Control*<br>`NACA 4412 + 4412` |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Design Philosophy** | Pure F1 Efficiency | Balanced F1 Hybrid | High-Downforce Hybrid | Max-$C_L$ Stress Test | Classical Baseline |
| **Mainplane Depth (@ $x/c$)** | `17.6 mm` (@ 40%) | `17.6 mm` (@ 40%) | **`18.5 mm`** (@ 31%) | `16.9 mm` (@ 24%) | `16.2 mm` (@ 30%) |
| **Flap Depth at `30%c` Pivot** | `~9.0 mm` | **`9.6 mm`** *(Best)* | `~8.4 mm` | `~8.6 mm` *(fwd peak)* | `8.4 mm` |
| **Wall Around Ø5 mm Shaft** | `2.0 mm` ✅ | **`2.3 mm`** ✅ | `1.7 mm` ⚠️ | `1.8 mm` ⚠️ | `1.7 mm` ⚠️ |
| **Combined Camber (`M / F`)** | `2.4% / 2.4%` | `2.4% / 6.0%` | `6.0% / 9.5%` | `9.5% / 8.1%` (concave) | `4.0% / 4.0%` |
| **Expected Downforce ($C_L$, 32°)** | High *(F1 balanced)* | **Very High** | **Very High+** | Peak *(if unseparated)* | Moderate-High |
| **Expected DRS Drag Floor (7°)** | **Lowest (Best)** | **Very Low** | Moderate-High | High *(Worst)* | Very Low |
| **Expected DRS $\Delta C_D$ Swing** | **Excellent** | **Excellent** | Good | Fair | Good |
| **Est. Peak Servo Torque (65°)** | **`~5.2 kg·cm`** ✅ | **`~5.8 kg·cm`** ✅ | `~6.8 kg·cm` ⚠️ | `~7.5 kg·cm` ❌ | `~4.9 kg·cm` ✅ |
| **FDM `1.2 mm` TE Fidelity** | **Best (Native blunt)** | **Very Good** | Moderate | Poor *(aft cove altered)* | Good |

### 6.2 Preliminary Weighted Decision Matrix *(Pre-CFD Literature Priors)*

| Criterion | Weight | **Combo 1**<br>`LS(1)+LS(1)` | **Combo 2**<br>`LS(1)+FX63` | **Combo 3**<br>`FX63+E423` | **Combo 4**<br>`E423+S1223RTL` |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **4-Mode Active Aero (Downforce + DRS $\Delta C_D$ + Airbrake)** | 35% | 4.2 *(1.47)* | **4.7 *(1.65)*** | 4.0 *(1.40)* | 3.2 *(1.12)* |
| **Structural & Packaging (Spar, Interface A Inserts, Ø5 mm Shaft)** | 25% | 4.6 *(1.15)* | **4.8 *(1.20)*** | 4.0 *(1.00)* | 2.8 *(0.70)* |
| **FDM Printability & `1.2 mm` TE Fidelity** | 20% | **5.0 *(1.00)*** | 4.2 *(0.84)* | 3.4 *(0.68)* | 2.2 *(0.44)* |
| **Actuator Torque Margin & Stall Forgiveness** | 20% | **4.7 *(0.94)*** | 4.3 *(0.86)* | 3.2 *(0.64)* | 2.0 *(0.40)* |
| **Pre-CFD Weighted Total (out of 5.0)** | **100%** | **4.56** | **4.55** *(Virtual Tie)* | **3.72** | **2.66** |

> **Why CFD-001 Phase 2 Is Essential:** On paper, **Combo 1 (`LS(1)-0413 + LS(1)-0413`)** and **Combo 2 (`LS(1)-0413 + FX 63-137`)** sit in a **4.56 vs. 4.55 dead heat**—while **Combo 3** could surge ahead if raw downforce dominates, and **Combo 4** tests whether extreme low-$Re$ camber survives multi-element coupling and `1.2 mm` FDM TE thickening. Only measured Ansys Fluent data across **DRS (`7°`)**, **High-Speed Downforce (`32°`)**, and **Airbrake (`65°`)** can break that tie rigorously!

---

## 7. Complete CFD-000 & CFD-001 Narrowing Funnel (Ready to Plan in Ansys)

```mermaid
flowchart LR
    A["CFD-000: NACA 4412<br/>Solver V&V + 4-Pt Re Check<br/>(30/50/80 m/s + Full Scale)"] --> B["CFD-001 Phase 1: 5 Single Airfoils<br/>LS(1)-0413, FX63-137, E423, S1223, 4412<br/>(200 mm, 1.2 mm TE, 50 m/s AoA Sweep)"]
    B --> C["CFD-001 Phase 2: 4 2-Plane Combos<br/>135 mm Main + 70 mm Flap, 30%c Pivot<br/>(DRS 7° / Downforce 32° / Airbrake 65°)"]
    C --> D["Gap/Overlap Fine-Tune on Winner<br/>Lock DEC-008 -> 3D CAD & Stage 1 Iron Bird"]
```

---

## 8. Additional Multi-Element & Active-Aero References

*(Supplementing the 19 primary references in [`CFD001_AIRFOIL_LITERATURE_REVIEW.md`](CFD001_AIRFOIL_LITERATURE_REVIEW.md).)*

1. **Mahon, S., & Zhang, X.** (2006). *Computational Analysis of an Inverted Double-Element Airfoil in Ground Effect* [Tyrrell 026 / NASA LS(1)-0413 mod]. ASME Journal of Fluids Engineering, 128(6), 1172–1180. https://doi.org/10.1115/1.2353268
2. **Penner, D. J.** (2020). *Aerodynamic Design and Analysis of a Formula SAE Drag Reduction System (DRS)*. SAE Technical Paper **2020-01-0685**, WCX SAE World Congress Experience.
3. **Katz, J.** (1995/2006). *Race Car Aerodynamics: Designing for Speed*. Robert Bentley Publishers, Cambridge, MA (Multi-element wing chord ratios, slot gap, overlap, and AoA staging).
4. **McBeath, S.** (2015). *Competition Car Aerodynamics* (3rd ed.). Veloce Publishing (Multi-element rear wing packaging, DRS mechanics, and Gurney/TE sizing).
5. **Yu, X.** (2026). *Flow Mechanisms and Aerodynamic Optimization of Dual-Element Rear Wings via Orthogonal Design of Experiments, Computational Fluid Dynamics, and Wind Tunnel Testing*. Applied and Computational Engineering, 216(1), 56–81.
6. **FIA Formula 1 Technical Regulations** (Article 3 — Aerodynamic Components: Rear Wing Mainplane/Flap Slot Gap `10–15 mm` closed, `85 mm` max DRS deployment limit, fail-safe actuation requirements).
7. **SAE Active Split Rear Wing Literature:** *Safety and Lateral Dynamics Improvement of a Race Car Using Active Rear Wing Control* (SAE Technical Paper — differential left/right split-flap roll & yaw moment generation during cornering).
