import { useMemo, useState } from "react";
import {
  Briefcase,
  CheckCircle2,
  ClipboardCopy,
  Download,
  FileText,
  Gauge,
  Github,
  ListChecks,
  Lock,
  MessagesSquare,
  Play,
  Sparkles,
  Target,
  TriangleAlert,
  Wand2,
} from "lucide-react";
import { analyze, coverLetter, reportMarkdown, type Analysis } from "./lib/analyze";
import { SAMPLE_JOB, SAMPLE_RESUME } from "./lib/coach";
import CoachPanel from "./components/CoachPanel";

type Tab = "plan" | "interview" | "letter";

function ScoreRing({ score }: { score: number }) {
  const r = 52;
  const c = 2 * Math.PI * r;
  return (
    <div className="ring" role="img" aria-label={`Match score ${score} out of 100`}>
      <svg viewBox="0 0 128 128" width="128" height="128">
        <circle cx="64" cy="64" r={r} className="ring-track" />
        <circle
          cx="64"
          cy="64"
          r={r}
          className="ring-value"
          strokeDasharray={c}
          strokeDashoffset={c - (score / 100) * c}
        />
      </svg>
      <div className="ring-label">
        <strong>{score}</strong>
        <span>/ 100</span>
      </div>
    </div>
  );
}

