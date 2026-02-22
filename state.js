// ===== GLOBAL STATE =====
const State = {
  user: {
    name: 'Student',
    level: 'school',
    focus: 'General',
    apiKey: ''
  },
  progress: {
    topicsLearned: [],
    quizzesTaken: [],
    bookmarks: [],
    streak: 0,
    lastActivity: null,
    weeklyActivity: {}
  },
  quiz: {
    currentQuestions: [],
    currentIndex: 0,
    answers: [],
    score: 0,
    startTime: null,
    topic: '',
    difficulty: 'medium',
    numQuestions: 10,
    type: 'mcq',
    timer: null,
    elapsed: 0
  },
  path: {
    units: []
  },
  currentPage: 'home',

  save() {
    try {
      localStorage.setItem('biolearn_user', JSON.stringify(this.user));
      localStorage.setItem('biolearn_progress', JSON.stringify(this.progress));
      localStorage.setItem('biolearn_path', JSON.stringify(this.path));
    } catch (e) { console.warn('Save error', e); }
  },

  load() {
    try {
      const u = localStorage.getItem('biolearn_user');
      const p = localStorage.getItem('biolearn_progress');
      const pa = localStorage.getItem('biolearn_path');
      if (u) this.user = { ...this.user, ...JSON.parse(u) };
      if (p) this.progress = { ...this.progress, ...JSON.parse(p) };
      if (pa) this.path = { ...this.path, ...JSON.parse(pa) };
      // Sanitize: strip accidental 'Student' prefix from saved name
      if (this.user.name && /^Student[A-Z]/i.test(this.user.name)) {
        this.user.name = this.user.name.replace(/^Student\s*/i, '').trim() || 'Student';
      }
    } catch (e) { console.warn('Load error', e); }
  }
};
