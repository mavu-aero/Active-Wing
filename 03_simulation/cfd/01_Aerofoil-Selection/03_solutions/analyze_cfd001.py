"""
CFD-001 Phase 2 — 2-Element Active Rear Wing Post-Processing & Plotting Script
==============================================================================
Auto-discovers Ansys Workbench Parameter Set CSV exports in combo subfolders
(e.g. 01_NASA-NASA, 02_NASA-FX63, 03_FX63-E423, 04_E423-S1223RTL) inside
`03_solutions/`, computes aerodynamic & servo-torque metrics, and exports
publication-grade PNG (300 DPI) + SVG figures for the Canva + LaTeX booklet.

Reference Conditions (FIA 50 m/s baseline, 1:2.5 scale):
    V        = 50.0 m/s
    rho      = 1.225 kg/m^3  ->  q = 0.5 * rho * V^2 = 1531.25 Pa
    A_ref    = 0.20 m^2      (Fluent 2D reference area: c_total = 0.20 m, b = 1.0 m)
    L_ref    = 0.20 m
    b_wing   = 0.40 m        (full 400 mm span)
    b_flap   = 0.20 m        (single 200 mm split-flap half)
    Abs_AoA  = 32.0 + P7     (P7 is relative flap rotation from 32 deg baseline)

Servo Holding Torque (single 200 mm split flap, assuming P10 is flap_wall C_m
about the 30%c pivot (151.0, 27.5) mm using Fluent A_ref = 0.20 m^2, L_ref = 0.20 m):
    M_2D_per_m = q * A_ref * L_ref * |C_m|  = 61.25 * |C_m| N*m per 1.0 m span
    M_flap     = 0.20 m * M_2D_per_m        = 12.25 * |C_m| N*m
    Torque     = M_flap * (100 / 9.80665)   = 124.915 * |C_m| kg*cm
"""

from __future__ import annotations

import argparse
import glob
import os
import re
from pathlib import Path
from typing import Dict, List, Tuple

import matplotlib.pyplot as plt
import numpy as np
import pandas as pd

# ---------------------------------------------------------------------------
# Constants & Styling
# ---------------------------------------------------------------------------
RHO = 1.225            # kg/m^3 (ISA sea level)
V_INF = 50.0           # m/s (FIA baseline)
Q_INF = 0.5 * RHO * V_INF ** 2  # 1531.25 Pa
A_REF_2D = 0.20        # m^2 (2D Fluent ref area: 0.20 m chord x 1.0 m depth)
L_REF_2D = 0.20        # m
SPAN_FULL = 0.40       # m (400 mm full wing span)
SPAN_FLAP = 0.20       # m (200 mm single split flap)
G_ACCEL = 9.80665      # m/s^2

# Torque conversion: |C_m| -> kg*cm for one 200 mm split flap
CM_TO_KGCM = (Q_INF * A_REF_2D * L_REF_2D * SPAN_FLAP) * (100.0 / G_ACCEL)  # 124.915 kg*cm

# Force conversion (full 400 mm wing, S_full = 0.40 m * 0.20 m = 0.08 m^2)
S_FULL_3D = SPAN_FULL * A_REF_2D  # 0.08 m^2
COEFF_TO_NEWTONS = Q_INF * S_FULL_3D  # 122.5 N per unit C_L or C_D

BASE_ANGLE_DEG = 32.0

# Publication color palette (colorblind-friendly, high contrast for Canva)
COMBO_STYLES: Dict[str, Dict[str, str]] = {
    "01_NASA-NASA": {
        "label": "Combo 1: NASA LS(1)-0413 + LS(1)-0413",
        "short": "LS(1) + LS(1)",
        "color": "#1D4ED8",  # Royal Blue
        "marker": "o",
    },
    "02_NASA-FX63": {
        "label": "Combo 2: NASA LS(1)-0413 + Wortmann FX 63-137",
        "short": "LS(1) + FX 63-137",
        "color": "#059669",  # Emerald
        "marker": "s",
    },
    "03_FX63-E423": {
        "label": "Combo 3: Wortmann FX 63-137 + Eppler E423",
        "short": "FX 63-137 + E423",
        "color": "#D97706",  # Amber
        "marker": "^",
    },
    "04_E423-S1223": {
        "label": "Combo 4: Eppler E423 + Selig S1223 RTL",
        "short": "E423 + S1223 RTL",
        "color": "#DC2626",  # Crimson
        "marker": "D",
    },
}

FALLBACK_COLORS = ["#7C3AED", "#0891B2", "#BE185D", "#4B5563"]
FALLBACK_MARKERS = ["v", "P", "X", "*"]


