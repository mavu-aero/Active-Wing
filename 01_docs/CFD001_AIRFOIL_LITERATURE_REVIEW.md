# CFD-001 Pre-Simulation Literature Review & Airfoil Shortlist

> **Document ID:** `CFD-001-LIT` | **Status:** Ready for CFD Trade-Study Planning  
> **Project:** 1:2.5-Scale HIL Adaptive Split-Flap Active Aero Rear Wing (`mavu-aero/Active-Wing`)  
> **Linked Baselines:** [`PROJECT_PLAN.md`](../PROJECT_PLAN.md) · [`DECISION_LOG.md`](DECISION_LOG.md) (`DEC-004`, `DEC-006`) · [`INTERFACE_CONTROL.md`](INTERFACE_CONTROL.md)  
> **Date:** 2026-12-15

---

## 1. Executive Summary

To establish a scientifically grounded airfoil shortlist prior to running 2D Ansys Fluent simulations (**CFD-000** and **CFD-001**), seven classical and modern low-speed high-lift airfoil families were screened against primary aerodynamic literature (NASA Technical Memoranda/Contractor Reports, AIAA *Journal of Aircraft* & *AIAA Journal*, UIUC *Summary of Low-Speed Airfoil Data* Vols. 1–3, *Stuttgarter Profilkatalog 1*, and NACA wind-tunnel reports) and mapped directly onto our physical `1:2.5` scale wing constraints.

Rather than selecting solely by single-element maximum lift ($C_{L,\max}$)—which often penalizes multi-element DRS efficiency, servo torque margins, spar packaging, and FDM trailing-edge fidelity—four distinct candidates spanning the active-aero motorsport design space were shortlisted:

1. **NASA LS(1)-0413 (`GA(W)-2`)** — *Real Formula 1 (1998 Tyrrell 026) & NASA slotted-flap benchmark; native 0.78% blunt TE; optimal DRS drag floor & spar box depth.*
2. **Wortmann FX 63-137** — *Balanced mid-high camber Formula Student / motorsport workhorse; 13.7% thickness for internal spar & heat-set inserts; soft, predictable stall.*
3. **Eppler E423** — *High-downforce low-$Re$ specialist; strong $C_{L,\max}$ (~1.9–2.0) with a structurally friendlier aft profile than S1223.*
4. **Selig S1223 (with S1223 RTL thickened reference)** — *Theoretical peak-downforce ceiling ($C_{L,\max} \approx 2.2\text{–}2.4$ at $Re = 2\text{–}5\times 10^5$) and worst-case stress test for FDM trailing-edge thickening and servo hinge torque.*

In addition, **NACA 4412** (from the initial `DEC-004` baseline) is recommended to serve as our **CFD-000 Solver Verification & Reynolds-Independence Control**—leveraging the canonical NASA Langley Turbulence Modeling Resource validation case (`2DN44`, Coles & Wadcock 1979 / Wadcock NASA CR-177450)—before comparing the four motorsport candidates in **CFD-001**.

---

## 2. Project Operating Envelope & Hard Constraints

Every airfoil candidate must simultaneously satisfy **aerodynamic**, **active-aero actuation**, **structural packaging**, and **FDM manufacturing** constraints locked across our baseline documents:

| Parameter | Locked Project Value | Engineering Implication for Airfoil Selection |
| :--- | :--- | :--- |
| **Scale & Planform** | `1:2.5` scale · `400 mm` span · `~200 mm` total chord ($S = 0.08\text{ m}^2$) | Compact chord requires high section downforce without excessive 3D endplate spillage. |
| **2-Element Chord Split** | Typical motorsport baseline: **Mainplane ~65–70% (`130–140 mm`)** + **Split Flap ~30–35% (`60–70 mm`)** | Mainplane carries primary structural loads & stays fixed in DRS; flap rotates across 5°–70° and drives servo torque. |
| **CFD Baseline Speed** | FIA wind-tunnel standard **`40–50 m/s`** ($q = 980\text{–}1,531\text{ Pa}$, $M = 0.12\text{–}0.15$) | Incompressible flow ($M < 0.3$); total downforce $\approx 180\text{–}305\text{ N}$ (~19–31 kgf) at $C_L \approx 1.5\text{–}2.5$. |
| **Element Reynolds Numbers** | Total: $Re \approx 5.5\text{–}6.8\times 10^5$<br>Mainplane (`135 mm`): $Re_{\text{main}} \approx 3.7\text{–}4.6\times 10^5$<br>Split Flap (`65 mm`): **$Re_{\text{flap}} \approx 1.8\text{–}2.2\times 10^5$** | The **split flap operates in a low-$Re$ regime** where laminar separation bubbles (LSBs) can burst if the slot jet is weak or the flap section stalls sharply. |
| **Active Aero Modes** | 1. **DRS:** 5°–10° flap<br>2. **High-Speed Downforce:** 30°–35°<br>3. **Asymmetric Cornering:** ±10°–15° L/R<br>4. **Airbrake:** 60°–70° | Requires both a **low-drag floor** when DRS opens and **high turning / clean reattachment** when closing from DRS or releasing Airbrake. |
| **Primary Spar & Interface A** | 2-piece flat-pack mainplane spar + 4× M4 brass heat-set inserts (**OD 6.0 mm, L 6.0 mm**) on swan-neck pad | Mainplane needs sufficient mid-chord depth (**$t/c \ge 12\text{–}14\%$**, i.e., **16–19 mm** at `135 mm` chord) around 25–45% chord to embed a Ø8–10 mm spar and 6 mm deep inserts cleanly. |
| **Actuator Torque & Interface B** | 2× compact digital servos (**6V, 6–10 kg·cm**); **Ø5.0 mm** pivot shaft in MR105ZZ/685ZZ bearings | Extreme aft-camber pitching moments ($C_{m,c/4} < -0.25$) dramatically increase hinge torque unless the pivot is placed near the flap center of pressure; thin flaps complicate hinge/bellcrank attachment. |
| **FDM Printability (`DEC-004`)** | Bambu Lab P2S (PETG / PETG-CF), **Trailing Edge thickness $h_{\text{TE}} \ge 1.2\text{ mm}$** | At `135 mm` mainplane chord, $h/c = 0.89\%$; at `65 mm` flap chord, **$h/c = 1.85\%$**. Thin, deeply concave aft cusps (e.g., raw S1223) require severe geometric modification to print reliably. |

