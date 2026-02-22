// ===== CANVAS ANIMATIONS =====
const Animations = {
    dnaParticles: [],
    animFrame: null,

    initDNA() {
        const canvas = document.getElementById('dnaCanvas');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');

        const resize = () => {
            canvas.width = canvas.parentElement.offsetWidth;
            canvas.height = canvas.parentElement.offsetHeight;
        };
        resize();
        window.addEventListener('resize', resize);

        let t = 0;
        const draw = () => {
            const W = canvas.width, H = canvas.height;
            ctx.clearRect(0, 0, W, H);

            // Draw DNA double helix
            const waveAmp = 60, waveFreq = 0.012, scrollSpeed = 0.03;
            const steps = 80;
            const stepH = H / steps;

            for (let i = 0; i < steps; i++) {
                const y = i * stepH;
                const phase = i * waveFreq + t;
                const x1 = W / 2 + waveAmp * Math.sin(phase);
                const x2 = W / 2 + waveAmp * Math.sin(phase + Math.PI);
                const alpha = 0.15 + 0.1 * Math.abs(Math.sin(phase));

                // Strand 1
                ctx.beginPath();
                ctx.arc(x1, y, 4, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(6,182,212,${alpha * 1.5})`;
                ctx.fill();

                // Strand 2
                ctx.beginPath();
                ctx.arc(x2, y, 4, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(124,58,237,${alpha * 1.5})`;
                ctx.fill();

                // Base pairs
                if (i % 8 === 0) {
                    const progress = (Math.sin(phase) + 1) / 2;
                    const bx1 = Math.min(x1, x2);
                    const bx2 = Math.max(x1, x2);
                    const bw = bx2 - bx1;
                    const grad = ctx.createLinearGradient(bx1, y, bx2, y);
                    grad.addColorStop(0, `rgba(6,182,212,${alpha * 0.8})`);
                    grad.addColorStop(1, `rgba(124,58,237,${alpha * 0.8})`);
                    ctx.beginPath();
                    ctx.moveTo(bx1, y);
                    ctx.lineTo(bx2, y);
                    ctx.strokeStyle = grad;
                    ctx.lineWidth = 1.5;
                    ctx.stroke();
                }
            }

            t += scrollSpeed;
            requestAnimationFrame(draw);
        };
        draw();
    },

    initParticles() {
        const container = document.getElementById('particles');
        if (!container) return;

        const createParticle = () => {
            const p = document.createElement('div');
            const symbols = ['🧬', '⚗️', '🔬', '🦠', '💊', '🧪'];
            p.style.cssText = `
        position: absolute;
        font-size: ${8 + Math.random() * 10}px;
        left: ${Math.random() * 100}%;
        bottom: -20px;
        opacity: 0;
        --dx: ${(Math.random() - 0.5) * 100}px;
        animation: particleDrift ${8 + Math.random() * 12}s linear infinite;
        animation-delay: ${Math.random() * 10}s;
        pointer-events: none;
        user-select: none;
      `;
            p.textContent = symbols[Math.floor(Math.random() * symbols.length)];
            container.appendChild(p);
        };

        for (let i = 0; i < 15; i++) createParticle();
    }
};
