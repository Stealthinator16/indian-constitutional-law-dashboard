#!/usr/bin/env python3
"""
Deterministic build-time ETL pipeline for the Empirical Indian Constitutional Law
Mega-Dashboard (Papers 1-10 + Wave-3 Papers 11-13 + External Scholarship Audit).

Stdlib + numpy only. Zero network calls, zero LLM calls.
Reads verified public_release/data/ artifacts and emits:
  - mega_dashboard/public/data/portfolio_index.json
  - mega_dashboard/public/data/judges_profile.json
  - mega_dashboard/public/data/high_courts_matrix.json
  - mega_dashboard/public/data/threshold_puttaswamy.json
  - mega_dashboard/public/data/timeline_1950_2026.json
  - mega_dashboard/public/data/cases_browser.json
  - mega_dashboard/public/data/ext_scholarship_audit/*.json (7 lazy-loaded JSONs)
  - mega_dashboard/public/downloads/* (14 PDFs + primary replication CSVs)
"""

from __future__ import annotations

import csv
import datetime
import json
import math
import os
import re
import shutil
from collections import Counter, defaultdict
from pathlib import Path
from typing import Any

import numpy as np

ROOT = Path(__file__).resolve().parents[2]
DASH_DIR = ROOT / "mega_dashboard"
OUT_DATA = DASH_DIR / "public" / "data"
OUT_EXT_SCHOLAR = OUT_DATA / "ext_scholarship_audit"
OUT_DOWNLOADS = DASH_DIR / "public" / "downloads"
OUT_WEBGRAPH = DASH_DIR / "public" / "webgraph"


# ---------------------------------------------------------------------------
# Helpers: I/O, stats, and canonical Section 1.3 entity normalization
# ---------------------------------------------------------------------------

def read_json(rel_path: str) -> Any:
    with open(ROOT / rel_path, "r", encoding="utf-8") as f:
        return json.load(f)


def read_jsonl(rel_path: str) -> list[dict[str, Any]]:
    rows = []
    with open(ROOT / rel_path, "r", encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if line:
                rows.append(json.loads(line))
    return rows


def read_csv(rel_path: str) -> list[dict[str, str]]:
    with open(ROOT / rel_path, "r", encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f))


def write_json(path: Path, payload: Any) -> int:
    path.parent.mkdir(parents=True, exist_ok=True)
    text = json.dumps(payload, ensure_ascii=False, separators=(",", ":"))
    with open(path, "w", encoding="utf-8") as f:
        f.write(text)
    return len(text.encode("utf-8"))


def wilson_ci(k: int, n: int, z: float = 1.959963984540054) -> tuple[float | None, float | None]:
    if n <= 0:
        return (None, None)
    p = k / n
    denom = 1.0 + z * z / n
    center = (p + z * z / (2.0 * n)) / denom
    half = (z * math.sqrt((p * (1.0 - p) + z * z / (4.0 * n)) / n)) / denom
    lo = max(0.0, center - half) * 100.0
    hi = min(1.0, center + half) * 100.0
    return (round(lo, 1), round(hi, 1))


def pct(k: int, n: int) -> float | None:
    if n <= 0:
        return None
    return round(100.0 * k / n, 1)


def safe_float(val: Any) -> float | None:
    if val is None or val == "":
        return None
    try:
        v = float(val)
        return None if math.isnan(v) or math.isinf(v) else v
    except (ValueError, TypeError):
        return None


def safe_int(val: Any) -> int | None:
    if val is None or val == "":
        return None
    try:
        return int(float(val))
    except (ValueError, TypeError):
        return None


def clean_quote(q: Any, max_len: int = 300) -> str:
    if not q:
        return ""
    s = re.sub(r"\s+", " ", str(q)).strip()
    if len(s) > max_len:
        return s[: max_len - 1].rstrip() + "…"
    return s


# Canonical Court Normalization (Section 1.3)
COURT_CANONICAL_NAMES: dict[str, tuple[str, str]] = {
    "sci": ("Supreme Court of India", "SC"),
    "sa_cc": ("Constitutional Court of South Africa", "SA_CC"),
    "hc_allahabad": ("Allahabad High Court", "HC"),
    "hc_ap": ("Andhra Pradesh High Court", "HC"),
    "hc_bombay": ("Bombay High Court", "HC"),
    "hc_calcutta": ("Calcutta High Court", "HC"),
    "hc_chhattisgarh": ("Chhattisgarh High Court", "HC"),
    "hc_delhi": ("Delhi High Court", "HC"),
    "hc_gauhati": ("Gauhati High Court", "HC"),
    "hc_gujarat": ("Gujarat High Court", "HC"),
    "hc_hp": ("Himachal Pradesh High Court", "HC"),
    "hc_jk": ("Jammu & Kashmir and Ladakh High Court", "HC"),
    "hc_karnataka": ("Karnataka High Court", "HC"),
    "hc_kerala": ("Kerala High Court", "HC"),
    "hc_madras": ("Madras High Court", "HC"),
    "hc_mp": ("Madhya Pradesh High Court", "HC"),
    "hc_orissa": ("Orissa High Court", "HC"),
    "hc_patna": ("Patna High Court", "HC"),
    "hc_ph": ("Punjab & Haryana High Court", "HC"),
    "hc_rajasthan": ("Rajasthan High Court", "HC"),
    "hc_sikkim": ("Sikkim High Court", "HC"),
    "hc_telangana": ("Telangana High Court", "HC"),
    "hc_tripura": ("Tripura High Court", "HC"),
    "hc_uttarakhand": ("Uttarakhand High Court", "HC"),
}


def normalize_court(raw_court: str | None, raw_level: str | None = None) -> tuple[str, str, str]:
    s = (raw_court or "").strip()
    sl = s.lower()
    lvl = (raw_level or "").strip().upper()

    if "south africa" in sl or lvl == "SA_CC":
        cid = "sa_cc"
    elif "supreme court" in sl or lvl == "SC":
        cid = "sci"
    elif "allahabad" in sl:
        cid = "hc_allahabad"
    elif "andhra" in sl:
        cid = "hc_ap"
    elif "bombay" in sl:
        cid = "hc_bombay"
    elif "calcutta" in sl:
        cid = "hc_calcutta"
    elif "chattisgarh" in sl or "chhattisgarh" in sl:
        cid = "hc_chhattisgarh"
    elif "delhi" in sl:
        cid = "hc_delhi"
    elif "gauhati" in sl or "guwahati" in sl:
        cid = "hc_gauhati"
    elif "gujarat" in sl:
        cid = "hc_gujarat"
    elif "himachal" in sl:
        cid = "hc_hp"
    elif "jammu" in sl or "j&k" in sl or "ladakh" in sl:
        cid = "hc_jk"
    elif "karnataka" in sl:
        cid = "hc_karnataka"
    elif "kerala" in sl:
        cid = "hc_kerala"
    elif "madras" in sl:
        cid = "hc_madras"
    elif "madhya pradesh" in sl:
        cid = "hc_mp"
    elif "orissa" in sl or "odisha" in sl:
        cid = "hc_orissa"
    elif "patna" in sl:
        cid = "hc_patna"
    elif "punjab" in sl or "haryana" in sl:
        cid = "hc_ph"
    elif "rajasthan" in sl:
        cid = "hc_rajasthan"
    elif "sikkim" in sl:
        cid = "hc_sikkim"
    elif "telangana" in sl:
        cid = "hc_telangana"
    elif "tripura" in sl:
        cid = "hc_tripura"
    elif "uttarakhand" in sl:
        cid = "hc_uttarakhand"
    else:
        cid = "sci" if lvl == "SC" else "hc_other"

    if cid in COURT_CANONICAL_NAMES:
        cname, clevel = COURT_CANONICAL_NAMES[cid]
        return (cid, cname, clevel)
    return (cid, s or "Other Court", lvl if lvl in ("SC", "HC", "SA_CC") else "HC")


def normalize_judge(raw: str | None, nc_display: str | None = None, year: int | None = None) -> str:
    if not raw:
        return ""
    s = str(raw).strip()
    if not s or s.lower() in ("unknown", "none", "n/a", "per curiam"):
        return ""
    # Strip honorifics
    s = re.sub(r"\b(hon'?ble|justice|mr\.?|mrs\.?|ms\.?|dr\.?|cji|chief\s+justice|j\.)\b", " ", s, flags=re.I)
    s = re.sub(r"[,;]+", " ", s)
    s = re.sub(r"\s+", " ", s).strip().upper()
    # Collapse spaced initials: "D. Y. CHANDRACHUD" -> "D.Y. CHANDRACHUD"
    s = re.sub(r"\b([A-Z])\.\s+(?=[A-Z]\.)", r"\1.", s)
    # Fix verified metadata typo (Section 1.3: M.B. SHAH -> M.R. SHAH in 2023INSC479 / 2019-2026)
    if s == "M.B. SHAH" and (nc_display == "2023INSC479" or (year is not None and year >= 2018)):
        s = "M.R. SHAH"
    return s


def parse_year(year_val: Any, date_val: Any) -> int | None:
    y = safe_int(year_val)
    if y and 1900 <= y <= 2030:
        return y
    if date_val:
        m = re.search(r"(19\d\d|20\d\d)", str(date_val))
        if m:
            return int(m.group(1))
    return None


def compute_era(year: int | None, date_str: str | None = None) -> str:
    if year is None:
        return "unknown"
    if year <= 1969:
        return "1950_1969"
    if year <= 1978:
        return "1970_1978"
    if year <= 1986:
        return "1979_1986"
    if year <= 1995:
        return "1987_1995"
    if year <= 2013:
        return "1996_2013"
    if year < 2017:
        return "2014_2017_pre_puttaswamy"
    if year == 2017:
        if date_str and re.match(r"^\d{4}-\d{2}-\d{2}", str(date_str)):
            if str(date_str)[:10] < "2017-08-24":
                return "2014_2017_pre_puttaswamy"
        return "2017_2026_post_puttaswamy"
    return "2017_2026_post_puttaswamy"


def normalize_domain(study_id: str, raw_domain: str | None, raw_subdomain: str | None = None) -> str:
    d = (raw_domain or "").strip().lower()
    sd = (raw_subdomain or "").strip().lower()

    if study_id == "p01_ser":
        if "speech" in d or "privacy" in d:
            return "speech_privacy"
        return "ser_welfare"
    if study_id == "p02_erp":
        return "religion_erp"
    if study_id == "p03_uapa":
        return "uapa_natsec"
    if study_id == "p04_core_periphery":
        if "ordinary_bail" in sd:
            return "ordinary_bail"
        if "speech" in sd or "privacy" in sd or "gender" in sd:
            return "speech_privacy"
        if "natsec" in sd or "uapa" in sd or "jk_" in sd:
            return "uapa_natsec"
        if "federalism" in sd or "citizenship" in sd:
            return "federalism_elections"
        return "uapa_natsec" if d == "periphery" else "ordinary_bail"
    if study_id == "p05_pil":
        if "health" in d or "education" in d or "labour" in d or "women" in d:
            return "ser_welfare"
        return "pil_environment_governance"
    if study_id == "p06_art145":
        return "vires_art32"
    if study_id == "p07_exec_court":
        if "preventive_detention" in sd:
            return "preventive_detention"
        if "uapa" in sd or "kashmir" in sd or "ed_cbi" in sd:
            return "uapa_natsec"
        if "governor" in sd or "eci" in sd or "parliament" in sd:
            return "federalism_elections"
        if "ordinary_criminal" in sd:
            return "ordinary_bail"
        return "vires_art32"
    if study_id == "p08_hc_emergency":
        if "preventive_detention" in d:
            return "preventive_detention"
        return "demolitions_emergency"
    if study_id == "p09_fact_finding":
        if "detention" in d:
            return "preventive_detention"
        if "election" in d:
            return "federalism_elections"
        if "welfare" in d:
            return "ser_welfare"
        if "custodial" in d or "police" in d:
            return "police_guidelines"
        return "pil_environment_governance"
    if study_id == "p10_guidelines":
        if "demolition" in d:
            return "demolitions_emergency"
        return "police_guidelines"
    return "vires_art32"


DOMAIN_LABELS: dict[str, str] = {
    "ser_welfare": "Socio-Economic Rights & Welfare",
    "speech_privacy": "Speech, Privacy & Autonomy",
    "religion_erp": "Freedom of Religion (ERP)",
    "uapa_natsec": "National Security & UAPA",
    "preventive_detention": "Preventive Detention",
    "ordinary_bail": "Ordinary Bail & Liberty",
    "federalism_elections": "Federalism, Elections & Citizenship",
    "pil_environment_governance": "PIL, Environment & Governance",
    "demolitions_emergency": "Demolitions & Rights Emergencies",
    "police_guidelines": "Police & Arrest Guidelines",
    "vires_art32": "Article 32 & Vires Review",
}

