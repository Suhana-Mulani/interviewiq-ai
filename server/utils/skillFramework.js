import { AppError } from "../middleware/errors.js";

export const roleFrameworks = {
  "frontend developer": [
    { name: "JavaScript", category: "Language", priority: "high" },
    { name: "React", category: "Framework", priority: "high" },
    { name: "HTML & CSS", category: "Web fundamentals", priority: "high" },
    { name: "Accessibility", category: "Quality", priority: "medium" },
    { name: "Testing", category: "Quality", priority: "medium" },
    { name: "Git", category: "Tools", priority: "medium" },
  ],
  "backend developer": [
    { name: "Node.js", category: "Runtime", priority: "high" },
    { name: "API design", category: "Architecture", priority: "high" },
    { name: "Databases", category: "Data", priority: "high" },
    { name: "Authentication", category: "Security", priority: "high" },
    { name: "Testing", category: "Quality", priority: "medium" },
    { name: "Git", category: "Tools", priority: "medium" },
  ],
  "full stack developer": [
    { name: "JavaScript", category: "Language", priority: "high" },
    { name: "React", category: "Frontend", priority: "high" },
    { name: "Node.js", category: "Backend", priority: "high" },
    { name: "API design", category: "Architecture", priority: "high" },
    { name: "Databases", category: "Data", priority: "medium" },
    { name: "Testing", category: "Quality", priority: "medium" },
  ],
  "data analyst": [
    { name: "SQL", category: "Language", priority: "high" },
    { name: "Python", category: "Language", priority: "high" },
    { name: "Data visualization", category: "Analytics", priority: "high" },
    { name: "Statistics", category: "Foundations", priority: "high" },
    { name: "Spreadsheets", category: "Tools", priority: "medium" },
    { name: "Communication", category: "Collaboration", priority: "medium" },
  ],
};

export function getRoleFramework(role = "") {
  const key = role.trim().toLowerCase().replace(/\s+/g, " ");
  const framework = roleFrameworks[key];
  if (!framework) {
    throw new AppError(422, "A skill framework is not configured for this role yet. Choose Frontend Developer, Backend Developer, Full Stack Developer, or Data Analyst.", "ROLE_FRAMEWORK_UNAVAILABLE");
  }
  return framework;
}

export function compareSkills(role, candidateSkills = [], resumeSkills = []) {
  const framework = getRoleFramework(role);
  const normalized = (name) => name.trim().toLowerCase().replace(/[^a-z0-9]/g, "");
  const selfAssessments = new Map(candidateSkills.map((skill) => [normalized(skill.name), skill.level]));
  const evidenceSkills = new Set(resumeSkills.map(normalized));
  return framework.map((required) => {
    const level = selfAssessments.get(normalized(required.name));
    const evidenceFound = evidenceSkills.has(normalized(required.name));
    let status = "missing";
    if (level && level <= 2) status = "developing";
    else if (level) status = "self-assessed";
    else if (evidenceFound) status = "resume-evidence";
    return {
      ...required,
      status,
      selfAssessment: level ?? null,
      resumeEvidence: evidenceFound,
    };
  });
}

