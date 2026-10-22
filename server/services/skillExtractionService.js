
const SKILL_KEYWORDS = [
  "C++",
  "Java",
  "Python",
  "JavaScript",
  "TypeScript",
  "HTML",
  "CSS",
  "React",
  "Node.js",
  "Express.js",
  "MongoDB",
  "MySQL",
  "PostgreSQL",
  "SQL",
  "Git",
  "GitHub",
  "REST API",
  "MERN Stack",
  "Flutter",
  "Dart",
  "Firebase",
  "AWS",
  "Docker",
  "Linux",
  "Data Structures",
  "Algorithms",
  "OOP",
  "Machine Learning",
  "Deep Learning",
  "Computer Vision",
  "TensorFlow",
  "PyTorch",
  "Pandas",
  "NumPy",
  "Power BI",
  "Excel",
];

export const extractSkills = (text) => {
  if (!text || typeof text !== "string") {
    return [];
  }
console.log("Resume text length:", text.length);
  const normalizedText = text
    .toLowerCase()
    .replace(/\s+/g, " ");

    console.log("Python mentioned:", /\bpython\b/i.test(normalizedText));
console.log("TypeScript mentioned:", /\btypescript\b/i.test(normalizedText));
console.log("Pandas mentioned:", /\bpandas\b/i.test(normalizedText));
console.log("NumPy mentioned:", /\bnumpy\b/i.test(normalizedText));

  const matchedSkills = SKILL_KEYWORDS.filter((skill) => {
    const escapedSkill = skill
      .toLowerCase()
      .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    const pattern = new RegExp(
      `(^|[^a-z0-9+#.])${escapedSkill}(?=$|[^a-z0-9+#.])`,
      "i"
    );

    return pattern.test(normalizedText);
  });
  console.log("Detected skills:", matchedSkills);
  return matchedSkills;
};
