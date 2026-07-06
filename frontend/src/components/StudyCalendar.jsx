import React, { useState } from 'react'
import { Calendar as CalendarIcon, UserCheck, RefreshCw, BookOpen } from 'lucide-react'

// Scheduler interface with HITL (Human-in-the-loop) verification flows
// Do NOT implement business logic.

function StudyCalendar({ onSchedule, responseText, isLoading }) {
  const [plannerDetails, setPlannerDetails] = useState('')

  const handleGenerate = () => {
    if (!plannerDetails.trim()) return
    onSchedule(plannerDetails)
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
      
      {/* EXPLANATORY HEADER CARD */}
      <div className="glass-panel" style={{ padding: '30px' }}>
        <h2 style={{ fontFamily: 'Outfit', marginBottom: '10px' }} className="text-gradient">Academic Study Planner</h2>
        <p style={{ color: '#94a3b8', fontSize: '15px' }}>
          Schedule study hours dynamically based on homework deadlines, exam dates, and student preferences. Runs in Human-in-the-Loop approval mode.
        </p>
      </div>

      {/* INPUT DETAILS BLOCK */}
      <div className="glass-panel" style={{ padding: '24px' }}>
        <h3 style={{ fontFamily: 'Outfit', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <BookOpen size={20} color="#a855f7" />
          Specify Deadlines & Preferences
        </h3>
        <textarea 
          placeholder="Specify your exams (e.g. Calculus midterm on Friday), classes, and daily study hour preferences..."
          value={plannerDetails}
          onChange={(e) => setPlannerDetails(e.target.value)}
          style={{
            width: '100%', height: '100px', padding: '12px', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.08)',
            background: 'rgba(9, 13, 22, 0.6)', color: '#ffffff', outline: 'none', resize: 'none', fontFamily: 'Inter'
          }}
        />
        <button 
          onClick={handleGenerate}
          disabled={isLoading || !plannerDetails.trim()}
          className="btn-premium" 
          style={{ width: '100%', marginTop: '16px' }}
        >
          {isLoading ? 'Drafting Schedule...' : 'Draft Weekly Plan'}
        </button>
      </div>

      {/* HUMAN IN THE LOOP DRAFT ALERTS */}
      {responseText && (
        <div className="glass-panel" style={{ padding: '20px', border: '1px solid rgba(234, 179, 8, 0.3)', background: 'rgba(234, 179, 8, 0.04)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h4 style={{ fontFamily: 'Outfit', color: '#eab308', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <UserCheck size={18} />
              Human Review Required
            </h4>
            <p style={{ fontSize: '13px', color: '#94a3b8', marginTop: '4px' }}>
              Verify the proposed study schedule. You can request changes or export directly to calendar files.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '12px' }}>
            <button 
              onClick={handleGenerate}
              disabled={isLoading}
              style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.1)', color: '#ffffff', padding: '8px 16px', borderRadius: '8px', cursor: 'pointer', fontFamily: 'Inter', display: 'flex', alignItems: 'center', gap: '6px' }}
            >
              <RefreshCw size={14} />
              Re-generate
            </button>
            <button className="btn-premium" style={{ background: '#eab308', color: '#090d16', boxShadow: 'none', padding: '8px 16px', borderRadius: '8px' }}>
              Approve & Export (.ics)
            </button>
          </div>
        </div>
      )}

      {/* CALENDAR WEEK VIEW GRID */}
      <div className="glass-panel" style={{ padding: '24px' }}>
        <h3 style={{ fontFamily: 'Outfit', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <CalendarIcon size={20} color="#a855f7" />
          Weekly Study Plan
        </h3>
        
        {responseText ? (
          <div style={{ 
            padding: '20px', 
            background: 'rgba(255, 255, 255, 0.02)', 
            borderRadius: '12px', 
            border: '1px solid rgba(255, 255, 255, 0.08)', 
            color: '#f1f5f9', 
            fontSize: '14px', 
            whiteSpace: 'pre-line',
            maxHeight: '400px',
            overflowY: 'auto'
          }}>
            {responseText}
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '12px', minHeight: '150px' }}>
            {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((day) => (
              <div key={day} style={{ border: '1px solid rgba(255, 255, 255, 0.04)', background: 'rgba(255, 255, 255, 0.01)', borderRadius: '8px', padding: '12px', minHeight: '130px' }}>
                <span style={{ fontSize: '13px', fontWeight: '600', color: '#94a3b8' }}>{day}</span>
                <div style={{ marginTop: '12px', border: '1px dashed rgba(255,255,255,0.06)', borderRadius: '6px', height: '60%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b', fontSize: '11px', textAlign: 'center' }}>
                  *No slot*
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  )
}

export default StudyCalendar
