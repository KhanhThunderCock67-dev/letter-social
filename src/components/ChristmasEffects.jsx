import { useEffect, useRef } from "react";

const LIGHT_COLORS = ["red", "gold", "green", "blue"];
const LIGHT_BULBS = Array.from({ length: 24 }, (_, i) => ({
  id: i,
  color: LIGHT_COLORS[i % LIGHT_COLORS.length],
  delay: (i % 4) * 0.45,
}));

// Deterministic pseudo-random helper in [0, 1)
function seeded(seed) {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function createFlakes(width, height, count) {
  return Array.from({ length: count }, (_, i) => {
    const r1 = seeded(i * 3 + 1);
    const r2 = seeded(i * 3 + 2);
    const r3 = seeded(i * 3 + 3);
    const r4 = seeded(i * 3 + 4);
    const radius = 2 + r1 * 3.4;

    return {
      x: r2 * width,
      y: r3 * height,
      radius,
      // Continuous unique speed per flake so they never form horizontal bands
      speedY: 0.45 + r1 * 1.15 + r4 * 0.35,
      swayAmp: 0.25 + r4 * 0.65,
      swayFreq: 0.008 + r2 * 0.014,
      phase: r3 * Math.PI * 2,
      rotation: r4 * Math.PI * 2,
      rotSpeed: (i % 2 === 0 ? 1 : -1) * (0.004 + r1 * 0.012),
      isStar: i % 3 === 0,
      alpha: 0.45 + r1 * 0.45,
    };
  });
}

function drawCrystal(ctx, x, y, r, rotation) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 3) * i;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    ctx.moveTo(0, 0);
    ctx.lineTo(cos * r, sin * r);
    const bx = cos * r * 0.62;
    const by = sin * r * 0.62;
    const bLen = r * 0.34;
    ctx.moveTo(bx, by);
    ctx.lineTo(
      bx + Math.cos(angle + 0.65) * bLen,
      by + Math.sin(angle + 0.65) * bLen
    );
    ctx.moveTo(bx, by);
    ctx.lineTo(
      bx + Math.cos(angle - 0.65) * bLen,
      by + Math.sin(angle - 0.65) * bLen
    );
  }
  ctx.stroke();
  ctx.restore();
}

function ChristmasEffects() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let flakes = createFlakes(width, height, width < 640 ? 34 : 64);

    function applyCanvasSize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function handleResize() {
      const prevWidth = width || 1;
      const prevHeight = height || 1;
      width = window.innerWidth;
      height = window.innerHeight;
      applyCanvasSize();

      const targetCount = width < 640 ? 34 : 64;
      if (flakes.length !== targetCount) {
        // Re-distribute cleanly when crossing desktop <-> mobile breakpoint
        flakes = createFlakes(width, height, targetCount);
      } else {
        // Scale positions proportionally so flakes never clump into lines
        for (let i = 0; i < flakes.length; i++) {
          flakes[i].x = (flakes[i].x / prevWidth) * width;
          flakes[i].y = (flakes[i].y / prevHeight) * height;
        }
      }
    }

    applyCanvasSize();
    let tick = 0;
    let lastTime = performance.now();
    let rafId = 0;

    function render(now) {
      // Clamp delta time so tab-switching never teleports flakes into bands
      const dt = Math.min((now - lastTime) / 16.67, 2.5);
      lastTime = now;
      tick += dt;

      ctx.clearRect(0, 0, width, height);

      const isDark =
        document.documentElement.getAttribute("data-theme") === "dark";

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.y += f.speedY * dt;
        f.x += Math.sin(tick * f.swayFreq + f.phase) * f.swayAmp * dt;
        f.rotation += f.rotSpeed * dt;

        if (f.y - f.radius > height + 12) {
          // Staggered top respawn prevents synchronized horizontal waves
          f.y = -12 - seeded(tick + i * 7) * 40;
          f.x = seeded(tick * 1.3 + i * 13) * width;
        }
        if (f.x < -15) f.x = width + 15;
        if (f.x > width + 15) f.x = -15;

        ctx.save();
        ctx.globalAlpha = f.alpha;

        if (f.isStar) {
          ctx.strokeStyle = isDark ? "#e0f2fe" : "#3b82f6";
          ctx.lineWidth = 1.4;
          ctx.lineCap = "round";
          ctx.shadowColor = isDark
            ? "rgba(186, 230, 253, 0.85)"
            : "rgba(37, 99, 235, 0.35)";
          ctx.shadowBlur = 4;
          drawCrystal(ctx, f.x, f.y, f.radius * 1.4, f.rotation);
        } else {
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
          ctx.fillStyle = isDark ? "#ffffff" : "#dbeafe";
          ctx.shadowColor = isDark
            ? "rgba(255, 255, 255, 0.85)"
            : "rgba(59, 130, 246, 0.45)";
          ctx.shadowBlur = 5;
          ctx.fill();
          ctx.lineWidth = 0.9;
          ctx.strokeStyle = isDark
            ? "rgba(255, 255, 255, 0.9)"
            : "rgba(59, 130, 246, 0.55)";
          ctx.stroke();
        }

        ctx.restore();
      }

      rafId = window.requestAnimationFrame(render);
    }

    rafId = window.requestAnimationFrame(render);
    window.addEventListener("resize", handleResize);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return (
    <>
      {/* Dây đèn nhấp nháy Giáng sinh ngay dưới thanh Header */}
      <div className="xmas-lights" aria-hidden="true">
        {LIGHT_BULBS.map((bulb) => (
          <span
            key={bulb.id}
            className={`xmas-bulb is-${bulb.color}`}
            style={{ animationDelay: `${bulb.delay}s` }}
          />
        ))}
      </div>

      {/* Canvas tuyết rơi mượt 60fps rõ nét trên cả nền sáng & tối */}
      <canvas ref={canvasRef} className="xmas-snow-canvas" aria-hidden="true" />
    </>
  );
}

export default ChristmasEffects;