ERA_LABELS: dict[str, str] = {
    "1950_1969": "1950–1969 (Founding Era)",
    "1970_1978": "1970–1978 (Emergency & Maneka)",
    "1979_1986": "1979–1986 (PIL Era 1)",
    "1987_1995": "1987–1995 (PIL Era 2)",
    "1996_2013": "1996–2013 (Coalition & Expansion)",
    "2014_2017_pre_puttaswamy": "2014–Aug 2017 (Pre-Puttaswamy)",
    "2017_2026_post_puttaswamy": "Aug 2017–2026 (Post-Puttaswamy)",
}


# ---------------------------------------------------------------------------
# 1. Mirror PDFs, CSVs, and ext_scholarship_audit JSONs
# ---------------------------------------------------------------------------

def mirror_downloads_and_external() -> dict[str, list[dict[str, str]]]:
    OUT_DOWNLOADS.mkdir(parents=True, exist_ok=True)
    OUT_EXT_SCHOLAR.mkdir(parents=True, exist_ok=True)

    # Copy all 7 JSONs from scholarship_audit/dashboard_data/
    scholar_src = ROOT / "scholarship_audit" / "dashboard_data"
    for fname in sorted(os.listdir(scholar_src)):
        if fname.endswith(".json"):
            shutil.copy2(scholar_src / fname, OUT_EXT_SCHOLAR / fname)

    # Copy ICLP Blog Knowledge Graph (webgraph.html + graph_data.js) if present
    OUT_WEBGRAPH.mkdir(parents=True, exist_ok=True)
    for wg_file in ("webgraph.html", "graph_data.js"):
        wg_src = ROOT / wg_file
        if wg_src.exists():
            shutil.copy2(wg_src, OUT_WEBGRAPH / wg_file)

    # Mirror compiled PDFs
    pdf_map = {
        "p01_ser": "manuscript/main.pdf",
        "p02_erp": "erp_asymmetry/manuscript/main.pdf",
        "p03_uapa": "uapa_bail/manuscript/main.pdf",
        "p04_core_periphery": "core_periphery/manuscript/main.pdf",
        "p05_pil": "pil_pathology/manuscript/main.pdf",
        "p06_art145": "art145_evasion/manuscript/main.pdf",
        "p07_exec_court": "executive_court/manuscript/main.pdf",
        "p08_hc_emergency": "hc_first_line/manuscript/main.pdf",
        "p09_fact_finding": "fact_finding_collapse/manuscript/main.pdf",
        "p10_guidelines": "guidelines_impunity/manuscript/main.pdf",
        "p11_threshold": "threshold_avoidance/manuscript/main.pdf",
        "p12_judges": "judge_profiling/manuscript/main.pdf",
        "p13_puttaswamy": "puttaswamy_paradox/manuscript/main.pdf",
        "ext_scholarship_audit": "scholarship_audit/public_release/paper/main.pdf",
    }

    for sid, rel in pdf_map.items():
        src = ROOT / rel
        if not src.exists() and sid == "ext_scholarship_audit":
            src = ROOT / "scholarship_audit" / "manuscript" / "main.pdf"
        if src.exists():
            shutil.copy2(src, OUT_DOWNLOADS / f"{sid}_main.pdf")

    # Mirror primary CSVs
    csv_map: dict[str, list[tuple[str, str, str]]] = {
        "p01_ser": [("Cases Consensus (N=229)", "public_release/data/cases_consensus_229.csv", "p01_ser_cases_consensus_229.csv")],
        "p02_erp": [("ERP Consensus Claims (N=828)", "erp_asymmetry/public_release/data/erp_consensus.csv", "p02_erp_consensus.csv")],
        "p03_uapa": [("UAPA Decided Orders (N=136)", "uapa_bail/public_release/data/uapa_coded.csv", "p03_uapa_coded.csv")],
        "p04_core_periphery": [("Core-Periphery Coded (N=325)", "core_periphery/public_release/data/core_periphery_coded.csv", "p04_core_periphery_coded.csv")],
        "p05_pil": [("Foundational PIL Coded (N=118)", "pil_pathology/public_release/data/pil_coded.csv", "p05_pil_coded.csv")],
        "p06_art145": [
            ("Annual Series 1950-2026 (77 yrs)", "art145_evasion/public_release/data/annual_series_1950_2026.csv", "p06_art145_annual_series.csv"),
            ("CJI Era Summary (53 CJIs)", "art145_evasion/public_release/data/cji_era_summary.csv", "p06_art145_cji_era_summary.csv"),
        ],
        "p07_exec_court": [("Executive Court Coded (N=227)", "executive_court/public_release/data/executive_court_coded.csv", "p07_exec_court_coded.csv")],
        "p08_hc_emergency": [("HC Emergency Coded (N=108)", "hc_first_line/public_release/data/cases_coded.csv", "p08_hc_emergency_coded.csv")],
        "p09_fact_finding": [("Fact-Finding Coded (N=187)", "fact_finding_collapse/public_release/data/fact_finding_coded_relevant.csv", "p09_fact_finding_coded.csv")],
        "p11_threshold": [("Threshold Harmonized (N=1,531)", "threshold_avoidance/public_release/data/threshold_harmonized.csv", "p11_threshold_harmonized.csv")],
        "p12_judges": [("Judge Panel 2019-2026 (80 judges)", "judge_profiling/public_release/data/judge_panel_2019_2026.csv", "p12_judge_panel_2019_2026.csv")],
        "p13_puttaswamy": [("Puttaswamy Pooled (N=937)", "puttaswamy_paradox/public_release/data/puttaswamy_pooled.csv", "p13_puttaswamy_pooled.csv")],
        "ext_scholarship_audit": [
            ("Corpus Inventory Tiers (14 tiers)", "scholarship_audit/dashboard_data/corpus_inventory_tiers.csv", "ext_scholarship_audit_corpus_inventory_tiers.csv"),
            ("Western Gaze Summary", "scholarship_audit/dashboard_data/western_gaze_summary.csv", "ext_scholarship_audit_western_gaze_summary.csv"),
            ("LLM Judge v2 Summary", "scholarship_audit/dashboard_data/llm_judge_v2_summary.csv", "ext_scholarship_audit_llm_judge_v2_summary.csv"),
        ],
    }

    downloads_meta: dict[str, list[dict[str, str]]] = defaultdict(list)
    for sid, items in csv_map.items():
        for label, rel_src, dst_name in items:
            src = ROOT / rel_src
            if src.exists():
                shutil.copy2(src, OUT_DOWNLOADS / dst_name)
                downloads_meta[sid].append({"label": label, "path": f"downloads/{dst_name}", "format": "CSV"})

    # Export Paper 10 coded_relevant.jsonl -> CSV (per Section 3.1)
    p10_rows = read_jsonl("guidelines_impunity/public_release/data/coded_relevant.jsonl")
    p10_cols = [
        "tid", "title", "date", "year", "court", "court_level", "is_relevant_followup",
        "guideline_family", "violation_found", "remedy_type", "officer_accountability_imposed",
        "pdf_key", "evidence_quote",
    ]
    p10_csv_path = OUT_DOWNLOADS / "p10_guidelines_coded.csv"
    with open(p10_csv_path, "w", encoding="utf-8", newline="") as f:
        w = csv.DictWriter(f, fieldnames=p10_cols, extrasaction="ignore")
        w.writeheader()
        for r in p10_rows:
            w.writerow(r)
    downloads_meta["p10_guidelines"].append({
        "label": "Guidelines Follow-On Coded (N=155)",
        "path": "downloads/p10_guidelines_coded.csv",
        "format": "CSV",
    })

    return downloads_meta


# ---------------------------------------------------------------------------
# 2. Build portfolio_index.json
# ---------------------------------------------------------------------------