---

## 3. Aerodynamic Physics Governing Multi-Element Active Rear Wings

### 3.1 A.M.O. Smith's Multi-Element Interaction Physics
In his landmark 1975 Wright Brothers Lecture (*"High-Lift Aerodynamics"*, *Journal of Aircraft* 12(6), pp. 501–530), A.M.O. Smith proved that a multi-element wing is **not** simply two independent wings stacked together, nor does the slot work merely as a "blowing jet." Five coupled inviscid and viscous mechanisms govern performance:

1. **Slat / Upstream Circulation Unloading:** The upstream mainplane's circulation reduces the suction peak on the downstream flap nose, allowing the flap to operate at extreme geometric angles (30°–40°+) without leading-edge stall.
2. **Circulation Enhancement on the Mainplane:** Conversely, placing the flap in the high-downforce region near the mainplane trailing edge increases circulation around the **mainplane** itself (boosting mainplane suction even though the mainplane never moves!).
3. **The Dumping Effect:** The mainplane trailing edge discharges its boundary layer into the high-velocity, low-pressure suction region over the flap nose rather than into freestream static pressure—reducing the adverse pressure gradient the mainplane boundary layer must overcome.
4. **Off-the-Surface Pressure Recovery:** The mainplane wake decelerates and recovers pressure *away from a solid wall* in the inviscid-like outer flow above the flap, where a wake can withstand far steeper adverse pressure gradients than a wall-bounded boundary layer.
5. **Fresh Boundary-Layer Effect:** Each element starts a fresh, thin, high-momentum boundary layer at its leading edge—vital for our split flap operating at $Re_{\text{flap}} \approx 2.0\times 10^5$.

> **Key Design Takeaway:** Because the mainplane and flap strongly couple through circulation, **an ultra-cambered single-element airfoil (like S1223) is not automatically superior in a 2-element wing**. Often, a slightly less cambered mainplane with a clean pressure recovery and thick structural box pairs with a slotted flap to produce higher total $L/D$, far lower DRS-open drag, and cleaner flow reattachment than stacking two extreme low-$Re$ airfoils.

### 3.2 Slot Geometry Baseline (Gap & Overlap)
Empirical multi-element wind-tunnel optimizations—specifically **Wentz & Seetharam (NASA CR-2443, 1974)**, **Wentz et al. (NASA CR-145139, 1977)**, and **Zhang & Zerihan (*AIAA Journal* 41(6), 2003)**—converge on tight starting bands for a single-slotted high-downforce flap:
* **Slot Gap ($g/c_{\text{total}}$):** Typically **$1.5\%\text{–}3.5\%$** (~**3–7 mm** on our 200 mm wing). Too narrow chokes the slot and merges the mainplane wake with the flap boundary layer (confluent boundary-layer breakdown); too wide loses the dumping effect and mainplane circulation boost.
* **Flap Overlap ($ov/c_{\text{total}}$):** Typically **$1.0\%\text{–}3.0\%$** (~**2–6 mm** horizontal overlap of mainplane TE over flap LE in High-Speed Downforce mode).
* **Active-Aero Pivot Kinematics:** Because our split flap rotates around a fixed **Ø5.0 mm** hinge shaft (Interface B) from DRS (5°–10°) through High-Speed Downforce (30°–35°) to Airbrake (60°–70°), hinge-axis placement directly controls how gap and overlap evolve with flap angle—just like a real F1 DRS hinge!

### 3.3 Quantifying the 1.2 mm FDM Trailing-Edge Constraint (Hoerner Base Drag)
Thickening or truncating a sharp theoretical airfoil to $h_{\text{TE}} = 1.2\text{ mm}$ creates a blunt trailing edge ("flatback" geometry). As documented in **Hoerner (*Fluid-Dynamic Drag*, Ch. III)** and **Sandia National Laboratories flatback wind-tunnel studies (Baker, Mayda & van Dam, SAND2008-1781)**:

1. **Lift Gain:** A blunt trailing edge increases effective camber near the tail, suppresses trailing-edge pressure-recovery separation, and raises $C_{L,\max}$ (functioning similarly to a mini-Gurney effect).
2. **Base-Drag Penalty:** The low-pressure dead-air recirculation behind the blunt edge adds base drag via Hoerner's 2D empirical correlation:

$$\Delta C_{d,\text{base}} = \frac{0.135}{C_{d,\text{fb}}^{1/3}} \left(\frac{h}{c}\right)^{4/3}$$

Assuming a representative turbulent forebody profile drag $C_{d,\text{fb}} \approx 0.010$ ($C_{d,\text{fb}}^{1/3} = 0.215$):

