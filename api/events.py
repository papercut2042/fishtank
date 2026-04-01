"""
Global event emitter. specialists.py calls emit() to push real-time
events to the frontend via the SSE queue.
"""
import asyncio

_session_id = None
_queue: asyncio.Queue | None = None
_loop: asyncio.AbstractEventLoop | None = None


def init_session(session_id: str, queue: asyncio.Queue, loop: asyncio.AbstractEventLoop):
    global _session_id, _queue, _loop
    _session_id = session_id
    _queue = queue
    _loop = loop


def clear_session():
    global _session_id, _queue, _loop
    _session_id = None
    _queue = None
    _loop = None


def emit(event: dict):
    if _queue and _loop:
        asyncio.run_coroutine_threadsafe(_queue.put(event), _loop)
