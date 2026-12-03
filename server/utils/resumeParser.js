const fs = require('fs');
const pdfParse = require('pdf-parse');

const KNOWN_SKILLS = [
  'JavaScript', 'TypeScript', 'React', 'Redux', 'Node.js', 'Express', 'MongoDB',
  'Mongoose', 'HTML', 'CSS', 'Bootstrap', 'Tailwind', 'Python', 'Java', 'C++',
  'SQL', 'MySQL', 'PostgreSQL', 'Git', 'GitHub', 'Docker', 'AWS', 'REST API',
  'Next.js', 'Angular', 'Vue', 'GraphQL', 'Socket.IO', 'Linux', 'Postman',
];

/**
 * Extracts basic candidate info (email, phone, matching skills, links) from a PDF resume
 * for candidate review before saving.
 */
const parseResumeFile = async (filePath) => {
  const buffer = fs.readFileSync(filePath);
  const data = await pdfParse(buffer);
  const text = data.text || '';

  const emailMatch = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  const phoneMatch = text.match(/(?:\+?\d{1,3}[\s-]?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}/);
  const linkedinMatch = text.match(/https?:\/\/(?:www\.)?linkedin\.com\/in\/[^\s)]+/i);
  const githubMatch = text.match(/https?:\/\/(?:www\.)?github\.com\/[^\s)]+/i);

  const lowerText = text.toLowerCase();
  const extractedSkills = KNOWN_SKILLS.filter((skill) => {
    const escaped = skill.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, 'i').test(lowerText);
  });

  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  return {
    suggestedName: lines[0] && lines[0].length < 50 ? lines[0] : '',
    email: emailMatch ? emailMatch[0] : '',
    phone: phoneMatch ? phoneMatch[0].trim() : '',
    linkedin: linkedinMatch ? linkedinMatch[0] : '',
    github: githubMatch ? githubMatch[0] : '',
    skills: extractedSkills,
    rawTextPreview: text.slice(0, 600),
  };
};

module.exports = { parseResumeFile };