def build_portfolio_index(downloads_meta: dict[str, list[dict[str, str]]]) -> dict[str, Any]:
    studies = [
        {
            "study_id": "p01_ser",
            "short_label": "Paper 1",
            "title": "Judicial Deference in Socio-Economic Rights (India vs. South Africa)",
            "category": "completed",
            "period": "2006–2026",
            "n_display": "229 judgments",
            "n_numeric": 229,
            "unit_type": "judgments",
            "irr_summary": "3-model ensemble (DeepSeek, MiniMax, Qwen4); Fleiss κ = 0.746 (disposition), 0.508 (zero-evid)",
            "headline_finding": "India SER zero-evidence deference 20.0% vs. SA CC 5.0% (Fisher p = 0.0288), driven by HCs (21.9% vs. SC 11.5%); review-standard entropy H_norm = 0.940 vs. 0.454 in Speech/Privacy; right-reframing yields 85.0% State wins (OR = 19.9, p = 4.83e-8).",
            "headline_stat": "20.0% vs. 5.0% zero-evid (p = 0.0288); OR = 19.9 right-reframing",
            "caveat": "Budgetary-deference gap under single model vanished under 3-model consensus (p = 0.3246); all model votes reported.",
            "pdf_path": "downloads/p01_ser_main.pdf",
            "data_downloads": downloads_meta.get("p01_ser", []),
            "repro_command": "python3 public_release/scripts/reproduce_tables.py",
            "target_view": "doctrines",
            "filter_preset": {"study": "p01_ser"},
        },
        {
            "study_id": "p02_erp",
            "short_label": "Paper 2",
            "title": "Command Over Choice: India's Essential Religious Practices Doctrine",
            "category": "completed",
            "period": "1950–2026",
            "n_display": "828 claims (196 cases)",
            "n_numeric": 828,
            "unit_type": "practice claims",
            "irr_summary": "3-lab ensemble + Qwen4 tiebreak; Fleiss κ = 0.748 (outcome), 0.685 (deontic); H4 κ = 0.865 (n = 601)",
            "headline_finding": "Obligatory practices win essentiality at 45.9% vs. 16.2% optional (clustered OR = 4.41, p = 0.031); individual challengers face 75.0% ERP triggering vs. 45.0% denominations (p = 5.6e-5); semantic drift OR = 1.29/decade (p = 0.0012).",
            "headline_stat": "45.9% vs. 16.2% command premium; 75.0% vs. 45.0% indiv. ERP trigger",
            "caveat": "Ananda Marga II (2004) trailing dissent audited & corrected; moderate κ (0.465–0.481) on erp_depth & autonomy_framing.",
            "pdf_path": "downloads/p02_erp_main.pdf",
            "data_downloads": downloads_meta.get("p02_erp", []),
            "repro_command": "python3 erp_asymmetry/scripts/analyze_erp.py",
            "target_view": "doctrines",
            "filter_preset": {"study": "p02_erp"},
        },
        {
            "study_id": "p03_uapa",
            "short_label": "Paper 3",
            "title": "UAPA Section 43D(5) Bail Asymmetry Across Indian Courts",
            "category": "completed",
            "period": "2019–2026",
            "n_display": "136 decided (189 total)",
            "n_numeric": 136,
            "unit_type": "decided bail orders",
            "irr_summary": "3-model ICR shard (n = 61; Fleiss κ = 0.913 Watali, 0.927 Najeeb, 0.781 outcome) + 100 human-verified",
            "headline_finding": "Strict Watali denies bail in 98.0% (48/49) vs. 93.9% grant under probative review; 9-HC divergence χ² = 19.25 (p = 0.014; Bombay 80.0% vs. Patna 25.0%); 43.8% held ≥5 years still denied bail.",
            "headline_stat": "98.0% strict Watali denial; 9-HC χ² = 19.25 (p = 0.014)",
            "caveat": "Post-Gurwinder drop attenuates once posture & coding source are controlled (adj. OR = 0.49, p = 0.077).",
            "pdf_path": "downloads/p03_uapa_main.pdf",
            "data_downloads": downloads_meta.get("p03_uapa", []),
            "repro_command": "python3 uapa_bail/scripts/analyze_uapa.py",
            "target_view": "high_courts",
            "filter_preset": {"study": "p03_uapa"},
        },
        {
            "study_id": "p04_core_periphery",
            "short_label": "Paper 4",
            "title": "The Core-Periphery Hypothesis in the Supreme Court of India",
            "category": "completed",
            "period": "2019–2026",
            "n_display": "325 judgments (749 votes)",
            "n_numeric": 325,
            "unit_type": "SC judgments",
            "irr_summary": "Blind 60-case audit; Cohen's κ = 1.000 (domain), 0.881 (outcome), 0.840 (scrutiny_level)",
            "headline_finding": "Confirmatory full-corpus null (Core 52.9% vs. Periphery 52.3%, p = 1.000), but Rights Core (75.0%) beats Prerogative Periphery (44.4%, p = 0.0069); among State wins, deferential scrutiny is 92.2% Periphery vs. 20.0% Core (MH OR = 165.8, p = 1.6e-11).",
            "headline_stat": "92.2% vs. 20.0% deferential scrutiny (MH OR = 165.8, p = 1.6e-11)",
            "caveat": "Rights Core vs. Prerogative Periphery (+30.6 pp) is exploratory; within-judge FE is borderline (p = 0.065).",
            "pdf_path": "downloads/p04_core_periphery_main.pdf",
            "data_downloads": downloads_meta.get("p04_core_periphery", []),
            "repro_command": "python3 core_periphery/scripts/04_merge_and_analyze.py",
            "target_view": "judges",
            "filter_preset": {"study": "p04_core_periphery"},
        },
        {
            "study_id": "p05_pil",
            "short_label": "Paper 5",
            "title": "Foundational Public Interest Litigation Pathology (Bhuwania Thesis)",
            "category": "completed",
            "period": "1979–1995",
            "n_display": "118 PIL judgments",
            "n_numeric": 118,
            "unit_type": "SC PIL judgments",
            "irr_summary": "Blind 60-case stratified audit; Cohen's κ = 1.000 (amicus, mandamus), 0.954 (outcome); PI r = 0.955",
            "headline_finding": "No Golden-Era innocence: Era 1 (1979–86) Pathology Index 1.75 vs. Era 2 (1987–95) 1.48 (TOST rules out ≥+0.25 rise); 99.2% lack cross-examination; docket shifted from prison/labour (54.7%→29.2%) to environment/governance (22.6%→47.7%, p = 0.0049).",
            "headline_stat": "Era 1 PI 1.75 vs. Era 2 1.48; 99.2% no cross-exam",
            "caveat": "Committee-only appointments (excluding amici) rose modestly 30.2%→35.4% (p = 0.563); docket-collapsed N=98 confirms null.",
            "pdf_path": "downloads/p05_pil_main.pdf",
            "data_downloads": downloads_meta.get("p05_pil", []),
            "repro_command": "python3 pil_pathology/scripts/06_analyze.py",
            "target_view": "timeline",
            "filter_preset": {"study": "p05_pil"},
        },
        {
            "study_id": "p06_art145",
            "short_label": "Paper 6",
            "title": "Article 145(3), Constitution Bench Delay & Master of the Roster",
            "category": "completed",
            "period": "1950–2026",
            "n_display": "38,429 census + 50 PDFs",
            "n_numeric": 38429,
            "unit_type": "SC census judgments",
            "irr_summary": "100% deterministic 77-year eSCR census (0 parse errors) + 100% full-text audit of 50 2025–26 PDFs",
            "headline_finding": "5+J CB share fell 37x (40.44% in 1950s → 1.04%–1.17% in 2000s–2020s, p < 1e-300); 2–3J benches decide 93.6% of Art. 32 writs with 0/50 citing Art. 145(3); median CB delay rose 6x (1.0y → 6.0y); Excess Gini +0.328 (Bobde), +0.221 (Misra), +0.196 (Chandrachud).",
            "headline_stat": "37x CB collapse (40.4%→1.1%); 6x delay (1y→6y); 0/50 cite Art. 145(3)",
            "caveat": "Fixed M.B. SHAH typo in 2023INSC479; SLP-to-Civil-Appeal renumbering corrected via direct Art. 32 delay check (5.0y vs. 1.0y).",
            "pdf_path": "downloads/p06_art145_main.pdf",
            "data_downloads": downloads_meta.get("p06_art145", []),
            "repro_command": "python3 art145_evasion/scripts/02_analyze_h1_h2_h3.py",
            "target_view": "timeline",
            "filter_preset": {"study": "p06_art145"},
        },
        {
            "study_id": "p07_exec_court",
            "short_label": "Paper 7",
            "title": "The Executive Court? Audit of the 'Dual State' Hypothesis",
            "category": "completed",
            "period": "2014–2026",
            "n_display": "227 SC judgments",
            "n_numeric": 227,
            "unit_type": "SC judgments",
            "irr_summary": "Blind 50-case audit; Cohen's κ = 1.000 (docket, subdomain, mechanism), 0.958 (outcome), 0.909 (deference)",
            "headline_finding": "Outright State wins 40.0% in executive-prerogative vs. 22.6% ordinary (p = 0.0072, clustered OR = 2.11); deferential reasoning 5x higher (25.6% vs. 5.1%, p = 1.33e-5); high-stakes prerogative relief falls to 33.9% (p = 0.0041); peaked under CJI Gogoi (-53.9 pp, p = 0.0078).",
            "headline_stat": "40.0% vs. 22.6% State wins; 5x deferential reasoning (p = 1.33e-5)",
            "caveat": "Aggregate citizen-relief gap (-9.9 pp, p = 0.174) is buffered by routine preventive detention quashings (70.6%); high-stakes split is exploratory.",
            "pdf_path": "downloads/p07_exec_court_main.pdf",
            "data_downloads": downloads_meta.get("p07_exec_court", []),
            "repro_command": "python3 executive_court/scripts/03_analyze.py",
            "target_view": "timeline",
            "filter_preset": {"study": "p07_exec_court"},
        },
        {
            "study_id": "p08_hc_emergency",
            "short_label": "Paper 8",
            "title": "High Courts as the First Line of Defense? Non-COVID Emergencies",
            "category": "completed",
            "period": "2019–2026",
            "n_display": "108 judgments (34 SC, 74 HC)",
            "n_numeric": 108,
            "unit_type": "emergency rulings",
            "irr_summary": "Blind 48-case audit; Cohen's κ = 1.000 (domain), 0.958 (safeguard), 0.923 (relief), 0.765 (deference)",
            "headline_finding": "Refutes HC-first-line thesis outside COVID: HCs grant substantive relief in 59.5% vs. SC 82.4% (RD = -22.9 pp, p = 0.0272; adj. OR = 0.244, p = 0.012); demolitions SC 90.0% vs. HC 14.3% (p = 0.0037).",
            "headline_stat": "HC 59.5% vs. SC 82.4% relief (adj. OR = 0.244, p = 0.012)",
            "caveat": "Only 1 internet/s.144 case met inclusion; appellate selection bias (stronger cases reaching SC) discussed explicitly.",
            "pdf_path": "downloads/p08_hc_emergency_main.pdf",
            "data_downloads": downloads_meta.get("p08_hc_emergency", []),
            "repro_command": "python3 hc_first_line/scripts/02_merge_and_analyze.py",
            "target_view": "high_courts",
            "filter_preset": {"study": "p08_hc_emergency"},
        },
        {
            "study_id": "p09_fact_finding",
            "short_label": "Paper 9",
            "title": "The Fact-Finding Collapse in Indian Constitutional Writs",
            "category": "completed",
            "period": "2000–2026",
            "n_display": "187 writs (122 disputed-fact)",
            "n_numeric": 187,
            "unit_type": "SC writ judgments",
            "irr_summary": "Blind 52-case audit; Cohen's κ = 0.970 (outcome), 0.957 (disputed facts), 0.900 (mechanism), 0.822 (exec shortcut)",
            "headline_finding": "59.0% (72/122) of disputed-fact writs bypass adversarial fact-finding; executive shortcuts (state affidavits/sealed covers) triple State wins (52.8% vs. 17.4%, OR = 5.29, p = 0.00014; adj. OR = 8.22), while court committees yield 97.2% petitioner/mixed relief.",
            "headline_stat": "59.0% non-adversarial; exec shortcuts 52.8% vs. committees 2.8% pro-State",
            "caveat": "Pooling all non-adversarial mechanisms masks opposite effects (exec shortcuts vs. committees); separated in all models.",
            "pdf_path": "downloads/p09_fact_finding_main.pdf",
            "data_downloads": downloads_meta.get("p09_fact_finding", []),
            "repro_command": "python3 fact_finding_collapse/scripts/05_merge_and_analyze.py",
            "target_view": "timeline",
            "filter_preset": {"study": "p09_fact_finding"},
        },
        {
            "study_id": "p10_guidelines",
            "short_label": "Paper 10",
            "title": "When Guidelines Legitimize Impunity: Follow-On Enforcement",
            "category": "completed",
            "period": "2014–2026",
            "n_display": "155 follow-on orders",
            "n_numeric": 155,
            "unit_type": "follow-on orders",
            "irr_summary": "Blind 45-case audit; Cohen's κ = 1.000 (family), 0.963 (remedy), 0.937 (violation); 100% on joint relevant",
            "headline_finding": "76.8% (119/155) end in paper reiteration and only 1.3% (2/155) order contempt/prosecution; even with explicit violations (n = 24), officer accountability is 20.8% (5/24); HCs reiterate on paper in 90.9% vs. SC 26.5% (adj. OR = 17.97, p < 0.0001).",
            "headline_stat": "90.9% HC vs. 26.5% SC paper reiteration (adj. OR = 17.97)",
            "caveat": "Allahabad HC (92/121) and Arnesh Kumar (117/155) dominate open AWS HC volume; controlled in multivariable logits.",
            "pdf_path": "downloads/p10_guidelines_main.pdf",
            "data_downloads": downloads_meta.get("p10_guidelines", []),
            "repro_command": "python3 guidelines_impunity/scripts/04_merge_and_analyze.py",
            "target_view": "high_courts",
            "filter_preset": {"study": "p10_guidelines"},
        },
        {
            "study_id": "p11_threshold",
            "short_label": "Paper 11 (Wave 3)",
            "title": "A Unified Empirical Theory of Threshold Avoidance",
            "category": "wave3",
            "period": "1938–2026",
            "n_display": "1,531 obs (876 clusters)",
            "n_numeric": 1531,
            "unit_type": "harmonized observations",
            "irr_summary": "Deterministic cross-corpus harmonization of verified Papers 1, 2, 3, 4 (+ Paper 7 external check)",
            "headline_finding": "52.6% (370/704; dedup 52.7%) of State wins flow via threshold exits rather than merits balancing; Tier A exogenous/framing gates (SER + ERP) yield stratified MH OR = 19.08 [12.49, 29.13] (p = 2.88e-42).",
            "headline_stat": "52.6% State wins via threshold exits; Tier A MH OR = 19.08",
            "caveat": "Explicitly separates Tier A pre-merits/framing gates (SER, ERP) from Tier B outcome-coupled channels (Watali, Periphery deference).",
            "pdf_path": "downloads/p11_threshold_main.pdf",
            "data_downloads": downloads_meta.get("p11_threshold", []),
            "repro_command": "python3 threshold_avoidance/public_release/scripts/reproduce_all.py",
            "target_view": "doctrines",
            "filter_preset": {"study": "p11_threshold"},
        },
        {
            "study_id": "p12_judges",
            "short_label": "Paper 12 (Wave 3)",
            "title": "Cross-Docket Judicial Profiling & Master-of-the-Roster Lottery",
            "category": "wave3",
            "period": "2019–2026",
            "n_display": "80 judges (6,157 rulings)",
            "n_numeric": 80,
            "unit_type": "SC judges",
            "irr_summary": "Deterministic linkage (0 unmatched aliases) + 2,000-draw date-stratified tenure-weighted Monte Carlo lottery",
            "headline_finding": "CB seat allocation is heavily over-dispersed vs. random lottery (variance 35.47 vs. 17.41, p = 0.0005), yet Executive/Periphery Deference does NOT predict excess CB seats (r = -0.023, p = 0.872; non-CJIs r = -0.113, p = 0.469); Court-1 proximity drives seats.",
            "headline_stat": "Lottery over-dispersion p = 0.0005; Deference vs. Excess CB r = -0.023 (ns)",
            "caveat": "51 judges have ≥3 Executive/Periphery votes (43 non-CJIs); small-N judges (<5 votes) flagged in UI.",
            "pdf_path": "downloads/p12_judges_main.pdf",
            "data_downloads": downloads_meta.get("p12_judges", []),
            "repro_command": "python3 judge_profiling/public_release/scripts/reproduce_all.py",
            "target_view": "judges",
            "filter_preset": {"study": "p12_judges"},
        },
        {
            "study_id": "p13_puttaswamy",
            "short_label": "Paper 13 (Wave 3)",
            "title": "The Puttaswamy Paradox: Proportionality Outside the Core",
            "category": "wave3",
            "period": "1950–2026",
            "n_display": "937 records (875 unique)",
            "n_numeric": 937,
            "unit_type": "domain-coded records",
            "irr_summary": "Deterministic 4-prong proportionality audit across harmonized Papers 1, 2, 4, 7 (zero paid LLM calls)",
            "headline_finding": "Post-2017 Puttaswamy citations surged 17x (1.0%→17.2%, OR = 20.96), yet outside the core citing Puttaswamy lowers citizen-win odds (OR = 0.47, p = 0.041) and strict scrutiny (OR = 0.32, p = 0.0041); citizen wins 43.1% core vs. 12.2% non-core (p = 0.0007).",
            "headline_stat": "43.1% core vs. 12.2% non-core wins (p = 0.0007); non-core scrutiny OR = 0.32",
            "caveat": "Proportionality-citing SER benches recite structured language in 80.0% of cases but demand strict proof in only 5.0% (1/20).",
            "pdf_path": "downloads/p13_puttaswamy_main.pdf",
            "data_downloads": downloads_meta.get("p13_puttaswamy", []),
            "repro_command": "python3 puttaswamy_paradox/public_release/scripts/reproduce_all.py",
            "target_view": "doctrines",
            "filter_preset": {"study": "p13_puttaswamy"},
        },
        {
            "study_id": "ext_scholarship_audit",
            "short_label": "External Module",
            "title": "Indian Legal Scholarship Audit (159,092 Docs, 162 Repos)",
            "category": "external",
            "period": "1948–2026",
            "n_display": "159,092 docs (91,152 fns)",
            "n_numeric": 159092,
            "unit_type": "scholarship documents",
            "irr_summary": "3 adversarial audits + n = 215 manual regex validation (96.0%) + 2-model v2 ensemble (N = 270, Orig ρ = 0.870 / QWK 0.818)",
            "headline_finding": "Western Gaze gap 3.65x–4.44x (p < 1e-10); post-ChatGPT AI Slop within-repo DiD 5.59x in fast-track & 3.32x in flagship vs. 1.02x US control; Indian blogs achieve statistical parity with US/UK blogs (p_Holm ≥ 0.33); 19x directional foreign-citation asymmetry.",
            "headline_stat": "3.65x–4.44x Western Gaze; 5.59x AI Slop DiD; 19x citation asymmetry",
            "caveat": "339 contaminated rows purged in P0 hygiene; failed metrics (Exp #6, #8A, #7A, #2B) explicitly retracted/narrowed in verdict matrix.",
            "pdf_path": "downloads/ext_scholarship_audit_main.pdf",
            "data_downloads": downloads_meta.get("ext_scholarship_audit", []),
            "repro_command": "python3 scholarship_audit/public_release/scripts/reproduce_all.py",
            "target_view": "scholarship",
            "filter_preset": {"study": "ext_scholarship_audit"},
        },
    ]

    synthesis_cards = [
        {
            "id": "threshold_avoidance",
            "title": "1. Threshold Avoidance as the Primary Engine of Deference",
            "summary": "Indian courts rarely uphold contested executive action through record-backed merits balancing. Instead, 52.6% of State victories flow through threshold exits that cut off substantive review before necessity or proportionality is reached.",
            "key_stats": [
                "SER right-reframing: 85.0% State wins (OR = 19.9, p = 4.83e-8)",
                "ERP non-essential gate: 75.0% individual vs. 45.0% denomination trigger (p = 5.6e-5)",
                "UAPA strict Watali: 98.0% (48/49) bail denial vs. 93.9% probative grant",
                "SC Periphery State wins: 92.2% deferential scrutiny vs. 20.0% Core (MH OR = 165.8)",
            ],
            "target_view": "doctrines",
            "filter_studies": ["p01_ser", "p02_erp", "p03_uapa", "p04_core_periphery", "p07_exec_court", "p11_threshold"],
        },
        {
            "id": "sc_hc_divergence",
            "title": "2. Supreme Court vs. High Court Institutional Divergence",
            "summary": "High Courts do not act as a uniform constitutional backstop outside COVID-19: they exhibit sharper deference, wider inter-state variance, and vastly higher reliance on paper compliance than the Supreme Court.",
            "key_stats": [
                "SER zero-evidence deference: HC 21.9% vs. SC 11.5% vs. SA CC 5.0%",
                "UAPA bail: SC 81.8% vs. 9 HCs 44.6% (χ² = 19.25, p = 0.014; Bombay 80% vs. Patna 25%)",
                "Non-COVID emergencies: HC 59.5% vs. SC 82.4% relief (RD = -22.9 pp, adj. OR = 0.244)",
                "Guidelines follow-on: HC 90.9% vs. SC 26.5% paper reiteration (adj. OR = 17.97)",
            ],
            "target_view": "high_courts",
            "filter_studies": ["p01_ser", "p02_erp", "p03_uapa", "p08_hc_emergency", "p10_guidelines"],
        },
        {
            "id": "puttaswamy_paradox",
            "title": "3. The Puttaswamy Paradox",
            "summary": "After K.S. Puttaswamy (2017), proportionality citations and autonomy framing surged 5x–17x, yet substantive outcomes and evidentiary teeth failed to improve outside the narrow speech and privacy core.",
            "key_stats": [
                "Longitudinal Puttaswamy citations: 1.0% → 17.2% (OR = 20.96, p < 0.0001)",
                "SER strict scrutiny: 5.0% (1/20) for Puttaswamy/Modern Dental vs. 34.8% SA Grootboom/TAC",
                "ERP autonomy framing rose 4.8x (3.3%→15.8%), but protection fell 47.6%→22.6%",
                "Proportionality-citing wins: 43.1% Core vs. 12.2% Non-Core (p = 0.0007)",
            ],
            "target_view": "doctrines",
            "filter_studies": ["p01_ser", "p02_erp", "p04_core_periphery", "p07_exec_court", "p13_puttaswamy"],
        },
        {
            "id": "procedural_shortcuts",
            "title": "4. Evidentiary & Procedural Shortcuts Across 76 Years",
            "summary": "From foundational 1979 PILs to 2026 Article 32 writs and guideline enforcement, Indian courts routinely bypass formal constitutional procedures, adversarial fact-finding, and personal officer accountability.",
            "key_stats": [
                "Art. 145(3) collapse: 5+J CB share dropped 37x (40.44%→1.04%); 0/50 2025–26 PDFs cite it",
                "Foundational PIL (1979–95): 99.2% lacked cross-exam; 40.7% non-party orders without notice",
                "Disputed-fact writs (2000–26): 59.0% non-adversarial; exec shortcuts 52.8% vs. committees 2.8% pro-State",
                "Guidelines impunity: 76.8% paper reiteration; only 1.3% contempt/prosecution",
            ],
            "target_view": "timeline",
            "filter_studies": ["p05_pil", "p06_art145", "p09_fact_finding", "p10_guidelines"],
        },
    ]

    return {
        "generated_at_utc": datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "kpis": {
            "total_studies": 14,
            "completed_studies": 10,
            "wave3_studies": 3,
            "external_modules": 1,
            "sc_census_judgments": 38429,
            "sc_cb_judgments": 2144,
            "coded_constitutional_units": 2363,
            "scholarship_docs": 159092,
            "scholarship_repos": 162,
            "max_irr_kappa": 1.0,
        },
        "studies": studies,
        "synthesis_cards": synthesis_cards,
        "canonical_filters": {
            "courts": [
                {"id": cid, "name": cname, "level": clvl}
                for cid, (cname, clvl) in COURT_CANONICAL_NAMES.items()
            ],
            "eras": [{"id": eid, "label": elbl} for eid, elbl in ERA_LABELS.items()],
            "domains": [{"id": did, "label": dlbl} for did, dlbl in DOMAIN_LABELS.items()],
            "studies": [{"id": s["study_id"], "label": f"{s['short_label']}: {s['title']}", "category": s["category"]} for s in studies],
        },
    }


