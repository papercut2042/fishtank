from pydantic import BaseModel

class SpecialistTake(BaseModel):
    role: str
    key_strengths: list[str]
    key_concerns: list[str]
    risk_level: str          # "LOW", "MEDIUM", "HIGH", "CRITICAL"
    challenge_to_others: str  # what this specialist would push back on in debate
    summary: str


class FinalVerdict(BaseModel):
    decision: str            # "GO", "NO-GO", "CONDITIONAL GO"
    confidence: int          # 0-100
    top_strengths: list[str]
    top_risks: list[str]
    conditions: list[str]    # only relevant if decision is "CONDITIONAL GO"
    reasoning: str           # 2-3 paragraph synthesis
