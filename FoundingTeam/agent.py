from connectonion import Agent, llm_do, create_tool_from_function, write
from models import FinalVerdict
from specialists import ALL_TOOLS


def synthesize_verdict(full_debate_summary: str) -> str:
    """Call this once the debate is complete. Pass the full debate summary
    including all specialist positions from all rounds. This produces the
    final structured GO / NO-GO / CONDITIONAL GO verdict and saves report.md."""
    result = llm_do(
        input=full_debate_summary,
        output=FinalVerdict,
        system_prompt=(
            "You are a senior startup advisor synthesizing a multi-specialist debate "
            "into a final verdict. Be decisive. A CONDITIONAL GO must list specific, "
            "actionable conditions — not vague ones. A NO-GO must name the fatal flaw. "
            "A GO must acknowledge the top risks even while recommending proceeding."
        ),
        model="co/gemini-2.5-pro",
    )

    verdict = result.model_dump_json(indent=2)

    report = f"""# Startup Pressure Test Report

    ## Full Debate Summary
    {full_debate_summary}

    ## Final Verdict
    {verdict}   
    """
    with open("report.md", "w") as f:
        f.write(report)

    return verdict


verdict_tool = create_tool_from_function(synthesize_verdict)

agent = Agent(
    name="startup-copilot",
    system_prompt="prompts/orchestrator.md",
    tools=[*ALL_TOOLS, verdict_tool, write],
    model="co/gemini-2.5-pro",
    max_iterations=100,
)

idea = input("What startup idea would you like to pressure test?\n> ")
agent.input(f"Please pressure test this startup idea: {idea}")