# ---------------------------------------------------------------------------
# 3. Build judges_profile.json
# ---------------------------------------------------------------------------

def build_judges_profile() -> dict[str, Any]:
    jp_analysis = read_json("judge_profiling/public_release/data/analysis_results.json")
    jp_panel = read_jsonl("judge_profiling/public_release/data/judge_panel_2019_2026.jsonl")
    p4_rows = read_jsonl("core_periphery/public_release/data/core_periphery_coded.jsonl")
    p7_rows = read_jsonl("executive_court/public_release/data/executive_court_coded.jsonl")
    p3_rows = read_jsonl("uapa_bail/public_release/data/uapa_coded.jsonl")
    p5_analysis = read_json("pil_pathology/public_release/data/analysis_results.json")

    # Aggregate Paper 4 per-judge (author + bench)
    p4_stats: dict[str, dict[str, int]] = defaultdict(lambda: defaultdict(int))
    for r in p4_rows:
        y = parse_year(r.get("year"), r.get("decision_date"))
        nc = r.get("nc_display")
        auth = normalize_judge(r.get("author_judge"), nc, y)
        dom = (r.get("domain") or "").lower()
        pro_lib = bool(r.get("pro_liberty"))
        pro_st = bool(r.get("pro_state"))
        defer = (r.get("scrutiny_level") or "").lower() == "deferential"
        if auth:
            p4_stats[auth]["author_n"] += 1
            if dom == "core":
                p4_stats[auth]["author_core_n"] += 1
                if pro_lib:
                    p4_stats[auth]["author_core_lib"] += 1
            elif dom == "periphery":
                p4_stats[auth]["author_periph_n"] += 1
                if pro_lib:
                    p4_stats[auth]["author_periph_lib"] += 1
            if defer:
                p4_stats[auth]["author_defer"] += 1

        bench = r.get("bench_judges") or []
        if isinstance(bench, str):
            bench = [x.strip() for x in bench.split(",") if x.strip()]
        seen_b = set()
        for b in bench:
            bj = normalize_judge(b, nc, y)
            if bj and bj not in seen_b:
                seen_b.add(bj)
                p4_stats[bj]["bench_n"] += 1
                if dom == "core":
                    p4_stats[bj]["bench_core_n"] += 1
                    if pro_lib:
                        p4_stats[bj]["bench_core_lib"] += 1
                elif dom == "periphery":
                    p4_stats[bj]["bench_periph_n"] += 1
                    if pro_lib:
                        p4_stats[bj]["bench_periph_lib"] += 1
                if pro_st:
                    p4_stats[bj]["bench_pro_state"] += 1
                if defer:
                    p4_stats[bj]["bench_defer"] += 1

    # Aggregate Paper 7 per-judge (author + bench)
    p7_stats: dict[str, dict[str, int]] = defaultdict(lambda: defaultdict(int))
    for r in p7_rows:
        y = parse_year(r.get("decision_year"), r.get("decision_date"))
        nc = r.get("nc_display")
        docket = (r.get("docket_type") or "").lower()
        out = (r.get("outcome") or "").lower()
        cit_relief = out in ("citizen_win", "citizen_relief", "pro_citizen", "partial_relief", "mixed")
        defer = bool(r.get("deferential_reasoning"))
        judges = r.get("judges") or []
        if isinstance(judges, str):
            judges = [x.strip() for x in judges.split(",") if x.strip()]
        auth = normalize_judge(r.get("author"), nc, y)
        if auth:
            p7_stats[auth]["author_n"] += 1
        seen_j = set()
        for j in judges:
            jn = normalize_judge(j, nc, y)
            if jn and jn not in seen_j:
                seen_j.add(jn)
                p7_stats[jn]["bench_n"] += 1
                if docket == "executive_prerogative":
                    p7_stats[jn]["exec_n"] += 1
                    if cit_relief:
                        p7_stats[jn]["exec_relief"] += 1
                    if defer:
                        p7_stats[jn]["exec_defer"] += 1
                else:
                    p7_stats[jn]["ord_n"] += 1
                    if cit_relief:
                        p7_stats[jn]["ord_relief"] += 1

    # Build enriched 2019-2026 judge panel
    judges_out = []
    for row in jp_panel:
        jid = normalize_judge(row.get("judge"))
        is_cji = bool(row.get("is_cji"))
        n_ep = safe_int(row.get("n_exec_periph")) or 0
        def_idx = safe_float(row.get("deference_index"))
        cp_gap = safe_float(row.get("core_periphery_gap"))

        if is_cji:
            profile_cat = "Chief Justice"
        elif n_ep < 5:
            profile_cat = "Small-N (<5 Exec/Periph Votes)"
        elif cp_gap is not None and cp_gap >= 0.20:
            profile_cat = "Core-Periphery Splitter"
        elif def_idx is not None and def_idx <= 0.25:
            profile_cat = "Procedural-Liberty Universalist"
        elif def_idx is not None and def_idx >= 0.50:
            profile_cat = "High-Deference"
        else:
            profile_cat = "Moderate / Mixed"

        p4s = p4_stats.get(jid, {})
        p7s = p7_stats.get(jid, {})

        judges_out.append({
            "judge_id": jid,
            "is_cji": is_cji,
            "profile_category": profile_cat,
            "small_n_flag": n_ep < 5,
            "first_date": row.get("first_date"),
            "last_date": row.get("last_date"),
            "active_years": safe_int(row.get("active_years")),
            "total_judgments": safe_int(row.get("total_judgments")),
            "authored_judgments": safe_int(row.get("authored_judgments")),
            "obs_cb_seats": safe_int(row.get("obs_cb_seats")),
            "exp_cb_seats": round(safe_float(row.get("exp_cb_seats")) or 0.0, 2),
            "exp_cb_seats_sd": round(safe_float(row.get("exp_cb_seats_sd")) or 0.0, 2),
            "excess_cb_seats": round(safe_float(row.get("excess_cb_seats")) or 0.0, 2),
            "cb_selection_ratio": round(safe_float(row.get("cb_selection_ratio")), 2) if safe_float(row.get("cb_selection_ratio")) is not None else None,
            "obs_cb_chandrachud": safe_int(row.get("obs_cb_chandrachud")),
            "excess_cb_chandrachud": round(safe_float(row.get("excess_cb_chandrachud")) or 0.0, 2),
            "cji_cobench_rate": round((safe_float(row.get("cji_cobench_rate")) or 0.0) * 100.0, 1),
            "n_exec_periph": n_ep,
            "exec_pro_state_rate": round(safe_float(row.get("exec_pro_state_rate")) * 100.0, 1) if safe_float(row.get("exec_pro_state_rate")) is not None else None,
            "exec_deferential_rate": round(safe_float(row.get("exec_deferential_rate")) * 100.0, 1) if safe_float(row.get("exec_deferential_rate")) is not None else None,
            "deference_index": round(def_idx * 100.0, 1) if def_idx is not None else None,
            "n_exec_periph_author": safe_int(row.get("n_exec_periph_author")) or 0,
            "author_exec_pro_state_rate": round(safe_float(row.get("author_exec_pro_state_rate")) * 100.0, 1) if safe_float(row.get("author_exec_pro_state_rate")) is not None else None,
            "n_core_ord": safe_int(row.get("n_core_ord")) or 0,
            "core_pro_state_rate": round(safe_float(row.get("core_pro_state_rate")) * 100.0, 1) if safe_float(row.get("core_pro_state_rate")) is not None else None,
            "core_periphery_gap_pp": round(cp_gap * 100.0, 1) if cp_gap is not None else None,
            "p4_bench_n": p4s.get("bench_n", 0),
            "p4_author_n": p4s.get("author_n", 0),
            "p4_core_liberty_pct": pct(p4s.get("bench_core_lib", 0), p4s.get("bench_core_n", 0)),
            "p4_periph_liberty_pct": pct(p4s.get("bench_periph_lib", 0), p4s.get("bench_periph_n", 0)),
            "p4_deferential_pct": pct(p4s.get("bench_defer", 0), p4s.get("bench_n", 0)),
            "p7_bench_n": p7s.get("bench_n", 0),
            "p7_author_n": p7s.get("author_n", 0),
            "p7_exec_relief_pct": pct(p7s.get("exec_relief", 0), p7s.get("exec_n", 0)),
            "p7_ord_relief_pct": pct(p7s.get("ord_relief", 0), p7s.get("ord_n", 0)),
            "p7_exec_defer_pct": pct(p7s.get("exec_defer", 0), p7s.get("exec_n", 0)),
        })

    judges_out.sort(key=lambda x: (-(x["excess_cb_seats"] or 0.0), x["judge_id"]))

    # Historical PIL judges from Paper 5
    pil_judges = p5_analysis.get("judge_stats", [])

    return {
        "meta": {
            "linkage_audit": jp_analysis.get("linkage_audit", {}),
            "lottery_overdispersion": jp_analysis.get("lottery_overdispersion", {}),
            "cji_vs_noncji": jp_analysis.get("cji_vs_noncji", {}),
            "correlations": jp_analysis.get("correlations", {}),
            "ols_models": jp_analysis.get("ols_models", {}),
            "cb_by_cji_era": jp_analysis.get("cb_by_cji_era", {}),
            "cb_by_year": jp_analysis.get("cb_by_year", {}),
            "sc_uapa_decided_n": sum(1 for r in p3_rows if r.get("is_uapa_43d5_bail") and r.get("court_level") == "SC" and r.get("bail_outcome") in ("granted", "denied", "cancelled")),
        },
        "judges_2019_2026": judges_out,
        "historical_pil_judges": pil_judges,
    }


