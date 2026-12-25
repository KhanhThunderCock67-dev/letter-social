import { useEffect, useRef } from "react";

const LIGHT_COLORS = ["red", "gold", "green", "blue"];
const LIGHT_BULBS = Array.from({ length: 24 }, (_, i) => ({
  id: i,
  color: LIGHT_COLORS[i % LIGHT_COLORS.length],
  delay: (i % 4) * 0.45,
}));

function createFlakes(width, height, count = 65) {
  return Array.from({ length: count }, (_, i) => {
    const depth = (i % 3) + 1; // 1 = far, 2 = mid, 3 = near
    return {
      x: ((i * 137.5) % 100) * (width / 100),
      y: ((i * 73.1) % 100) * (height / 100),
      radius: depth === 1 ? 2.2 : depth === 2 ? 3.8 : 5.6,
      speedY: depth === 1 ? 0.55 : depth === 2 ? 1.0 : 1.55,
      swayAmp: depth * 0.45,
      swayFreq: 0.008 + (i % 5) * 0.003,
      phase: i * 1.1,
      rotation: (i * 0.7) % (Math.PI * 2),
      rotSpeed: (i % 2 === 0 ? 1 : -1) * (0.006 + (i % 4) * 0.003),
      isStar: i % 3 === 0,
      alpha: depth === 1 ? 0.55 : depth === 2 ? 0.75 : 0.92,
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
    // Tiny side branches for authentic snowflake shape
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

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    const flakes = createFlakes(width, height, 68);
    let tick = 0;
    let rafId = 0;

    function render() {
      tick += 1;
      ctx.clearRect(0, 0, width, height);

      const isDark =
        document.documentElement.getAttribute("data-theme") === "dark";

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.y += f.speedY;
        f.x += Math.sin(tick * f.swayFreq + f.phase) * f.swayAmp;
        f.rotation += f.rotSpeed;

        if (f.y - f.radius > height + 10) {
          f.y = -12;
          f.x = ((f.x + 137) % width + width) % width;
        }
        if (f.x < -15) f.x = width + 15;
        if (f.x > width + 15) f.x = -15;

        ctx.save();
        ctx.globalAlpha = f.alpha;

        if (f.isStar) {
          // Crisp icy-blue snowflake visible on both white cards & dark mode
          ctx.strokeStyle = isDark ? "#e0f2fe" : "#3b82f6";
          ctx.lineWidth = 1.4;
          ctx.lineCap = "round";
          ctx.shadowColor = isDark
            ? "rgba(186, 230, 253, 0.85)"
            : "rgba(37, 99, 235, 0.35)";
          ctx.shadowBlur = 4;
          drawCrystal(ctx, f.x, f.y, f.radius * 1.45, f.rotation);
        } else {
          // Soft frosted snow dot with crisp icy-blue rim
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
    window.addEventListener("resize", resize);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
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
