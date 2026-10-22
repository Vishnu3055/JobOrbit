
const normalizeSkill = (skill) => {
  const value = skill
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");

  const aliases = {
    "node": "node.js",
    "nodejs": "node.js",
    "reactjs": "react",
    "react.js": "react",
    "express": "express.js",
    "expressjs": "express.js",
    "mongo": "mongodb",
    "mongo db": "mongodb",
    "js": "javascript",
    "html5": "html",
    "css3": "css",
  };

  return aliases[value] || value;
};

export const calculateJobMatch = (
  resumeSkills,
  requiredSkills
) => {
  const resumeSkillSet = new Set(
    resumeSkills.map(normalizeSkill)
  );

  const matchedSkills = [];
  const missingSkills = [];

  for (const skill of requiredSkills) {
    if (resumeSkillSet.has(normalizeSkill(skill))) {
      matchedSkills.push(skill);
    } else {
      missingSkills.push(skill);
    }
  }

  const totalRequired = requiredSkills.length;

  return {
    matchPercentage:
      totalRequired === 0
        ? 0
        : Math.round(
            (matchedSkills.length / totalRequired) * 100
          ),
    matchedSkills,
    missingSkills,
    totalRequiredSkills: totalRequired,
    totalMatchedSkills: matchedSkills.length,
  };
};
