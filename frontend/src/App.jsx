import React, { useState, useEffect, useRef } from 'react'
import { 
  GraduationCap, BookOpen, FileText, Calendar, Settings as SettingsIcon,
  Send, Sparkles, AlertCircle, CheckCircle2, ChevronRight, User, Terminal
} from 'lucide-react'

// Import custom sub-components for dynamic interactive tools
import ResumeOptimizer from './components/ResumeOptimizer'
import StudyCalendar from './components/StudyCalendar'
import QuizBuilder from './components/QuizBuilder'

// CampusPilot AI High-Fidelity Student Portal Dashboard
// Connects directly to the FastAPI /chat endpoint.

function App() {
  const [activeTab, setActiveTab] = useState('landing') // landing | study_coach | resume_coach | study_planner | settings
  const [subMode, setSubMode] = useState('chat') // chat | tool
  const [sessionId, setSessionId] = useState(null)
  
  // Isolated message history per agent tab for premium UX
  const [messages, setMessages] = useState({
    study_coach: [{ sender: 'agent', text: "Hello! I am your Study Coach Agent. I can explain complex subjects, summarize lecture notes, and suggest active learning strategies. What topic are you studying today?", agentName: 'study_coach' }],
    resume_coach: [{ sender: 'agent', text: "Hi there! I am your Resume Coach Agent. Paste your resume points or ask me how to optimize your experience sections, formatting, and metrics.", agentName: 'resume_coach' }],
    study_planner: [{ sender: 'agent', text: "Welcome! I am your Study Planner Agent. Let me help you structure your daily calendar, prepare for midterms, and allocate study blocks effectively.", agentName: 'study_planner' }]
  })
  
  const [inputValue, setInputValue] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [backendStatus, setBackendStatus] = useState('checking') // checking | online | offline
  
  const chatEndRef = useRef(null)

  // System suggestions based on selected agent mode
  const suggestions = {
    study_coach: [
      "Explain recursion in simple words.",
      "What are the best active recall study methods?",
      "Summarize the differences between SQL and NoSQL databases."
    ],
    resume_coach: [
      "Review my resume's professional experience bullet points.",
      "Give me a list of powerful action verbs for a software intern CV.",
      "How should I structure my personal projects section on a resume?"
    ],
    study_planner: [
      "Create a study schedule for my upcoming calculus midterm.",
      "Give me a weekly study calendar outline for taking 4 classes.",
      "How do I allocate study hours between difficult and easy topics?"
    ]
  }

  // Auto-scroll to the bottom of the chat container
  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages, isLoading])

  // Check connection to the backend on load
  useEffect(() => {
    const checkBackend = async () => {
      try {
        const response = await fetch('/api/health')
        if (response.status === 200) {
          setBackendStatus('online')
        } else {
          setBackendStatus('offline')
        }
      } catch {
        setBackendStatus('offline')
      }
    }
    checkBackend()
  }, [])

  // Switch agent tab and reset specific conversation contexts
  const handleTabChange = (tab) => {
    setActiveTab(tab)
    setSubMode('chat')
    setErrorMsg('')
  }

  // Trigger POST request to the /chat endpoint
  const handleSendMessage = async (customText = '', overrideTab = null) => {
    const targetTab = overrideTab || activeTab
    const textToSend = customText || inputValue
    if (!textToSend.trim() || isLoading) return

    setErrorMsg('')
    
    // Add user message to target tab's conversation thread
    setMessages(prev => ({
      ...prev,
      [targetTab]: [...(prev[targetTab] || []), { sender: 'user', text: textToSend }]
    }))
    
    if (!customText) setInputValue('')
    setIsLoading(true)

    // Build the query. We inject a minor context indicator so the orchestrator routes cleanly
    let contextualMessage = textToSend
    if (targetTab === 'resume_coach') {
      contextualMessage = `[Resume Help] ${textToSend}`
    } else if (targetTab === 'study_planner') {
      contextualMessage = `[Study Scheduling Planner] ${textToSend}`
    } else if (targetTab === 'study_coach') {
      contextualMessage = `[General Study Concept] ${textToSend}`
    }

    try {
      const response = await fetch('/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: contextualMessage, session_id: sessionId })
      })

      if (!response.ok) {
        const errData = await response.json()
        throw new Error(errData.detail || 'Failed to get response from agent.')
      }

      const data = await response.json()
      if (data.session_id) {
        setSessionId(data.session_id)
      }
      
      setMessages(prev => ({
        ...prev,
        [targetTab]: [
          ...(prev[targetTab] || []), 
          { sender: 'agent', text: data.response, agentName: data.agent_used }
        ]
      }))
    } catch (err) {
      setErrorMsg(err.message || 'Server error. Make sure your GOOGLE_API_KEY is configured in the .env file.')
      setMessages(prev => ({
        ...prev,
        [targetTab]: [
          ...(prev[targetTab] || []), 
          { sender: 'agent', text: err.message || 'Error: Could not retrieve response from co-pilot. Please check settings.', isError: true }
        ]
      }))
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#070a13' }}>
      
      {/* SIDEBAR */}
      <aside style={{ width: '280px', padding: '28px 24px', borderRight: '1px solid rgba(255, 255, 255, 0.05)', background: 'rgba(10, 15, 28, 0.6)', backdropFilter: 'blur(10px)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        <div>
          {/* LOGO */}
          <div 
            onClick={() => handleTabChange('landing')}
            style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '40px', cursor: 'pointer' }}
          >
            <div style={{ background: 'linear-gradient(135deg, #a855f7 0%, #06b6d4 100%)', padding: '8px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <GraduationCap size={24} color="#ffffff" />
            </div>
            <div>
              <h2 className="text-gradient" style={{ fontFamily: 'Outfit', fontWeight: 800, fontSize: '20px', letterSpacing: '-0.5px' }}>CampusPilot AI</h2>
              <span style={{ fontSize: '10px', color: '#64748b', textTransform: 'uppercase', letterSpacing: '1px' }}>Capstone Edition</span>
            </div>
          </div>

          {/* NAV LIST */}
          <nav style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <button 
              onClick={() => handleTabChange('study_coach')}
              className={`sidebar-btn ${activeTab === 'study_coach' ? 'active' : ''}`}
            >
              <BookOpen size={18} />
              Study Coach
            </button>
            
            <button 
              onClick={() => handleTabChange('resume_coach')}
              className={`sidebar-btn ${activeTab === 'resume_coach' ? 'active' : ''}`}
            >
              <FileText size={18} />
              Resume Coach
            </button>

            <button 
              onClick={() => handleTabChange('study_planner')}
              className={`sidebar-btn ${activeTab === 'study_planner' ? 'active' : ''}`}
            >
              <Calendar size={18} />
              Study Planner
            </button>

            <button 
              onClick={() => handleTabChange('settings')}
              className={`sidebar-btn ${activeTab === 'settings' ? 'active' : ''}`}
            >
              <SettingsIcon size={18} />
              Settings
            </button>
          </nav>
        </div>

        {/* CONNECTION STATUS */}
        <div style={{ borderTop: '1px solid rgba(255, 255, 255, 0.05)', paddingTop: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ 
            height: '8px', width: '8px', borderRadius: '50%',
            background: backendStatus === 'online' ? '#10b981' : backendStatus === 'offline' ? '#ef4444' : '#eab308',
            boxShadow: backendStatus === 'online' ? '0 0 10px #10b981' : '0 0 10px #ef4444'
          }}></span>
          <span style={{ fontSize: '12px', color: '#64748b', fontFamily: 'Outfit', fontWeight: 500 }}>
            {backendStatus === 'online' ? 'Backend Connection Online' : backendStatus === 'offline' ? 'Backend Offline' : 'Checking Connection...'}
          </span>
        </div>
      </aside>

      {/* MAIN CONTAINER */}
      <main style={{ flexGrow: 1, padding: '40px', overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
        
        {/* TAB 1: LANDING PAGE */}
        {activeTab === 'landing' && (
          <div className="fade-in" style={{ maxWidth: '900px', margin: 'auto', textAlign: 'center', padding: '40px 0' }}>
            <h1 className="text-gradient" style={{ fontFamily: 'Outfit', fontWeight: 900, fontSize: '56px', marginBottom: '16px', letterSpacing: '-1.5px' }}>
              Study Smarter, Plan Faster.
            </h1>
            <p style={{ color: '#94a3b8', fontSize: '18px', maxWidth: '600px', margin: 'auto', marginBottom: '40px', lineHeight: '1.6' }}>
              Your secure academic team powered by Google ADK v2 and Gemini 2.5. Select an advisor to begin optimization.
            </p>

            {/* SELECTION CARDS */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px', marginBottom: '60px' }}>
              
              <div 
                onClick={() => handleTabChange('study_coach')}
                className="glass-panel" 
                style={{ padding: '32px 24px', cursor: 'pointer', textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '16px' }}
              >
                <div style={{ background: 'rgba(168, 85, 247, 0.1)', border: '1px solid rgba(168, 85, 247, 0.2)', width: '48px', height: '48px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#c084fc' }}>
                  <BookOpen size={24} />
                </div>
                <div>
                  <h3 style={{ fontFamily: 'Outfit', fontWeight: 700, fontSize: '18px', marginBottom: '6px' }}>Study Coach</h3>
                  <p style={{ color: '#64748b', fontSize: '13px', lineHeight: '1.5' }}>Explain complex concepts, notes formatting, and active learning guides.</p>
                </div>
                <span style={{ fontSize: '13px', color: '#a855f7', display: 'flex', alignItems: 'center', gap: '4px', fontWeight: 600, marginTop: 'auto' }}>
                  Launch Coach <ChevronRight size={14} />
                </span>
              </div>

              <div 
                onClick={() => handleTabChange('resume_coach')}
                className="glass-panel" 
                style={{ padding: '32px 24px', cursor: 'pointer', textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '16px' }}
              >
                <div style={{ background: 'rgba(6, 182, 212, 0.1)', border: '1px solid rgba(6, 182, 212, 0.2)', width: '48px', height: '48px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#22d3ee' }}>
                  <FileText size={24} />
                </div>
                <div>
                  <h3 style={{ fontFamily: 'Outfit', fontWeight: 700, fontSize: '18px', marginBottom: '6px' }}>Resume Coach</h3>
                  <p style={{ color: '#64748b', fontSize: '13px', lineHeight: '1.5' }}>Upload or paste resumes for formatting feedback and mock questions.</p>
                </div>
                <span style={{ fontSize: '13px', color: '#06b6d4', display: 'flex', alignItems: 'center', gap: '4px', fontWeight: 600, marginTop: 'auto' }}>
                  Launch Coach <ChevronRight size={14} />
                </span>
              </div>

              <div 
                onClick={() => handleTabChange('study_planner')}
                className="glass-panel" 
                style={{ padding: '32px 24px', cursor: 'pointer', textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '16px' }}
              >
                <div style={{ background: 'rgba(236, 72, 153, 0.1)', border: '1px solid rgba(236, 72, 153, 0.2)', width: '48px', height: '48px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#f472b6' }}>
                  <Calendar size={24} />
                </div>
                <div>
                  <h3 style={{ fontFamily: 'Outfit', fontWeight: 700, fontSize: '18px', marginBottom: '6px' }}>Study Planner</h3>
                  <p style={{ color: '#64748b', fontSize: '13px', lineHeight: '1.5' }}>Generate calendars, allocate study blocks, and balance exam timings.</p>
                </div>
                <span style={{ fontSize: '13px', color: '#ec4899', display: 'flex', alignItems: 'center', gap: '4px', fontWeight: 600, marginTop: 'auto' }}>
                  Launch Planner <ChevronRight size={14} />
                </span>
              </div>

            </div>
          </div>
        )}

        {/* TAB 2, 3, 4: ACTIVE CHAT TERMINALS */}
        {['study_coach', 'resume_coach', 'study_planner'].includes(activeTab) && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', height: '100%' }}>
            
            {/* SUB-MODE SELECTION TOGGLE */}
            <div style={{ display: 'flex', gap: '16px', borderBottom: '1px solid rgba(255, 255, 255, 0.05)', paddingBottom: '12px', marginBottom: '10px' }}>
              <button 
                onClick={() => setSubMode('chat')}
                style={{
                  background: 'none', border: 'none', color: subMode === 'chat' ? '#ffffff' : '#64748b',
                  fontSize: '15px', fontFamily: 'Outfit', fontWeight: 600, cursor: 'pointer',
                  borderBottom: subMode === 'chat' ? '2px solid #a855f7' : '2px solid transparent',
                  paddingBottom: '8px', paddingRight: '12px', paddingLeft: '12px', transition: 'all 0.2s'
                }}
              >
                Chat Assistant
              </button>
              <button 
                onClick={() => setSubMode('tool')}
                style={{
                  background: 'none', border: 'none', color: subMode === 'tool' ? '#ffffff' : '#64748b',
                  fontSize: '15px', fontFamily: 'Outfit', fontWeight: 600, cursor: 'pointer',
                  borderBottom: subMode === 'tool' ? '2px solid #06b6d4' : '2px solid transparent',
                  paddingBottom: '8px', paddingRight: '12px', paddingLeft: '12px', transition: 'all 0.2s'
                }}
              >
                {activeTab === 'study_coach' ? 'Quiz Generator' : activeTab === 'resume_coach' ? 'Resume Scan' : 'Study Calendar'}
              </button>
            </div>

            {subMode === 'tool' ? (
              <div className="fade-in">
                {activeTab === 'study_coach' && (
                  <QuizBuilder 
                    onGenerate={(material) => handleSendMessage(material, 'study_coach')} 
                    responseText={messages['study_coach'] && messages['study_coach'][messages['study_coach'].length - 1]?.sender === 'agent' && messages['study_coach'].length > 1 ? messages['study_coach'][messages['study_coach'].length - 1].text : ''}
                    isLoading={isLoading}
                  />
                )}
                {activeTab === 'resume_coach' && (
                  <ResumeOptimizer 
                    onOptimize={(resume, job) => handleSendMessage(`Optimize Resume.\nResume: ${resume}\n\nJob Description: ${job}`, 'resume_coach')} 
                    responseText={messages['resume_coach'] && messages['resume_coach'][messages['resume_coach'].length - 1]?.sender === 'agent' && messages['resume_coach'].length > 1 ? messages['resume_coach'][messages['resume_coach'].length - 1].text : ''}
                    isLoading={isLoading}
                  />
                )}
                {activeTab === 'study_planner' && (
                  <StudyCalendar 
                    onSchedule={(details) => handleSendMessage(`Schedule Study Plan:\n${details}`, 'study_planner')} 
                    responseText={messages['study_planner'] && messages['study_planner'][messages['study_planner'].length - 1]?.sender === 'agent' && messages['study_planner'].length > 1 ? messages['study_planner'][messages['study_planner'].length - 1].text : ''}
                    isLoading={isLoading}
                  />
                )}
              </div>
            ) : (
              <div className="fade-in" style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '30px', height: '100%' }}>
                
                {/* CHAT CONTAINER */}
                <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', padding: '24px', height: '75vh' }}>
                  
                  {/* CHAT STREAM AREA */}
                  <div style={{ flexGrow: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '16px', paddingRight: '8px', marginBottom: '20px' }}>
                    {(messages[activeTab] || []).map((msg, idx) => (
                      <div 
                        key={idx}
                        style={{
                          alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start',
                          maxWidth: '75%',
                          animation: 'fadeIn 0.3s ease forwards'
                        }}
                      >
                        {/* Message metadata details */}
                        <div style={{ 
                          fontSize: '11px', 
                          color: '#64748b', 
                          marginBottom: '4px', 
                          textAlign: msg.sender === 'user' ? 'right' : 'left',
                          fontFamily: 'Outfit',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px',
                          justifyContent: msg.sender === 'user' ? 'flex-end' : 'flex-start'
                        }}>
                          {msg.sender === 'user' ? (
                            <>Student <User size={10} /></>
                          ) : (
                            <>
                              <Sparkles size={10} color="#a855f7" /> 
                              {msg.agentName === 'study_coach' ? 'Study Coach' : msg.agentName === 'resume_coach' ? 'Resume Coach' : msg.agentName === 'study_planner' ? 'Study Planner' : 'Assistant'}
                            </>
                          )}
                        </div>
                        
                        {/* Chat Bubble box */}
                        <div style={{
                          background: msg.sender === 'user' ? 'rgba(168, 85, 247, 0.15)' : 'rgba(255, 255, 255, 0.03)',
                          border: msg.sender === 'user' ? '1px solid rgba(168, 85, 247, 0.25)' : msg.isError ? '1px solid rgba(239, 68, 68, 0.2)' : '1px solid rgba(255, 255, 255, 0.05)',
                          padding: '14px 18px',
                          borderRadius: msg.sender === 'user' ? '18px 18px 2px 18px' : '18px 18px 18px 2px',
                          fontSize: '14.5px',
                          lineHeight: '1.6',
                          color: msg.isError ? '#fca5a5' : '#f1f5f9',
                          whiteSpace: 'pre-line'
                        }}>
                          {msg.text}
                        </div>
                      </div>
                    ))}

                    {/* Gemini Thinking indicator dots */}
                    {isLoading && (
                      <div style={{ alignSelf: 'flex-start', maxWidth: '75%', animation: 'fadeIn 0.3s ease forwards' }}>
                        <div style={{ fontSize: '11px', color: '#64748b', marginBottom: '4px', fontFamily: 'Outfit', display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <Sparkles size={10} color="#38bdf8" /> Routing...
                        </div>
                        <div style={{ background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.05)', padding: '14px 18px', borderRadius: '18px 18px 18px 2px' }}>
                          <div className="typing-dots">
                            <span></span>
                            <span></span>
                            <span></span>
                          </div>
                        </div>
                      </div>
                    )}
                    
                    {/* Scroll Target */}
                    <div ref={chatEndRef} />
                  </div>

                  {/* ERROR NOTIFIER */}
                  {errorMsg && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', borderRadius: '10px', marginBottom: '16px', color: '#fca5a5', fontSize: '13px' }}>
                      <AlertCircle size={16} />
                      <span>{errorMsg}</span>
                    </div>
                  )}

                  {/* INPUT BAR */}
                  <div style={{ display: 'flex', gap: '12px' }}>
                    <input 
                      type="text"
                      value={inputValue}
                      onChange={(e) => setInputValue(e.target.value)}
                      placeholder="Ask a question or request tips..."
                      disabled={isLoading}
                      style={{
                        flexGrow: 1, padding: '14px 18px', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.08)',
                        background: 'rgba(7, 10, 19, 0.8)', color: '#ffffff', fontFamily: 'Inter', outline: 'none', fontSize: '14px',
                        transition: 'border-color 0.2s'
                      }}
                      onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                    />
                    <button 
                      onClick={() => handleSendMessage()}
                      disabled={isLoading || !inputValue.trim()}
                      className="btn-premium"
                    >
                      <Send size={16} />
                      Send
                    </button>
                  </div>

                </div>

                {/* SIDEBAR SUGGESTIONS PANEL */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  
                  <div className="glass-panel" style={{ padding: '24px' }}>
                    <h4 style={{ fontFamily: 'Outfit', fontWeight: 600, fontSize: '15px', marginBottom: '16px', color: '#ffffff', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Sparkles size={16} color="#a855f7" />
                      Try Prompt Suggestions
                    </h4>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      {suggestions[activeTab]?.map((sug, i) => (
                        <button
                          key={i}
                          onClick={() => handleSendMessage(sug)}
                          disabled={isLoading}
                          style={{
                            padding: '12px 14px', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.04)',
                            background: 'rgba(255,255,255,0.01)', color: '#94a3b8', fontSize: '13px', cursor: 'pointer',
                            textAlign: 'left', lineHeight: '1.4', fontFamily: 'Inter', transition: 'all 0.2s'
                          }}
                          onMouseOver={(e) => {
                            e.currentTarget.style.borderColor = 'rgba(168,85,247,0.2)';
                            e.currentTarget.style.color = '#ffffff';
                          }}
                          onMouseOut={(e) => {
                            e.currentTarget.style.borderColor = 'rgba(255,255,255,0.04)';
                            e.currentTarget.style.color = '#94a3b8';
                          }}
                        >
                          {sug}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* ACTIVE AGENT CAPABILITIES LIST */}
                  <div className="glass-panel" style={{ padding: '24px' }}>
                    <h4 style={{ fontFamily: 'Outfit', fontWeight: 600, fontSize: '15px', marginBottom: '12px' }}>Active Capabilities</h4>
                    <ul style={{ paddingLeft: '16px', fontSize: '13px', color: '#94a3b8', display: 'flex', flexDirection: 'column', gap: '8px', lineHeight: '1.5' }}>
                      <li>Automatic routing check via Orchestrator</li>
                      <li>Contextual memory & state variable logs</li>
                      <li>PII Redaction & Injection security guards</li>
                      <li>Gemini 2.5 Flash rapid response</li>
                    </ul>
                  </div>

                </div>

              </div>
            )}

          </div>
        )}

        {/* TAB 5: SETTINGS */}
        {activeTab === 'settings' && (
          <div className="fade-in" style={{ maxWidth: '640px', margin: 'auto', width: '100%' }}>
            <div className="glass-panel" style={{ padding: '40px' }}>
              <h2 style={{ fontFamily: 'Outfit', fontWeight: 700, marginBottom: '24px' }}>Dashboard Configuration</h2>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                
                <div style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '16px' }}>
                  <label style={{ fontSize: '14px', color: '#94a3b8', display: 'block', marginBottom: '6px', fontFamily: 'Outfit', fontWeight: 600 }}>Active Gemini Model</label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <Terminal size={16} color="#06b6d4" />
                    <span style={{ fontSize: '14.5px', fontFamily: 'monospace', color: '#22d3ee' }}>gemini-2.5-flash-lite</span>
                  </div>
                </div>

                <div style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '16px' }}>
                  <label style={{ fontSize: '14px', color: '#94a3b8', display: 'block', marginBottom: '6px', fontFamily: 'Outfit', fontWeight: 600 }}>Agent Framework Core</label>
                  <span style={{ fontSize: '14px', color: '#ffffff' }}>Google Agent Development Kit (ADK v2)</span>
                </div>

                <div>
                  <label style={{ fontSize: '14px', color: '#94a3b8', display: 'block', marginBottom: '12px', fontFamily: 'Outfit', fontWeight: 600 }}>Security Guards status</label>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#10b981' }}>
                      <CheckCircle2 size={16} />
                      <span>PII Redaction (regex filter) enabled</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#10b981' }}>
                      <CheckCircle2 size={16} />
                      <span>Prompt Injection Guard active</span>
                    </div>
                  </div>
                </div>

              </div>
            </div>
          </div>
        )}

      </main>

    </div>
  )
}

export default App