export default function App() {
  const [resume, setResume] = useState("");
  const [job, setJob] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [company, setCompany] = useState("");
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [tab, setTab] = useState<Tab>("plan");
  const [letter, setLetter] = useState("");
  const [notice, setNotice] = useState("");

  const canRun = resume.trim().length > 30 && job.trim().length > 30;

  const run = () => {
    const result = analyze(resume, job);
    setAnalysis(result);
    setLetter(coverLetter({ name, role, company, analysis: result }));
    setNotice("Analysis complete — everything was computed locally in your browser.");
  };

  const loadSample = () => {
    setResume(SAMPLE_RESUME);
    setJob(SAMPLE_JOB);
    setName("Alex Carter");
    setRole("Frontend Developer");
    setCompany("Acme");
    const result = analyze(SAMPLE_RESUME, SAMPLE_JOB);
    setAnalysis(result);
    setLetter(coverLetter({ name: "Alex Carter", role: "Frontend Developer", company: "Acme", analysis: result }));
    setNotice("Sample loaded and analysed.");
  };

  const copy = async (text: string, label: string) => {
    await navigator.clipboard.writeText(text);
    setNotice(`${label} copied to clipboard.`);
  };

  const downloadReport = () => {
    if (!analysis) return;
    const blob = new Blob([reportMarkdown(analysis, role, company)], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "jobmatch-report.md";
    a.click();
    URL.revokeObjectURL(url);
  };

  const summary = useMemo(
    () =>
      analysis
        ? `JobMatch AI: ${analysis.score}/100 for ${role || "this role"}${company ? ` at ${company}` : ""}. Matched: ${analysis.matched.map((x) => x.name).join(", ") || "none"}. Gaps: ${analysis.missing.map((x) => x.name).join(", ") || "none"}.`
        : "",
    [analysis, role, company],
  );

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark">
            <Target size={22} aria-hidden />
          </span>
          <div>
            <strong>JobMatch AI</strong>
            <span>Resume ↔ Job analyzer</span>
          </div>
        </div>
        <nav aria-label="Sections">
          <a href="#inputs"><FileText size={16} aria-hidden /> Inputs</a>
          <a href="#results"><Gauge size={16} aria-hidden /> Match results</a>
          <a href="#plan"><ListChecks size={16} aria-hidden /> Action plan</a>
          <a href="#coach"><MessagesSquare size={16} aria-hidden /> AI coach</a>
        </nav>
        <div className="privacy">
          <Lock size={16} aria-hidden />
          <p>
            <strong>Private by design.</strong> Your resume and job description are analysed
            entirely in this browser tab. Nothing is uploaded or stored.
          </p>
        </div>
        <a
          className="github-link"
          href="https://github.com/amitwakade100-lab/jobmatch-ai"
          target="_blank"
          rel="noreferrer"
        >
          <Github size={16} aria-hidden /> Open source on GitHub
        </a>
      </aside>

      <main className="main">
        <header className="hero">
          <p className="eyebrow"><Sparkles size={14} aria-hidden /> Free · Private · No sign-up</p>
          <h1>Know your match before you apply.</h1>
          <p>
            Paste your resume and a job description to get an explainable match score, skill
            gaps, an action plan, interview prep, and a cover-letter draft — in seconds.
          </p>
        </header>

        {notice && (
          <p className="notice" role="status">
            <CheckCircle2 size={16} aria-hidden /> {notice}
          </p>
        )}

        <section id="inputs" className="card">
          <div className="card-head spread">
            <div>
              <h2>1 · Your inputs</h2>
              <p>Plain text works best. Remove anything you would not want on a resume.</p>
            </div>
            <button type="button" className="btn ghost" onClick={loadSample}>
              <Wand2 size={16} aria-hidden /> Load sample
            </button>
          </div>
          <div className="grid-2">
            <div>
              <label htmlFor="resume">Resume / profile</label>
              <textarea
                id="resume"
                value={resume}
                onChange={(e) => setResume(e.target.value)}
                placeholder="Paste your resume or profile summary…"
                rows={10}
              />
            </div>
            <div>
              <label htmlFor="job">Job description</label>
              <textarea
                id="job"
                value={job}
                onChange={(e) => setJob(e.target.value)}
                placeholder="Paste the full job description…"
                rows={10}
              />
            </div>
          </div>
          <div className="grid-3">
            <div>
              <label htmlFor="name">Your name (for cover letter)</label>
              <input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Alex Carter" />
            </div>
            <div>
              <label htmlFor="role">Role</label>
              <input id="role" value={role} onChange={(e) => setRole(e.target.value)} placeholder="Frontend Developer" />
            </div>
            <div>
              <label htmlFor="company">Company</label>
              <input id="company" value={company} onChange={(e) => setCompany(e.target.value)} placeholder="Acme" />
            </div>
          </div>
          <button type="button" className="btn primary" onClick={run} disabled={!canRun}>
            <Play size={16} aria-hidden /> Analyse match
          </button>
          {!canRun && <p className="muted">Add at least a short paragraph in both boxes, or load the sample.</p>}
        </section>

        {analysis && (
          <section id="results" className="card">
            <h2>2 · Match results</h2>
            <div className="results-top">
              <ScoreRing score={analysis.score} />
              <div>
                <p className="verdict">{analysis.verdict}</p>
                <ul className="breakdown">
                  <li>Skills <strong>{analysis.breakdown.skills}/100</strong><span className="bar"><i style={{ width: `${analysis.breakdown.skills}%` }} /></span></li>
                  <li>Keyword coverage <strong>{analysis.breakdown.keywords}/100</strong><span className="bar"><i style={{ width: `${analysis.breakdown.keywords}%` }} /></span></li>
                  <li>Experience / education signals <strong>{analysis.breakdown.signals}/100</strong><span className="bar"><i style={{ width: `${analysis.breakdown.signals}%` }} /></span></li>
                </ul>
                <p className="muted">
                  {analysis.requiredYears !== null && `Role asks ~${analysis.requiredYears}+ years. `}
                  {analysis.resumeYears !== null && `Your text signals ~${analysis.resumeYears} years. `}
                  {analysis.educationSignals.join(" · ")}
                </p>
              </div>
            </div>
            <div className="grid-2">
              <div>
                <h3><CheckCircle2 size={16} aria-hidden /> Matched skills ({analysis.matched.length})</h3>
                <div className="chips">
                  {analysis.matched.map((x) => (
                    <span key={x.name} className="chip ok">{x.name}<small>{x.category}</small></span>
                  ))}
                  {!analysis.matched.length && <p className="muted">No curated skills matched yet.</p>}
                </div>
              </div>
              <div>
                <h3><TriangleAlert size={16} aria-hidden /> Missing skills ({analysis.missing.length})</h3>
                <div className="chips">
                  {analysis.missing.map((x) => (
                    <span key={x.name} className="chip gap">{x.name}<small>{x.category}</small></span>
                  ))}
                  {!analysis.missing.length && <p className="muted">No gaps in the curated skill set. Excellent.</p>}
                </div>
              </div>
            </div>
            <div className="actions">
              <button type="button" className="btn ghost" onClick={() => copy(summary, "Summary")}>
                <ClipboardCopy size={16} aria-hidden /> Copy summary
              </button>
              <button type="button" className="btn ghost" onClick={downloadReport}>
                <Download size={16} aria-hidden /> Download Markdown report
              </button>
            </div>
          </section>
        )}

        {analysis && (
          <section id="plan" className="card">
            <div className="tabs" role="tablist" aria-label="Next steps">
              {(
                [
                  ["plan", "Action plan"],
                  ["interview", "Interview prep"],
                  ["letter", "Cover letter"],
                ] as [Tab, string][]
              ).map(([key, label]) => (
                <button
                  key={key}
                  role="tab"
                  aria-selected={tab === key}
                  className={tab === key ? "tab active" : "tab"}
                  onClick={() => setTab(key)}
                >
                  {label}
                </button>
              ))}
            </div>

            {tab === "plan" && (
              <div>
                <h3>Prioritised gaps</h3>
                {analysis.gaps.length ? (
                  <ol className="plan-list">
                    {analysis.gaps.map((g) => (
                      <li key={g.skill.name}>
                        <span className={g.priority === "High" ? "pill high" : "pill"}>{g.priority}</span>
                        <div><strong>{g.skill.name}</strong><p>{g.action}</p></div>
                      </li>
                    ))}
                  </ol>
                ) : (
                  <p className="muted">No skill gaps found. Focus on outcomes and metrics in your bullets.</p>
                )}
                <h3>Resume bullet suggestions</h3>
                <ul className="bullets">
                  {analysis.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
                <p className="muted">Templates only — replace with your real projects and honest outcomes.</p>
              </div>
            )}

            {tab === "interview" && (
              <div>
                <h3>Questions to prepare</h3>
                <ol className="questions">
                  {analysis.interviewQuestions.map((q) => (
                    <li key={q}>{q}</li>
                  ))}
                </ol>
                <p className="muted">Answer with situation → your action → result. Keep each answer under two minutes.</p>
              </div>
            )}

            {tab === "letter" && (
              <div>
                <label htmlFor="letter">Cover letter / outreach draft (editable)</label>
                <textarea id="letter" rows={14} value={letter} onChange={(e) => setLetter(e.target.value)} />
                <div className="actions">
                  <button type="button" className="btn ghost" onClick={() => copy(letter, "Cover letter")}>
                    <ClipboardCopy size={16} aria-hidden /> Copy draft
                  </button>
                  <button
                    type="button"
                    className="btn ghost"
                    onClick={() => setLetter(coverLetter({ name, role, company, analysis }))}
                  >
                    <Briefcase size={16} aria-hidden /> Regenerate
                  </button>
                </div>
              </div>
            )}
          </section>
        )}

        <div id="coach">
          <CoachPanel analysis={analysis} />
        </div>

        <footer className="footer">
          Built by Amit Wakade · MIT licensed · Chat UI by{" "}
          <a href="https://github.com/assistant-ui/assistant-ui" target="_blank" rel="noreferrer">assistant-ui</a>.
          Scores are guidance, not a hiring decision.
        </footer>
      </main>
    </div>
  );
}
