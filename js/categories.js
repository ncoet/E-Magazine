/**
 * THE ENGLISH DAY CHRONICLE — E-MAGAZINE CONFIGURATION & CATEGORY MANIFEST
 * -------------------------------------------------------------------------
 * Categories are loaded in this exact order from separate JSON files in /data.
 * Authors only need to edit the JSON file for their category!
 */

window.MAGAZINE_CONFIG = {
  title: 'THE ENGLISH DAY CHRONICLE',
  subtitle: 'Special Digital E-Magazine Edition',
  themeTitle: 'Learning English',
  issueDate: 'November 2026',
  volume: 'Vol. I • Issue 01',
  publisher: 'English Literary & Media Society',
  established: 'Est. 2026 • Digital Edition',
  tickerQuotes: [
    { text: 'Mistakes are not detours in English — they are stepping stones to fluency.', author: 'Editorial Desk' },
    { text: 'Reading one chapter before sleep doubles your vocabulary naturally.', author: 'Literature Association' },
    { text: 'Speak with curiosity, not perfection — people listen for your ideas first.', author: 'Vishwa Randunu' },
    { text: 'A second language opens a second window onto the world.', author: 'English Teaching Unit' },
    { text: 'Every confident presenter was once a nervous first-time speaker.', author: 'NCoET Voices' }
  ],
  wotd: {
    word: 'Eloquent',
    phonetic: '/ˈel.ə.kwənt/',
    partOfSpeech: 'adjective',
    definition: 'Fluent, clear, and persuasive in speaking or writing; able to express ideas with grace and impact.',
    example: 'With steady daily practice, even the quietest student can become an eloquent voice on stage.'
  },
  editorialBoard: [
    { role: 'Editor-in-Chief & Developer', name: 'Vishwa Randunu'},
    { role: 'Creative Co-Editor', name: 'Pawan Damsara' },
    { role: 'Editorial Co-Editor', name: 'Hirushi Pramodya' },
    { role: 'Co-Editor', name: 'Rasitha Manukula'},
    { role: 'Poetry & Fiction Desk', name: 'NCoET Students' },
    { role: 'Multimedia & Interviews', name: 'NCoET Students' },
    { role: 'Visual Art & Layout', name: 'NCoET Students' }
  ]
};

window.MAGAZINE_CATEGORIES = [
  { order: 1, slug: 'arts-culture', name: 'Arts & Culture', file: 'data/01-arts-culture.json' },
  { order: 2, slug: 'environment-nature', name: 'Environment & Nature', file: 'data/02-environment-nature.json' },
  { order: 3, slug: 'student-life-leadership', name: 'Student Life & Leadership', file: 'data/03-student-life-leadership.json' },
  { order: 4, slug: 'motivation-inspiration', name: 'Motivation & Inspiration', file: 'data/04-motivation-inspiration.json' },
  { order: 5, slug: 'news-current-affairs', name: 'News & Current Affairs', file: 'data/05-news-current-affairs.json' },
  { order: 6, slug: 'entertainment-humour', name: 'Entertainment & Humour', file: 'data/06-entertainment-humour.json' },
  { order: 7, slug: 'creative-writing', name: 'Creative Writing', file: 'data/07-creative-writing.json' },
  { order: 8, slug: 'poetry-literature', name: 'Poetry & Literature', file: 'data/08-poetry-literature.json' },
  { order: 9, slug: 'interviews-personalities', name: 'Interviews & Personalities', file: 'data/09-interviews-personalities.json' },
  { order: 10, slug: 'college-news-events', name: 'College News & Events', file: 'data/10-college-news-events.json' },
  { order: 11, slug: 'achievements-awards', name: 'Achievements & Awards', file: 'data/11-achievements-awards.json' },
  { order: 12, slug: 'history-heritage', name: 'History & Heritage', file: 'data/12-history-heritage.json' },
  { order: 13, slug: 'science-research', name: 'Science & Research', file: 'data/13-science-research.json' },
  { order: 14, slug: 'health-wellness', name: 'Health & Wellness', file: 'data/14-health-wellness.json' },
  { order: 15, slug: 'travel-tourism', name: 'Travel & Tourism', file: 'data/15-travel-tourism.json' },
  { order: 16, slug: 'society-social-issues', name: 'Society & Social Issues', file: 'data/16-society-social-issues.json' },
  { order: 17, slug: 'business-entrepreneurship', name: 'Business & Entrepreneurship', file: 'data/17-business-entrepreneurship.json' },
  { order: 18, slug: 'photography-visual-arts', name: 'Photography & Visual Arts', file: 'data/18-photography-visual-arts.json' },
  { order: 19, slug: 'opinions-perspectives', name: 'Opinions & Perspectives', file: 'data/19-opinions-perspectives.json' },
  { order: 20, slug: 'short-stories-fiction', name: 'Short Stories & Fiction', file: 'data/20-short-stories-fiction.json' },
  { order: 21, slug: 'reviews-recommendations', name: 'Reviews & Recommendations', file: 'data/21-reviews-recommendations.json' },
  { order: 22, slug: 'puzzles-quizzes', name: 'Puzzles & Quizzes', file: 'data/22-puzzles-quizzes.json' },
  { order: 23, slug: 'student-experiences', name: 'Student Experiences', file: 'data/23-student-experiences.json' },
  { order: 24, slug: 'teaching-learning', name: 'Teaching & Learning', file: 'data/24-teaching-learning.json' },
  { order: 25, slug: 'career-guidance-development', name: 'Career Guidance & Development', file: 'data/25-career-guidance-development.json' },
  { order: 26, slug: 'general-knowledge', name: 'General Knowledge', file: 'data/26-general-knowledge.json' }
];
