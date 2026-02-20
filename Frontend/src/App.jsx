import { useState, useEffect } from 'react'
import "prismjs/themes/prism-tomorrow.css"
import prism from "prismjs"
import Markdown from "react-markdown"
import rehypeHighlight from 'rehype-highlight'
import 'highlight.js/styles/github-dark.css'
import { Code2, Send, Loader2, Sparkles, RefreshCw, Terminal, AlertTriangle, CheckCircle2, ShieldAlert, Zap, Copy, Check } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

function App() {
  const [code, setCode] = useState(`function sum(a, b) {\n  return a + b\n}`)
  const [review, setReview] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (review) {
      // Delay a bit to ensure DOM elements are rendered
      setTimeout(() => {
        prism.highlightAll();
      }, 100);
    }
  }, [review])

  const parseReview = (data) => {
    try {
      const cleanData = data.replace(/```json\n?|\n?```/g, '').trim();
      return JSON.parse(cleanData);
    } catch (e) {
      return null;
    }
  }

  async function reviewCode() {
    if (!code.trim()) return

    setLoading(true)
    setError(null)
    setReview(null)

    try {
      const response = await fetch("http://localhost:3000/ai/get-review", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ code })
      })

      if (!response.ok) {
        throw new Error("Failed to get review from server")
      }

      const data = await response.text()
      setReview(data)
    } catch (err) {
      setError(err.message || "Something went wrong")
    } finally {
      setLoading(false)
    }
  }

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const parsedData = review ? parseReview(review) : null;

  const getScoreClass = (score) => {
    if (score >= 8) return 'score-high';
    if (score >= 5) return 'score-medium';
    return 'score-low';
  }

  const getLevelClass = (level) => {
    const l = (level || '').toLowerCase();
    if (l.includes('high')) return 'level-high';
    if (l.includes('med')) return 'level-medium';
    return 'level-low';
  }

  const getCategoryIcon = (category) => {
    const c = (category || '').toLowerCase();
    if (c.includes('security')) return <ShieldAlert size={16} />;
    if (c.includes('perf')) return <Zap size={16} />;
    return <AlertTriangle size={16} />;
  }

  return (
    <div className="app-container">
      <header>
        <div className="logo">
          <Code2 size={28} />
          <span>CodeReview.AI</span>
        </div>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>AI-Powered Analysis</span>
        </div>
      </header>

      <main>
        <motion.section
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="editor-section"
        >
          <div className="section-header">
            <div className="section-title">
              <Terminal size={14} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
              Source Code
            </div>
            <button
              onClick={() => setCode('')}
              style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
              title="Clear Editor"
            >
              <RefreshCw size={14} />
            </button>
          </div>
          <div className="code-editor-container">
            <textarea
              className="code-input"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Paste your code here..."
              spellCheck="false"
            />
            <button
              className="btn-review"
              onClick={reviewCode}
              disabled={loading || !code.trim()}
            >
              {loading ? <Loader2 className="animate-spin" size={20} /> : <Send size={20} />}
              <span>{loading ? 'Analyzing...' : 'Review Code'}</span>
            </button>
          </div>
        </motion.section>

        <motion.section
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="review-section"
        >
          <div className="section-header">
            <div className="section-title">
              <Sparkles size={14} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
              AI Insights
            </div>
          </div>
          <div className="review-content">
            <AnimatePresence mode="wait">
              {error && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  style={{ color: 'var(--error)', padding: '1rem', background: 'rgba(239, 68, 68, 0.1)', borderRadius: '0.5rem' }}
                >
                  {error}
                </motion.div>
              )}

              {loading && !review && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  style={{ color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: '1rem' }}
                >
                  <Loader2 className="animate-spin" size={40} />
                  <p className="loading-dots">Analyzing code patterns</p>
                </motion.div>
              )}

              {parsedData ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  key="dashboard-view"
                >
                  <div className="score-section">
                    <div className={`score-badge ${getScoreClass(parsedData.score)}`}>
                      {parsedData.score}
                    </div>
                    <div>
                      <h3 style={{ margin: 0, color: 'var(--text-main)', fontSize: '1.2rem', fontWeight: 700 }}>Overall Quality Score</h3>
                      <p style={{ margin: '4px 0 0', color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.4 }}>{parsedData.summary}</p>
                    </div>
                  </div>

                  <h4 style={{ color: 'var(--text-muted)', textTransform: 'uppercase', fontSize: '0.7rem', letterSpacing: '0.1em', marginBottom: '1.25rem', fontWeight: 700 }}>Identified Issues</h4>

                  {parsedData.issues && parsedData.issues.length > 0 ? (
                    parsedData.issues.map((issue, index) => (
                      <div key={index} className="issue-card">
                        <div className="issue-title">
                          <span style={{ color: 'var(--accent-secondary)' }}>{getCategoryIcon(issue.category)}</span>
                          <span style={{ fontSize: '0.85rem' }}>{issue.category}</span>
                          <span className={`issue-label ${getLevelClass(issue.level)}`}>{issue.level}</span>
                        </div>
                        <p style={{ fontSize: '0.9rem', marginBottom: '1rem', color: '#d1d5db' }}>{issue.description}</p>

                        {issue.code_snippet && (
                          <div className="code-block-wrapper">
                            <pre className="language-javascript" style={{ margin: 0, background: 'transparent', padding: '0.75rem' }}>
                              <code className="language-javascript">{issue.code_snippet}</code>
                            </pre>
                          </div>
                        )}

                        <div className="issue-solution">
                          <div style={{ display: 'flex', gap: '8px', color: 'var(--text-main)' }}>
                            <CheckCircle2 size={16} style={{ flexShrink: 0, marginTop: '2px', color: 'var(--success)' }} />
                            <span><strong>Solution:</strong> {issue.solution}</span>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div style={{ padding: '2rem', textAlign: 'center', background: 'rgba(16, 185, 129, 0.05)', borderRadius: '1rem', border: '1px dashed var(--success)' }}>
                      <CheckCircle2 size={40} style={{ color: 'var(--success)', marginBottom: '1rem' }} />
                      <p style={{ color: 'var(--success)', fontWeight: 600 }}>No major issues found! Your code is looking great.</p>
                    </div>
                  )}

                  {parsedData.corrected_code && (
                    <div className="corrected-code-box">
                      <div className="corrected-code-header">
                        <Check size={16} />
                        FULL CORRECTED VERSION
                        <button
                          onClick={() => handleCopy(parsedData.corrected_code)}
                          style={{ marginLeft: 'auto', background: 'transparent', border: 'none', color: 'inherit', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
                        >
                          {copied ? <Check size={14} /> : <Copy size={14} />}
                          {copied ? 'Copied' : 'Copy'}
                        </button>
                      </div>
                      <div className="corrected-code-content">
                        <pre className="language-javascript" style={{ margin: 0, background: 'transparent', padding: '1rem' }}>
                          <code className="language-javascript">
                            {parsedData.corrected_code}
                          </code>
                        </pre>
                      </div>
                    </div>
                  )}

                  <div className="verdict-box">
                    <h4 style={{ margin: '0 0 0.75rem 0', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--accent-secondary)' }}>
                      <Sparkles size={18} /> Final Verdict
                    </h4>
                    <p style={{ margin: 0, fontSize: '0.95rem', color: 'var(--text-main)', opacity: 0.9, lineHeight: 1.6 }}>{parsedData.overall_verdict}</p>
                  </div>
                </motion.div>
              ) : review && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  key="text-view"
                >
                  <Markdown rehypePlugins={[rehypeHighlight]}>
                    {review}
                  </Markdown>
                </motion.div>
              )}

              {!review && !loading && !error && (
                <div style={{ color: 'var(--text-muted)', textAlign: 'center', marginTop: '4rem' }}>
                  <Sparkles size={48} style={{ opacity: 0.2, marginBottom: '1rem' }} />
                  <p>Click "Review Code" to see AI analysis</p>
                </div>
              )}
            </AnimatePresence>
          </div>
        </motion.section>
      </main>

      <style>{`
        .animate-spin {
          animation: spin 1s linear infinite;
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  )
}

export default App