def configure_matplotlib() -> None:
    """Apply clean, publication-grade typography and layout defaults."""
    plt.rcParams.update({
        "font.family": "sans-serif",
        "font.sans-serif": ["DejaVu Sans", "Arial", "Helvetica"],
        "font.size": 10.5,
        "axes.titlesize": 12.5,
        "axes.titleweight": "bold",
        "axes.labelsize": 11,
        "axes.labelweight": "bold",
        "axes.edgecolor": "#334155",
        "axes.linewidth": 0.9,
        "axes.grid": True,
        "grid.color": "#CBD5E1",
        "grid.linestyle": "--",
        "grid.linewidth": 0.6,
        "grid.alpha": 0.75,
        "xtick.labelsize": 9.5,
        "ytick.labelsize": 9.5,
        "legend.fontsize": 9.2,
        "legend.frameon": True,
        "legend.facecolor": "white",
        "legend.edgecolor": "#CBD5E1",
        "legend.framealpha": 0.92,
        "figure.dpi": 150,
        "savefig.dpi": 300,
        "savefig.bbox": "tight",
        "svg.fonttype": "none",  # Keep text editable in Canva/Illustrator
    })


def get_combo_style(folder_name: str, idx: int) -> Dict[str, str]:
    """Match folder name to predefined style or fall back cleanly."""
    prefix = folder_name[:3].lower()
    for key, style in COMBO_STYLES.items():
        if key[:3].lower() == prefix or key.lower() in folder_name.lower():
            return style
    return {
        "label": folder_name.replace("_", " "),
        "short": folder_name,
        "color": FALLBACK_COLORS[idx % len(FALLBACK_COLORS)],
        "marker": FALLBACK_MARKERS[idx % len(FALLBACK_MARKERS)],
    }


def parse_param_mapping(header_comment: str) -> Dict[str, str]:
    """
    Auto-detect which Workbench parameter column (P1, P7, etc.) corresponds to
    flap_angle, C_L, C_D, and C_m from the `#` comment header line.
    Example header:
      # ,P1 - (B2_P1) flap_angle [degree],P5 - cdd_total-op,P6 - cl_total-op,P7 - cm_flap-op
    """
    mapping: Dict[str, str] = {}
    tokens = [t.strip() for t in header_comment.lstrip("#").split(",") if t.strip()]
    for tok in tokens:
        m = re.match(r"^(P\d+)\s*-\s*(.+)$", tok, flags=re.IGNORECASE)
        if not m:
            continue
        pid, desc = m.group(1).strip(), m.group(2).strip().lower()
        if "flap_angle" in desc or "angle" in desc:
            mapping["angle"] = pid
        elif re.search(r"\bcl[_\-\s]|cl_total", desc):
            mapping["cl"] = pid
        elif re.search(r"\bcdd?[_\-\s]|cd_total|cdd_total", desc):
            mapping["cd"] = pid
        elif re.search(r"\bcm[_\-\s]|cm_total|cm_flap", desc):
            mapping["cm"] = pid
    return mapping


def load_workbench_csv(csv_path: Path) -> Tuple[pd.DataFrame, str]:
    """
    Parse an Ansys Workbench Parameter Set CSV (skipping `#` comment header lines)
    and compute derived aerodynamic and servo-torque columns.
    """
    header_comment = ""
    with open(csv_path, "r", encoding="utf-8-sig") as f:
        for line in f:
            if line.startswith("#") and re.search(r"P\d+\s*-", line):
                header_comment = line.strip()
                break

    df = pd.read_csv(csv_path, comment="#")
    df.columns = [c.strip() for c in df.columns]

    pmap = parse_param_mapping(header_comment)
    # Fallback to legacy P7/P8/P9/P10 if header comment wasn't present
    col_angle = pmap.get("angle", "P7")
    col_cl = pmap.get("cl", "P8")
    col_cd = pmap.get("cd", "P9")
    col_cm = pmap.get("cm", "P10")

    missing = {col_angle, col_cl, col_cd, col_cm} - set(df.columns)
    if missing:
        raise ValueError(f"{csv_path.name} missing columns: {missing}. Found: {list(df.columns)} (parsed map: {pmap})")

    out = pd.DataFrame()
    out["DP"] = df["Name"].astype(str).str.strip() if "Name" in df.columns else [f"DP {i}" for i in range(len(df))]
    out["P_Rel_Deg"] = pd.to_numeric(df[col_angle], errors="coerce")
    out["Abs_Angle_Deg"] = BASE_ANGLE_DEG + out["P_Rel_Deg"]
    out["C_L"] = pd.to_numeric(df[col_cl], errors="coerce")
    out["C_D"] = pd.to_numeric(df[col_cd], errors="coerce")
    out["C_m"] = pd.to_numeric(df[col_cm], errors="coerce")

    out = out.dropna(subset=["Abs_Angle_Deg", "C_L", "C_D"]).sort_values("Abs_Angle_Deg").reset_index(drop=True)

    # Derived quantities
    out["L_over_D"] = out["C_L"] / out["C_D"]
    out["Servo_Torque_kgcm"] = out["C_m"].abs() * CM_TO_KGCM
    out["Downforce_400mm_N"] = out["C_L"] * COEFF_TO_NEWTONS
    out["Drag_400mm_N"] = out["C_D"] * COEFF_TO_NEWTONS

    return out, header_comment


