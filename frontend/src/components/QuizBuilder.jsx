import React, { useState } from 'react'
import { Award, BookOpen, Layers } from 'lucide-react'

// Interface for Quiz Generator Agent
// Do NOT implement business logic.

function QuizBuilder({ onGenerate, responseText, isLoading }) {
  const [studyMaterial, setStudyMaterial] = useState('')

  const handleGenerate = () => {
    if (!studyMaterial.trim()) return
    onGenerate(studyMaterial)
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
      
      {/* SECTION CARD */}
      <div className="glass-panel" style={{ padding: '30px' }}>
        <h2 style={{ fontFamily: 'Outfit', marginBottom: '10px' }} className="text-gradient">Study Desk & Quiz Generator</h2>
        <p style={{ color: '#94a3b8', fontSize: '15px' }}>
          Upload syllabus files or paste lecture notes below to automatically compile study summaries and customized practice quizzes.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '30px' }}>
        
        {/* LECTURE NOTES SOURCE BLOCK */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h3 style={{ fontFamily: 'Outfit', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <BookOpen size={20} color="#a855f7" />
            Paste Study Material
          </h3>
          <textarea 
            placeholder="Paste syllabus, textbook chapters, or transcript logs here..."
            value={studyMaterial}
            onChange={(e) => setStudyMaterial(e.target.value)}
            style={{
              width: '100%', height: '260px', padding: '16px', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.08)',
              background: 'rgba(9, 13, 22, 0.6)', color: '#ffffff', outline: 'none', resize: 'none', marginBottom: '20px', fontFamily: 'Inter'
            }}
          />
          <button 
            onClick={handleGenerate}
            disabled={isLoading || !studyMaterial.trim()}
            className="btn-premium" 
            style={{ width: '100%' }}
          >
            {isLoading ? 'Generating...' : 'Generate Summary & Quiz'}
          </button>
        </div>

        {/* QUIZ INTERACTIVE VIEW (PLACEHOLDER) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          <div className="glass-panel" style={{ padding: '20px', flexGrow: 1, maxHeight: '200px', overflowY: 'auto' }}>
            <h4 style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px', fontFamily: 'Outfit' }}>
              <Layers size={18} color="#06b6d4" />
              Study Summary
            </h4>
            <div style={{ padding: '12px', background: 'rgba(255, 255, 255, 0.02)', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.04)', fontSize: '13px', color: responseText ? '#f1f5f9' : '#94a3b8', whiteSpace: 'pre-line' }}>
              {responseText ? "Summary generated successfully. See the quiz below." : "*Summary placeholders will be populated by the Study Specialist Agent*"}
            </div>
          </div>

          <div className="glass-panel" style={{ padding: '20px', flexGrow: 1, overflowY: 'auto' }}>
            <h4 style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px', fontFamily: 'Outfit' }}>
              <Award size={18} color="#eab308" />
              Practice Quiz Questions
            </h4>
            <div style={{ padding: '12px', background: 'rgba(255, 255, 255, 0.02)', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.04)', fontSize: '13px', color: responseText ? '#f1f5f9' : '#94a3b8', whiteSpace: 'pre-line' }}>
              {responseText || "*Interactive quiz components will be compiled by the Quiz Generator Agent*"}
            </div>
          </div>

        </div>

      </div>

    </div>
  )
}

export default QuizBuilder
