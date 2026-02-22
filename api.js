// ===== GEMINI API INTEGRATION =====
const API = {
    BASE_URL: 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent',

    async call(prompt, systemContext = '') {
        const key = State.user.apiKey;
        if (!key) return null;

        const fullPrompt = systemContext
            ? `${systemContext}\n\n${prompt}`
            : prompt;

        try {
            const res = await fetch(`${this.BASE_URL}?key=${key}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contents: [{ parts: [{ text: fullPrompt }] }],
                    generationConfig: {
                        temperature: 0.7,
                        maxOutputTokens: 2048,
                        topP: 0.9
                    }
                })
            });
            if (!res.ok) {
                const err = await res.json();
                throw new Error(err.error?.message || 'API error');
            }
            const data = await res.json();
            return data.candidates?.[0]?.content?.parts?.[0]?.text || null;
        } catch (e) {
            console.error('API Error:', e.message);
            return null;
        }
    },

    getSystemContext() {
        return `You are BioLearn AI, an expert biotechnology tutor for ${State.user.level} students.
The student's name is ${State.user.name}. Their focus area is ${State.user.focus}.
Education level: ${State.user.level === 'school' ? 'High School (Grades 9-12), use accessible language, real-world examples, and avoid heavy jargon' : 'University level, use technical terminology, go into molecular mechanisms, reference research'}.
Always structure your responses with clear headings, bullet points, and engaging language.`;
    },

    async generateTopicContent(topic) {
        const sys = this.getSystemContext();
        const prompt = `Generate a comprehensive, engaging learning module about "${topic}" in biotechnology.

Structure your response as follows:
## Introduction
[2-3 sentences introducing the topic with a hook]

## What is ${topic}?
[Core explanation with simple analogy]

## Key Concepts
[3-5 bullet points of major concepts]

## How It Works
[Step-by-step explanation]

## Real-World Applications
[3 real examples in medicine, agriculture, industry, etc.]

## Why It Matters
[Significance and future implications]

## Quick Recap
[3 key takeaways in bullet points]

Keep it educational, engaging, and appropriate for ${State.user.level} level. Use rich markdown formatting.`;
        return this.call(prompt, sys);
    },

    async generateSummary(topic) {
        const sys = this.getSystemContext();
        const prompt = `Create a quick-reference summary card for "${topic}" in biotechnology. Include:
- **Definition**: One sentence
- **Key Process**: 2-3 steps maximum
- **Fun Fact**: One surprising fact
- **Remember**: The single most important thing to know
- **Exam Tip**: One critical exam point

Keep it ultra-concise and memorable. Use markdown formatting.`;
        return this.call(prompt, sys);
    },

    async generateKeyTerms(topic) {
        const sys = this.getSystemContext();
        const prompt = `List 8 essential key terms for "${topic}" in biotechnology. For each term provide:
Term|Definition

Format: term1|definition1
term2|definition2
(exactly like this, one per line, pipe-separated, no extra text before or after)`;
        const result = await this.call(prompt, sys);
        if (!result) return null;
        const lines = result.trim().split('\n').filter(l => l.includes('|'));
        return lines.map(l => {
            const [word, ...def] = l.split('|');
            return { word: word.trim(), def: def.join('|').trim() };
        });
    },

    async generateQuiz(topic, difficulty, numQ, type) {
        const sys = this.getSystemContext();
        const topicName = topic === 'random' ? 'general biotechnology' : topic;
        const typeDesc = type === 'truefalse' ? 'True/False' : type === 'mixed' ? 'a mix of MCQ and True/False' : 'Multiple Choice (4 options each)';
        const diffDesc = {
            easy: 'basic recall and understanding',
            medium: 'application and analysis',
            hard: 'synthesis, evaluation, and complex mechanisms',
            adaptive: 'a mix of easy to hard questions'
        }[difficulty] || 'medium difficulty';

        const prompt = `Generate exactly ${numQ} ${typeDesc} questions about ${topicName} in biotechnology.
Difficulty: ${diffDesc} for ${State.user.level} students.

Return ONLY valid JSON array, no other text. Format:
[
  {
    "q": "question text",
    "options": ["A) option1", "B) option2", "C) option3", "D) option4"],
    "answer": 0,
    "explanation": "brief explanation why this answer is correct"
  }
]

For True/False: options should be ["A) True", "B) False"], answer is 0 or 1.
Make questions clear, unambiguous, and educational.`;

        const result = await this.call(prompt, sys);
        if (!result) return null;

        try {
            const jsonMatch = result.match(/\[[\s\S]*\]/);
            if (jsonMatch) return JSON.parse(jsonMatch[0]);
        } catch (e) { console.error('Quiz parse error:', e); }
        return null;
    },

    async generateFeedback(topic, score, correct, wrong, questions, answers) {
        const sys = this.getSystemContext();
        const wrongTopics = questions
            .filter((_, i) => answers[i] !== questions[i].answer)
            .map(q => q.q.substring(0, 60))
            .slice(0, 3)
            .join('; ');

        const prompt = `A student scored ${score}% (${correct} correct, ${wrong} wrong) on a quiz about "${topic}".
Wrongly answered questions included: ${wrongTopics || 'none specific'}.

Provide personalized, encouraging feedback in 3-4 sentences that:
1. Acknowledges their performance positively
2. Identifies specific areas to review
3. Gives one actionable study tip
4. Ends with encouragement

Keep it warm, specific, and motivating. No bullet points, just flowing paragraphs.`;
        return this.call(prompt, sys);
    },

    async generateInsights(topicsLearned, quizData) {
        const sys = this.getSystemContext();
        const avgScore = quizData.length > 0
            ? Math.round(quizData.reduce((a, b) => a + b.score, 0) / quizData.length)
            : 0;
        const prompt = `A biotechnology student has learned ${topicsLearned.length} topics and taken ${quizData.length} quizzes with an average score of ${avgScore}%.
Topics learned: ${topicsLearned.slice(0, 6).join(', ') || 'just starting'}.

Generate 4 personalized learning insights as JSON array:
[
  {"icon": "emoji", "text": "insight text (1-2 sentences)"},
  ...
]
Make insights specific, actionable, and encouraging. Return ONLY the JSON array.`;
        const result = await this.call(prompt, sys);
        if (!result) return null;
        try {
            const match = result.match(/\[[\s\S]*\]/);
            if (match) return JSON.parse(match[0]);
        } catch (e) { }
        return null;
    },

    async generateLearningPath() {
        const sys = this.getSystemContext();
        const prompt = `Create a personalized biotechnology learning path for a ${State.user.level} student focusing on ${State.user.focus}.

Return a JSON array of 6 learning units:
[
  {
    "title": "Unit Title",
    "description": "What they'll learn",
    "icon": "emoji",
    "subtopics": [
      {"name": "subtopic 1", "icon": "emoji", "type": "lesson"},
      {"name": "subtopic 2", "icon": "emoji", "type": "quiz"}
    ]
  }
]

Make it progressive from fundamentals to advanced. Return ONLY the JSON array.`;
        const result = await this.call(prompt, sys);
        if (!result) return null;
        try {
            const match = result.match(/\[[\s\S]*\]/);
            if (match) return JSON.parse(match[0]);
        } catch (e) { }
        return null;
    }
};