def compute_metrics(df: pd.DataFrame) -> Dict[str, float]:
    """Extract key CFD-001 performance metrics for tables and physics checks."""
    angles = df["Abs_Angle_Deg"].to_numpy()
    cl = df["C_L"].to_numpy()
    cd = df["C_D"].to_numpy()
    ld = df["L_over_D"].to_numpy()
    tq = df["Servo_Torque_kgcm"].to_numpy()

    idx_cl_max = int(np.argmax(cl))
    idx_ld_max = int(np.argmax(ld))
    idx_cd_max = int(np.argmax(cd))
    idx_tq_max = int(np.argmax(tq))

    # Stall detection: first angle after C_L,max where C_L drops
    stall_angle = float(angles[idx_cl_max + 1]) if idx_cl_max + 1 < len(angles) else float("nan")
    stall_drop_pct = (
        (cl[idx_cl_max] - cl[idx_cl_max + 1]) / cl[idx_cl_max] * 100.0
        if idx_cl_max + 1 < len(angles)
        else 0.0
    )

    # Interpolated values at exact nominal operating modes
    cl_drs5 = float(np.interp(5.0, angles, cl))
    cd_drs5 = float(np.interp(5.0, angles, cd))
    cl_drs7 = float(np.interp(7.0, angles, cl))
    cd_drs7 = float(np.interp(7.0, angles, cd))
    cl_df32 = float(np.interp(32.0, angles, cl))
    cd_df32 = float(np.interp(32.0, angles, cd))
    ld_df32 = cl_df32 / cd_df32
    cl_ab65 = float(np.interp(65.0, angles, cl))
    cd_ab65 = float(np.interp(65.0, angles, cd))

    drs_cd_drop_5_vs_32 = (cd_df32 - cd_drs5) / cd_df32 * 100.0
    drs_cd_drop_7_vs_32 = (cd_df32 - cd_drs7) / cd_df32 * 100.0
    ab_cd_ratio_65_vs_32 = cd_ab65 / cd_df32

    return {
        "C_L_max": float(cl[idx_cl_max]),
        "AoA_C_L_max": float(angles[idx_cl_max]),
        "Stall_AoA": stall_angle,
        "Stall_Drop_pct": float(stall_drop_pct),
        "LD_max": float(ld[idx_ld_max]),
        "AoA_LD_max": float(angles[idx_ld_max]),
        "C_L_DRS_5": cl_drs5,
        "C_D_DRS_5": cd_drs5,
        "C_L_DRS_7": cl_drs7,
        "C_D_DRS_7": cd_drs7,
        "C_L_DF_32": cl_df32,
        "C_D_DF_32": cd_df32,
        "LD_DF_32": float(ld_df32),
        "DRS_Delta_CD_5_pct": float(drs_cd_drop_5_vs_32),
        "DRS_Delta_CD_7_pct": float(drs_cd_drop_7_vs_32),
        "C_L_AB_65": cl_ab65,
        "C_D_AB_65": cd_ab65,
        "AB_Drag_Ratio_65_32": float(ab_cd_ratio_65_vs_32),
        "Peak_Torque_kgcm": float(tq[idx_tq_max]),
        "AoA_Peak_Torque": float(angles[idx_tq_max]),
        "Peak_Downforce_400mm_N": float(cl[idx_cl_max] * COEFF_TO_NEWTONS),
        "Airbrake_Drag_400mm_N": float(cd_ab65 * COEFF_TO_NEWTONS),
    }


def save_figure(fig: plt.Figure, out_dir: Path, stem: str) -> None:
    """Save both 300-DPI PNG and editable SVG (for Canva + LaTeX booklet)."""
    out_dir.mkdir(parents=True, exist_ok=True)
    fig.savefig(out_dir / f"{stem}.png", dpi=300, facecolor="white")
    fig.savefig(out_dir / f"{stem}.svg", transparent=False, facecolor="white")
    plt.close(fig)


def detect_cd_oscillation_band(df: pd.DataFrame) -> Tuple[float, float] | None:
    """
    Detect any non-monotonic C_D sawtooth region at high angles (>= 25 deg, C_D > 0.10),
    characteristic of steady-RANS vortex-shedding oscillation in thick separated wakes.
    Ignores physical low-angle drag-bucket dips (e.g. pressure-side reattachment at 5-10 deg).
    Returns (angle_start, angle_end) if detected, else None.
    """
    angles = df["Abs_Angle_Deg"].to_numpy()
    cd = df["C_D"].to_numpy()
    bad_indices: List[int] = []
    for i in range(len(cd) - 1):
        if angles[i] >= 25.0 and cd[i] > 0.10 and cd[i + 1] < cd[i] * 0.90:
            bad_indices.extend([i, i + 1])
    if not bad_indices:
        return None
    return float(angles[min(bad_indices)]), float(angles[max(bad_indices)])


