import sys
import json
import asyncio
import uuid
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel

# So we can import from FoundingTeam/
sys.path.insert(0, str(Path(__file__).parent.parent / "FoundingTeam"))

from api import events as ev
from api.run_agents import run_pressure_test

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

executor = ThreadPoolExecutor(max_workers=1)
session_queues: dict[str, asyncio.Queue] = {}


class IdeaRequest(BaseModel):
    idea: str


@app.post("/analyze")
async def analyze(body: IdeaRequest):
    session_id = str(uuid.uuid4())
    queue = asyncio.Queue()
    session_queues[session_id] = queue

    loop = asyncio.get_event_loop()

    def run():
        ev.init_session(session_id, queue, loop)
        run_pressure_test(body.idea)
        ev.clear_session()

    executor.submit(run)
    return {"session_id": session_id}


@app.get("/stream/{session_id}")
async def stream(session_id: str):
    queue = session_queues.get(session_id)
    if not queue:
        return {"error": "Session not found"}

    async def generate():
        while True:
            event = await queue.get()
            yield f"data: {json.dumps(event)}\n\n"
            if event.get("type") == "complete":
                break
        session_queues.pop(session_id, None)

    return StreamingResponse(generate(), media_type="text/event-stream")
