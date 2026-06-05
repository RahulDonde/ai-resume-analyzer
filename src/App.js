import React, { useState } from "react";
import "./App.css";
import * as pdfjsLib from "pdfjs-dist";

pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js`;

const API_KEY = process.env.REACT_APP_GROQ_API_KEY;

function App() {
  const [resumeText, setResumeText] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handlePdfUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const typedArray = new Uint8Array(event.target.result);
        const pdf = await pdfjsLib.getDocument(typedArray).promise;
        let fullText = "";

        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const content = await page.getTextContent();
          const pageText = content.items.map((item) => item.str).join(" ");
          fullText += pageText + "\n";
        }

        setResumeText(fullText);
      } catch (err) {
        setError("Could not read PDF. Please try pasting text instead.");
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const analyzeResume = async () => {
    if (!resumeText.trim()) {
      setError("Please paste your resume text.");
      return;
    }
    setError("");
    setLoading(true);
    setAnalysis(null);

    const prompt = `
You are an expert resume reviewer and career coach. Analyze the resume below${jobDescription ? " against the job description provided" : ""}.

${jobDescription ? `JOB DESCRIPTION:\n${jobDescription}\n\n` : ""}
RESUME:
${resumeText}

Provide a detailed analysis in this EXACT JSON format (respond with ONLY valid JSON, no markdown):
{
  "score": <number 0-100>,
  "summary": "<2-3 sentence overall assessment>",
  "strengths": ["<strength 1>", "<strength 2>", "<strength 3>"],
  "weaknesses": ["<weakness 1>", "<weakness 2>", "<weakness 3>"],
  "suggestions": ["<specific improvement 1>", "<specific improvement 2>", "<specific improvement 3>"],
  "keywords_missing": ["<keyword 1>", "<keyword 2>", "<keyword 3>"],
  "ats_score": <number 0-100>,
  "verdict": "<Strong/Good/Average/Weak>"
}`;

    try {
      const response = await fetch(
        "https://api.groq.com/openai/v1/chat/completions",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${API_KEY}`
          },
          body: JSON.stringify({
            model: "llama-3.1-8b-instant",
            response_format: { type: "json_object" },
            messages: [
              {
                role: "user",
                content: prompt
              }
            ]
          }),
        }
      );

      const data = await response.json();

      if (data.error) {
        setError("API Error: " + data.error.message);
        setLoading(false);
        return;
      }

      const raw = data.choices[0].message.content;
      
      const jsonMatch = raw.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error("Invalid response format from AI");
      }
      
      const parsed = JSON.parse(jsonMatch[0]);
      setAnalysis(parsed);

    } catch (err) {
      setError("Something went wrong. Check your API key or console for details.");
    }

    setLoading(false);
  };

  const getScoreColor = (score) => {
    if (score >= 80) return "#22c55e";
    if (score >= 60) return "#f59e0b";
    return "#ef4444";
  };

  const getVerdictClass = (verdict) => {
    if (!verdict) return "";
    const v = verdict.toLowerCase();
    if (v === "strong") return "verdict-strong";
    if (v === "good") return "verdict-good";
    if (v === "average") return "verdict-average";
    return "verdict-weak";
  };

  return (
    <div className="app">
      <header className="header">
        <div className="header-inner">
          <div className="logo">
            <span className="logo-icon">⚡</span>
            <span className="logo-text">ResumeAI</span>
          </div>
          <p className="tagline">AI-powered resume analysis in seconds</p>
        </div>
      </header>

      <main className="main">
        <div className="input-grid">
          <div className="card">
            <label className="card-label">
              📄 Upload or Paste Resume
              <span className="required">*</span>
            </label>
            
            <input
              type="file"
              accept=".pdf"
              onChange={handlePdfUpload}
              className="file-input"
              style={{ marginBottom: "16px" }}
            />

            <textarea
              className="textarea"
              placeholder="Upload a PDF above to auto-fill, or manually paste your text here..."
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
            />
          </div>

          <div className="card">
            <label className="card-label">
              💼 Job Description
              <span className="optional">(optional)</span>
            </label>
            <textarea
              className="textarea"
              placeholder="Paste the job description to get a tailored analysis..."
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
            />
          </div>
        </div>

        {error && <div className="error-box">⚠️ {error}</div>}

        <button
          className={`analyze-btn ${loading ? "loading" : ""}`}
          onClick={analyzeResume}
          disabled={loading}
        >
          {loading ? (
            <>
              <span className="spinner" /> Analyzing...
            </>
          ) : (
            "🔍 Analyze Resume"
          )}
        </button>

        {analysis && (
          <div className="results">
            <div className="scores-row">
              <div className="score-card">
                <div
                  className="score-circle"
                  style={{ borderColor: getScoreColor(analysis.score) }}
                >
                  <span
                    className="score-number"
                    style={{ color: getScoreColor(analysis.score) }}
                  >
                    {analysis.score}
                  </span>
                  <span className="score-label">Overall</span>
                </div>
              </div>

              <div className="score-card">
                <div
                  className="score-circle"
                  style={{ borderColor: getScoreColor(analysis.ats_score) }}
                >
                  <span
                    className="score-number"
                    style={{ color: getScoreColor(analysis.ats_score) }}
                  >
                    {analysis.ats_score}
                  </span>
                  <span className="score-label">ATS Score</span>
                </div>
              </div>

              <div className="verdict-card">
                <span className={`verdict-badge ${getVerdictClass(analysis.verdict)}`}>
                  {analysis.verdict}
                </span>
                <p className="summary-text">{analysis.summary}</p>
              </div>
            </div>

            <div className="analysis-grid">
              <div className="card result-card">
                <h3 className="section-title green">✅ Strengths</h3>
                <ul className="list">
                  {analysis.strengths.map((s, i) => (
                    <li key={i} className="list-item">{s}</li>
                  ))}
                </ul>
              </div>

              <div className="card result-card">
                <h3 className="section-title red">❌ Weaknesses</h3>
                <ul className="list">
                  {analysis.weaknesses.map((w, i) => (
                    <li key={i} className="list-item">{w}</li>
                  ))}
                </ul>
              </div>

              <div className="card result-card">
                <h3 className="section-title blue">💡 Suggestions</h3>
                <ul className="list">
                  {analysis.suggestions.map((s, i) => (
                    <li key={i} className="list-item">{s}</li>
                  ))}
                </ul>
              </div>

              <div className="card result-card">
                <h3 className="section-title orange">🔑 Missing Keywords</h3>
                <div className="tags">
                  {analysis.keywords_missing.map((k, i) => (
                    <span key={i} className="tag">{k}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      <footer className="footer">
        Built with React + Groq AI • By Rahul
      </footer>
    </div>
  );
}

export default App;