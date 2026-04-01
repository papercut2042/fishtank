# 🦈 Fish Tank — Startup Pressure Tester

A pixel-art Shark Tank simulator that stress-tests your startup idea using a panel of 7 AI specialists. Submit an idea, watch the sharks debate it in two rounds, and receive a final verdict.

![Fish Tank](https://img.shields.io/badge/stack-FastAPI%20%2B%20React-blue)
![Models](https://img.shields.io/badge/models-Gemini%202.5%20Pro%20%2F%20Flash-orange)

---

## How It Works

1. **Enter your startup idea** through the pixel-art door interface
2. **Round 1** — each specialist independently evaluates the idea
3. **Round 2** — specialists cross-examine each other's positions
4. **Final verdict** — a senior advisor synthesizes the debate into a GO / NO-GO / CONDITIONAL GO decision with confidence score

### The Panel

| Specialist | Focus |
|---|---|
| Kyle (PM) | Product-market fit, MVP scope, retention |
| Mr. Garrison (CFO) | Unit economics, burn rate, path to profitability |
| Stan (CTO) | Technical feasibility, architecture risks |
| Cartman (Growth Lead) | GTM strategy, acquisition channels, viral loops |
| Butters (Market Researcher) | Market size, competitive landscape, timing |
| Randy (Legal) | Regulatory risk, data privacy, IP exposure |
| Mr. Mackey (Investor Critic) | Investment thesis, moat, defensibility |

Each specialist uses web research tools to ground their analysis in real data.

---

## Stack

- **Backend** — FastAPI + Python, streaming results via SSE
- **Frontend** — React + Vite, pixel-art UI (Press Start 2P font)
- **AI** — ConnectOnion SDK with Gemini 2.5 Pro (agents) + Gemini 2.5 Flash (structuring)

---

## Project Structure

```
fishtank/
├── api/
│   ├── main.py          # FastAPI server, SSE streaming
│   ├── run_agents.py    # Orchestrates the two-round debate
│   └── events.py        # Thread-safe SSE event emitter
├── FoundingTeam/
│   ├── specialists.py   # 7 specialist agent definitions
│   ├── models.py        # Pydantic output schemas
│   └── prompts/         # System prompts per specialist
└── ui/
    ├── src/
    │   ├── screens/     # DoorScreen, IntroScreen, DebateScreen
    │   ├── components/  # Character sprites, ReportModal
    │   └── hooks/       # useSSE
    └── index.html
```

---

## Getting Started

### Prerequisites

- Python 3.11+
- Node.js 18+
- A [ConnectOnion](https://openonion.ai) API key

### Setup

```bash
# Clone the repo
git clone https://github.com/your-username/fishtank.git
cd fishtank

# Install Python dependencies
pip install -r requirements.txt

# Install frontend dependencies
cd ui && npm install && cd ..
```

### Running

**Backend** (terminal 1):
```bash
uvicorn api.main:app
```

**Frontend** (terminal 2):
```bash
cd ui
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) and enter through the door.

---

## Output

After the debate completes, a full markdown report is saved to `FoundingTeam/report.md` and displayed in the UI with:

- Round 1 & Round 2 specialist takes
- Risk levels per specialist (LOW / MEDIUM / HIGH / CRITICAL)
- Final verdict with confidence score, top strengths, top risks, and conditions
