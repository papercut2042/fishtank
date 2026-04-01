"""
Runs the full pressure test and emits SSE events throughout.
Imported by api/main.py and run in a thread pool.
"""
import sys
import json
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent.parent / "FoundingTeam"))

from api import events as ev
from specialists import (
    consult_product_manager,
    consult_cfo,
    consult_cto,
    consult_growth_lead,
    consult_market_researcher,
    consult_legal_reviewer,
    consult_investor_critic,
)
from models import FinalVerdict
from connectonion import llm_do

SPECIALISTS = [
    ("pm",         "Product Manager",    consult_product_manager),
    ("cfo",        "CFO",                consult_cfo),
    ("cto",        "CTO",                consult_cto),
    ("growth",     "Growth Lead",        consult_growth_lead),
    ("market",     "Market Researcher",  consult_market_researcher),
    ("legal",      "Legal Reviewer",     consult_legal_reviewer),
    ("investor",   "Investor Critic",    consult_investor_critic),
]


def run_pressure_test(idea: str):
    round1_results: dict[str, dict] = {}

    # ── Round 1 ───────────────────────────────────────────────────────────────
    ev.emit({"type": "round_start", "round": 1})

    for key, label, fn in SPECIALISTS:
        ev.emit({"type": "agent_start", "agent": key, "label": label, "round": 1})
        raw = fn(idea)
        data = json.loads(raw)
        round1_results[key] = data
        ev.emit({
            "type": "agent_done",
            "agent": key,
            "label": label,
            "round": 1,
            "summary": data.get("summary", ""),
            "risk_level": data.get("risk_level", ""),
            "key_concerns": data.get("key_concerns", []),
            "key_strengths": data.get("key_strengths", []),
            "challenge_to_others": data.get("challenge_to_others", ""),
        })

    # ── Build debate context ───────────────────────────────────────────────────
    debate_context = "\n\n".join(
        f"**{data['role']}**: {data['summary']}\nChallenge: {data['challenge_to_others']}"
        for data in round1_results.values()
    )

    # ── Round 2 ───────────────────────────────────────────────────────────────
    ev.emit({"type": "round_start", "round": 2})

    round2_results: dict[str, dict] = {}

    for key, label, fn in SPECIALISTS:
        ev.emit({"type": "agent_start", "agent": key, "label": label, "round": 2})
        raw = fn(idea, debate_context=debate_context)
        data = json.loads(raw)
        round2_results[key] = data
        ev.emit({
            "type": "agent_done",
            "agent": key,
            "label": label,
            "round": 2,
            "summary": data.get("summary", ""),
            "risk_level": data.get("risk_level", ""),
            "key_concerns": data.get("key_concerns", []),
            "key_strengths": data.get("key_strengths", []),
        })

    # ── Final verdict ─────────────────────────────────────────────────────────
    ev.emit({"type": "verdict_generating"})

    full_summary = f"Startup idea: {idea}\n\nRound 1:\n{debate_context}\n\nRound 2:\n"
    full_summary += "\n\n".join(
        f"**{d['role']}**: {d['summary']}" for d in round2_results.values()
    )

    verdict = llm_do(
        input=full_summary,
        output=FinalVerdict,
        system_prompt=(
            "You are a senior startup advisor synthesizing a multi-specialist debate "
            "into a final verdict. Be decisive. A CONDITIONAL GO must list specific, "
            "actionable conditions. A NO-GO must name the fatal flaw. "
            "A GO must acknowledge the top risks."
        ),
        model="co/gemini-2.5-pro",
    )

    # ── Save report ───────────────────────────────────────────────────────────
    report = build_report(idea, round1_results, round2_results, verdict)
    report_path = Path(__file__).parent.parent / "FoundingTeam" / "report.md"
    report_path.write_text(report)

    ev.emit({
        "type": "complete",
        "verdict": verdict.model_dump(),
        "report": report,
    })


def build_report(idea, round1, round2, verdict: FinalVerdict) -> str:
    lines = [
        f"# Startup Pressure Test: {idea}\n",
        "## Round 1 — Initial Takes\n",
    ]
    for data in round1.values():
        lines.append(f"### {data['role']}")
        lines.append(f"**Summary:** {data['summary']}")
        lines.append(f"**Risk Level:** {data['risk_level']}")
        lines.append(f"**Strengths:** {', '.join(data['key_strengths'])}")
        lines.append(f"**Concerns:** {', '.join(data['key_concerns'])}")
        lines.append(f"**Challenge:** {data['challenge_to_others']}\n")

    lines.append("## Round 2 — Cross Examination\n")
    for data in round2.values():
        lines.append(f"### {data['role']}")
        lines.append(f"**Summary:** {data['summary']}")
        lines.append(f"**Risk Level:** {data['risk_level']}\n")

    lines.append("## Final Verdict\n")
    lines.append(f"**Decision:** {verdict.decision}")
    lines.append(f"**Confidence:** {verdict.confidence}%")
    lines.append(f"\n**Top Strengths:**")
    for s in verdict.top_strengths:
        lines.append(f"- {s}")
    lines.append(f"\n**Top Risks:**")
    for r in verdict.top_risks:
        lines.append(f"- {r}")
    if verdict.conditions:
        lines.append(f"\n**Conditions:**")
        for c in verdict.conditions:
            lines.append(f"- {c}")
    lines.append(f"\n**Reasoning:** {verdict.reasoning}")

    return "\n".join(lines)