# ---------------------------------------------------------------------------
# 4. Build high_courts_matrix.json
# ---------------------------------------------------------------------------

def shannon_entropy_norm(counts: Counter) -> float | None:
    total = sum(counts.values())
    k = len(counts)
    if total <= 0 or k <= 1:
        return None
    h = -sum((c / total) * math.log2(c / total) for c in counts.values() if c > 0)
    return round(h / math.log2(k), 3)


def build_high_courts_matrix() -> dict[str, Any]:
    p1_rows = read_csv("public_release/data/cases_consensus_229.csv")
    p2_rows = read_jsonl("erp_asymmetry/public_release/data/erp_consensus.jsonl")
    p3_rows = read_jsonl("uapa_bail/public_release/data/uapa_coded.jsonl")
    p8_rows = read_csv("hc_first_line/public_release/data/cases_coded.csv")
    p10_rows = read_jsonl("guidelines_impunity/public_release/data/coded_relevant.jsonl")

    # Bucket containers keyed by canonical court_id
    uapa_b: dict[str, dict[str, Any]] = defaultdict(lambda: {"k": 0, "n": 0, "acc_k": 0, "acc_n": 0, "custody": []})
    hc_em_b: dict[str, dict[str, int]] = defaultdict(lambda: defaultdict(int))
    guide_b: dict[str, dict[str, int]] = defaultdict(lambda: defaultdict(int))
    erp_b: dict[str, dict[str, int]] = defaultdict(lambda: defaultdict(int))
    ser_b: dict[str, dict[str, Any]] = defaultdict(lambda: {"zero_k": 0, "n": 0, "state_k": 0, "rev": Counter()})

    seen_courts: set[str] = set()

    # Paper 3: UAPA decided bail orders
    for r in p3_rows:
        if not r.get("is_uapa_43d5_bail"):
            continue
        out = (r.get("bail_outcome") or "").lower()
        if out not in ("granted", "denied", "cancelled"):
            continue
        cid, _, _ = normalize_court(r.get("court"), r.get("court_level"))
        seen_courts.add(cid)
        uapa_b[cid]["n"] += 1
        if out == "granted":
            uapa_b[cid]["k"] += 1
        posture = (r.get("posture") or "").lower()
        if "accused" in posture or "seeking" in posture or posture == "accused_seeking_bail":
            uapa_b[cid]["acc_n"] += 1
            if out == "granted":
                uapa_b[cid]["acc_k"] += 1
        cm = safe_float(r.get("custody_months"))
        if cm is not None and cm >= 0:
            uapa_b[cid]["custody"].append(cm)

    # Paper 8: HC Emergency Relief
    for r in p8_rows:
        if str(r.get("include", "true")).lower() in ("false", "0", "no"):
            continue
        cid, _, _ = normalize_court(r.get("court_name"), r.get("court_level"))
        seen_courts.add(cid)
        hc_em_b[cid]["n"] += 1
        if str(r.get("any_relief", "")).lower() in ("true", "1", "yes"):
            hc_em_b[cid]["k"] += 1
        if str(r.get("procedural_safeguard_enforced", "")).lower() in ("true", "1", "yes"):
            hc_em_b[cid]["safeguard_k"] += 1
        if str(r.get("state_deference", "")).lower() in ("true", "1", "yes"):
            hc_em_b[cid]["defer_k"] += 1

    # Paper 10: Guidelines Impunity
    for r in p10_rows:
        cid, _, _ = normalize_court(r.get("court"), r.get("court_level"))
        seen_courts.add(cid)
        guide_b[cid]["n"] += 1
        rem = (r.get("remedy_type") or "").lower()
        if "paper_reiteration" in rem:
            guide_b[cid]["paper_k"] += 1
        acc = str(r.get("officer_accountability_imposed", "")).lower()
        if acc in ("true", "1", "yes"):
            guide_b[cid]["acc_k"] += 1
        if (r.get("violation_found") or "").lower() == "yes":
            guide_b[cid]["viol_k"] += 1

    # Paper 2: ERP Asymmetry
    for r in p2_rows:
        cid, _, _ = normalize_court(r.get("court"), r.get("court_level"))
        seen_courts.add(cid)
        erp_b[cid]["total"] += 1
        eh = (r.get("essential_holding") or "").lower()
        if eh in ("essential", "not_essential"):
            erp_b[cid]["ess_n"] += 1
            if eh == "essential":
                erp_b[cid]["ess_k"] += 1
        cfg = (r.get("claim_config") or "").lower()
        trig = str(r.get("erp_inquiry_run", "")).lower() in ("true", "1", "yes")
        if "individual" in cfg:
            erp_b[cid]["indiv_n"] += 1
            if trig:
                erp_b[cid]["indiv_k"] += 1
        elif "denomination" in cfg:
            erp_b[cid]["denom_n"] += 1
            if trig:
                erp_b[cid]["denom_k"] += 1

    # Paper 1: SER Deference (exclude speech/privacy controls for SER deference column)
    for r in p1_rows:
        cat = (r.get("true_category") or "").lower()
        if cat == "control_speech_privacy":
            continue
        cid, _, _ = normalize_court(r.get("court"), r.get("court_level"))
        seen_courts.add(cid)
        ser_b[cid]["n"] += 1
        ev = safe_int(r.get("cons_evidentiary_demand"))
        if ev == 0:
            ser_b[cid]["zero_k"] += 1
        disp = (r.get("cons_disposition") or "").lower()
        if "state" in disp:
            ser_b[cid]["state_k"] += 1
        rs = (r.get("cons_review_standard") or "").strip()
        if rs:
            ser_b[cid]["rev"][rs] += 1

    # Assemble court matrix rows
    courts_out = []
    for cid in sorted(seen_courts):
        cname, clvl = COURT_CANONICAL_NAMES.get(cid, (cid, "HC"))
        u = uapa_b[cid]
        em = hc_em_b[cid]
        g = guide_b[cid]
        e = erp_b[cid]
        s = ser_b[cid]

        total_across = u["n"] + em["n"] + g["n"] + e["total"] + s["n"]
        if total_across == 0:
            continue

        u_lo, u_hi = wilson_ci(u["k"], u["n"])
        em_lo, em_hi = wilson_ci(em["k"], em["n"])
        g_lo, g_hi = wilson_ci(g["paper_k"], g["n"])
        e_lo, e_hi = wilson_ci(e["ess_k"], e["ess_n"])
        s_lo, s_hi = wilson_ci(s["zero_k"], s["n"])

        courts_out.append({
            "court_id": cid,
            "court_name": cname,
            "court_level": clvl,
            "is_benchmark": clvl in ("SC", "SA_CC"),
            "total_cases_across_studies": total_across,
            "uapa": {
                "k": u["k"],
                "n": u["n"],
                "pct": pct(u["k"], u["n"]),
                "ci_low": u_lo,
                "ci_high": u_hi,
                "accused_k": u["acc_k"],
                "accused_n": u["acc_n"],
                "accused_pct": pct(u["acc_k"], u["acc_n"]),
                "median_custody_months": round(float(np.median(u["custody"])), 1) if u["custody"] else None,
            },
            "hc_emergency": {
                "k": em["k"],
                "n": em["n"],
                "pct": pct(em["k"], em["n"]),
                "ci_low": em_lo,
                "ci_high": em_hi,
                "safeguard_k": em["safeguard_k"],
                "safeguard_pct": pct(em["safeguard_k"], em["n"]),
                "deference_k": em["defer_k"],
                "deference_pct": pct(em["defer_k"], em["n"]),
            },
            "guidelines": {
                "paper_k": g["paper_k"],
                "n": g["n"],
                "paper_pct": pct(g["paper_k"], g["n"]),
                "ci_low": g_lo,
                "ci_high": g_hi,
                "accountability_k": g["acc_k"],
                "accountability_pct": pct(g["acc_k"], g["n"]),
                "violation_k": g["viol_k"],
            },
            "erp": {
                "ess_k": e["ess_k"],
                "ess_n": e["ess_n"],
                "ess_pct": pct(e["ess_k"], e["ess_n"]),
                "ci_low": e_lo,
                "ci_high": e_hi,
                "total_claims": e["total"],
                "indiv_trigger_k": e["indiv_k"],
                "indiv_trigger_n": e["indiv_n"],
                "indiv_trigger_pct": pct(e["indiv_k"], e["indiv_n"]),
                "denom_trigger_k": e["denom_k"],
                "denom_trigger_n": e["denom_n"],
                "denom_trigger_pct": pct(e["denom_k"], e["denom_n"]),
            },
            "ser": {
                "zero_evid_k": s["zero_k"],
                "n": s["n"],
                "zero_evid_pct": pct(s["zero_k"], s["n"]),
                "ci_low": s_lo,
                "ci_high": s_hi,
                "state_win_k": s["state_k"],
                "state_win_pct": pct(s["state_k"], s["n"]),
                "review_entropy_norm": shannon_entropy_norm(s["rev"]),
            },
        })

    # Sort: benchmarks first (sci, sa_cc), then High Courts by total_cases descending
    courts_out.sort(key=lambda x: (0 if x["court_id"] == "sci" else 1 if x["court_id"] == "sa_cc" else 2, -x["total_cases_across_studies"], x["court_name"]))

    return {
        "meta": {
            "uapa_omnibus_9hc": {"chi2": 19.25, "df": 8, "p": 0.014, "sc_accused_pct": 81.8, "hc_accused_pct": 44.6},
            "hc_emergency_gap": {"hc_relief_pct": 59.5, "sc_relief_pct": 82.4, "rd_pp": -22.9, "p": 0.0272, "adj_or": 0.244, "adj_p": 0.012},
            "guidelines_gap": {"hc_paper_pct": 90.9, "sc_paper_pct": 26.5, "rd_pp": 64.4, "adj_or": 17.97, "adj_p": 0.0001},
            "ser_zero_evid_gap": {"hc_pct": 21.9, "sc_pct": 11.5, "sa_cc_pct": 5.0, "india_vs_sa_p": 0.0288, "sc_vs_sa_p": 0.3748},
        },
        "courts": courts_out,
    }


