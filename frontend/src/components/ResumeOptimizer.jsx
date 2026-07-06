import React, { useState } from 'react'
import { FileText, Target } from 'lucide-react'

// Resume Agent & Career Coach UI views
// Do NOT implement business logic.

function ResumeOptimizer({ onOptimize, responseText, isLoading }) {
  const [resumeText, setResumeText] = useState('')
  const [jobDescription, setJobDescription] = useState('')

  const handleScan = () => {
    if (!resumeText.trim() || !jobDescription.trim()) return
    onOptimize(resumeText, jobDescription)
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
      
      {/* HEADER SUMMARY CARD */}
      <div className="glass-panel" style={{ padding: '30px' }}>
        <h2 style={{ fontFamily: 'Outfit', marginBottom: '10px' }} className="text-gradient">Career Hub & Resume Coach</h2>
        <p style={{ color: '#94a3b8', fontSize: '15px' }}>
          Evaluate resumes against internship and full-time job openings to extract structure feedback, match percentages, and study guides.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px' }}>
        
        {/* INPUT PANELS */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="glass-panel" style={{ padding: '24px' }}>
            <h3 style={{ fontFamily: 'Outfit', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <FileText size={18} color="#a855f7" />
              1. Paste Resume Contents
            </h3>
            <textarea 
              placeholder="Paste your resume text here..."
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
              style={{
                width: '100%', height: '180px', padding: '12px', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.08)',
                background: 'rgba(9, 13, 22, 0.6)', color: '#ffffff', outline: 'none', resize: 'none', fontFamily: 'Inter'
              }}
            />
          </div>

          <div className="glass-panel" style={{ padding: '24px' }}>
            <h3 style={{ fontFamily: 'Outfit', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Target size={18} color="#06b6d4" />
              2. Target Job Description
            </h3>
            <textarea 
              placeholder="Paste job posting details here..."
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              style={{
                width: '100%', height: '180px', padding: '12px', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.08)',
                background: 'rgba(9, 13, 22, 0.6)', color: '#ffffff', outline: 'none', resize: 'none', fontFamily: 'Inter'
              }}
            />
            <button 
              onClick={handleScan}
              disabled={isLoading || !resumeText.trim() || !jobDescription.trim()}
              className="btn-premium" 
              style={{ width: '100%', marginTop: '16px' }}
            >
              {isLoading ? 'Scanning...' : 'Run Optimization Scan'}
            </button>
          </div>
        </div>

        {/* FEEDBACK COLUMN */}
        <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ fontFamily: 'Outfit', marginBottom: '20px' }}>Analysis Results</h3>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
            <div style={{ height: '70px', width: '70px', borderRadius: '50%', background: 'rgba(168, 85, 247, 0.1)', border: '2px solid #a855f7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ fontSize: '18px', fontWeight: 'bold' }}>{responseText ? '85%' : '--%'}</span>
            </div>
            <div>
              <h4 style={{ fontFamily: 'Outfit' }}>Job Fit Score</h4>
              <p style={{ color: '#64748b', fontSize: '13px' }}>{responseText ? 'Optimized Fit Analysis' : 'Upload resume and target job details to view scoring metrics'}</p>
            </div>
          </div>

          <div style={{ 
            flexGrow: 1, 
            border: responseText ? '1px solid rgba(255, 255, 255, 0.08)' : '1px dashed rgba(255, 255, 255, 0.08)', 
            borderRadius: '12px', 
            display: 'flex', 
            alignItems: responseText ? 'flex-start' : 'center', 
            justifyContent: responseText ? 'flex-start' : 'center', 
            color: responseText ? '#f1f5f9' : '#64748b', 
            fontSize: '14px', 
            textAlign: responseText ? 'left' : 'center', 
            padding: '20px',
            overflowY: 'auto',
            maxHeight: '400px',
            whiteSpace: 'pre-line'
          }}>
            {responseText || "*Resume critiques and tailored mock questions will be rendered here by the Career Coach Agent*"}
          </div>
        </div>

      </div>

    </div>
  )
}

export default ResumeOptimizer
