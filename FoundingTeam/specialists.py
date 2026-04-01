from pathlib import Path
from connectonion import Agent, llm_do, create_tool_from_function, WebFetch
from connectonion.useful_tools.browser_tools import BrowserAutomation
from models import SpecialistTake

PROMPTS_DIR = Path(__file__).parent / "prompts"
MODEL = "co/gemini-2.5-pro"


def _build_prompt(startup_idea: str, debate_context: str) -> str:
    """Build the prompt for a specialist, injecting debate context in round 2."""
    prompt = f"Startup idea: {startup_idea}"
    if debate_context:
        prompt += (
            f"\n\nOther specialists have weighed in. Here is what they said:\n"
            f"{debate_context}\n\n"
            f"Now update your position. Push back on anything you disagree with. "
            f"Defend your stance if others challenged it."
        )
    return prompt


def _structure_response(role: str, raw_response: str) -> str:
    """Take a specialist agent's free-text response and force it into SpecialistTake."""
    result = llm_do(
        input=f"Structure this specialist evaluation into the required format:\n\n{raw_response}",
        output=SpecialistTake,
        system_prompt=(
            f"You extract and structure evaluation content. "
            f"Set role to '{role}'. Be faithful to what the specialist said — "
            f"do not add opinions of your own."
        ),
        model="co/gemini-2.5-flash",
    )
    return result.model_dump_json(indent=2)


def _make_agent(name: str, system_prompt: Path, browser: bool = False) -> Agent:
    """Create a specialist Agent with web research tools."""
    web = WebFetch()
    tools = [web]
    if browser:
        tools.append(BrowserAutomation(headless=True))
    return Agent(
        name=name,
        system_prompt=system_prompt,
        tools=tools,
        model=MODEL,
        max_iterations=15,
        quiet=True,
    )


# ── Specialists ────────────────────────────────────────────────────────────────

def consult_product_manager(startup_idea: str, debate_context: str = "") -> str:
    """Consult the Product Manager to evaluate product-market fit, the target user,
    MVP scope, and retention. The PM will research comparable products and user
    behaviour. In debate rounds, pass debate_context with other specialists' positions."""
    agent = _make_agent("pm", PROMPTS_DIR / "pm.md")
    response = agent.input(_build_prompt(startup_idea, debate_context))
    return _structure_response("Product Manager", response)


def consult_cfo(startup_idea: str, debate_context: str = "") -> str:
    """Consult the CFO to evaluate unit economics, revenue model, burn rate,
    and path to profitability. The CFO will research real financial benchmarks
    for comparable businesses. In debate rounds, pass debate_context with other
    specialists' positions."""
    agent = _make_agent("cfo", PROMPTS_DIR / "cfo.md")
    response = agent.input(_build_prompt(startup_idea, debate_context))
    return _structure_response("CFO", response)


def consult_cto(startup_idea: str, debate_context: str = "") -> str:
    """Consult the CTO to evaluate technical feasibility, architecture risks,
    and engineering requirements. The CTO will research APIs, tools, and
    technical precedents. In debate rounds, pass debate_context with other
    specialists' positions."""
    agent = _make_agent("cto", PROMPTS_DIR / "cto.md")
    response = agent.input(_build_prompt(startup_idea, debate_context))
    return _structure_response("CTO", response)


def consult_growth_lead(startup_idea: str, debate_context: str = "") -> str:
    """Consult the Growth Lead to evaluate go-to-market strategy, acquisition
    channels, viral loops, and retention. The Growth Lead will research real
    channel benchmarks and comparable GTM strategies. In debate rounds, pass
    debate_context with other specialists' positions."""
    agent = _make_agent("growth", PROMPTS_DIR / "growth.md")
    response = agent.input(_build_prompt(startup_idea, debate_context))
    return _structure_response("Growth Lead", response)


def consult_market_researcher(startup_idea: str, debate_context: str = "") -> str:
    """Consult the Market Researcher to evaluate market size, timing, and competitive
    landscape. The Market Researcher will actively browse the web to find real
    competitor data, market reports, and recent funding activity in the space.
    In debate rounds, pass debate_context with other specialists' positions."""
    agent = _make_agent("market-researcher", PROMPTS_DIR / "market_researcher.md", browser=True)
    response = agent.input(_build_prompt(startup_idea, debate_context))
    return _structure_response("Market Researcher", response)


def consult_legal_reviewer(startup_idea: str, debate_context: str = "") -> str:
    """Consult the Legal Reviewer to evaluate regulatory risk, data privacy,
    IP exposure, and compliance requirements. The Legal Reviewer will research
    actual regulations and jurisdiction-specific rules that apply to this business.
    In debate rounds, pass debate_context with other specialists' positions."""
    agent = _make_agent("legal", PROMPTS_DIR / "legal.md", browser=True)
    response = agent.input(_build_prompt(startup_idea, debate_context))
    return _structure_response("Legal Reviewer", response)


def consult_investor_critic(startup_idea: str, debate_context: str = "") -> str:
    """Consult the Investor Critic to evaluate the investment thesis, moat, and
    defensibility. The Investor Critic will research comparable companies, recent
    exits, and VC sentiment in the space. In debate rounds, pass debate_context
    with other specialists' positions."""
    agent = _make_agent("investor-critic", PROMPTS_DIR / "investor_critic.md", browser=True)
    response = agent.input(_build_prompt(startup_idea, debate_context))
    return _structure_response("Investor Critic", response)


# ── Wrap each specialist as a tool the orchestrator can call ───────────────────

pm_tool       = create_tool_from_function(consult_product_manager)
cfo_tool      = create_tool_from_function(consult_cfo)
cto_tool      = create_tool_from_function(consult_cto)
growth_tool   = create_tool_from_function(consult_growth_lead)
market_tool   = create_tool_from_function(consult_market_researcher)
legal_tool    = create_tool_from_function(consult_legal_reviewer)
investor_tool = create_tool_from_function(consult_investor_critic)

ALL_TOOLS = [pm_tool, cfo_tool, cto_tool, growth_tool, market_tool, legal_tool, investor_tool]