# ---------------------------------------------------------------------------
# 5. Build threshold_puttaswamy.json
# ---------------------------------------------------------------------------

def build_threshold_puttaswamy() -> dict[str, Any]:
    ta = read_json("threshold_avoidance/public_release/data/analysis_results.json")
    pp = read_json("puttaswamy_paradox/public_release/data/analysis_results.json")

    # Build clean domain cards for Threshold Avoidance Sankey & toggle
    domain_meta = [
        ("POOLED_ALL4", "Pooled All 4 Domains", "pooled"),
        ("POOLED_DEDUP", "Pooled Deduplicated", "pooled"),
        ("TIER_A_SER_ERP", "Tier A: Framing & Pre-Merits Gates (SER + ERP)", "exogenous_framing"),
        ("TIER_B_UAPA_CP", "Tier B: Outcome-Coupled Channels (UAPA + CP)", "outcome_coupled"),
        ("SER", "Paper 1: SER Right-Reframing", "exogenous_framing"),
        ("ERP", "Paper 2: ERP Non-Essential Gate", "exogenous_framing"),
        ("UAPA", "Paper 3: UAPA Strict Watali", "outcome_coupled"),
        ("CP", "Paper 4: Core-Periphery Deferential Scrutiny", "outcome_coupled"),
    ]

    h1_h2 = ta.get("h1_h2_by_domain", {})
    domains_out = []
    for key, label, tier in domain_meta:
        d = h1_h2.get(key)
        if not d:
            continue
        n = d.get("n", 0)
        abcd = d.get("table_abcd") or [0, 0, 0, 0]
        ex_sw = abcd[0]
        merits_sw = abcd[2]
        sw = d.get("n_state_wins", ex_sw + merits_sw)
        pet_wins = max(0, n - sw)
        share = d.get("share_of_state_wins_via_exit")
        share_ci = d.get("share_of_state_wins_ci95") or [None, None]
        p_exit = d.get("p_state_win_given_exit")
        p_no_exit = d.get("p_state_win_given_non_exit")
        rd = d.get("risk_difference")
        domains_out.append({
            "key": key,
            "label": label,
            "tier": tier,
            "n": n,
            "state_wins": sw,
            "petitioner_wins": pet_wins,
            "threshold_exits": d.get("n_exit", abcd[0] + abcd[1]),
            "state_win_via_threshold": ex_sw,
            "state_win_via_merits": merits_sw,
            "share_state_wins_via_threshold_pct": round(share * 100.0, 1) if share is not None else None,
            "h1_ci_low": round(share_ci[0] * 100.0, 1) if share_ci[0] is not None else None,
            "h1_ci_high": round(share_ci[1] * 100.0, 1) if share_ci[1] is not None else None,
            "state_win_rate_given_exit_pct": round(p_exit * 100.0, 1) if p_exit is not None else None,
            "state_win_rate_given_no_exit_pct": round(p_no_exit * 100.0, 1) if p_no_exit is not None else None,
            "risk_difference_pp": round(rd * 100.0, 1) if rd is not None else None,
            "odds_ratio": d.get("odds_ratio"),
            "p_value": d.get("fisher_p"),
        })

    # External Executive Court check (Paper 7)
    ext_ec = ta.get("external_executive_court_check", {})

    return {
        "threshold_avoidance": {
            "corpus_summary": ta.get("corpus_summary", {}),
            "domains": domains_out,
            "subgroups": ta.get("h1_h2_subgroups", {}),
            "exogenous_gates": ta.get("h2_exogenous_gates", {}),
            "pooled_models": ta.get("h2_pooled_models", {}),
            "post_2017_substitution": ta.get("h3_post_2017", {}),
            "external_executive_court": ext_ec,
        },
        "puttaswamy_paradox": {
            "corpus_summary": pp.get("corpus_summary", {}),
            "citation_surge": pp.get("h1_surge", {}),
            "core_vs_noncore": pp.get("h2_divergence", {}),
            "four_prong_audit": pp.get("h3_prong_audit", {}),
            "ser_and_erp_benchmarks": {
                "ser_puttaswamy_strict_evid": {"k": 1, "n": 20, "pct": 5.0},
                "sa_grootboom_strict_evid": {"k": 8, "n": 23, "pct": 34.8, "fisher_p": 0.0243},
                "ser_pre2017_state_win_pct": 20.8,
                "ser_post2017_state_win_pct": 25.0,
                "ser_pre2017_zero_evid_pct": 20.8,
                "ser_post2017_zero_evid_pct": 19.8,
                "erp_autonomy_framing_pre_pct": 3.3,
                "erp_autonomy_framing_post_pct": 15.8,
                "erp_autonomy_protection_pre_pct": 47.6,
                "erp_autonomy_protection_post_pct": 22.6,
                "erp_autonomy_protection_fisher_p": 0.0759,
            },
        },
    }


# ---------------------------------------------------------------------------
# 6. Build timeline_1950_2026.json
# ---------------------------------------------------------------------------

