import { extractSkills, type SkillDef } from "./skills";

export interface ScoreBreakdown {
  skills: number; // 0-100
  keywords: number; // 0-100
  signals: number; // 0-100
}

export interface Analysis {
  score: number; // 0-100 weighted
  breakdown: ScoreBreakdown;
  verdict: string;
  matched: SkillDef[];
  missing: SkillDef[];
  extra: SkillDef[];
  jobSkills: SkillDef[];
  resumeSkills: SkillDef[];
  keywordCoverage: number; // 0-1
  topKeywords: string[];
  missingKeywords: string[];
  requiredYears: number | null;
  resumeYears: number | null;
  educationSignals: string[];
  gaps: { skill: SkillDef; priority: "High" | "Medium"; action: string }[];
  bullets: string[];
  interviewQuestions: string[];
}

const STOP = new Set(
  "the and for with you your our are will have has this that from they them then than into about work working team role job experience years year skills skill ability strong good great plus using use used build building develop development design required requirements preferred including include includes join help drive deliver support across within well best new all any who can should would must need needs looking seeking candidate ideal passion passionate environment opportunity company product products business solutions solution services service customers users".split(
    " ",
  ),
);

function keywords(text: string): Map<string, number> {
  const counts = new Map<string, number>();
  for (const raw of text.toLowerCase().match(/[a-z][a-z+#.-]{2,}/g) ?? []) {
    const word = raw.replace(/[.-]+$/, "");
    if (word.length < 3 || STOP.has(word)) continue;
    counts.set(word, (counts.get(word) ?? 0) + 1);
  }
  return counts;
}

function parseYears(text: string): number | null {
  const matches = [...text.matchAll(/(\d+(?:\.\d+)?)\s*\+?\s*(?:years?|yrs?)\b/gi)].map((m) =>
    Number(m[1]),
  );
  return matches.length ? Math.max(...matches) : null;
}

function educationSignals(text: string): string[] {
  const found: string[] = [];
  const checks: [RegExp, string][] = [
    [/\b(b\.?tech|b\.?e\.?|bachelor)/i, "Bachelor's degree mentioned"],
    [/\b(m\.?tech|m\.?s\.?|master)/i, "Master's degree mentioned"],
    [/\b(computer science|cse|information technology)\b/i, "CS/IT field mentioned"],
    [/\b(certification|certified)\b/i, "Certification mentioned"],
    [/\b(internship|intern)\b/i, "Internship experience mentioned"],
  ];
  for (const [re, label] of checks) if (re.test(text)) found.push(label);
  return found;
}

const QUESTION_TEMPLATES: Record<string, string[]> = {
  Frontend: [
    "How do you structure a large {skill} codebase so it stays maintainable?",
    "Walk me through how you would debug a slow {skill} page in production.",
  ],
  Backend: [
    "How would you design and secure an API built with {skill}?",
    "Tell me about a scaling or reliability problem you solved with {skill}.",
  ],
  "AI / ML": [
    "How do you evaluate quality and failure modes in a {skill} feature?",
    "Describe a {skill} project end to end: data, model/API choice, and trade-offs.",
  ],
  Design: [
    "Walk me through your {skill} process from brief to handoff.",
    "How do you validate a {skill} decision with real users?",
  ],
  Data: [
    "How have you used {skill} to answer a business question?",
    "How do you check data quality before trusting a {skill} result?",
  ],
  DevOps: [
    "How would you set up {skill} for a small team shipping weekly?",
    "Describe an incident you handled involving {skill} and what you changed after.",
  ],
  Mobile: [
    "How do you handle performance and offline states in {skill} apps?",
  ],
  General: ["Give an example of {skill} making a project succeed."],
};

export function analyze(resume: string, job: string): Analysis {
  const resumeSkills = extractSkills(resume);
  const jobSkills = extractSkills(job);
  const resumeNames = new Set(resumeSkills.map((x) => x.name));
  const jobNames = new Set(jobSkills.map((x) => x.name));
  const matched = jobSkills.filter((x) => resumeNames.has(x.name));
  const missing = jobSkills.filter((x) => !resumeNames.has(x.name));
  const extra = resumeSkills.filter((x) => !jobNames.has(x.name));

  const skillScore = jobSkills.length ? (matched.length / jobSkills.length) * 100 : 0;

  const jobKw = keywords(job);
  const resumeLower = resume.toLowerCase();
  const top = [...jobKw.entries()].sort((a, b) => b[1] - a[1]).slice(0, 30);
  const covered = top.filter(([w]) => resumeLower.includes(w));
  const keywordCoverage = top.length ? covered.length / top.length : 0;

  const requiredYears = parseYears(job);
  const resumeYears = parseYears(resume);
  let signalScore = 50;
  if (requiredYears !== null && resumeYears !== null) {
    signalScore = resumeYears >= requiredYears ? 100 : Math.max(20, (resumeYears / requiredYears) * 100);
  } else if (resumeYears !== null) {
    signalScore = 75;
  }
  const edu = educationSignals(resume);
  if (edu.length) signalScore = Math.min(100, signalScore + 10);

  const breakdown: ScoreBreakdown = {
    skills: Math.round(skillScore),
    keywords: Math.round(keywordCoverage * 100),
    signals: Math.round(signalScore),
  };
  const score = Math.round(breakdown.skills * 0.7 + breakdown.keywords * 0.2 + breakdown.signals * 0.1);
  const verdict =
    score >= 80
      ? "Strong match — apply with confidence and tailor the top bullets."
      : score >= 60
        ? "Good match — close the highlighted gaps in your resume wording."
        : score >= 40
          ? "Partial match — worth applying if you can evidence the missing skills."
          : "Stretch role — build proof for the missing skills before applying.";

  const gaps = missing.map((skill, i) => ({
    skill,
    priority: (i < 3 ? "High" : "Medium") as "High" | "Medium",
    action:
      i < 3
        ? `Add honest evidence of ${skill.name} (project, coursework, or work) near the top of your resume, or build a small proof project.`
        : `Mention ${skill.name} only if you have real exposure; otherwise add it to your learning plan.`,
  }));

  const bullets = [
    ...matched.slice(0, 4).map(
      (x) =>
        `Built and shipped production features using ${x.name}, collaborating with design and product to deliver on schedule. (Replace with your real project + outcome.)`,
    ),
    ...missing.slice(0, 2).map(
      (x) =>
        `Currently strengthening ${x.name} through hands-on practice projects. (Keep only if true — never claim experience you don't have.)`,
    ),
  ];

  const interviewQuestions: string[] = [];
  for (const skill of [...matched.slice(0, 4), ...missing.slice(0, 2)]) {
    const templates = QUESTION_TEMPLATES[skill.category] ?? QUESTION_TEMPLATES.General;
    interviewQuestions.push(templates[0].replace("{skill}", skill.name));
  }
  interviewQuestions.push("Tell me about yourself and why this role, in two minutes.");
  interviewQuestions.push("What is the hardest technical problem you have solved recently?");

  return {
    score,
    breakdown,
    verdict,
    matched,
    missing,
    extra,
    jobSkills,
    resumeSkills,
    keywordCoverage,
    topKeywords: top.map(([w]) => w),
    missingKeywords: top.filter(([w]) => !resumeLower.includes(w)).map(([w]) => w),
    requiredYears,
    resumeYears,
    educationSignals: edu,
    gaps,
    bullets,
    interviewQuestions,
  };
}

export function coverLetter(opts: {
  name: string;
  role: string;
  company: string;
  analysis: Analysis | null;
}): string {
  const name = opts.name.trim() || "Your Name";
  const role = opts.role.trim() || "the open role";
  const company = opts.company.trim() || "your company";
  const strengths = opts.analysis?.matched.slice(0, 4).map((x) => x.name).join(", ");
  return `Dear Hiring Team,

I am excited to apply for ${role} at ${company}. ${
    strengths
      ? `My background aligns closely with what you are looking for, particularly in ${strengths}.`
      : "My background aligns closely with what you are looking for."
  }

In my recent work I have focused on shipping clean, user-centred products, collaborating closely with designers and stakeholders, and continuously improving quality through testing and iteration. I would welcome the chance to bring that same ownership and energy to ${company}.

Thank you for your time and consideration. I would love to discuss how I can contribute to your team.

Warm regards,
${name}`;
}

export function reportMarkdown(analysis: Analysis, role: string, company: string): string {
  const list = (items: string[]) => (items.length ? items.map((x) => `- ${x}`).join("\n") : "- None");
  return `# JobMatch AI Report

**Role:** ${role || "Not specified"}  
**Company:** ${company || "Not specified"}  
**Match score:** ${analysis.score}/100 — ${analysis.verdict}

## Score breakdown
- Skills: ${analysis.breakdown.skills}/100
- Keyword coverage: ${analysis.breakdown.keywords}/100
- Experience/education signals: ${analysis.breakdown.signals}/100

## Matched skills
${list(analysis.matched.map((x) => x.name))}

## Missing skills
${list(analysis.missing.map((x) => x.name))}

## Action plan
${list(analysis.gaps.map((g) => `[${g.priority}] ${g.skill.name}: ${g.action}`))}

## Resume bullet suggestions
${list(analysis.bullets)}

## Interview questions to prepare
${list(analysis.interviewQuestions)}

---
Generated locally by JobMatch AI. Your resume and job description never left your browser.
`;
}
