// ===== CHARTS MODULE (Canvas-based) =====
const Charts = {
    perfCtx: null,
    radarCtx: null,

    drawPerformance() {
        const canvas = document.getElementById('performanceChart');
        const emptyEl = document.getElementById('perfChartEmpty');
        if (!canvas) return;

        const quizzes = State.progress.quizzesTaken;
        if (!quizzes.length) {
            if (emptyEl) emptyEl.style.display = 'flex';
            return;
        }
        if (emptyEl) emptyEl.style.display = 'none';

        const ctx = canvas.getContext('2d');
        const data = quizzes.slice(-10).map(q => q.score);
        const labels = quizzes.slice(-10).map((q, i) => `Q${i + 1}`);

        // Set canvas size
        const rect = canvas.parentElement.getBoundingClientRect();
        canvas.width = rect.width || 600;
        canvas.height = 220;

        const W = canvas.width, H = canvas.height;
        const pad = { top: 20, right: 20, bottom: 35, left: 45 };
        const chartW = W - pad.left - pad.right;
        const chartH = H - pad.top - pad.bottom;

        ctx.clearRect(0, 0, W, H);

        // Background grid
        ctx.strokeStyle = 'rgba(148,163,184,0.08)';
        ctx.lineWidth = 1;
        for (let i = 0; i <= 4; i++) {
            const y = pad.top + (chartH / 4) * i;
            ctx.beginPath();
            ctx.moveTo(pad.left, y);
            ctx.lineTo(pad.left + chartW, y);
            ctx.stroke();
            ctx.fillStyle = 'rgba(148,163,184,0.4)';
            ctx.font = '11px Inter, sans-serif';
            ctx.textAlign = 'right';
            ctx.fillText((100 - i * 25) + '%', pad.left - 6, y + 4);
        }

        if (data.length < 2) {
            // Just draw a dot
            const x = pad.left + chartW / 2;
            const y = pad.top + chartH - (data[0] / 100) * chartH;
            ctx.fillStyle = '#06b6d4';
            ctx.beginPath();
            ctx.arc(x, y, 5, 0, Math.PI * 2);
            ctx.fill();
            return;
        }

        const xStep = chartW / (data.length - 1);

        // Area fill
        const grad = ctx.createLinearGradient(0, pad.top, 0, pad.top + chartH);
        grad.addColorStop(0, 'rgba(6,182,212,0.3)');
        grad.addColorStop(1, 'rgba(6,182,212,0)');

        ctx.beginPath();
        data.forEach((d, i) => {
            const x = pad.left + i * xStep;
            const y = pad.top + chartH - (d / 100) * chartH;
            i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        });
        ctx.lineTo(pad.left + (data.length - 1) * xStep, pad.top + chartH);
        ctx.lineTo(pad.left, pad.top + chartH);
        ctx.closePath();
        ctx.fillStyle = grad;
        ctx.fill();

        // Line
        const lineGrad = ctx.createLinearGradient(pad.left, 0, pad.left + chartW, 0);
        lineGrad.addColorStop(0, '#06b6d4');
        lineGrad.addColorStop(1, '#7c3aed');
        ctx.beginPath();
        ctx.strokeStyle = lineGrad;
        ctx.lineWidth = 2.5;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        data.forEach((d, i) => {
            const x = pad.left + i * xStep;
            const y = pad.top + chartH - (d / 100) * chartH;
            i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        });
        ctx.stroke();

        // Dots + labels
        data.forEach((d, i) => {
            const x = pad.left + i * xStep;
            const y = pad.top + chartH - (d / 100) * chartH;

            ctx.beginPath();
            ctx.arc(x, y, 4, 0, Math.PI * 2);
            ctx.fillStyle = '#06b6d4';
            ctx.fill();
            ctx.strokeStyle = '#030712';
            ctx.lineWidth = 2;
            ctx.stroke();

            // X labels
            ctx.fillStyle = 'rgba(148,163,184,0.5)';
            ctx.font = '10px Inter, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(labels[i], x, H - 8);

            // Score labels above dots
            ctx.fillStyle = 'rgba(241,245,249,0.7)';
            ctx.font = 'bold 11px Inter, sans-serif';
            ctx.fillText(d + '%', x, y - 10);
        });
    },

    drawRadar() {
        const canvas = document.getElementById('radarChart');
        if (!canvas) return;

        canvas.width = 280;
        canvas.height = 280;
        const ctx = canvas.getContext('2d');
        const W = canvas.width, H = canvas.height;
        const cx = W / 2, cy = H / 2;
        const R = 100;

        const categories = ['Molecular', 'Genetics', 'Lab Skills', 'Applied', 'Biochem', 'Microbiology'];
        const { topicsLearned, quizzesTaken } = State.progress;

        // Generate values from learned topics
        const catMap = { Molecular: 'molecular', Genetics: 'genetics', 'Lab Skills': 'techniques', Applied: 'biotech', Biochem: 'biochemistry', Microbiology: 'microbiology' };
        const values = categories.map(cat => {
            const cat_id = catMap[cat];
            const catTopics = TOPICS.filter(t => t.cat === cat_id).map(t => t.id || t.name);
            const learnedInCat = catTopics.filter(t => topicsLearned.includes(t)).length;
            const base = catTopics.length > 0 ? (learnedInCat / catTopics.length) : 0;

            // Boost from quiz scores in that category
            const relatedQuizzes = quizzesTaken.filter(q => {
                const topic = TOPICS.find(t => t.name === q.topic);
                return topic?.cat === cat_id;
            });
            const boost = relatedQuizzes.length ? (relatedQuizzes.reduce((a, b) => a + b.score, 0) / relatedQuizzes.length / 100) * 0.5 : 0;
            return Math.min(1, base * 0.5 + boost + 0.1);
        });

        const N = categories.length;

        ctx.clearRect(0, 0, W, H);

        // Draw grid
        for (let ring = 1; ring <= 4; ring++) {
            const r = (R / 4) * ring;
            ctx.beginPath();
            for (let i = 0; i < N; i++) {
                const angle = (Math.PI * 2 * i / N) - Math.PI / 2;
                const x = cx + r * Math.cos(angle);
                const y = cy + r * Math.sin(angle);
                i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
            }
            ctx.closePath();
            ctx.strokeStyle = 'rgba(148,163,184,0.1)';
            ctx.lineWidth = 1;
            ctx.stroke();
        }

        // Draw axes
        for (let i = 0; i < N; i++) {
            const angle = (Math.PI * 2 * i / N) - Math.PI / 2;
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.lineTo(cx + R * Math.cos(angle), cy + R * Math.sin(angle));
            ctx.strokeStyle = 'rgba(148,163,184,0.15)';
            ctx.stroke();
        }

        // Draw radar shape
        ctx.beginPath();
        for (let i = 0; i < N; i++) {
            const angle = (Math.PI * 2 * i / N) - Math.PI / 2;
            const r = R * values[i];
            const x = cx + r * Math.cos(angle);
            const y = cy + r * Math.sin(angle);
            i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.closePath();
        const radarGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, R);
        radarGrad.addColorStop(0, 'rgba(124,58,237,0.3)');
        radarGrad.addColorStop(1, 'rgba(6,182,212,0.2)');
        ctx.fillStyle = radarGrad;
        ctx.fill();
        ctx.strokeStyle = '#06b6d4';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Labels
        ctx.fillStyle = 'rgba(203,213,225,0.8)';
        ctx.font = '11px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        for (let i = 0; i < N; i++) {
            const angle = (Math.PI * 2 * i / N) - Math.PI / 2;
            const labelR = R + 20;
            const x = cx + labelR * Math.cos(angle);
            const y = cy + labelR * Math.sin(angle);
            ctx.fillText(categories[i], x, y);
        }

        // Dots on vertices
        for (let i = 0; i < N; i++) {
            const angle = (Math.PI * 2 * i / N) - Math.PI / 2;
            const r = R * values[i];
            const x = cx + r * Math.cos(angle);
            const y = cy + r * Math.sin(angle);
            ctx.beginPath();
            ctx.arc(x, y, 3.5, 0, Math.PI * 2);
            ctx.fillStyle = '#06b6d4';
            ctx.fill();
        }
    }
};