def build_timeline_1950_2026() -> dict[str, Any]:
    annual_raw = read_csv("art145_evasion/public_release/data/annual_series_1950_2026.csv")
    cji_raw = read_csv("art145_evasion/public_release/data/cji_era_summary.csv")
    erp_sum = read_json("erp_asymmetry/public_release/data/analysis_summary.json")
    pil_sum = read_json("pil_pathology/public_release/data/analysis_results.json")
    ff_rows = read_jsonl("fact_finding_collapse/public_release/data/fact_finding_coded_relevant.jsonl")
    ec_sum = read_json("executive_court/public_release/data/analysis_results.json")
    ec_rows = read_jsonl("executive_court/public_release/data/executive_court_coded.jsonl")
    uapa_rows = read_jsonl("uapa_bail/public_release/data/uapa_coded.jsonl")
    td = read_json("scholarship_audit/dashboard_data/topics_doctrinal.json")

    annual_sc = []
    for r in annual_raw:
        annual_sc.append({
            "year": safe_int(r.get("year")),
            "total": safe_int(r.get("total")),
            "cb_count": safe_int(r.get("cb_count")),
            "cb_pct": safe_float(r.get("cb_pct")),
            "writ_civil_small": safe_int(r.get("writ_civil_small")),
            "vires_small": safe_int(r.get("vires_small")),
            "cb_median_delay": safe_float(r.get("cb_median_delay")),
        })

    cji_eras = []
    for r in cji_raw:
        cji_eras.append({
            "cji": r.get("cji"),
            "start": r.get("start"),
            "end": r.get("end"),
            "total_judgments": safe_int(r.get("total_judgments")),
            "cb_count": safe_int(r.get("cb_count")),
            "cb_pct": safe_float(r.get("cb_pct")),
            "active_judges": safe_int(r.get("active_judges")),
            "cb_participating_judges": safe_int(r.get("cb_participating_judges")),
            "exclusion_pct": safe_float(r.get("exclusion_pct")),
            "excess_exclusion_pp": safe_float(r.get("excess_exclusion_pp")),
            "gini_active_pool": safe_float(r.get("gini_active_pool")),
            "null_gini_active_pool": safe_float(r.get("null_gini_active_pool")),
            "excess_gini_active_pool": safe_float(r.get("excess_gini_active_pool")),
            "top5_seat_share_pct": safe_float(r.get("top5_seat_share_pct")),
            "cji_sat_pct": safe_float(r.get("cji_sat_pct")),
            "small_n_uninformative": str(r.get("small_n_uninformative", "")).lower() == "true",
        })

    # Fact-finding yearly & era summary (2000-2026)
    ff_yearly: dict[int, dict[str, int]] = defaultdict(lambda: defaultdict(int))
    for r in ff_rows:
        y = parse_year(r.get("year"), r.get("decision_date"))
        if not y:
            continue
        ff_yearly[y]["n"] += 1
        disp = str(r.get("disputed_material_facts", "")).lower() in ("true", "1", "yes")
        if disp:
            ff_yearly[y]["disputed"] += 1
            mech = (r.get("evidentiary_mechanism") or "").lower()
            if "affidavit" in mech or "sealed" in mech:
                ff_yearly[y]["exec_shortcut"] += 1
            elif "committee" in mech or "amicus" in mech:
                ff_yearly[y]["committee"] += 1
            else:
                ff_yearly[y]["adversarial_or_other"] += 1

    ff_annual_series = [
        {
            "year": y,
            "n": d["n"],
            "disputed_n": d["disputed"],
            "exec_shortcut_n": d["exec_shortcut"],
            "committee_n": d["committee"],
            "non_adversarial_pct": pct(d["exec_shortcut"] + d["committee"], d["disputed"]),
        }
        for y, d in sorted(ff_yearly.items())
    ]

    # Executive Court yearly series (2014-2026)
    ec_yearly: dict[int, dict[str, int]] = defaultdict(lambda: defaultdict(int))
    for r in ec_rows:
        y = parse_year(r.get("decision_year"), r.get("decision_date"))
        if not y:
            continue
        docket = (r.get("docket_type") or "").lower()
        out = (r.get("outcome") or "").lower()
        cit_win = out in ("citizen_win", "citizen_relief", "pro_citizen", "partial_relief", "mixed")
        if docket == "executive_prerogative":
            ec_yearly[y]["exec_n"] += 1
            if cit_win:
                ec_yearly[y]["exec_relief"] += 1
        else:
            ec_yearly[y]["ord_n"] += 1
            if cit_win:
                ec_yearly[y]["ord_relief"] += 1

    ec_annual_series = [
        {
            "year": y,
            "exec_n": d["exec_n"],
            "exec_relief_pct": pct(d["exec_relief"], d["exec_n"]),
            "ord_n": d["ord_n"],
            "ord_relief_pct": pct(d["ord_relief"], d["ord_n"]),
        }
        for y, d in sorted(ec_yearly.items())
    ]

    # UAPA annual bail series (2019-2026) + pre/post Gurwinder Singh (2024-02-07)
    uapa_yearly: dict[int, dict[str, int]] = defaultdict(lambda: defaultdict(int))
    pre_g, post_g = {"k": 0, "n": 0}, {"k": 0, "n": 0}
    for r in uapa_rows:
        if not r.get("is_uapa_43d5_bail"):
            continue
        out = (r.get("bail_outcome") or "").lower()
        if out not in ("granted", "denied", "cancelled"):
            continue
        y = parse_year(r.get("year"), r.get("date"))
        granted = out == "granted"
        if y:
            uapa_yearly[y]["n"] += 1
            if granted:
                uapa_yearly[y]["k"] += 1
        dt = str(r.get("date") or "")[:10]
        if dt and dt >= "2024-02-07":
            post_g["n"] += 1
            if granted:
                post_g["k"] += 1
        else:
            pre_g["n"] += 1
            if granted:
                pre_g["k"] += 1

    uapa_annual_series = [
        {"year": y, "k": d["k"], "n": d["n"], "grant_pct": pct(d["k"], d["n"])}
        for y, d in sorted(uapa_yearly.items())
    ]

    # Doctrinal Abandonment overlay (2013-2026) from scholarship_audit/dashboard_data/topics_doctrinal.json
    da_raw = td.get("doctrinal_abandonment", {})
    da_venues_raw = da_raw.get("venues", {})
    keep_venues = ["iclp", "laot", "scobserver", "india_flagship", "india_nlu_blog", "high_signal_blog", "us_control_blog", "uk_comparative_blog"]
    da_overlay = {}
    for vk in keep_venues:
        if vk not in da_venues_raw:
            continue
        vdata = da_venues_raw[vk]
        yearly_list = []
        for y_str, vals in sorted(vdata.get("yearly", {}).items()):
            yearly_list.append({
                "year": int(y_str),
                "docs": vals.get("docs"),
                "internal_per_10k": vals.get("internal_per_10k"),
                "external_per_10k": vals.get("external_per_10k"),
                "external_share_pct": vals.get("external_share_pct"),
                "docs_with_external_pct": vals.get("docs_with_external_pct"),
            })
        da_overlay[vk] = {
            "total_docs_2013_2026": vdata.get("total_docs_2013_2026"),
            "spearman_doc_level": vdata.get("spearman_doc_level"),
            "spearman_year_level": vdata.get("spearman_year_level"),
            "yearly": yearly_list,
        }

    # 12 Landmark Annotation Pins (Section 2.5)
    landmarks = [
        {"year": 1954, "date": "1954-03-16", "label": "Shirur Mutt", "study_id": "p02_erp", "note": "Birth of Essential Religious Practices doctrine (7J CB)."},
        {"year": 1978, "date": "1978-01-25", "label": "Maneka Gandhi", "study_id": "p06_art145", "note": "Substantive due process expansion of Article 21 (7J CB)."},
        {"year": 1979, "date": "1979-02-12", "label": "Hussainara Khatoon", "study_id": "p05_pil", "note": "Launch of foundational Public Interest Litigation (PIL Era 1)."},
        {"year": 1994, "date": "1994-03-11", "label": "S.R. Bommai", "study_id": "p06_art145", "note": "9J Constitution Bench federal check on Art. 356 President's Rule."},
        {"year": 2004, "date": "2004-03-11", "label": "Ananda Marga II", "study_id": "p02_erp", "note": "Strict immutability test for Essential Religious Practices (2-1)."},
        {"year": 2014, "date": "2014-07-02", "label": "Arnesh Kumar", "study_id": "p10_guidelines", "note": "Flagship arrest guidelines; 84.6% paper reiteration in follow-on cases."},
        {"year": 2016, "date": "2016-05-02", "label": "Modern Dental", "study_id": "p13_puttaswamy", "note": "Introduction of structured 4-prong proportionality review (5J CB)."},
        {"year": 2017, "date": "2017-08-24", "label": "K.S. Puttaswamy", "study_id": "p13_puttaswamy", "note": "9J Privacy & Proportionality landmark; pre-/post-2017 structural cutoff."},
        {"year": 2019, "date": "2019-04-02", "label": "NIA v. Watali", "study_id": "p03_uapa", "note": "Strict face-value bar on UAPA s. 43D(5) bail (98.0% denial when strict)."},
        {"year": 2021, "date": "2021-02-01", "label": "K.A. Najeeb", "study_id": "p03_uapa", "note": "Art. 21 prolonged-custody override of UAPA s. 43D(5) (100% grant when applied)."},
        {"year": 2023, "date": "2023-07-28", "label": "Vernon Gonsalves", "study_id": "p03_uapa", "note": "Probative surface-scrutiny reading of Watali (93.9% grant when applied)."},
        {"year": 2024, "date": "2024-02-07", "label": "Gurwinder Singh", "study_id": "p03_uapa", "note": "Reassertion of strict Watali gatekeeping ('jail is the rule' in UAPA)."},
    ]

    return {
        "annual_sc_1950_2026": annual_sc,
        "cji_eras": cji_eras,
        "erp_h4_drift": {
            "bins": erp_sum.get("h4_bins", []),
            "logit": erp_sum.get("h4_logit", {}),
        },
        "pil_eras": {
            "summary": {
                "era1_n": pil_sum.get("n_era1", 53),
                "era2_n": pil_sum.get("n_era2", 65),
                "era1_mean_pi5": 1.75,
                "era2_mean_pi5": 1.48,
                "prison_labour_era1_pct": 54.7,
                "prison_labour_era2_pct": 29.2,
                "env_gov_era1_pct": 22.6,
                "env_gov_era2_pct": 47.7,
            },
            "yearly": [
                {"year": int(y), **vals}
                for y, vals in sorted(pil_sum.get("yearly", {}).items())
            ],
        },
        "fact_finding_2000_2026": {
            "summary": {
                "non_adversarial_pct": 59.0,
                "exec_shortcut_pro_state_pct": 52.8,
                "committee_pro_state_pct": 2.8,
                "era_2000_2013_disputed_pct": 57.0,
                "era_2014_2026_disputed_pct": 72.3,
            },
            "yearly": ff_annual_series,
        },
        "exec_court_2014_2026": {
            "by_cji_era": ec_sum.get("exploratory", {}).get("E1_by_cji_era", []),
            "yearly": ec_annual_series,
        },
        "uapa_2019_2026": {
            "pre_gurwinder": {"k": pre_g["k"], "n": pre_g["n"], "pct": pct(pre_g["k"], pre_g["n"])},
            "post_gurwinder": {"k": post_g["k"], "n": post_g["n"], "pct": pct(post_g["k"], post_g["n"])},
            "yearly": uapa_annual_series,
        },
        "doctrinal_abandonment_2013_2026": da_overlay,
        "landmarks": landmarks,
    }


# ---------------------------------------------------------------------------
# 7. Build cases_browser.json (lean < 2.5 MB, 2,363 unified coded records)
# ---------------------------------------------------------------------------