def plot_single_combo_dashboard(df: pd.DataFrame, folder_name: str, style: Dict[str, str], out_dir: Path) -> None:
    """Create a 2x2 publication-grade summary dashboard for one 2-element combo."""
    m = compute_metrics(df)
    osc_band = detect_cd_oscillation_band(df)
    x = df["Abs_Angle_Deg"]
    c = style["color"]
    mk = style["marker"]

    fig, axes = plt.subplots(2, 2, figsize=(12.5, 8.8), sharex=True)
    fig.suptitle(
        f"{style['label']}  |  2D Flap Angle Sweep ($V = 50\\,\\mathrm{{m/s}}$, 65:35 Split, 30%c Pivot)",
        fontsize=13.5,
        fontweight="bold",
        y=0.98,
    )

    # --- Panel 1: C_L vs Flap Angle ---
    ax = axes[0, 0]
    ax.plot(x, df["C_L"], color=c, marker=mk, linewidth=2.2, markersize=6, label="$C_L$")
    ax.set_ylabel("Downforce Coefficient, $C_L$")
    ax.set_title("Downforce ($C_L$) vs. Flap Angle")
    ax.set_ylim(0, max(df["C_L"]) * 1.22)
    if osc_band:
        ax.axvspan(osc_band[0], osc_band[1], color="#F59E0B", alpha=0.11, zorder=0)
        ax.text(
            0.5 * (osc_band[0] + osc_band[1]),
            0.97,
            "Steady-RANS\noscillation",
            transform=ax.get_xaxis_transform(),
            ha="center",
            va="top",
            fontsize=7.8,
            fontweight="bold",
            color="#B45309",
        )
    ax.annotate(
        f"Peak $C_L$ = {m['C_L_max']:.3f}\n@ {m['AoA_C_L_max']:.0f}°",
        xy=(m["AoA_C_L_max"], m["C_L_max"]),
        xytext=(m["AoA_C_L_max"] + 11 if osc_band else m["AoA_C_L_max"] + 6, m["C_L_max"] * 0.94),
        arrowprops=dict(arrowstyle="->", color="#0F172A", lw=1.1),
        fontsize=8.6,
        fontweight="bold",
        bbox=dict(boxstyle="round,pad=0.25", fc="white", ec="#94A3B8", alpha=0.95),
    )

    # --- Panel 2: C_D vs Flap Angle ---
    ax = axes[0, 1]
    ax.plot(x, df["C_D"], color="#DC2626", marker=mk, linewidth=2.2, markersize=6, label="$C_D$")
    ax.set_ylabel("Drag Coefficient, $C_D$")
    ax.set_title("Drag ($C_D$) vs. Flap Angle")
    ax.set_ylim(0, max(df["C_D"]) * 1.24)
    idx_cd_min = int(np.argmin(df["C_D"].to_numpy()))
    idx_cd_max = int(np.argmax(df["C_D"].to_numpy()))
    ax.annotate(
        f"Min $C_D$ = {df['C_D'].iloc[idx_cd_min]:.4f}\n@ {df['Abs_Angle_Deg'].iloc[idx_cd_min]:.0f}°",
        xy=(df["Abs_Angle_Deg"].iloc[idx_cd_min], df["C_D"].iloc[idx_cd_min]),
        xytext=(10.0, max(df["C_D"]) * 0.25),
        arrowprops=dict(arrowstyle="->", color="#1D4ED8", lw=1.1),
        fontsize=8.4,
        bbox=dict(boxstyle="round,pad=0.25", fc="white", ec="#93C5FD", alpha=0.95),
    )
    if osc_band:
        ax.axvspan(osc_band[0], osc_band[1], color="#F59E0B", alpha=0.12, zorder=0)
        ax.text(
            0.5 * (osc_band[0] + osc_band[1]),
            0.97,
            "Unsteady separation\n(steady-RANS oscillation)",
            transform=ax.get_xaxis_transform(),
            ha="center",
            va="top",
            fontsize=7.8,
            fontweight="bold",
            color="#B45309",
        )
        # Label the spike as numerical oscillation and 65 deg as true max drag
        ax.annotate(
            f"RANS spike: {df['C_D'].iloc[idx_cd_max]:.3f}\n@ {df['Abs_Angle_Deg'].iloc[idx_cd_max]:.0f}° (unsteady)",
            xy=(df["Abs_Angle_Deg"].iloc[idx_cd_max], df["C_D"].iloc[idx_cd_max]),
            xytext=(12.0, df["C_D"].iloc[idx_cd_max] * 0.90),
            arrowprops=dict(arrowstyle="->", color="#B45309", lw=1.1),
            fontsize=8.2,
            bbox=dict(boxstyle="round,pad=0.25", fc="#FFFBEB", ec="#F59E0B", alpha=0.96),
        )
        ax.annotate(
            f"True Max $C_D$ = {df['C_D'].iloc[-1]:.4f}\n@ {df['Abs_Angle_Deg'].iloc[-1]:.0f}°",
            xy=(df["Abs_Angle_Deg"].iloc[-1], df["C_D"].iloc[-1]),
            xytext=(46.5, df["C_D"].iloc[-1] * 1.07),
            arrowprops=dict(arrowstyle="->", color="#DC2626", lw=1.1),
            fontsize=8.2,
            fontweight="bold",
            bbox=dict(boxstyle="round,pad=0.25", fc="white", ec="#FCA5A5", alpha=0.95),
        )
    else:
        ax.annotate(
            f"Max $C_D$ = {df['C_D'].iloc[idx_cd_max]:.4f}\n@ {df['Abs_Angle_Deg'].iloc[idx_cd_max]:.0f}°",
            xy=(df["Abs_Angle_Deg"].iloc[idx_cd_max], df["C_D"].iloc[idx_cd_max]),
            xytext=(41.0, df["C_D"].iloc[idx_cd_max] * 0.90),
            arrowprops=dict(arrowstyle="->", color="#DC2626", lw=1.1),
            fontsize=8.6,
            bbox=dict(boxstyle="round,pad=0.25", fc="white", ec="#FCA5A5", alpha=0.95),
        )

    # --- Panel 3: L/D Efficiency vs Flap Angle ---
    ax = axes[1, 0]
    ax.plot(x, df["L_over_D"], color="#059669", marker=mk, linewidth=2.2, markersize=6, label="$L/D$")
    ax.set_xlabel("Absolute Flap Angle, $\\alpha_{\\mathrm{flap}}$ (deg)")
    ax.set_ylabel("Aerodynamic Efficiency, $L/D$")
    ax.set_title("Aerodynamic Efficiency ($L/D$) vs. Flap Angle")
    ax.set_ylim(0, max(df["L_over_D"]) * 1.18)
    if osc_band:
        ax.axvspan(osc_band[0], osc_band[1], color="#F59E0B", alpha=0.11, zorder=0)
    ax.annotate(
        f"Peak $L/D$ = {m['LD_max']:.1f}\n@ {m['AoA_LD_max']:.0f}°",
        xy=(m["AoA_LD_max"], m["LD_max"]),
        xytext=(m["AoA_LD_max"] + 8, m["LD_max"] * 0.92),
        arrowprops=dict(arrowstyle="->", color="#065F46", lw=1.1),
        fontsize=8.8,
        fontweight="bold",
        bbox=dict(boxstyle="round,pad=0.25", fc="white", ec="#6EE7B7", alpha=0.95),
    )

    # --- Panel 4: Servo Holding Torque vs Flap Angle ---
    ax = axes[1, 1]
    ax.plot(x, df["Servo_Torque_kgcm"], color="#7C3AED", marker=mk, linewidth=2.2, markersize=6, label="Flap Hinge Torque")
    ax.axhline(6.0, color="#F59E0B", linestyle="--", linewidth=1.4, label="Servo Spec Min (6 kg·cm)")
    ax.axhline(10.0, color="#DC2626", linestyle=":", linewidth=1.5, label="Servo Spec Max (10 kg·cm)")
    ax.set_xlabel("Absolute Flap Angle, $\\alpha_{\\mathrm{flap}}$ (deg)")
    ax.set_ylabel("Holding Torque per 200 mm Flap (kg·cm)")
    ax.set_title("Servo Holding Torque ($|C_m| \\times 124.9$) vs. Flap Angle")
    ax.set_ylim(0, max(11.0, max(df["Servo_Torque_kgcm"]) * 1.25))
    if osc_band:
        ax.axvspan(osc_band[0], osc_band[1], color="#F59E0B", alpha=0.11, zorder=0)
    ax.annotate(
        f"Peak: {m['Peak_Torque_kgcm']:.2f} kg·cm\n@ {m['AoA_Peak_Torque']:.0f}°",
        xy=(m["AoA_Peak_Torque"], m["Peak_Torque_kgcm"]),
        xytext=(42.0, m["Peak_Torque_kgcm"] + 1.4),
        arrowprops=dict(arrowstyle="->", color="#5B21B6", lw=1.1),
        fontsize=8.8,
        fontweight="bold",
        bbox=dict(boxstyle="round,pad=0.25", fc="white", ec="#C4B5FD", alpha=0.95),
    )
    ax.legend(loc="upper left", fontsize=8.4)

    for ax in axes.flat:
        ax.set_xlim(2, 68)
        ax.set_xticks(range(5, 70, 5))

    fig.tight_layout(rect=[0, 0, 1, 0.95])
    save_figure(fig, out_dir, f"{folder_name}_4panel_dashboard")


