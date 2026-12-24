import test from "node:test";
import assert from "node:assert/strict";
import { compareSkills, getRoleFramework } from "../utils/skillFramework.js";

test("skill comparison never assigns proficiency from resume evidence", () => {
  const skills = compareSkills(
    "Frontend Developer",
    [{ name: "React", level: 2 }],
    ["JavaScript", "Accessibility"],
  );
  const react = skills.find((skill) => skill.name === "React");
  const javascript = skills.find((skill) => skill.name === "JavaScript");
  const css = skills.find((skill) => skill.name === "HTML & CSS");

  assert.equal(react.status, "developing");
  assert.equal(react.selfAssessment, 2);
  assert.equal(javascript.status, "resume-evidence");
  assert.equal(javascript.selfAssessment, null);
  assert.equal(css.status, "missing");
  assert.equal(css.selfAssessment, null);
});

test("unknown roles fail explicitly rather than showing the wrong role framework", () => {
  assert.throws(() => getRoleFramework("role not listed"), { code: "ROLE_FRAMEWORK_UNAVAILABLE" });
});

test("role matching ignores capitalization and harmless punctuation", () => {
  assert.deepEqual(getRoleFramework(" FRONTEND DEVELOPER "), getRoleFramework("frontend developer"));
  const skills = compareSkills("Frontend Developer", [], ["HTML/CSS"]);
  assert.equal(skills.find((skill) => skill.name === "HTML & CSS").status, "resume-evidence");
});
