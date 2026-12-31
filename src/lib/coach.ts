import type { Analysis } from "./analyze";

/**
 * Local, rule-based career coach. No network calls and no API key:
 * answers are derived only from the current in-browser analysis.
 */
export function coachReply(question: string, analysis: Analysis | null): string {
  const q = question.toLowerCase();
  if (!analysis) {
    return "Paste your resume/profile and a job description, then run the analysis. After that I can explain your score, gaps, interview prep, and cover letter — all locally, with no API key.";
  }
  const matched = analysis.matched.map((x) => x.name).join(", ") || "none yet";
  const missing = analysis.missing.map((x) => x.name).join(", ") || "none — great coverage";

  if (/(gap|missing|lack|weak|improve|learn)/.test(q)) {
    return `Your biggest gaps for this role are: ${missing}. Start with the first three — add honest evidence (a project, coursework, or work example) near the top of your resume, or build a small proof project. Never claim a skill you cannot discuss in an interview.`;
  }
  if (/(score|match|fit|chance|apply)/.test(q)) {
    return `Your match score is ${analysis.score}/100 (skills ${analysis.breakdown.skills}, keywords ${analysis.breakdown.keywords}, signals ${analysis.breakdown.signals}). ${analysis.verdict} Matched skills: ${matched}.`;
  }
  if (/(interview|question|prepare|prep)/.test(q)) {
    return `Prepare these first:\n${analysis.interviewQuestions
      .slice(0, 5)
      .map((x, i) => `${i + 1}. ${x}`)
      .join("\n")}\nAnswer with a real example: situation, what you did, and the result.`;
  }
  if (/(cover|letter|outreach|email|message)/.test(q)) {
    return `Use the Cover Letter tab — it is pre-filled from your matched skills (${matched}). Personalise the middle paragraph with one concrete achievement, keep it under 250 words, and address a real person if you can find one.`;
  }
  if (/(resume|cv|bullet|keyword)/.test(q)) {
    return `Mirror the job's language honestly. Keywords you may be missing: ${
      analysis.missingKeywords.slice(0, 8).join(", ") || "none of the top keywords"
    }. Put matched skills (${matched}) in your summary and first bullets, with outcomes where you have them.`;
  }
  if (/(salary|negotiat|offer)/.test(q)) {
    return "Research the market range for this role and location first, know your minimum, and negotiate on total compensation (salary, bonus, equity, remote flexibility, learning budget) — not just base pay. Let them name a number first when possible.";
  }
  return `Based on your analysis (${analysis.score}/100): strengths are ${matched}; gaps are ${missing}. Ask me about your gaps, score, resume keywords, interview prep, or cover letter for specific next steps.`;
}

export const SAMPLE_RESUME = `Alex Carter — Frontend Developer
Summary: Frontend developer with 2 years of experience building React and TypeScript web applications. Strong in HTML5, CSS3, Tailwind CSS, REST APIs and responsive design. Comfortable with Git, Vite, Jest and Figma handoff. Built dashboards and e-commerce interfaces used by internal teams. Bachelor's degree in Computer Science. Interested in AI-powered product features and prompt engineering.`;

export const SAMPLE_JOB = `Frontend Developer (React) — Remote
We are hiring a Frontend Developer with 2+ years of experience in React, TypeScript, Next.js and Tailwind CSS. You will build accessible, responsive interfaces, integrate REST APIs and GraphQL, write tests with Vitest and Playwright, and collaborate with product designers in Figma. Experience with CI/CD, Docker and AI features (LLMs, prompt engineering) is a plus. Strong communication and problem solving required.`;