def plot_single_combo_cl_cd(df: pd.DataFrame, folder_name: str, style: Dict[str, str], out_dir: Path) -> None:
    """Create a combined dual-y-axis plot with C_L (left) and C_D (right) on the same axes."""
    m = compute_metrics(df)
    osc_band = detect_cd_oscillation_band(df)
    x = df["Abs_Angle_Deg"]

    fig, ax1 = plt.subplots(figsize=(9.0, 5.4))
    ax2 = ax1.twinx()

    cl_color = style["color"]
    cd_color = "#DC2626"

    l1 = ax1.plot(x, df["C_L"], color=cl_color, marker="o", linewidth=2.3, markersize=6.2, label="Downforce Coefficient ($C_L$)")
    l2 = ax2.plot(x, df["C_D"], color=cd_color, marker="s", linestyle="--", linewidth=2.1, markersize=5.8, label="Drag Coefficient ($C_D$)")

    ax1.set_xlabel("Absolute Flap Angle, $\\alpha_{\\mathrm{flap}}$ (deg)")
    ax1.set_ylabel("Downforce Coefficient, $C_L$", color=cl_color)
    ax2.set_ylabel("Drag Coefficient, $C_D$", color=cd_color)
    ax1.tick_params(axis="y", labelcolor=cl_color)
    ax2.tick_params(axis="y", labelcolor=cd_color)
    ax2.grid(False)

    ax1.set_xlim(2, 68)
    ax1.set_xticks(range(5, 70, 5))
    ax1.set_ylim(0, max(df["C_L"]) * 1.24)
    ax2.set_ylim(0, max(df["C_D"]) * 1.24)

    ax1.set_title(f"{style['label']}\nDownforce ($C_L$) & Drag ($C_D$) vs. Flap Angle  |  $V = 50\\,\\mathrm{{m/s}}$")

    # Peak C_L annotation
    ax1.annotate(
        f"Peak $C_L$ = {m['C_L_max']:.3f} @ {m['AoA_C_L_max']:.0f}°",
        xy=(m["AoA_C_L_max"], m["C_L_max"]),
        xytext=(m["AoA_C_L_max"] - 14 if osc_band else m["AoA_C_L_max"] - 17, m["C_L_max"] * (1.01 if osc_band else 1.09)),
        arrowprops=dict(arrowstyle="->", color=cl_color, lw=1.2),
        fontsize=8.6,
        fontweight="bold",
        color=cl_color,
        bbox=dict(boxstyle="round,pad=0.25", fc="white", ec=cl_color, alpha=0.95),
    )

    # Oscillation band + C_D annotations
    if osc_band:
        ax1.axvspan(osc_band[0], osc_band[1], color="#F59E0B", alpha=0.12, zorder=0)
        ax1.text(
            0.5 * (osc_band[0] + osc_band[1]),
            0.97,
            "Unsteady separation zone\n(steady-RANS oscillation)",
            transform=ax1.get_xaxis_transform(),
            ha="center",
            va="top",
            fontsize=8.2,
            fontweight="bold",
            color="#B45309",
        )
        idx_cd_max = int(np.argmax(df["C_D"].to_numpy()))
        ax2.annotate(
            f"RANS spike: {df['C_D'].iloc[idx_cd_max]:.3f} @ {df['Abs_Angle_Deg'].iloc[idx_cd_max]:.0f}°",
            xy=(df["Abs_Angle_Deg"].iloc[idx_cd_max], df["C_D"].iloc[idx_cd_max]),
            xytext=(46.5, df["C_D"].iloc[idx_cd_max] * 0.99),
            arrowprops=dict(arrowstyle="->", color="#B45309", lw=1.1),
            fontsize=8.2,
            bbox=dict(boxstyle="round,pad=0.25", fc="#FFFBEB", ec="#F59E0B", alpha=0.96),
        )
        ax2.annotate(
            f"True Max $C_D$ = {df['C_D'].iloc[-1]:.4f} @ {df['Abs_Angle_Deg'].iloc[-1]:.0f}°",
            xy=(df["Abs_Angle_Deg"].iloc[-1], df["C_D"].iloc[-1]),
            xytext=(45.5, df["C_D"].iloc[-1] * 0.44),
            arrowprops=dict(arrowstyle="->", color=cd_color, lw=1.1),
            fontsize=8.3,
            fontweight="bold",
            color=cd_color,
            bbox=dict(boxstyle="round,pad=0.25", fc="white", ec="#FCA5A5", alpha=0.95),
        )
    else:
        ax2.annotate(
            f"Max $C_D$ = {df['C_D'].iloc[-1]:.4f} @ {df['Abs_Angle_Deg'].iloc[-1]:.0f}°",
            xy=(df["Abs_Angle_Deg"].iloc[-1], df["C_D"].iloc[-1]),
            xytext=(44.0, df["C_D"].iloc[-1] * 0.90),
            arrowprops=dict(arrowstyle="->", color=cd_color, lw=1.1),
            fontsize=8.5,
            fontweight="bold",
            color=cd_color,
            bbox=dict(boxstyle="round,pad=0.25", fc="white", ec="#FCA5A5", alpha=0.95),
        )

    # Combined legend
    lines = l1 + l2
    labels = [l.get_label() for l in lines]
    ax1.legend(lines, labels, loc="upper left", fontsize=8.8)

    fig.tight_layout()
    save_figure(fig, out_dir, f"{folder_name}_CL_CD_combined")


