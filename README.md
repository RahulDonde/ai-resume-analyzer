# ⚡ ResumeAI — AI-Powered Resume Analyzer

A web app that analyzes your resume against a job description and gives instant AI feedback — including ATS score, strengths, weaknesses, missing keywords, and actionable suggestions.

---

## ✨ Features

- 📄 **PDF Upload** — Directly upload your resume as a PDF
- 🤖 **AI Analysis** — Powered by LLaMA 3 via Groq API
- 📊 **ATS Score** — See how well your resume passes Applicant Tracking Systems
- ✅ **Strengths & Weaknesses** — Detailed breakdown of your resume
- 💡 **Suggestions** — Actionable tips to improve your resume
- 🔑 **Missing Keywords** — Keywords from the JD that are absent in your resume
- ⚡ **Fast** — Results in under 10 seconds

---

## 🛠️ Tech Stack

| Technology | Purpose |
|------------|---------|
| React.js | Frontend UI |
| Groq API | AI inference (LLaMA 3) |
| PDF.js | PDF text extraction |
| CSS3 | Styling & animations |

---

## 🏃 Getting Started

### 1. Clone the repository
```bash
git clone https://github.com/RahulDonde/ai-resume-analyzer.git
cd ai-resume-analyzer
```

### 2. Install dependencies
```bash
npm install
```

### 3. Set up your API key

Create a `.env` file in the root folder:
```
REACT_APP_GROQ_API_KEY=your_groq_api_key_here
```
Get your free API key at [console.groq.com](https://console.groq.com)

### 4. Run the app
```bash
npm start
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📸 Screenshots

> Upload your resume PDF on the left, paste a job description on the right, and hit Analyze!

---

## 🔒 Environment Variables

| Variable | Description |
|----------|-------------|
| `REACT_APP_GROQ_API_KEY` | Your Groq API key |

---

## 👨‍💻 Author

**Rahul Donde**  
[GitHub](https://github.com/RahulDonde)
