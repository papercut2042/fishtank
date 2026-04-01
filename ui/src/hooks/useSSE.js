import { useEffect, useRef } from 'react'

/**
 * Opens an SSE connection to /stream/:sessionId and calls onEvent
 * for every message received. Closes on unmount.
 */
export default function useSSE(sessionId, onEvent) {
  const esRef = useRef(null)

  useEffect(() => {
    if (!sessionId) return

    const es = new EventSource(`http://localhost:8000/stream/${sessionId}`)
    esRef.current = es

    es.onmessage = (e) => {
      try {
        const event = JSON.parse(e.data)
        onEvent(event)
      } catch {}
    }

    es.onerror = () => es.close()

    return () => es.close()
  }, [sessionId])
}