def plot_comparison_charts(datasets: List[Tuple[str, pd.DataFrame, Dict[str, str]]], out_dir: Path) -> None:
    """Generate individual publication-ready overlay plots for all loaded combos."""
    specs = [
        ("C_L", "Downforce Coefficient, $C_L$", "2-Element Comparison: Downforce ($C_L$) vs. Flap Angle", "compare_CL_vs_angle", False),
        ("C_D", "Drag Coefficient, $C_D$", "2-Element Comparison: Drag ($C_D$) vs. Flap Angle", "compare_CD_vs_angle", False),
        ("L_over_D", "Aerodynamic Efficiency, $L/D$", "2-Element Comparison: Efficiency ($L/D$) vs. Flap Angle", "compare_LD_vs_angle", False),
        ("Servo_Torque_kgcm", "Holding Torque per 200 mm Flap (kg·cm)", "2-Element Comparison: Servo Holding Torque vs. Flap Angle", "compare_Torque_vs_angle", True),
    ]

    for col, ylabel, title, stem, is_torque in specs:
        fig, ax = plt.subplots(figsize=(8.2, 5.0))
        max_val = 0.0
        for _, df, style in datasets:
            ax.plot(
                df["Abs_Angle_Deg"],
                df[col],
                color=style["color"],
                marker=style["marker"],
                linewidth=2.2,
                markersize=6,
                label=style["label"],
            )
            max_val = max(max_val, float(df[col].max()))

        if is_torque:
            ax.axhline(6.0, color="#F59E0B", linestyle="--", linewidth=1.4, label="Servo Spec Min (6 kg·cm)")
            ax.axhline(10.0, color="#DC2626", linestyle=":", linewidth=1.5, label="Servo Spec Max (10 kg·cm)")
            ax.set_ylim(0, max(11.0, max_val * 1.2))
        else:
            ax.set_ylim(0, max_val * 1.18)

        ax.set_xlim(2, 68)
        ax.set_xticks(range(5, 70, 5))
        ax.set_xlabel("Absolute Flap Angle, $\\alpha_{\\mathrm{flap}}$ (deg)")
        ax.set_ylabel(ylabel)
        ax.set_title(title)
        ax.legend(loc="best")
        fig.tight_layout()
        save_figure(fig, out_dir, stem)

    # Also create a Drag Polar (C_L vs C_D)
    fig, ax = plt.subplots(figsize=(7.6, 5.2))
    for _, df, style in datasets:
        ax.plot(
            df["C_D"],
            df["C_L"],
            color=style["color"],
            marker=style["marker"],
            linewidth=2.2,
            markersize=6,
            label=style["label"],
        )
        # Label key angles (5, 30, 40, 65)
        for ang in [5, 30, 40, 65]:
            row = df[df["Abs_Angle_Deg"] == ang]
            if not row.empty:
                ax.annotate(
                    f"{ang}°",
                    xy=(float(row["C_D"].iloc[0]), float(row["C_L"].iloc[0])),
                    xytext=(5, 4),
                    textcoords="offset points",
                    fontsize=8.2,
                    color=style["color"],
                )
    ax.set_xlabel("Drag Coefficient, $C_D$")
    ax.set_ylabel("Downforce Coefficient, $C_L$")
    ax.set_title("2-Element Drag Polar ($C_L$ vs. $C_D$)  |  $V = 50\\,\\mathrm{m/s}$")
    ax.legend(loc="lower right")
    fig.tight_layout()
    save_figure(fig, out_dir, "compare_drag_polar")

    # Also create Efficiency (L/D) vs Downforce (C_L) — angle-independent comparison!
    fig, ax = plt.subplots(figsize=(7.8, 5.2))
    for _, df, style in datasets:
        # Plot attached / pre-deep-stall branch clearly (up to peak C_L + 1 point) with full curve
        ax.plot(
            df["C_L"],
            df["L_over_D"],
            color=style["color"],
            marker=style["marker"],
            linewidth=2.2,
            markersize=6,
            label=style["label"],
        )
        for ang in [5, 10, 20, 30, 35, 40]:
            row = df[df["Abs_Angle_Deg"] == ang]
            if not row.empty:
                ax.annotate(
                    f"{ang}°",
                    xy=(float(row["C_L"].iloc[0]), float(row["L_over_D"].iloc[0])),
                    xytext=(4, 4),
                    textcoords="offset points",
                    fontsize=8.0,
                    color=style["color"],
                )
    ax.set_xlabel("Downforce Coefficient, $C_L$")
    ax.set_ylabel("Aerodynamic Efficiency, $L/D$")
    ax.set_title("Angle-Independent Efficiency ($L/D$ vs. $C_L$)  |  $V = 50\\,\\mathrm{m/s}$")
    ax.legend(loc="upper right")
    fig.tight_layout()
    save_figure(fig, out_dir, "compare_LD_vs_CL")


