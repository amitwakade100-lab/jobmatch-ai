import { describe, expect, it } from "vitest";
import { analyze, coverLetter, reportMarkdown } from "./analyze";
import { extractSkills } from "./skills";
import { coachReply, SAMPLE_JOB, SAMPLE_RESUME } from "./coach";

describe("extractSkills", () => {
  it("finds skills and aliases", () => {
    const names = extractSkills("I build React.js apps with TS and tailwind").map((x) => x.name);
    expect(names).toContain("React");
    expect(names).toContain("TypeScript");
    expect(names).toContain("Tailwind CSS");
  });
  it("does not match substrings inside other words", () => {
    const names = extractSkills("I am a reactionary guitarist").map((x) => x.name);
    expect(names).not.toContain("React");
    expect(names).not.toContain("Git");
  });
});

describe("analyze", () => {
  it("scores a strong sample match above a weak one", () => {
    const strong = analyze(SAMPLE_RESUME, SAMPLE_JOB);
    const weak = analyze("Chef with 5 years cooking experience.", SAMPLE_JOB);
    expect(strong.score).toBeGreaterThan(weak.score);
    expect(strong.matched.map((x) => x.name)).toContain("React");
    expect(strong.missing.map((x) => x.name)).toContain("Next.js");
    expect(strong.score).toBeGreaterThanOrEqual(0);
    expect(strong.score).toBeLessThanOrEqual(100);
  });
  it("parses experience signals", () => {
    const a = analyze("Developer with 3 years of experience in React.", "Need 2+ years React.");
    expect(a.resumeYears).toBe(3);
    expect(a.requiredYears).toBe(2);
  });
  it("produces gaps, bullets and questions", () => {
    const a = analyze(SAMPLE_RESUME, SAMPLE_JOB);
    expect(a.gaps.length).toBe(a.missing.length);
    expect(a.bullets.length).toBeGreaterThan(0);
    expect(a.interviewQuestions.length).toBeGreaterThan(3);
  });
});

describe("outputs", () => {
  it("cover letter uses provided fields", () => {
    const letter = coverLetter({ name: "Alex", role: "Frontend Developer", company: "Acme", analysis: null });
    expect(letter).toContain("Frontend Developer");
    expect(letter).toContain("Acme");
    expect(letter).toContain("Alex");
  });
  it("markdown report contains score and sections", () => {
    const md = reportMarkdown(analyze(SAMPLE_RESUME, SAMPLE_JOB), "Frontend Developer", "Acme");
    expect(md).toContain("Match score");
    expect(md).toContain("## Action plan");
  });
  it("coach answers from analysis and handles no analysis", () => {
    expect(coachReply("what are my gaps?", null)).toContain("Paste your resume");
    const reply = coachReply("what are my gaps?", analyze(SAMPLE_RESUME, SAMPLE_JOB));
    expect(reply).toContain("Next.js");
  });
});
