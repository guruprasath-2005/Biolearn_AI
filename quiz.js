// ===== QUIZ MODULE =====
const Quiz = {
    questions: [],
    currentIdx: 0,
    answers: [],
    correct: 0,
    wrong: 0,
    timerInterval: null,
    elapsed: 0,
    selectedDiff: 'medium',
    selectedNum: 10,
    selectedType: 'mcq',
    selectedTopic: 'random',

    init() {
        this.initSelectors();
        this.renderRecentQuizzes();
        document.getElementById('startQuizBtn')?.addEventListener('click', () => this.startQuiz());
        document.getElementById('newQuizBtn')?.addEventListener('click', () => this.showSetup());
        document.getElementById('retakeQuizBtn')?.addEventListener('click', () => this.startQuiz());
    },

    initSelectors() {
        // Topic
        document.getElementById('quizTopicSelect')?.addEventListener('change', (e) => {
            this.selectedTopic = e.target.value;
        });

        // Difficulty
        document.querySelectorAll('.diff-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.diff-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.selectedDiff = btn.dataset.diff;
            });
        });

        // Num questions
        document.querySelectorAll('.qnum-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.qnum-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.selectedNum = parseInt(btn.dataset.num);
            });
        });

        // Type
        document.querySelectorAll('.qtype-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.qtype-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.selectedType = btn.dataset.type;
            });
        });
    },

    async startQuiz() {
        UI.showLoading('🧠 AI is generating your personalized quiz...');
        this.questions = [];
        this.currentIdx = 0;
        this.answers = [];
        this.correct = 0;
        this.wrong = 0;
        this.elapsed = 0;

        // Try AI generation
        if (State.user.apiKey) {
            this.questions = await API.generateQuiz(
                this.selectedTopic, this.selectedDiff, this.selectedNum, this.selectedType
            );
        }

        // Fallback to demo
        if (!this.questions || !this.questions.length) {
            const demoKey = this.selectedTopic !== 'random' ? this.selectedTopic : 'General';
            const demo = DEMO_QUIZ[demoKey] || DEMO_QUIZ['General'];
            this.questions = demo ? demo.slice(0, this.selectedNum) : [];
            if (!State.user.apiKey) {
                UI.toast('Demo quiz shown. Add API key for AI-generated questions!', 'info', 5000);
            }
        }

        if (!this.questions.length) {
            UI.hideLoading();
            UI.toast('Failed to generate quiz. Please try again.', 'error');
            return;
        }

        UI.hideLoading();
        this.showQuizUI();
        this.renderQuestion();
        this.startTimer();
    },

    showQuizUI() {
        document.getElementById('quizSetup').style.display = 'none';
        document.getElementById('quizActive').style.display = 'block';
        document.getElementById('quizResults').style.display = 'none';

        // Labels
        const topicLabel = this.selectedTopic === 'random' ? 'Mixed Topics' : this.selectedTopic;
        document.getElementById('quizTopicLabel').textContent = `🧬 ${topicLabel}`;
        document.getElementById('quizDiffLabel').textContent = `🎯 ${this.selectedDiff.charAt(0).toUpperCase() + this.selectedDiff.slice(1)}`;
    },

    renderQuestion() {
        const q = this.questions[this.currentIdx];
        if (!q) return;

        const total = this.questions.length;
        const pct = (this.currentIdx / total) * 100;
        document.getElementById('quizProgressFill').style.width = pct + '%';
        document.getElementById('quizProgressText').textContent = `${this.currentIdx + 1} / ${total}`;
        document.getElementById('questionNum').textContent = `Question ${this.currentIdx + 1} of ${total}`;
        document.getElementById('questionText').textContent = q.q;

        const letters = ['A', 'B', 'C', 'D'];
        const grid = document.getElementById('optionsGrid');
        grid.innerHTML = q.options.map((opt, i) => `
      <button class="option-btn" data-idx="${i}" id="opt-${i}">
        <span class="option-letter">${letters[i]}</span>
        <span>${opt.replace(/^[A-D]\)\s*/, '')}</span>
      </button>`).join('');

        grid.querySelectorAll('.option-btn').forEach(btn => {
            btn.addEventListener('click', () => this.selectAnswer(parseInt(btn.dataset.idx)));
        });

        document.getElementById('answerFeedback').style.display = 'none';
        document.getElementById('questionCard').classList.add('slide-down');
        setTimeout(() => document.getElementById('questionCard').classList.remove('slide-down'), 300);
    },

    selectAnswer(idx) {
        // Disable all buttons
        document.querySelectorAll('.option-btn').forEach(b => b.disabled = true);

        const q = this.questions[this.currentIdx];
        const isCorrect = idx === q.answer;
        this.answers.push(idx);

        if (isCorrect) this.correct++;
        else this.wrong++;

        // Visual feedback
        document.querySelectorAll('.option-btn').forEach((btn, i) => {
            if (i === q.answer) btn.classList.add('correct');
            else if (i === idx && !isCorrect) btn.classList.add('wrong');
        });

        // Show explanation
        const feedback = document.getElementById('answerFeedback');
        const header = document.getElementById('feedbackHeader');
        const explanation = document.getElementById('feedbackExplanation');

        header.innerHTML = isCorrect
            ? '<span class="feedback-correct">✅ Correct!</span>'
            : `<span class="feedback-wrong">❌ Incorrect — Correct answer: ${['A', 'B', 'C', 'D'][q.answer]}</span>`;
        explanation.textContent = q.explanation || 'Review your notes on this topic for more details.';
        feedback.style.display = 'block';

        // Next button
        const nextBtn = document.getElementById('nextQuestionBtn');
        const isLast = this.currentIdx >= this.questions.length - 1;
        nextBtn.textContent = isLast ? '📊 See Results' : 'Next Question →';
        nextBtn.onclick = () => {
            if (isLast) this.showResults();
            else { this.currentIdx++; this.renderQuestion(); }
        };
    },

    startTimer() {
        this.elapsed = 0;
        clearInterval(this.timerInterval);
        this.timerInterval = setInterval(() => {
            this.elapsed++;
            const m = Math.floor(this.elapsed / 60).toString().padStart(2, '0');
            const s = (this.elapsed % 60).toString().padStart(2, '0');
            document.getElementById('timerDisplay').textContent = `${m}:${s}`;
        }, 1000);
    },

    stopTimer() {
        clearInterval(this.timerInterval);
    },

    async showResults() {
        this.stopTimer();
        document.getElementById('quizActive').style.display = 'none';
        const resultsEl = document.getElementById('quizResults');
        resultsEl.style.display = 'block';

        const total = this.questions.length;
        const score = Math.round((this.correct / total) * 100);
        const timeStr = `${Math.floor(this.elapsed / 60)}m ${this.elapsed % 60}s`;

        // Animate score ring
        const offset = 314 - (314 * score / 100);
        const circle = document.getElementById('scoreCircle');
        circle.style.transition = 'stroke-dashoffset 1.5s ease';
        circle.style.strokeDashoffset = offset;

        // Numbers
        document.getElementById('scoreValue').textContent = score + '%';
        document.getElementById('rsCorrect').textContent = this.correct;
        document.getElementById('rsWrong').textContent = this.wrong;
        document.getElementById('rsTime').textContent = timeStr;

        // Message
        const emoji = UI.getScoreEmoji(score);
        const msg = score >= 80 ? `${emoji} Excellent work! You've mastered this topic!`
            : score >= 60 ? `${emoji} Good job! A bit more practice and you'll ace it!`
                : score >= 40 ? `${emoji} Keep going! Review the explanations and try again.`
                    : `${emoji} Don't give up! Learning takes time. Review the topic and retry.`;
        document.getElementById('resultsMessage').textContent = msg;

        // Review items
        const review = document.getElementById('resultsReview');
        review.innerHTML = '<h4 style="color:var(--text-300);margin-bottom:1rem;font-size:0.88rem">📋 Review</h4>' +
            this.questions.map((q, i) => {
                const correct = this.answers[i] === q.answer;
                const userAns = this.answers[i] !== undefined ? q.options[this.answers[i]] : 'Not answered';
                const correctAns = q.options[q.answer];
                return `<div class="review-item">
          <div class="review-q">${i + 1}. ${q.q}</div>
          <div class="review-a ${correct ? 'right' : 'wrong'}">
            ${correct ? '✅' : '❌'} Your answer: ${userAns?.replace(/^[A-D]\)\s*/, '')}
            ${!correct ? ` | Correct: ${correctAns?.replace(/^[A-D]\)\s*/, '')}` : ''}
          </div>
        </div>`;
            }).join('');

        // Save quiz data
        const quizRecord = {
            topic: this.selectedTopic,
            score,
            correct: this.correct,
            wrong: this.wrong,
            total,
            date: new Date().toISOString(),
            time: this.elapsed
        };
        State.progress.quizzesTaken.push(quizRecord);

        // Streak update
        const today = new Date().toISOString().split('T')[0];
        if (State.progress.lastActivity !== today) State.progress.streak = (State.progress.streak || 0) + 1;
        State.progress.lastActivity = today;
        State.save();

        // AI feedback
        document.getElementById('aiFeedbackText').innerHTML = '<div class="typing-dots"><span></span><span></span><span></span></div>';
        if (State.user.apiKey) {
            const feedback = await API.generateFeedback(
                this.selectedTopic, score, this.correct, this.wrong, this.questions, this.answers
            );
            if (feedback) {
                document.getElementById('aiFeedbackText').textContent = feedback;
            } else {
                this.setDemoFeedback(score);
            }
        } else {
            this.setDemoFeedback(score);
        }

        // Achievements check
        this.checkAchievements(score, total);
    },

    setDemoFeedback(score) {
        const feedbacks = [
            score >= 80 ? `Outstanding performance on ${this.selectedTopic}! You clearly have a strong grasp of the concepts. Focus on expanding to adjacent topics in your learning path to build a comprehensive understanding.` :
                score >= 60 ? `Good effort on the ${this.selectedTopic} quiz! You understand the fundamentals well. To improve further, review the questions you missed and pay special attention to the underlying mechanisms.` :
                    `Keep pushing! The ${this.selectedTopic} concepts can be challenging at first. Try going back to the learning module, reading through the key terms, and attempting the quiz again. Consistent practice is the key to mastery!`
        ];
        document.getElementById('aiFeedbackText').textContent = feedbacks[0];
    },

    checkAchievements(score, total) {
        const newly = [];
        const q = State.progress.quizzesTaken;
        if (q.length === 1) newly.push('first_lesson');
        if (score === 100) newly.push('quiz_master');
        if (score === 100 && total >= 10) newly.push('perfect_10');
        if (q.length >= 5) newly.push('quiz_5');
        if (State.progress.topicsLearned.length >= 5) newly.push('five_topics');

        newly.forEach(id => {
            if (!State.progress.achievements) State.progress.achievements = [];
            if (!State.progress.achievements.includes(id)) {
                State.progress.achievements.push(id);
                const ach = ACHIEVEMENTS.find(a => a.id === id);
                if (ach) UI.toast(`🏆 Achievement Unlocked: ${ach.name}!`, 'success', 5000);
            }
        });
        State.save();
    },

    showSetup() {
        document.getElementById('quizSetup').style.display = 'block';
        document.getElementById('quizActive').style.display = 'none';
        document.getElementById('quizResults').style.display = 'none';
        this.renderRecentQuizzes();
    },

    renderRecentQuizzes() {
        const list = document.getElementById('recentQuizList');
        if (!list) return;
        const recent = [...State.progress.quizzesTaken].reverse().slice(0, 5);
        if (!recent.length) {
            list.innerHTML = '<p style="color:var(--text-500);font-size:0.85rem">No quizzes taken yet. Start your first quiz!</p>';
            return;
        }
        list.innerHTML = recent.map(q => {
            const date = new Date(q.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
            return `<div class="recent-quiz-item">
        <span class="rqi-topic">🧬 ${q.topic === 'random' ? 'Mixed' : q.topic}</span>
        <span class="rqi-score" style="color:${UI.getScoreColor(q.score)}">${q.score}%</span>
        <span class="rqi-date">${date}</span>
      </div>`;
        }).join('');
    }
};