| Element | Chord $c$ | $h_{\text{TE}}$ | Bluntness Ratio $h/c$ | Est. Hoerner Base Drag $\Delta C_{d,\text{base}}$ | Engineering Assessment |
| :--- | :---: | :---: | :---: | :---: | :--- |
| **Single-Element Ref.** | 200 mm | 1.2 mm | 0.60% | ~0.00069 (~7 counts) | Negligible; matches NASA LS(1) native bluntness. |
| **Mainplane** | 135 mm | 1.2 mm | 0.89% | ~0.00115 (~12 counts) | Very small; NASA LS(1)-0413 is natively 0.78% (`1.05 mm`). |
| **Split Flap** | 65 mm | 1.2 mm | **1.85%** | **~0.00306 (~31 counts)** | Noticeable in DRS mode; completely acceptable in High-Downforce/Airbrake, and critical for FDM structural integrity. |

> **Important Geometric Insight:** Adding 1.2 mm to an airfoil whose native TE is already ~1.05 mm (**NASA LS(1)-0413**) preserves its published wind-tunnel pressure distribution almost identically. By contrast, forcing a 1.2 mm TE onto an airfoil with a razor-thin, deeply concave aft cusp (**Selig S1223**) substantially alters its trailing-edge camber and aft-loading—which **must** be modeled explicitly in CFD-001 rather than simulating ideal razor-sharp coordinates.

---

## 4. Broad Literature Screening (7 Candidates Evaluated)

Seven airfoils with strong aerospace or motorsport literature pedigree were screened before locking the four CFD-001 finalists:

