import { useState } from 'react'
import DoorScreen from './screens/DoorScreen'
import IntroScreen from './screens/IntroScreen'
import DebateScreen from './screens/DebateScreen'

// screen: 'door' | 'intro' | 'debate'
export default function App() {
  const [screen, setScreen] = useState('door')
  const [idea, setIdea] = useState('')
  const [sessionId, setSessionId] = useState(null)

  const handleEnterDoor = () => setScreen('intro')

  const handleSubmitIdea = async (submittedIdea) => {
    setIdea(submittedIdea)
    const res = await fetch('http://localhost:8000/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idea: submittedIdea }),
    })
    const { session_id } = await res.json()
    setSessionId(session_id)
    setScreen('debate')
  }

  const handleRestart = () => {
    setScreen('door')
    setIdea('')
    setSessionId(null)
  }

  return (
    <>
      {screen === 'door'  && <DoorScreen onEnter={handleEnterDoor} />}
      {screen === 'intro' && <IntroScreen onSubmit={handleSubmitIdea} />}
      {screen === 'debate' && (
        <DebateScreen
          idea={idea}
          sessionId={sessionId}
          onRestart={handleRestart}
        />
      )}
    </>
  )
}
