/**
 * Compares candidate skills against job required skills transparently.
 * Returns percentage, matchedSkills, and missingSkills.
 * Note: Indicator only, never an automated hiring decision.
 */
const calculateSkillMatch = (candidateSkills = [], requiredSkills = []) => {
  const cleanRequired = (requiredSkills || [])
    .map((s) => String(s).trim())
    .filter(Boolean);

  if (cleanRequired.length === 0) {
    return {
      matchPercentage: 0,
      matchedSkills: [],
      missingSkills: [],
      hasRequiredSkills: false,
    };
  }

  const candidateSet = new Set(
    (candidateSkills || []).map((s) => String(s).trim().toLowerCase()).filter(Boolean)
  );

  const matchedSkills = [];
  const missingSkills = [];

  for (const skill of cleanRequired) {
    if (candidateSet.has(skill.toLowerCase())) {
      matchedSkills.push(skill);
    } else {
      missingSkills.push(skill);
    }
  }

  const matchPercentage = Math.round((matchedSkills.length / cleanRequired.length) * 100);

  return {
    matchPercentage,
    matchedSkills,
    missingSkills,
    hasRequiredSkills: true,
  };
};

module.exports = { calculateSkillMatch };
