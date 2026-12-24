/**
 * Official Education News & Academic Announcements Directory.
 * Prioritises official public sources (CBSE, NCERT, NTA, UGC, HBCSE, State Boards)
 * and explicitly distinguishes Official Announcements from Commentary/Analysis.
 */

export const EDUCATION_NEWS_ITEMS = [
  {
    id: 'cbse-portal',
    headline: 'CBSE Academic & Examination Circulars Portal',
    date: '2026-12-01',
    source: 'Central Board of Secondary Education (CBSE)',
    category: 'CBSE & Board Exams',
    isOfficial: true,
    summary:
      'Official CBSE portal for curriculum updates, sample question papers, date sheets, and board examination circulars for Classes 9–12.',
    url: 'https://cbseacademic.nic.in/',
  },
  {
    id: 'ncert-textbooks',
    headline: 'NCERT Official Textbooks, Rationalised Syllabus & e-Content',
    date: '2026-11-28',
    source: 'National Council of Educational Research and Training (NCERT)',
    category: 'NCERT & Syllabus',
    isOfficial: true,
    summary:
      'Access official NCERT chapter-wise PDFs, revised curriculum frameworks (NCF), and supplementary learning materials for Classes 1–12.',
    url: 'https://ncert.nic.in/textbook.php',
  },
  {
    id: 'nta-jee-neet',
    headline: 'NTA Official Examination Schedules & Information Bulletins (JEE / NEET)',
    date: '2026-11-25',
    source: 'National Testing Agency (NTA)',
    category: 'JEE & NEET',
    isOfficial: true,
    summary:
      'Official public notices, syllabus bulletins, registration dates, and admit card updates for JEE Main and NEET UG.',
    url: 'https://www.nta.ac.in/',
  },
  {
    id: 'hbcse-olympiads',
    headline: 'Indian National Olympiad Programme (Mathematics, Physics, Chemistry, Biology, Astronomy)',
    date: '2026-11-20',
    source: 'Homi Bhabha Centre for Science Education (HBCSE-TIFR)',
    category: 'Olympiads',
    isOfficial: true,
    summary:
      'Official eligibility, stage-wise examination schedule, and past papers for IOQM, NSEP, NSEC, NSEB, and INO.',
    url: 'https://olympiads.hbcse.tifr.res.in/',
  },
  {
    id: 'bseb-bihar-board',
    headline: 'Bihar School Examination Board (BSEB) Official Notifications',
    date: '2026-11-18',
    source: 'Bihar School Examination Board (BSEB)',
    category: 'State Boards',
    isOfficial: true,
    summary:
      'Official Matric (Class 10) and Intermediate (Class 12) model papers, registration notices, and exam schedules from Bihar Board.',
    url: 'https://biharboardonline.bihar.gov.in/',
  },
  {
    id: 'nsp-scholarships',
    headline: 'National Scholarship Portal (NSP) — Central & State Schemes',
    date: '2026-11-15',
    source: 'Ministry of Education, Government of India',
    category: 'Scholarships',
    isOfficial: true,
    summary:
      'Official portal for pre-matric, post-matric, and merit-cum-means scholarship applications and renewal timelines.',
    url: 'https://scholarships.gov.in/',
  },
  {
    id: 'ugc-university',
    headline: 'UGC Public Notices & Higher Education Guidelines',
    date: '2026-11-10',
    source: 'University Grants Commission (UGC)',
    category: 'University & Policy',
    isOfficial: true,
    summary:
      'Official university admission frameworks, CUET updates, credit transfer regulations, and academic research circulars.',
    url: 'https://www.ugc.gov.in/',
  },
];

export const NEWS_CATEGORIES = [
  'All',
  'CBSE & Board Exams',
  'NCERT & Syllabus',
  'JEE & NEET',
  'Olympiads',
  'State Boards',
  'Scholarships',
  'University & Policy',
];