| # | Airfoil | Design Origin & Key Literature | $t/c$ (@ $x/c$) | Camber (@ $x/c$) | Native TE | Screening Decision | Rationale |
| :---: | :--- | :--- | :---: | :---: | :---: | :---: | :--- |
| **1** | **NASA LS(1)-0413 (`GA(W)-2`)** | Whitcomb / McGhee & Beasley (NASA TM X-72697); Wentz (NASA CR-145139); **1998 Tyrrell 026 F1** (Zerihan & Zhang 2000/2003) | 13.0% (@ 40%) | 2.4% (@ 65%) | **0.78% blunt** | **SHORTLISTED (#1)** | Authentic F1 heritage; proven slotted-flap $C_{L,\max} > 3.35$; best DRS efficiency, spar box depth, and native FDM TE match. |
| **2** | **Wortmann FX 63-137** | Althaus & Wortmann (*Stuttgarter Profilkatalog 1*, 1981); Selig et al. (UIUC Vol. 1, 1995); FSAE staple | 13.7% (@ 30.9%) | 6.0% (@ 53.3%) | Sharp (~0%) | **SHORTLISTED (#2)** | Thickest balanced mid-high camber contender; soft stall at $Re = 3\text{–}5\times 10^5$; great spar/insert depth (`18.5 mm`). |
| **3** | **Eppler E423** | Eppler (1990); Selig & Guglielmo (1997); Lyon et al. (UIUC Vol. 3, 1998); FSAE benchmark | 12.5% (@ 23.7%) | 9.5–10.0% (@ 41–44%) | Moderate / bluntable | **SHORTLISTED (#3)** | High-downforce workhorse ($C_{L,\max} \approx 1.9\text{–}2.0$); softer stall and cleaner FDM aft section than S1223. |
| **4** | **Selig S1223** *(+ RTL ref.)* | Selig & Guglielmo (*J. Aircraft*, 1997); Selig et al. (UIUC Vols. 1–2, 1995–96); LaSalle RTL mod | 12.1% (@ 19.8%) *(RTL: 13.5%)* | 8.1% (@ 49%) | Razor-thin cusp | **SHORTLISTED (#4)** | Highest low-$Re$ lift ceiling ($C_{L,\max} \approx 2.2\text{–}2.4$); essential upper-bound & FDM/torque stress-test benchmark. |
| **5** | **NACA 4412** | Pinkerton (NACA Rep. 563, 1937); Abbott & von Doenhoff (1959); Coles & Wadcock (1979); Wadcock (NASA CR-177450) | 12.0% (@ 30%) | 4.0% (@ 40%) | Sharp (~0.25%) | **CFD-000 V&V CONTROL** | Gold-standard NASA TMR (`2DN44`) validation benchmark for Fluent mesh/SST $k\text{-}\omega$ setup; superseded by LS(1)-0413 in modern multi-element performance. *(Optional swap into CFD-001 if desired.)* |
| **6** | **NASA LS(1)-0417 (`GA(W)-1`)** | McGhee & Beasley (NASA TN D-7428, 1973); Wentz & Seetharam (NASA CR-2443, 1974: $C_{L,\max}=3.8$) | 17.0% (@ 40%) | 2.4% (@ 65%) | ~0.7% blunt | **RESERVE FALLBACK** | Same family as LS(1)-0413 but 17% thick—higher DRS drag on a 200 mm wing; kept in reserve only if FEA requires an ultra-deep spar. |
| **7** | **Wortmann FX 74-CL5-140** | Althaus & Wortmann (IAG Stuttgart); Selig & Guglielmo (1997) | 14.0% (@ 30%) | 9.9% (@ 43%) | Sharp | **ELIMINATED** | Relies heavily on long laminar runs (>40% chord), making it vulnerable to FDM PETG layer-line roughness; redundant between FX 63-137 and E423. |

---

## 5. Detailed Technical Dossiers — The 4 Shortlisted Candidates

> **Sign Convention Note:** All published aerospace coefficients below are stated in standard positive-lift orientation ($C_L > 0$, nose-down $C_{m,c/4} < 0$). On our **inverted** rear wing, suction is on the lower surface, downforce acts in $-Y$, and the same physical pitching moment acts nose-up (leading-edge down / trailing-edge up, opposing flap deployment in Airbrake/Downforce depending on pivot location).

---

### Candidate 1: NASA LS(1)-0413 (`GA(W)-2`) — *Real F1 & NASA Slotted-Flap Benchmark*

#### Primary Scientific Pedigree
* **Baseline Wind-Tunnel Data:** McGhee & Beasley, **NASA TM X-72697** (1975) and **NASA TM X-72843** (1976), tested in the NASA Langley Low-Turbulence Pressure Tunnel (LTPT).
* **Multi-Element Slotted Flap Data:** Wentz et al., **NASA CR-145139** (1977, Wichita State University) — single-slotted 25% flap and 30% Fowler flap wind-tunnel tests achieving **$C_{L,\max} > 3.35$** at optimum gap/overlap (building on sibling LS(1)-0417 in **NASA CR-2443**, which reached $C_{L,\max} = 3.8$).
* **Direct Formula 1 Heritage:** **Zerihan & Zhang (2000)** (*Journal of Aircraft*, 37(6), pp. 1058–1064) and **Zhang & Zerihan (2003)** (*AIAA Journal*, 41(6), pp. 1007–1016) wind-tunnel tested an 80%-scale **1998 Tyrrell 026 Formula 1** single- and double-element wing whose profile was derived directly from **NASA LS(1)-0413**—making it one of the most cited experimental motorsport wing benchmarks in CFD literature.

#### Geometric & Physical Dimensions on Our 1:2.5 Wing
* **Max Thickness:** $13.0\%$ at **~38–40% chord** → **`17.6 mm`** on a 135 mm mainplane (`8.5 mm` on a 65 mm flap).
* **Max Camber:** $2.4\%$ at **~65% chord** (Whitcomb supercritical-derived aft-loaded camber distribution with large leading-edge radius).
* **Native Trailing Edge:** Intentionally designed **blunt TE = 0.78% chord** (`1.05 mm` on 135 mm mainplane; `0.51 mm` on 65 mm flap).

#### Aerodynamic Performance (Literature Baseline)
* **Clean Single-Element $C_{L,\max}$:** ~**$1.5\text{–}1.7$** near $Re \approx 5\times 10^5$ (rising to $1.9$ at $Re = 4\times 10^6$).
* **Multi-Element Potential:** Proven **$C_{L,\max} > 3.35$** with a 25–30% single-slotted flap deflected 35°–40° (NASA CR-145139).
* **Stall Behavior:** Famously docile, progressive **turbulent trailing-edge stall** (large LE radius suppresses abrupt leading-edge stall).
* **Pitching Moment ($C_{m,c/4}$):** Moderate (**$\approx -0.10\text{ to }-0.15$**)—nearly half the torsional load of Selig S1223.
* **Drag Characteristics:** Very low clean profile drag ($C_{d,\min} \approx 0.007\text{–}0.010$ at $Re \approx 5\times 10^5$).

#### Project Fit & Engineering Trade-Offs
* **Strengths:**
  * **Best-in-class Active-Aero / DRS Range:** Because the mainplane carries moderate camber (2.4%), opening the split flap to 5°–10° in DRS yields the **lowest straight-line drag floor** of all four candidates, while closing the flap to 30°–35° unlocks true multi-element downforce.
  * **Unbeatable Structural & FDM Packaging:** Maximum thickness sitting at **40% chord** (`17.6 mm` depth) gives ideal room for a Ø8–10 mm spar AND the 6.0 mm deep M4 brass heat-set inserts at Interface A (swan-neck mount). Its native 0.78% blunt TE needs only `+0.15 mm` to hit our 1.2 mm FDM minimum on the mainplane—virtually zero aerodynamic distortion.
  * **Portfolio Credibility:** Tying our wing directly to the **Tyrrell 026 F1 / Zerihan & Zhang / NASA Whitcomb** lineage is instantly recognizable to motorsport recruiters.
* **Risks to Test in CFD-001:** Lower standalone single-element $C_L$ than E423/S1223—its superiority relies on strong **2-element slot coupling** and/or pairing with a higher-camber flap. Also verify low-$Re$ behavior on the 65 mm flap ($Re_{\text{flap}} \approx 2.0\times 10^5$).

---

### Candidate 2: Wortmann FX 63-137 — *Balanced Mid-High Camber Motorsport Workhorse*

#### Primary Scientific Pedigree
* **Origin & Stuttgart Data:** Designed by F. X. Wortmann (originally for human-powered aircraft, e.g., *Liver Puffin*); full wind-tunnel polars, pressure distributions, and transition maps published in **Althaus & Wortmann (1981)**, *Stuttgarter Profilkatalog 1* (Vieweg / IAG Stuttgart Laminarwindkanal).
* **UIUC Low-$Re$ Validation:** Extensively wind-tunnel tested across $Re = 1\times 10^5\text{–}5\times 10^5$ in **Selig, Guglielmo, Broeren, & Giguère (1995)**, *Summary of Low-Speed Airfoil Data, Vol. 1* (SoarTech Publications).
* **Motorsport Adoption:** Widely used in Formula Student / FSAE multi-element rear wings as the middle ground between classic low-camber NACA sections and fragile extreme-camber airfoils.

#### Geometric & Physical Dimensions on Our 1:2.5 Wing
* **Max Thickness:** **$13.7\%$** at **$30.9\%$ chord** → **`18.5 mm`** on a 135 mm mainplane (`8.9 mm` on a 65 mm flap) — the **thickest** of our 4 shortlisted profiles.
* **Max Camber:** **$6.0\%$** ($5.96\%$) at **$53.3\%$ chord**.
* **Native Trailing Edge:** Sharp theoretical TE (~0% chord); tapers to a slender reflexed/undercut tail that requires deliberate truncation or symmetric thickening to hit 1.2 mm.

#### Aerodynamic Performance (Literature Baseline)
* **Clean Single-Element $C_{L,\max}$:** **$1.70\text{–}1.75$** across $Re = 3\times 10^5\text{–}5\times 10^5$ (UIUC Vol. 1 / Stuttgart data).
* **Low-$Re$ Stability:** While laminar separation bubbles degrade performance at $Re = 1\times 10^5$, stepping up into our operating window ($Re = 3\text{–}5\times 10^5$) stabilizes reattachment cleanly and yields a notably **soft, gradual stall**.
* **Pitching Moment ($C_{m,c/4}$):** Moderate-high (**$\approx -0.15\text{ to }-0.17$**)—significantly gentler on servos and wing torsion than E423 or S1223.
* **Drag Characteristics:** Higher $C_{d,\min}$ than LS(1)-0413 at zero lift, but strong $L/D$ efficiency across high-downforce lift coefficients ($C_L \approx 1.0\text{–}1.5$).

#### Project Fit & Engineering Trade-Offs
* **Strengths:**
  * **Best Mechanical & Aerodynamic Compromise:** Combines the **deepest spar box (`18.5 mm`)** of all four finalists with **6.0% camber**—giving substantially more single-element downforce than LS(1)-0413 without the extreme pitching moment and drag floor of E423/S1223.
  * **Strong Flap Candidate:** Performs reliably down to $Re \approx 2\times 10^5$ with a thick 31%-chord body (`8.9 mm` on a 65 mm flap), easily housing the Ø5.0 mm Interface B pivot shaft.
* **Risks to Test in CFD-001:** Requires thickening the sharp theoretical trailing edge to 1.2 mm (FSAE literature confirms teams routinely blunt FX 63-137 to 0.5–1.5 mm, trading a small base-drag penalty for manufacturing consistency—we must verify exact $\Delta C_L$ and $\Delta C_D$ in Fluent). Higher DRS-open drag than LS(1)-0413 due to 6% mainplane camber.

---

### Candidate 3: Eppler E423 — *High-Downforce Low-$Re$ Motorsport Specialist*

#### Primary Scientific Pedigree
* **Design & Theory:** Richard Eppler, *Airfoil Design and Data* (Springer-Verlag, 1990), designed via inverse conformal mapping specifically for high-lift low-Reynolds-number applications.
* **Experimental Wind-Tunnel Validation:** Tested in the UIUC low-speed wind tunnel and published in **Lyon, Broeren, Giguère, Gopalarathnam, & Selig (1998)**, *Summary of Low-Speed Airfoil Data, Vol. 3* (SoarTech Publications); also directly benchmarked against S1223 in **Selig & Guglielmo (1997)** (*Journal of Aircraft* 34(1), pp. 72–79).
* **Motorsport Adoption:** One of the two most widely benchmarked high-downforce FSAE rear-wing profiles worldwide (e.g., North Florida Racing / comparative FSAE CFD trade studies) specifically because it retains near-S1223 downforce with improved manufacturability.

#### Geometric & Physical Dimensions on Our 1:2.5 Wing
* **Max Thickness:** **$12.5\%$** at **$23.7\text{–}24.7\%$ chord** → **`16.9 mm`** on a 135 mm mainplane (`8.1 mm` on a 65 mm flap).
* **Max Camber:** **$9.5\text{–}10.0\%$** at **$41\text{–}44\%$ chord** (heavily cambered, convex-to-concave pressure-side sweep).
* **Native Trailing Edge:** Thicker and less severely razor-pinched aft of 70% chord than S1223, making it notably easier to adapt cleanly to the 1.2 mm FDM trailing-edge constraint.

#### Aerodynamic Performance (Literature Baseline)
* **Clean Single-Element $C_{L,\max}$:** **$1.85\text{–}2.00+$** across $Re = 3\times 10^5\text{–}5\times 10^5$ (UIUC Vol. 3 / Eppler data).
* **Stall Behavior:** Softer, more predictable stall progression than S1223 at comparable camber levels.
* **Pitching Moment ($C_{m,c/4}$):** Heavily negative (**$\approx -0.20\text{ to }-0.23$**)—high torsional load on the mainplane and substantial hinge-moment demand if used on the rotating split flap.
* **Drag Characteristics:** $C_{d,\min} \approx 0.010\text{–}0.015$ at $Re = 3\text{–}5\times 10^5$, rising steeply at low angles of attack (small positive/negative $\alpha$) where the heavy 10% camber creates flow separation on the pressure side (the classic high-camber "DRS drag trap").

#### Project Fit & Engineering Trade-Offs
* **Strengths:**
  * **High Raw Downforce at 1:2.5 Scale:** Delivers near-peak low-$Re$ downforce ($C_{L,\max} \approx 2.0$) without requiring S1223's fragile razor-thin aft cusp.
  * **Proven Low-$Re$ Flap Performance:** Strong candidate either as a full high-downforce wing or specifically as a high-turning split flap operating at $Re_{\text{flap}} \approx 2.0\times 10^5$.
* **Risks to Test in CFD-001:**
  * **DRS Drag Floor:** With ~10% camber, even when the flap opens to 5°–10° in DRS, an E423 mainplane generates significant baseline drag and may exhibit pressure-side separation at low incidence.
  * **Forward Thickness Peak (24% chord):** While `16.9 mm` max thickness fits a spar near the quarter-chord, the profile thins noticeably behind 45% chord—requiring careful CAD verification for the 4× M4 heat-set insert bolt pattern at Interface A.
  * **Servo Torque Margin:** High $C_{m,c/4} \approx -0.22$ requires careful flap hinge placement to stay safely within our 6–10 kg·cm servo spec at 50 m/s.

---

### Candidate 4: Selig S1223 *(with S1223 RTL Thickened Reference)* — *Peak-Downforce Ceiling & FDM Stress Test*

#### Primary Scientific Pedigree
* **Landmark Design Paper:** **Selig & Guglielmo (1997)**, *"High-Lift Low Reynolds Number Airfoil Design"*, *Journal of Aircraft*, Vol. 34, No. 1, pp. 72–79 — engineered using PROFOIL, the Eppler code, and ISES to combine **concave pressure recovery** (Stratford-type recovery) with heavy **aft loading**, shattering prior single-element low-$Re$ $C_{L,\max}$ records.
* **Experimental Wind-Tunnel Data:** **Selig et al. (1995/1996)**, *Summary of Low-Speed Airfoil Data, Vols. 1 & 2* (UIUC Low-Speed Airfoil Test Facility), confirming clean $C_{L,\max} \approx 2.2$ at $Re = 2\times 10^5$ (and $2.3+$ with Gurney flaps or trips).
* **Thickened Structural Variant:** **S1223 RTL** (Richard T. LaSalle modification) increases max thickness from $12.1\%$ to **$13.5\%$** to mitigate the original S1223's extreme aft fragility in physical models and competition wings.

#### Geometric & Physical Dimensions on Our 1:2.5 Wing
* **Max Thickness:** **$12.1\%$** at **$19.8\%$ chord** (`16.3 mm` on 135 mm mainplane; `7.9 mm` on 65 mm flap) — **S1223 RTL** boosts this to **$13.5\%$** (`18.2 mm` mainplane; `8.8 mm` flap).
* **Max Camber:** **$8.1\%$** at **$49\%$ chord**, paired with a pronounced **concave cove** over the rear ~40% of chord.
* **Native Trailing Edge:** Extremely thin, sharply cusped trailing edge—the hardest of all candidates to FDM print at `1.2 mm` TE without altering the final 25% of the chord.

#### Aerodynamic Performance (Literature Baseline)
* **Clean Single-Element $C_{L,\max}$:** **$\approx 2.2$** at $Re = 2\times 10^5$ (UIUC wind tunnel), rising to **$\approx 2.35\text{–}2.40$** at $Re = 5\times 10^5$ (stall around $\alpha \approx 13^\circ\text{–}15^\circ$).
* **Pitching Moment ($C_{m,c/4}$):** **Extreme** (**$\approx -0.27$**) due to heavy aft loading—creates the highest structural torsion and servo hinge-moment demands of any candidate.
* **Drag Characteristics:** $C_{d,\min} \approx 0.012\text{–}0.018$ across $Re = 2\text{–}5\times 10^5$, with a narrow low-drag bucket and steep drag penalties outside its high-lift window.

#### Project Fit & Engineering Trade-Offs
* **Strengths:**
  * **Defines the Absolute Downforce Ceiling:** Including S1223 (or S1223 RTL) establishes the theoretical upper limit of low-$Re$ downforce for our trade study—directly answering *"how much peak downforce do we give up by choosing a cleaner, more DRS-friendly section?"*
  * **Directly Tests `DEC-004`:** S1223 was explicitly named in `DEC-004`; quantifying its exact performance *after* applying the mandatory 1.2 mm FDM trailing-edge constraint (versus its idealized sharp-TE literature claim) is a standout engineering case study for our Design Booklet.
* **Risks to Test in CFD-001:**
  * **Severe FDM TE Distortion:** Thickening S1223's razor-thin concave aft tail to 1.2 mm (especially on a 65 mm flap where $h/c = 1.85\%$) alters its signature concave pressure recovery and can trigger premature wake drag.
  * **Worst DRS Efficiency & Highest Servo Load:** High baseline drag in low-AoA DRS trim, $C_{m,c/4} \approx -0.27$ stresses the 6–10 kg·cm servos, and max thickness sitting way forward at **19.8% chord** leaves minimal thickness at 40–60% chord for Interface A swan-neck bolts.

---

## 6. Side-by-Side Quantitative Comparison & Pre-CFD Trade Matrix

### 6.1 Master Specification & Literature Data Table

| Metric | **1. NASA LS(1)-0413** | **2. Wortmann FX 63-137** | **3. Eppler E423** | **4. Selig S1223** *(RTL)* | *Control: NACA 4412* |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Primary Literature** | NASA TM X-72697 / CR-145139; Zerihan & Zhang (2000/2003) | *Stuttgarter Profilkatalog 1* (1981); UIUC Vol. 1 (1995) | Eppler (1990); UIUC Vol. 3 (1998) | Selig & Guglielmo (1997); UIUC Vols. 1–2 | NACA Rep. 563; Coles & Wadcock (1979); NASA CR-177450 |
| **Max Thickness ($t/c$ @ $x/c$)** | 13.0% @ 40% | **13.7% @ 30.9%** | 12.5% @ 23.7% | 12.1% @ 19.8% *(13.5%)* | 12.0% @ 30% |
| **Mainplane Depth (`c = 135 mm`)** | `17.6 mm` (mid-chord) | **`18.5 mm`** (mid-fwd) | `16.9 mm` (fwd) | `16.3 mm` *(18.2 mm)* (fwd) | `16.2 mm` (mid-fwd) |
| **Flap Depth (`c = 65 mm`)** | `8.5 mm` | **`8.9 mm`** | `8.1 mm` | `7.9 mm` *(8.8 mm)* | `7.8 mm` |
| **Max Camber ($f/c$ @ $x/c$)** | 2.4% @ 65% | 6.0% @ 53.3% | **9.5–10.0% @ 42%** | 8.1% @ 49% (concave) | 4.0% @ 40% |
| **Native Trailing Edge** | **0.78% blunt (`1.05 mm`)** | Sharp (~0%) | Moderate cusp | Razor-thin cusp | Sharp (~0.25%) |
| **Single-Elem $C_{L,\max}$ ($Re \approx 3\text{–}5\times 10^5$)** | ~1.5–1.7 *(>3.35 slotted)* | ~1.70–1.75 | ~1.85–2.00+ | **~2.20–2.40** | ~1.25–1.35 *(1.6 @ $3\times 10^6$)* |
| **Clean $C_{d,\min}$ ($Re \approx 5\times 10^5$)** | **~0.007–0.010** | ~0.010–0.013 | ~0.010–0.015 | ~0.012–0.018 | ~0.007–0.009 |
| **Pitching Moment ($C_{m,c/4}$)** | **$-0.10$ to $-0.15$** | $-0.15$ to $-0.17$ | $-0.20$ to $-0.23$ | **$-0.27$** (severe) | $-0.09$ to $-0.10$ |
| **Stall Character** | Very gradual TE stall | Soft, forgiving | Moderate-soft | Sharp if LSB bursts | Gradual TE stall |
| **DRS Low-Drag Potential** | **Excellent** | Good | Fair (high drag floor) | Poor (high drag floor) | Excellent |
| **FDM `1.2 mm` TE Distortion Risk** | **Minimal** | Moderate | Moderate | **High** | Low |

### 6.2 Preliminary Weighted Decision Matrix *(Pre-CFD Literature Priors)*

> **Note:** Scores below reflect literature-based expectations prior to Fluent verification. Final selection (`DEC-008`) will replace the aerodynamic and torque columns with **measured Ansys Fluent CFD-001 data**.

| Criterion | Weight | **NASA LS(1)-0413** | **Wortmann FX 63-137** | **Eppler E423** | **Selig S1223** |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Multi-Element Downforce + DRS $\Delta C_D$ Range** | 35% | 4.5 *(1.58)* | 4.0 *(1.40)* | 4.0 *(1.40)* | 3.5 *(1.23)* |
| **Structural Packaging (Spar + Interface A Inserts)** | 25% | 4.5 *(1.13)* | 4.5 *(1.13)* | 3.5 *(0.88)* | 2.5 *(0.63)* |
| **FDM Printability & `1.2 mm` TE Geometric Fidelity** | 20% | 5.0 *(1.00)* | 3.5 *(0.70)* | 3.5 *(0.70)* | 2.0 *(0.40)* |
| **Actuator Torque Margin ($C_m$) & Stall Forgiveness** | 20% | 4.5 *(0.90)* | 4.0 *(0.80)* | 3.0 *(0.60)* | 2.0 *(0.40)* |
| **Pre-CFD Weighted Score (out of 5.0)** | **100%** | **4.60** | **4.03** | **3.58** | **2.65** |

### 6.3 Strategic Multi-Element Insight: Homogeneous vs. Hybrid Element Pairing
A key motorsport insight from A.M.O. Smith (1975) and Zhang & Zerihan (2003) is that the **mainplane** and **split flap** do not have to share identical camber:
* **Homogeneous Pairing:** Using the same airfoil family on both mainplane and flap simplifies CAD and storytelling, and works cleanly for `NASA LS(1)-0413` (validated directly in NASA CR-145139 / Tyrrell 026) or `FX 63-137`.
* **Hybrid Pairing Option (Strong Stretch Test for CFD-001 Phase 2):** Pairing a **NASA LS(1)-0413 mainplane** (low DRS drag floor, 40%-chord spar & Interface A box, native blunt TE) with a **Wortmann FX 63-137 or Eppler E423 split flap** (higher camber to boost turning power at $Re_{\text{flap}} \approx 2.0\times 10^5$) could deliver the highest overall active-aero performance envelope—combining F1-grade DRS efficiency with low-$Re$ cornering downforce.

---

## 7. Proposed Ansys Fluent Verification & Trade-Study Plan (For Discussion)

Directly matching the Ansys Innovation workflow (**Discovery Geometry → Fluent Meshing / Inflation → SST $k\text{-}\omega$ Setup → Force/Moment Monitors**):

1. **CFD-000 — Solver Verification & 4-Point Reynolds-Independence Study (`NACA 4412`, inverted, $c = 200\text{ mm}$):**
   * Verify our Discovery C-grid/rectangular domain, $y^+ < 1$ inflation layer, and SST $k\text{-}\omega$ settings against published **NACA 4412** data (Pinkerton / Coles & Wadcock / NASA TMR `2DN44`).
   * Run 4 points: **30 m/s**, **50 m/s**, **80 m/s** at `1:2.5` scale ($c = 200\text{ mm}$) + **80 m/s** at full scale ($c = 500\text{ mm}$, via `Mesh → Scale` 2.5× in Fluent, $Re = 2.74\times 10^6$).
2. **CFD-001 Phase 1 — Standardized 2D Single-Element Screening (All 4 Shortlisted Profiles):**
   * Standardize every candidate at **$c = 200\text{ mm}$**, inverted, **$V = 50\text{ m/s}$** ($Re = 6.85\times 10^5$), with our mandatory **`1.2 mm` blunt trailing edge** modeled identically in Discovery.
   * Run a clean 5-point AoA sweep ($\alpha = 0^\circ, 4^\circ, 8^\circ, 12^\circ, 16^\circ$) extracting $C_L$, $C_D$, $L/D$, $C_{m,c/4}$, and separation onset → narrow from **4 candidates down to the top 2**.
3. **CFD-001 Phase 2 — 2-Element Active-Aero & Slot Study (Top 2 Candidates + Optional Hybrid):**
   * Build 2-element geometry (~`135 mm` mainplane + `65 mm` split flap, both with `1.2 mm` TE, starting at $g \approx 2.5\%c = 5\text{ mm}$ and $ov \approx 2\%c = 4\text{ mm}$).
   * Evaluate across **3 active-aero modes** at 50 m/s: **DRS (8°)**, **High-Speed Downforce (32°)**, and **Airbrake (65°)**—measuring total downforce, DRS $\Delta C_D$, and **flap hinge moment** (directly verifying our 6–10 kg·cm servo spec!).
   * Freeze final winning geometry in `DECISION_LOG.md` (`DEC-008`) and proceed to 3D CAD & Stage 1 Iron Bird.

---

## 8. Primary Scientific & Engineering References

1. **Smith, A. M. O.** (1975). *High-Lift Aerodynamics* (37th Wright Brothers Lecture). Journal of Aircraft, 12(6), 501–530. https://doi.org/10.2514/3.59830
2. **McGhee, R. J., & Beasley, W. D.** (1973). *Low-Speed Aerodynamic Characteristics of a 17-Percent-Thick Airfoil Section Designed for General Aviation Applications* [GA(W)-1 / LS(1)-0417]. NASA Technical Note **NASA TN D-7428**, Langley Research Center.
3. **McGhee, R. J., & Beasley, W. D.** (1975). *Effects of Thickness on the Aerodynamic Characteristics of an Initial Low-Speed Family of Airfoils for General Aviation Applications* [GA(W)-2 / LS(1)-0413]. NASA Technical Memorandum **NASA TM X-72697** (and **NASA TM X-72843**, 1976), Langley Research Center.
4. **Wentz, W. H., Jr., & Seetharam, H. C.** (1974). *Development of a Fowler Flap System for a High Performance General Aviation Airfoil*. NASA Contractor Report **NASA CR-2443**, Wichita State University.
5. **Wentz, W. H., Jr., et al.** (1977). *Wind Tunnel Tests of the GA(W)-2 Airfoil with 20% Aileron, 25% Slotted Flap, 30% Fowler Flap, and 10% Slot-Lip Spoiler*. NASA Contractor Report **NASA CR-145139**, Wichita State University.
6. **Zerihan, J., & Zhang, X.** (2000). *Aerodynamics of a Single Element Wing in Ground Effect* [1998 Tyrrell 026 F1 Wing — LS(1)-0413 mod]. Journal of Aircraft, 37(6), 1058–1064. https://doi.org/10.2514/2.2711
7. **Zhang, X., & Zerihan, J.** (2003). *Aerodynamics of a Double-Element Wing in Ground Effect*. AIAA Journal, 41(6), 1007–1016. https://doi.org/10.2514/2.2065
8. **Selig, M. S., & Guglielmo, J. J.** (1997). *High-Lift Low Reynolds Number Airfoil Design* [S1223, E423, FX 74-CL5-140]. Journal of Aircraft, 34(1), 72–79. https://doi.org/10.2514/2.2137
9. **Selig, M. S., Guglielmo, J. J., Broeren, A. P., & Giguère, P.** (1995). *Summary of Low-Speed Airfoil Data, Volume 1* [FX 63-137, S1223]. SoarTech Publications, Virginia Beach, VA.
10. **Selig, M. S., Lyon, C. A., Giguère, P., Ninham, C. P., & Guglielmo, J. J.** (1996). *Summary of Low-Speed Airfoil Data, Volume 2*. SoarTech Publications, Virginia Beach, VA.
11. **Lyon, C. A., Broeren, A. P., Giguère, P., Gopalarathnam, A., & Selig, M. S.** (1998). *Summary of Low-Speed Airfoil Data, Volume 3* [E423]. SoarTech Publications, Virginia Beach, VA.
12. **Althaus, D., & Wortmann, F. X.** (1981). *Stuttgarter Profilkatalog 1: Messergebnisse aus dem Laminarwindkanal des Instituts für Aerodynamik und Gasdynamik der Universität Stuttgart* [FX 63-137, FX 74-CL5-140]. Friedr. Vieweg & Sohn, Braunschweig.
13. **Eppler, R.** (1990). *Airfoil Design and Data*. Springer-Verlag, Berlin/Heidelberg.
14. **Jasinski, W. J., & Selig, M. S.** (1998). *Experimental Study of Open-Wheel Race-Car Front Wings*. SAE Technical Paper **983042**, *SAE Transactions*, Vol. 107, 2549–2557.
15. **Pinkerton, R. M.** (1937). *Calculated and Measured Pressure Distributions over the Midspan Section of the NACA 4412 Airfoil*. NACA Report **No. 563**, Langley Memorial Aeronautical Laboratory.
16. **Abbott, I. H., & von Doenhoff, A. E.** (1959). *Theory of Wing Sections*. Dover Publications, New York.
17. **Coles, D., & Wadcock, A. J.** (1979). *Flying-Hot-Wire Study of Flow Past an NACA 4412 Airfoil at Maximum Lift*. AIAA Journal, 17(4), 321–329; and **Wadcock, A. J.** (1987), *Investigation of Low-Speed Turbulent Separated Flow Around Airfoils*, NASA Contractor Report **NASA CR-177450** (NASA Langley TMR Case `2DN44`).
18. **Hoerner, S. F.** (1965). *Fluid-Dynamic Drag* (Chapter III: Base Drag of 2D Blunt Trailing Edges). Hoerner Fluid Dynamics, Bakersfield, CA.
19. **Baker, J. P., Mayda, E. A., & van Dam, C. P.** (2008). *Trailing Edge Modifications for Flatback Airfoils*. Sandia National Laboratories Report **SAND2008-1781** (UC Davis / Sandia National Labs).
