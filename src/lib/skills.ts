export type SkillCategory =
  | "Frontend"
  | "Backend"
  | "AI / ML"
  | "Design"
  | "Data"
  | "DevOps"
  | "Mobile"
  | "General";

export interface SkillDef {
  name: string;
  category: SkillCategory;
  aliases: string[];
}

const s = (name: string, category: SkillCategory, aliases: string[] = []): SkillDef => ({
  name,
  category,
  aliases: [name.toLowerCase(), ...aliases],
});

export const SKILLS: SkillDef[] = [
  // Frontend
  s("React", "Frontend", ["react.js", "reactjs"]),
  s("Next.js", "Frontend", ["nextjs", "next js"]),
  s("TypeScript", "Frontend", ["ts"]),
  s("JavaScript", "Frontend", ["js", "es6", "ecmascript"]),
  s("HTML5", "Frontend", ["html"]),
  s("CSS3", "Frontend", ["css"]),
  s("Tailwind CSS", "Frontend", ["tailwind", "tailwindcss"]),
  s("Vue.js", "Frontend", ["vue", "vuejs"]),
  s("Angular", "Frontend"),
  s("Redux", "Frontend", ["redux toolkit"]),
  s("Vite", "Frontend"),
  s("Webpack", "Frontend"),
  s("Accessibility", "Frontend", ["a11y", "wcag"]),
  s("Responsive Design", "Frontend", ["responsive"]),
  s("REST APIs", "Frontend", ["rest api", "restful", "rest"]),
  s("GraphQL", "Frontend"),
  s("Testing Library", "Frontend", ["react testing library"]),
  s("Jest", "Frontend"),
  s("Vitest", "Frontend"),
  s("Playwright", "Frontend"),
  s("Cypress", "Frontend"),
  // Backend
  s("Node.js", "Backend", ["node", "nodejs"]),
  s("Express", "Backend", ["express.js"]),
  s("Python", "Backend"),
  s("Django", "Backend"),
  s("FastAPI", "Backend"),
  s("Java", "Backend"),
  s("Spring Boot", "Backend", ["spring"]),
  s("C#", "Backend", ["csharp"]),
  s(".NET", "Backend", ["asp.net", "dotnet"]),
  s("Go", "Backend", ["golang"]),
  s("PHP", "Backend"),
  s("Laravel", "Backend"),
  s("Ruby on Rails", "Backend", ["rails"]),
  s("PostgreSQL", "Backend", ["postgres"]),
  s("MySQL", "Backend"),
  s("MongoDB", "Backend", ["mongo"]),
  s("Redis", "Backend"),
  s("Prisma", "Backend"),
  s("Microservices", "Backend"),
  s("Authentication", "Backend", ["jwt", "oauth", "auth"]),
  // AI / ML
  s("Machine Learning", "AI / ML", ["ml"]),
  s("Deep Learning", "AI / ML"),
  s("LLMs", "AI / ML", ["llm", "large language models", "large language model"]),
  s("Prompt Engineering", "AI / ML", ["prompting"]),
  s("RAG", "AI / ML", ["retrieval augmented generation", "retrieval-augmented"]),
  s("LangChain", "AI / ML"),
  s("OpenAI API", "AI / ML", ["openai", "gpt"]),
  s("Gemini API", "AI / ML", ["gemini"]),
  s("TensorFlow", "AI / ML"),
  s("PyTorch", "AI / ML"),
  s("scikit-learn", "AI / ML", ["sklearn"]),
  s("NLP", "AI / ML", ["natural language processing"]),
  s("Computer Vision", "AI / ML", ["opencv"]),
  s("Vector Databases", "AI / ML", ["pinecone", "weaviate", "pgvector", "embeddings"]),
  s("AI Agents", "AI / ML", ["agents", "agentic"]),
  // Design
  s("Figma", "Design"),
  s("UI/UX Design", "Design", ["ui/ux", "ux design", "ui design", "product design"]),
  s("Design Systems", "Design", ["design system"]),
  s("Prototyping", "Design", ["prototype"]),
  s("User Research", "Design"),
  s("Wireframing", "Design", ["wireframes"]),
  s("Adobe XD", "Design"),
  s("Illustrator", "Design"),
  s("Photoshop", "Design"),
  // Data
  s("SQL", "Data"),
  s("Excel", "Data", ["microsoft excel", "spreadsheets"]),
  s("Power BI", "Data", ["powerbi"]),
  s("Tableau", "Data"),
  s("Pandas", "Data"),
  s("NumPy", "Data"),
  s("Data Analysis", "Data", ["analytics", "data analytics"]),
  s("Statistics", "Data", ["statistical"]),
  s("A/B Testing", "Data", ["ab testing", "experimentation"]),
  s("ETL", "Data", ["data pipelines", "data pipeline"]),
  s("Spark", "Data", ["apache spark"]),
  // DevOps
  s("Git", "DevOps", ["github", "gitlab", "version control"]),
  s("Docker", "DevOps", ["containers", "containerization"]),
  s("Kubernetes", "DevOps", ["k8s"]),
  s("AWS", "DevOps", ["amazon web services"]),
  s("Azure", "DevOps"),
  s("GCP", "DevOps", ["google cloud"]),
  s("CI/CD", "DevOps", ["continuous integration", "github actions", "jenkins"]),
  s("Linux", "DevOps"),
  s("Terraform", "DevOps"),
  s("Vercel", "DevOps"),
  s("Firebase", "DevOps"),
  s("Supabase", "DevOps"),
  // Mobile
  s("React Native", "Mobile"),
  s("Flutter", "Mobile"),
  s("Swift", "Mobile", ["ios"]),
  s("Kotlin", "Mobile", ["android"]),
  // General
  s("Agile", "General", ["scrum", "kanban"]),
  s("Project Management", "General"),
  s("Communication", "General"),
  s("Team Leadership", "General", ["leadership", "mentoring"]),
  s("Problem Solving", "General"),
  s("Stakeholder Management", "General"),
];

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Extract curated skills mentioned in free text. Pure and deterministic. */
export function extractSkills(text: string): SkillDef[] {
  const lower = ` ${text.toLowerCase()} `;
  return SKILLS.filter((skill) =>
    skill.aliases.some((alias) => {
      const pattern = new RegExp(`(?<![a-z0-9+#.])${escapeRegExp(alias)}(?![a-z0-9+#])`, "i");
      return pattern.test(lower);
    }),
  );
}
