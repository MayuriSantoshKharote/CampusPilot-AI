import React, { useState } from 'react'

// Chat interface panel connecting to the backend Orchestrator Agent.
// Do NOT implement active business logic.

function ChatPanel() {
  const [messages, setMessages] = useState([
    { sender: 'agent', text: 'Hello! I am CampusPilot Orchestrator. How can I help you study, plan your schedule, or optimize your resume today?' }
  ])
  const [inputVal, setInputVal] = useState('')

  const handleSend = () => {
    if (!inputVal.trim()) return
    setMessages(prev => [
      ...prev,
      { sender: 'user', text: inputVal },
      { sender: 'agent', text: `[Placeholder Response]: Routing query: "${inputVal}" through Security Checkpoint to appropriate sub-agent...` }
    ])
    setInputVal('')
  }

  return (
    <div className="glass-panel" style={{ height: '80vh', display: 'flex', flexDirection: 'column', padding: '24px' }}>
      
      {/* HEADER SECTION */}
      <div style={{ marginBottom: '20px', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', paddingBottom: '12px' }}>
        <h3 style={{ fontFamily: 'Outfit', fontWeight: 600 }}>Co-Pilot Multi-Agent Terminal</h3>
        <span style={{ fontSize: '12px', color: '#38bdf8', display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ height: '8px', width: '8px', background: '#38bdf8', borderRadius: '50%' }}></span>
          System ready | Gemini 2.5 Active
        </span>
      </div>

      {/* MESSAGE STREAM */}
      <div style={{ flexGrow: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '20px' }}>
        {messages.map((msg, index) => (
          <div 
            key={index}
            style={{
              alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start',
              background: msg.sender === 'user' ? 'rgba(168, 85, 247, 0.2)' : 'rgba(255, 255, 255, 0.04)',
              border: msg.sender === 'user' ? '1px solid rgba(168, 85, 247, 0.3)' : '1px solid rgba(255, 255, 255, 0.05)',
              padding: '12px 16px',
              borderRadius: '16px',
              maxWidth: '70%',
              fontSize: '14px',
              color: '#f8fafc'
            }}
          >
            {msg.text}
          </div>
        ))}
      </div>

      {/* INPUT CONTROLS */}
      <div style={{ display: 'flex', gap: '12px' }}>
        <input 
          type="text" 
          value={inputVal}
          onChange={(e) => setInputVal(e.target.value)}
          placeholder="Ask anything or upload study docs..."
          style={{
            flexGrow: 1, padding: '12px 16px', borderRadius: '10px', border: '1px solid rgba(255, 255, 255, 0.1)',
            background: 'rgba(9, 13, 22, 0.8)', color: '#ffffff', fontFamily: 'Inter', outline: 'none'
          }}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
        />
        <button onClick={handleSend} className="btn-premium">Send</button>
      </div>

    </div>
  )
}

export default ChatPanel