def main() -> None:
    parser = argparse.ArgumentParser(description="CFD-001 Phase 2 post-processing")
    parser.add_argument(
        "--compare",
        action="store_true",
        help="Also generate multi-combo overlay comparison plots and master summary CSV",
    )
    parser.add_argument(
        "--combos",
        type=str,
        default="",
        help="Optional comma-separated combo prefixes for comparison (e.g. '01,04')",
    )
    parser.add_argument(
        "--out",
        type=str,
        default="comparison_plots",
        help="Output subfolder name for comparison plots (default: comparison_plots)",
    )
    args = parser.parse_args()

    configure_matplotlib()
    solutions_dir = Path(__file__).resolve().parent

    # Discover all combo subfolders starting with two digits (e.g. 01_NASA-NASA)
    combo_dirs = sorted([p for p in solutions_dir.iterdir() if p.is_dir() and re.match(r"^\d{2}_", p.name)])
    if not combo_dirs:
        print(f"No combo subfolders (e.g. 01_NASA-NASA) found in {solutions_dir}")
        return

    datasets: List[Tuple[str, pd.DataFrame, Dict[str, str]]] = []
    summary_rows: List[Dict[str, object]] = []

    print("=" * 84)
    print("CFD-001 PHASE 2 — 2-ELEMENT ACTIVE REAR WING POST-PROCESSING")
    print(f"Reference: V = {V_INF:.1f} m/s | q = {Q_INF:.2f} Pa | 1-Flap Torque Factor = {CM_TO_KGCM:.2f} kg·cm/|C_m|")
    print("=" * 84)

    for idx, cdir in enumerate(combo_dirs):
        # Find raw Workbench CSV (ignore our generated summary_*.csv files)
        csv_files = [f for f in sorted(cdir.glob("*.csv")) if not f.name.startswith("summary_")]
        if not csv_files:
            print(f"[SKIP] {cdir.name}: no Workbench CSV found.")
            continue

        csv_path = csv_files[0]
        style = get_combo_style(cdir.name, idx)
        df, header_comment = load_workbench_csv(csv_path)
        metrics = compute_metrics(df)

        # Save cleaned per-combo CSV
        cleaned_csv = cdir / f"summary_{cdir.name}.csv"
        df.to_csv(cleaned_csv, index=False, float_format="%.6f")

        # Generate per-combo 4-panel dashboard + combined C_L & C_D plot (PNG + SVG)
        plot_single_combo_dashboard(df, cdir.name, style, cdir / "plots")
        plot_single_combo_cl_cd(df, cdir.name, style, cdir / "plots")

        datasets.append((cdir.name, df, style))
        summary_rows.append({"Combo": style["short"], "Folder": cdir.name, **metrics})

        # Console physics & engineering readout
        print(f"\n>>> {style['label']}  ({csv_path.name})")
        if header_comment:
            print(f"    Workbench Header: {header_comment}")
        print(
            f"    Peak C_L        : {metrics['C_L_max']:.4f} @ {metrics['AoA_C_L_max']:.0f}° "
            f"(400 mm downforce ≈ {metrics['Peak_Downforce_400mm_N']:.1f} N)"
        )
        print(
            f"    Stall Behavior  : drops -{metrics['Stall_Drop_pct']:.1f}% at {metrics['Stall_AoA']:.0f}°"
        )
        print(
            f"    Peak L/D        : {metrics['LD_max']:.2f} @ {metrics['AoA_LD_max']:.0f}° "
            f"| L/D @ 32° = {metrics['LD_DF_32']:.2f}"
        )
        print(
            f"    DRS (5° / 7°)   : C_D = {metrics['C_D_DRS_5']:.4f} / {metrics['C_D_DRS_7']:.4f} "
            f"(ΔC_D = -{metrics['DRS_Delta_CD_5_pct']:.1f}% / -{metrics['DRS_Delta_CD_7_pct']:.1f}% vs 32°)"
        )
        print(
            f"    Downforce (32°) : C_L = {metrics['C_L_DF_32']:.4f}, C_D = {metrics['C_D_DF_32']:.4f}"
        )
        print(
            f"    Airbrake (65°)  : C_D = {metrics['C_D_AB_65']:.4f} ({metrics['AB_Drag_Ratio_65_32']:.2f}x DF drag, "
            f"400 mm drag ≈ {metrics['Airbrake_Drag_400mm_N']:.1f} N)"
        )
        print(
            f"    Peak Servo Tq   : {metrics['Peak_Torque_kgcm']:.2f} kg·cm @ {metrics['AoA_Peak_Torque']:.0f}° "
            f"(vs 6–10 kg·cm spec)"
        )
        print(f"    Saved           : {cleaned_csv.relative_to(solutions_dir)} & {cdir.name}/plots/")

    # Generate comparison charts & master metrics table only when requested (--compare)
    if args.compare and datasets:
        if args.combos:
            wanted = [w.strip() for w in args.combos.split(",") if w.strip()]
            comp_datasets = [d for d in datasets if any(d[0].startswith(w) for w in wanted)]
            comp_rows = [r for r in summary_rows if any(str(r["Folder"]).startswith(w) for w in wanted)]
        else:
            comp_datasets = datasets
            comp_rows = summary_rows

        comp_dir = solutions_dir / args.out
        plot_comparison_charts(comp_datasets, comp_dir)
        summary_df = pd.DataFrame(comp_rows)
        summary_name = f"CFD001_summary_{args.out}.csv" if args.combos else "CFD001_master_summary.csv"
        summary_df.to_csv(solutions_dir / summary_name, index=False, float_format="%.4f")
        print("\n" + "=" * 84)
        print(f"Comparison plots saved to : {comp_dir}")
        print(f"Summary table saved to    : {solutions_dir / summary_name}")
        print("=" * 84)


if __name__ == "__main__":
    main()