def build_cases_browser() -> dict[str, Any]:
    cases: list[dict[str, Any]] = []

    # Paper 1: SER Deference (229)
    for r in read_csv("public_release/data/cases_consensus_229.csv"):
        cid, cname, clvl = normalize_court(r.get("court"), r.get("court_level"))
        y = parse_year(None, r.get("date"))
        tid = str(r.get("tid") or "")
        url = r.get("source_url") or (f"https://indiankanoon.org/doc/{tid}/" if tid and clvl != "SA_CC" else "")
        ev = r.get("cons_evidentiary_demand")
        rf = r.get("cons_right_framing") or ""
        rs = r.get("cons_review_standard") or ""
        cases.append({
            "id": f"p01_{tid}",
            "study_id": "p01_ser",
            "title": (r.get("title") or "").strip(),
            "year": y,
            "era": compute_era(y, r.get("date")),
            "court_id": cid,
            "court_name": cname,
            "court_level": clvl,
            "author": "",
            "domain_id": normalize_domain("p01_ser", r.get("true_category")),
            "domain_raw": r.get("true_category") or "",
            "outcome": r.get("cons_disposition") or "",
            "doctrinal_tag": f"{rs} | evid={ev}" + (" | no_right" if "no_right" in rf else ""),
            "quote": clean_quote(r.get("evidence_quote"), 260),
            "url": url,
            "citation": f"IK:{tid}" if clvl != "SA_CC" else tid,
            "extra": {
                "review_standard": rs,
                "right_framing": rf,
                "evidentiary_demand": safe_int(ev),
                "budgetary_deference": r.get("cons_budgetary_policy_deference"),
                "cites_puttaswamy_md": r.get("cites_puttaswamy_or_modern_dental"),
                "cites_grootboom_tac": r.get("cites_grootboom_or_tac"),
                "ds_disp": r.get("ds_disposition"),
                "mm_disp": r.get("mm_disposition"),
                "qw_disp": r.get("qw_disposition"),
            },
        })

    # Paper 2: ERP Asymmetry (828 claims)
    for r in read_jsonl("erp_asymmetry/public_release/data/erp_consensus.jsonl"):
        cid, cname, clvl = normalize_court(r.get("court"), r.get("court_level"))
        y = parse_year(r.get("year"), r.get("date"))
        tid = str(r.get("tid") or "")
        pc_id = str(r.get("pc_id") or "")
        eh = r.get("essential_holding") or ""
        dc = r.get("deontic_claimant") or ""
        cases.append({
            "id": f"p02_{pc_id}",
            "study_id": "p02_erp",
            "title": (r.get("title") or "").strip(),
            "year": y,
            "era": compute_era(y, r.get("date")),
            "court_id": cid,
            "court_name": cname,
            "court_level": clvl,
            "author": "",
            "domain_id": "religion_erp",
            "domain_raw": r.get("religion") or "religion_erp",
            "outcome": r.get("outcome") or "",
            "doctrinal_tag": f"{eh} | {dc}" if eh else dc,
            "quote": clean_quote(r.get("evidence_quote"), 220),
            "url": f"https://indiankanoon.org/doc/{tid}/" if tid else "",
            "citation": f"IK:{tid} ({pc_id})",
            "extra": {
                "religion": r.get("religion"),
                "claim_config": r.get("claim_config"),
                "deontic_claimant": dc,
                "deontic_source": r.get("deontic_source"),
                "erp_inquiry_run": r.get("erp_inquiry_run"),
                "erp_depth": r.get("erp_depth"),
                "autonomy_framing": r.get("autonomy_framing"),
                "essential_holding": eh,
            },
        })

    # Paper 3: UAPA Bail (136 decided s. 43D(5) orders)
    for r in read_jsonl("uapa_bail/public_release/data/uapa_coded.jsonl"):
        if not r.get("is_uapa_43d5_bail"):
            continue
        out = (r.get("bail_outcome") or "").lower()
        if out not in ("granted", "denied", "cancelled"):
            continue
        cid, cname, clvl = normalize_court(r.get("court"), r.get("court_level"))
        y = parse_year(r.get("year"), r.get("date"))
        tid = str(r.get("tid") or "")
        wat = r.get("watali_applied") or ""
        naj = r.get("najeeb_applied") or ""
        cases.append({
            "id": f"p03_{tid}",
            "study_id": "p03_uapa",
            "title": (r.get("title") or "").strip(),
            "year": y,
            "era": compute_era(y, r.get("date")),
            "court_id": cid,
            "court_name": cname,
            "court_level": clvl,
            "author": "",
            "domain_id": "uapa_natsec",
            "domain_raw": r.get("charge_category") or "uapa_43d5",
            "outcome": out,
            "doctrinal_tag": f"watali:{wat} | najeeb:{naj}",
            "quote": clean_quote(r.get("evidence_quote"), 260),
            "url": f"https://indiankanoon.org/doc/{tid}/" if tid and tid.isdigit() else "",
            "citation": f"IK:{tid}" if tid.isdigit() else tid,
            "extra": {
                "posture": r.get("posture"),
                "watali_applied": wat,
                "najeeb_applied": naj,
                "protected_witness": r.get("protected_witness_relied"),
                "custody_months": safe_float(r.get("custody_months")),
                "charge_category": r.get("charge_category"),
            },
        })

    # Paper 4: Core-Periphery (325 SC judgments)
    for i, r in enumerate(read_jsonl("core_periphery/public_release/data/core_periphery_coded.jsonl")):
        y = parse_year(r.get("year"), r.get("decision_date"))
        nc = r.get("nc_display") or r.get("scr_citation") or f"cp_{i}"
        auth = normalize_judge(r.get("author_judge"), r.get("nc_display"), y)
        cases.append({
            "id": f"p04_{r.get('path') or i}",
            "study_id": "p04_core_periphery",
            "title": (r.get("title") or "").strip(),
            "year": y,
            "era": compute_era(y, r.get("decision_date")),
            "court_id": "sci",
            "court_name": "Supreme Court of India",
            "court_level": "SC",
            "author": auth,
            "domain_id": normalize_domain("p04_core_periphery", r.get("domain"), r.get("subdomain")),
            "domain_raw": f"{r.get('domain')}:{r.get('subdomain')}",
            "outcome": r.get("outcome") or "",
            "doctrinal_tag": f"{r.get('scrutiny_level') or ''} | {r.get('doctrinal_hook') or ''}".strip(" |"),
            "quote": clean_quote(r.get("evidence_quote") or r.get("doctrinal_hook"), 260),
            "url": r.get("pdf_url") or "",
            "citation": nc,
            "extra": {
                "domain": r.get("domain"),
                "subdomain": r.get("subdomain"),
                "scrutiny_level": r.get("scrutiny_level"),
                "pro_liberty": r.get("pro_liberty"),
                "pro_state": r.get("pro_state"),
                "bench_size": safe_int(r.get("bench_size")),
            },
        })

    # Paper 5: Foundational PIL Pathology (118 SC PIL judgments)
    for r in read_csv("pil_pathology/public_release/data/pil_coded.csv"):
        y = parse_year(r.get("decision_year") or r.get("scr_year"), r.get("decision_date"))
        nc = r.get("nc_display") or r.get("scr_citation") or r.get("case_id") or ""
        auth = normalize_judge(r.get("author"), r.get("nc_display"), y)
        pi5 = safe_int(r.get("pathology_index_5"))
        cases.append({
            "id": f"p05_{r.get('case_id')}",
            "study_id": "p05_pil",
            "title": (r.get("title") or "").strip(),
            "year": y,
            "era": compute_era(y, r.get("decision_date")),
            "court_id": "sci",
            "court_name": "Supreme Court of India",
            "court_level": "SC",
            "author": auth,
            "domain_id": normalize_domain("p05_pil", r.get("domain")),
            "domain_raw": r.get("domain") or "",
            "outcome": r.get("outcome") or "",
            "doctrinal_tag": f"PI5={pi5} | {r.get('origin_type') or ''}",
            "quote": clean_quote(r.get("evidence_note"), 260),
            "url": "",
            "citation": nc,
            "extra": {
                "era_pil": r.get("era"),
                "pathology_index_5": pi5,
                "informal_origin": r.get("informal_origin"),
                "amicus_or_committee": r.get("amicus_or_committee_appointed"),
                "continuing_mandamus": r.get("continuing_mandamus_retained"),
                "non_parties_affected": r.get("non_parties_affected_without_notice"),
            },
        })

    # Paper 6: 50 full-text audited 2025-2026 Art. 145(3) PDFs
    for i, r in enumerate(read_jsonl("art145_evasion/public_release/data/pdf_audit_2025_2026.jsonl")):
        y = parse_year(r.get("year"), r.get("decision_date"))
        nc = r.get("nc_display") or f"p06_{i}"
        cases.append({
            "id": f"p06_{r.get('path') or i}",
            "study_id": "p06_art145",
            "title": (r.get("title") or "").strip(),
            "year": y,
            "era": compute_era(y, r.get("decision_date")),
            "court_id": "sci",
            "court_name": "Supreme Court of India",
            "court_level": "SC",
            "author": "",
            "domain_id": "vires_art32",
            "domain_raw": r.get("case_type") or "WRIT_CIVIL",
            "outcome": "referred_to_cb" if r.get("refers_to_larger_bench") else "decided_by_small_bench",
            "doctrinal_tag": f"bench={r.get('bench_size')}J | art145_3={r.get('mentions_art145_3')} | vires={r.get('adjudicates_vires_text')}",
            "quote": f"2025-2026 PDF Audit ({r.get('pages')} pages): cites_part3={r.get('cites_part3')}, adjudicates_vires={r.get('adjudicates_vires_text')}, mentions_art145_3={r.get('mentions_art145_3')}.",
            "url": "",
            "citation": nc,
            "extra": {
                "bench_size": safe_int(r.get("bench_size")),
                "pages": safe_int(r.get("pages")),
                "mentions_art145_3": bool(r.get("mentions_art145_3")),
                "adjudicates_vires_text": bool(r.get("adjudicates_vires_text")),
                "cites_part3": bool(r.get("cites_part3")),
                "refers_to_larger_bench": bool(r.get("refers_to_larger_bench")),
            },
        })

    # Paper 7: Executive Court (227 SC judgments)
    for r in read_jsonl("executive_court/public_release/data/executive_court_coded.jsonl"):
        y = parse_year(r.get("decision_year"), r.get("decision_date"))
        nc = r.get("nc_display") or r.get("escr") or r.get("case_id") or ""
        auth = normalize_judge(r.get("author"), r.get("nc_display"), y)
        tags = [r.get("docket_type") or "", r.get("remedy_mechanism") or ""]
        if r.get("deferential_reasoning"):
            tags.append("deferential")
        if r.get("sealed_cover_or_secrecy"):
            tags.append("sealed_cover")
        cases.append({
            "id": f"p07_{r.get('case_id')}",
            "study_id": "p07_exec_court",
            "title": (r.get("title") or "").strip(),
            "year": y,
            "era": compute_era(y, r.get("decision_date")),
            "court_id": "sci",
            "court_name": "Supreme Court of India",
            "court_level": "SC",
            "author": auth,
            "domain_id": normalize_domain("p07_exec_court", r.get("docket_type"), r.get("subdomain")),
            "domain_raw": f"{r.get('docket_type')}:{r.get('subdomain')}",
            "outcome": r.get("outcome") or "",
            "doctrinal_tag": " | ".join(t for t in tags if t),
            "quote": clean_quote(r.get("evidence_quote"), 260),
            "url": r.get("pdf_url") or "",
            "citation": nc,
            "extra": {
                "cji_era": r.get("cji_era"),
                "docket_type": r.get("docket_type"),
                "subdomain": r.get("subdomain"),
                "deferential_reasoning": bool(r.get("deferential_reasoning")),
                "sealed_cover_or_secrecy": bool(r.get("sealed_cover_or_secrecy")),
                "relegated_to_hc": bool(r.get("relegated_to_hc")),
            },
        })

    # Paper 8: HC Emergency (108 judgments)
    for i, r in enumerate(read_csv("hc_first_line/public_release/data/cases_coded.csv")):
        if str(r.get("include", "true")).lower() in ("false", "0", "no"):
            continue
        cid, cname, clvl = normalize_court(r.get("court_name"), r.get("court_level"))
        y = parse_year(r.get("year"), r.get("date"))
        tid = str(r.get("tid") or i)
        cases.append({
            "id": f"p08_{tid}",
            "study_id": "p08_hc_emergency",
            "title": (r.get("title") or "").strip(),
            "year": y,
            "era": compute_era(y, r.get("date")),
            "court_id": cid,
            "court_name": cname,
            "court_level": clvl,
            "author": "",
            "domain_id": normalize_domain("p08_hc_emergency", r.get("emergency_domain")),
            "domain_raw": r.get("emergency_domain") or "",
            "outcome": r.get("relief_granted") or "",
            "doctrinal_tag": f"safeguard={r.get('procedural_safeguard_enforced')} | deference={r.get('state_deference')}",
            "quote": clean_quote(r.get("evidence_quote"), 260),
            "url": f"https://indiankanoon.org/doc/{tid}/" if tid.isdigit() else "",
            "citation": r.get("pdf_key") or tid,
            "extra": {
                "emergency_domain": r.get("emergency_domain"),
                "any_relief": r.get("any_relief"),
                "procedural_safeguard_enforced": r.get("procedural_safeguard_enforced"),
                "state_deference": r.get("state_deference"),
            },
        })

    # Paper 9: Fact-Finding Collapse (187 SC writs)
    for r in read_jsonl("fact_finding_collapse/public_release/data/fact_finding_coded_relevant.jsonl"):
        y = parse_year(r.get("year"), r.get("decision_date"))
        nc = r.get("nc_display") or r.get("scr_citation") or r.get("case_id") or ""
        auth = normalize_judge(r.get("author"), r.get("nc_display"), y)
        cases.append({
            "id": f"p09_{r.get('case_id')}",
            "study_id": "p09_fact_finding",
            "title": (r.get("title") or "").strip(),
            "year": y,
            "era": compute_era(y, r.get("decision_date")),
            "court_id": "sci",
            "court_name": "Supreme Court of India",
            "court_level": "SC",
            "author": auth,
            "domain_id": normalize_domain("p09_fact_finding", r.get("domain")),
            "domain_raw": r.get("domain") or "",
            "outcome": r.get("outcome") or "",
            "doctrinal_tag": f"{r.get('evidentiary_mechanism') or ''} | disputed={r.get('disputed_material_facts')}",
            "quote": clean_quote(r.get("evidence_quote"), 260),
            "url": "",
            "citation": nc,
            "extra": {
                "procedural_posture": r.get("procedural_posture"),
                "disputed_material_facts": r.get("disputed_material_facts"),
                "evidentiary_mechanism": r.get("evidentiary_mechanism"),
                "cross_exam_or_rebuttal": r.get("cross_exam_or_rebuttal_allowed"),
            },
        })

    # Paper 10: Guidelines Impunity (155 follow-on orders)
    for i, r in enumerate(read_jsonl("guidelines_impunity/public_release/data/coded_relevant.jsonl")):
        cid, cname, clvl = normalize_court(r.get("court"), r.get("court_level"))
        y = parse_year(r.get("year"), r.get("date"))
        tid = str(r.get("tid") or i)
        cases.append({
            "id": f"p10_{tid}_{i}",
            "study_id": "p10_guidelines",
            "title": (r.get("title") or "").strip(),
            "year": y,
            "era": compute_era(y, r.get("date")),
            "court_id": cid,
            "court_name": cname,
            "court_level": clvl,
            "author": "",
            "domain_id": normalize_domain("p10_guidelines", r.get("guideline_family")),
            "domain_raw": r.get("guideline_family") or "",
            "outcome": r.get("remedy_type") or "",
            "doctrinal_tag": f"{r.get('guideline_family') or ''} | violation={r.get('violation_found')}",
            "quote": clean_quote(r.get("evidence_quote"), 260),
            "url": f"https://indiankanoon.org/doc/{tid}/" if tid.isdigit() else "",
            "citation": r.get("pdf_key") or tid,
            "extra": {
                "guideline_family": r.get("guideline_family"),
                "violation_found": r.get("violation_found"),
                "remedy_type": r.get("remedy_type"),
                "officer_accountability": r.get("officer_accountability_imposed"),
            },
        })

    # Sort newest first, then by study_id
    cases.sort(key=lambda x: (-(x["year"] or 0), x["study_id"], x["id"]))
    return {"total": len(cases), "cases": cases}


# ---------------------------------------------------------------------------
# Main entrypoint
# ---------------------------------------------------------------------------

def main() -> None:
    print("Building Mega-Dashboard static data payloads...")
    downloads_meta = mirror_downloads_and_external()

    outputs = {
        "portfolio_index.json": build_portfolio_index(downloads_meta),
        "judges_profile.json": build_judges_profile(),
        "high_courts_matrix.json": build_high_courts_matrix(),
        "threshold_puttaswamy.json": build_threshold_puttaswamy(),
        "timeline_1950_2026.json": build_timeline_1950_2026(),
        "cases_browser.json": build_cases_browser(),
    }

    total_bytes = 0
    for fname, payload in outputs.items():
        sz = write_json(OUT_DATA / fname, payload)
        total_bytes += sz
        print(f"  [OK] public/data/{fname}: {sz / 1024:.1f} KB")

    ext_bytes = sum(f.stat().st_size for f in OUT_EXT_SCHOLAR.glob("*.json"))
    dl_files = list(OUT_DOWNLOADS.glob("*"))
    wg_files = list(OUT_WEBGRAPH.glob("*"))
    print(f"  [OK] public/data/ext_scholarship_audit/: {len(list(OUT_EXT_SCHOLAR.glob('*.json')))} JSONs ({ext_bytes / 1024:.1f} KB)")
    print(f"  [OK] public/downloads/: {len(dl_files)} files (PDFs + CSVs)")
    print(f"  [OK] public/webgraph/: {len(wg_files)} files")
    print(f"Total public/data/ JSON size: {(total_bytes + ext_bytes) / 1024:.1f} KB")


if __name__ == "__main__":
    main()
