/**
 * Analyses a video's title and description to suggest the most relevant
 * primary category, subcategory, and (if academic) class/board/subject/chapter/topic.
 * Always optional and manually overridable by the user.
 */
export function categoriseVideo(title = '', description = '') {
  const text = `${title} ${description}`.toLowerCase();

  // Check Academics & Education first if explicit school/exam/NCERT/class cues exist
  const academicSignals = [
    /\bclass\s*(1|2|3|4|5|6|7|8|9|10|11|12)\b/i,
    /\b(ncert|cbse|icse|bseb|bihar board|state board|jee|neet|syllabus)\b/i,
    /\b(board exam|olympiad prep|foundation course)\b/i,
  ];
  const isAcademic = academicSignals.some((re) => re.test(text));

  if (isAcademic) {
    const classMatch = text.match(/\bclass\s*(1[0-2]|[1-9])\b/i);
    const classLevel = classMatch ? `Class ${classMatch[1]}` : '';

    let board = '';
    if (/\bcbse\b/i.test(text)) board = 'CBSE';
    else if (/\bicse\b/i.test(text)) board = 'ICSE';
    else if (/\bbihar board\b|\bbseb\b/i.test(text)) board = 'Bihar Board (BSEB)';
    else if (/\bncert\b/i.test(text)) board = 'NCERT';
    else if (/\b(jee|neet)\b/i.test(text)) board = 'Competitive (JEE / NEET / Olympiad)';

    let subject = '';
    if (/\b(physics|motion|newton|thermodynamics|optics|electrostatics|gravitation)\b/i.test(text))
      subject = 'Physics';
    else if (/\b(chemistry|organic|inorganic|mole|periodic|chemical)\b/i.test(text))
      subject = 'Chemistry';
    else if (/\b(biology|cell|genetics|botany|zoology|photosynthesis)\b/i.test(text))
      subject = 'Biology';
    else if (/\b(math|mathematics|algebra|calculus|geometry|trigonometry|polynomial)\b/i.test(text))
      subject = 'Mathematics';
    else if (/\b(computer|python|sql|coding)\b/i.test(text))
      subject = 'Computer Science';
    else if (/\b(history|geography|civics|polity|social science)\b/i.test(text))
      subject = 'Social Science / History';

    const chapterMatch = title.match(/chapter\s*[-:]?\s*\d+[^|\n]*/i);

    let subcategory = 'Class 1–12 Lectures';
    if (/\bncert\b/i.test(text)) subcategory = 'NCERT chapter-wise explanations';
    else if (/\b(jee|neet)\b/i.test(text)) subcategory = 'JEE and NEET preparation';
    else if (/\b(class\s*9|class\s*11)\b/i.test(text))
      subcategory = 'Class 9 and Class 11 special learning content';

    return {
      categoryId: 'academics-education',
      subcategory,
      academicMeta: {
        classLevel,
        board,
        subject,
        chapter: chapterMatch ? chapterMatch[0].trim() : '',
        topic: '',
        difficulty: /\b(jee|neet|olympiad|advanced)\b/i.test(text) ? 'Advanced' : 'Beginner',
      },
    };
  }

  const rules = [
    {
      categoryId: 'ai-ml',
      keywords: [
        'neural network',
        'deep learning',
        'machine learning',
        'artificial intelligence',
        'llm',
        'large language model',
        'transformer',
        'gpt',
        'diffusion',
        'reinforcement learning',
        'robotics',
        'pytorch',
        'tensorflow',
        'ai research',
      ],
      subcategory: 'AI Research',
    },
    {
      categoryId: 'cs-coding',
      keywords: [
        'python',
        'javascript',
        'typescript',
        'react',
        'web development',
        'programming',
        'coding',
        'algorithm',
        'data structure',
        'operating system',
        'linux',
        'kernel',
        'cybersecurity',
        'reverse engineering',
        'computer architecture',
        'compiler',
        'assembly',
      ],
      subcategory: 'Programming',
    },
    {
      categoryId: 'physics-math',
      keywords: [
        'quantum',
        'relativity',
        'physics',
        'newton',
        'calculus',
        'algebra',
        'mathematics',
        'math',
        'theorem',
        'linear algebra',
        'differential equation',
        'olympiad',
        'astrophysics',
        'mechanics',
      ],
      subcategory: 'Mathematics',
    },
    {
      categoryId: 'history-docs',
      keywords: [
        'ancient',
        'civilisation',
        'civilization',
        'roman',
        'rome',
        'history',
        'historical',
        'indian history',
        'world war',
        'documentary',
        'archaeology',
        'empire',
        'dynasty',
      ],
      subcategory: 'World History',
    },
    {
      categoryId: 'meditation-philosophy',
      keywords: [
        'philosophy',
        'meditation',
        'mindfulness',
        'consciousness',
        'psychology',
        'osho',
        'buddhism',
        'zen',
        'stoicism',
        'advaita',
        'vedanta',
        'eastern philosophy',
        'existential',
      ],
      subcategory: 'Philosophy',
    },
  ];

  let bestMatch = { categoryId: 'ai-ml', score: 0, subcategory: '' };
  for (const rule of rules) {
    let score = 0;
    for (const kw of rule.keywords) {
      if (text.includes(kw)) score += 1;
    }
    if (score > bestMatch.score) {
      bestMatch = { categoryId: rule.categoryId, score, subcategory: rule.subcategory };
    }
  }

  return {
    categoryId: bestMatch.score > 0 ? bestMatch.categoryId : 'cs-coding',
    subcategory: bestMatch.subcategory,
    academicMeta: null,
  };
}
