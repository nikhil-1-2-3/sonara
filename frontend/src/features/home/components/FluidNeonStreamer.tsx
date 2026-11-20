import React, { useEffect, useRef } from "react";

interface FluidPoint {
  x: number;
  y: number;
  dx: number;
  dy: number;
  z: number;
  age: number;
}

interface FluidDroplet {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  maxLife: number;
  life: number;
}

export const FluidNeonStreamer: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = canvas.parentElement?.clientWidth || window.innerWidth);
    let height = (canvas.height = canvas.parentElement?.clientHeight || 750);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = canvas.parentElement?.clientWidth || window.innerWidth;
      height = canvas.height = canvas.parentElement?.clientHeight || 750;
    };

    window.addEventListener("resize", handleResize);

    // Large, voluminous fluid streamer (200 points for extra lengthy tail)
    const MAX_TRAIL = 200;
    const trail: FluidPoint[] = [];
    const droplets: FluidDroplet[] = [];

    let time = 0;
    let prevX = width * 0.35;
    let prevY = height * 0.35;

    // Pre-populate trail
    for (let i = 0; i < MAX_TRAIL; i++) {
      trail.push({ x: prevX, y: prevY, dx: 0, dy: 0, z: 0, age: i });
    }

    const render = () => {
      time += 0.016;

      ctx.clearRect(0, 0, width, height);

      // ==============================================================
      // 3D ROTATION & WEAVING IN BETWEEN THE LETTER GAPS
      // The headline has:
      // Line 1 ("Time to Relax,") at ~25% height
      // Gap between Line 1 & Line 2 at ~38% height
      // Line 2 ("[User Name]") at ~50% height
      // ==============================================================
      const letterStartX = width * 0.04;
      const letterSpanX = Math.min(width * 0.82, 1100);
      const letterMidGapY = height * 0.36; // Exact gap between the two text lines
      const verticalSwing = Math.min(height * 0.22, 150);

      // Rotating 3D Lissajous / Trefoil trajectory threading through the letters
      const theta = time * 0.75;
      const phi = time * 1.5;

      // Horizontal sweep across letters
      const headX = letterStartX + letterSpanX * (0.5 + 0.46 * Math.cos(theta) + 0.08 * Math.sin(phi * 0.5));
      
      // Vertical weaving: explicitly crosses through the middle gap between words/lines
      const headY = letterMidGapY + Math.sin(phi) * verticalSwing + Math.cos(theta * 0.5) * 35;
      
      // Virtual Z depth for 3D rotation feel
      const headZ = Math.sin(theta);

      const dx = headX - prevX;
      const dy = headY - prevY;
      const dist = Math.hypot(dx, dy) || 1;
      const nx = dx / dist;
      const ny = dy / dist;

      prevX = headX;
      prevY = headY;

      // Push new head point into trail
      trail.unshift({
        x: headX,
        y: headY,
        dx: nx,
        dy: ny,
        z: headZ,
        age: 0,
      });

      if (trail.length > MAX_TRAIL) {
        trail.pop();
      }

      // Wake droplets shedding in between the letter spaces
      if (Math.random() < 0.45 && trail.length > 15) {
        const emitIdx = Math.floor(Math.random() * 35);
        const p = trail[emitIdx];
        if (p) {
          droplets.push({
            x: p.x + (Math.random() - 0.5) * 28,
            y: p.y + (Math.random() - 0.5) * 28,
            vx: (Math.random() - 0.5) * 1.2 - p.dx * 0.4,
            vy: (Math.random() - 0.5) * 1.2 - p.dy * 0.4,
            size: Math.random() * 5 + 2.5,
            maxLife: 70 + Math.random() * 50,
            life: 0,
          });
        }
      }

      // Render wake droplets
      for (let i = droplets.length - 1; i >= 0; i--) {
        const d = droplets[i];
        d.x += d.vx;
        d.y += d.vy;
        d.life++;
        const lifeRatio = 1 - d.life / d.maxLife;

        if (lifeRatio <= 0) {
          droplets.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalCompositeOperation = "screen";
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.size * lifeRatio, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(74, 222, 128, ${0.5 * lifeRatio})`;
        ctx.shadowColor = "rgba(34, 197, 94, 0.7)";
        ctx.shadowBlur = 14;
        ctx.fill();
        ctx.restore();
      }

      if (trail.length < 4) {
        animationFrameId = requestAnimationFrame(render);
        return;
      }

      // ==============================================================
      // CONSTRUCT MUCH BIGGER & THICKER FLUID RIBBON
      // Max width scaled to 85px - 110px for voluminous presence!
      // ==============================================================
      const leftBoundary: { x: number; y: number }[] = [];
      const rightBoundary: { x: number; y: number }[] = [];

      const baseWidth = Math.min(width * 0.08, 92); // Substantially bigger fluid body!

      for (let i = 0; i < trail.length; i++) {
        const p = trail[i];
        const next = trail[i + 1] || p;
        const prev = trail[i - 1] || p;

        const dirX = next.x - prev.x;
        const dirY = next.y - prev.y;
        const dLen = Math.hypot(dirX, dirY) || 1;

        const normX = -dirY / dLen;
        const normY = dirX / dLen;

        const progress = i / trail.length; // 0 at head, 1 at tail tip
        
        // Voluminous belly taper: thick voluptuous body, long tapering tail
        const taper = Math.sin(Math.PI * Math.pow(1 - progress, 0.55));
        
        // Liquid swimming undulation traveling down the body
        const wave = Math.sin(time * 3.4 - i * 0.12) * (1 - progress) * 20;
        const widthHalf = (baseWidth * 0.5 * taper) + 1.5;

        leftBoundary.push({
          x: p.x + normX * (widthHalf + wave),
          y: p.y + normY * (widthHalf + wave),
        });

        rightBoundary.push({
          x: p.x - normX * (widthHalf - wave),
          y: p.y - normY * (widthHalf - wave),
        });
      }

      ctx.save();
      ctx.globalCompositeOperation = "screen";

      // -------------------------------------------------------------
      // Pass 1: Massive Volumetric Atmospheric Dim Neon Glow
      // -------------------------------------------------------------
      ctx.beginPath();
      ctx.moveTo(leftBoundary[0].x, leftBoundary[0].y);

      for (let i = 1; i < leftBoundary.length; i++) {
        const xc = (leftBoundary[i].x + leftBoundary[i - 1].x) * 0.5;
        const yc = (leftBoundary[i].y + leftBoundary[i - 1].y) * 0.5;
        ctx.quadraticCurveTo(leftBoundary[i - 1].x, leftBoundary[i - 1].y, xc, yc);
      }

      for (let i = rightBoundary.length - 1; i >= 0; i--) {
        const prevIdx = Math.min(i + 1, rightBoundary.length - 1);
        const xc = (rightBoundary[i].x + rightBoundary[prevIdx].x) * 0.5;
        const yc = (rightBoundary[i].y + rightBoundary[prevIdx].y) * 0.5;
        ctx.quadraticCurveTo(rightBoundary[prevIdx].x, rightBoundary[prevIdx].y, xc, yc);
      }

      ctx.closePath();

      const headPos = trail[0];
      const tailPos = trail[trail.length - 1];
      const glowGrad = ctx.createLinearGradient(headPos.x, headPos.y, tailPos.x, tailPos.y);
      glowGrad.addColorStop(0, "rgba(74, 222, 128, 0.32)");   // Rich dim neon green
      glowGrad.addColorStop(0.25, "rgba(34, 197, 94, 0.24)"); // Emerald fluid
      glowGrad.addColorStop(0.65, "rgba(21, 128, 61, 0.12)"); // Atmospheric fade
      glowGrad.addColorStop(1, "rgba(21, 128, 61, 0.0)");     // Fading tail tip

      ctx.fillStyle = glowGrad;
      ctx.shadowColor = "rgba(74, 222, 128, 0.6)";
      ctx.shadowBlur = 60; // Deep volumetric light cast!
      ctx.fill();

      // -------------------------------------------------------------
      // Pass 2: Main Viscous Liquid Ribbon Body
      // -------------------------------------------------------------
      const bodyGrad = ctx.createLinearGradient(headPos.x, headPos.y, tailPos.x, tailPos.y);
      bodyGrad.addColorStop(0, "rgba(163, 230, 53, 0.55)");   // Glowing chartreuse
      bodyGrad.addColorStop(0.2, "rgba(74, 222, 128, 0.42)");  // Vibrant neon green
      bodyGrad.addColorStop(0.55, "rgba(34, 197, 94, 0.25)"); // Dim fluid green
      bodyGrad.addColorStop(1, "rgba(21, 128, 61, 0.0)");

      ctx.fillStyle = bodyGrad;
      ctx.shadowColor = "rgba(163, 230, 53, 0.65)";
      ctx.shadowBlur = 30;
      ctx.fill();

      // -------------------------------------------------------------
      // Pass 3: Luminous Fluid Core Spine Filament
      // -------------------------------------------------------------
      ctx.beginPath();
      ctx.moveTo(trail[0].x, trail[0].y);

      for (let i = 1; i < trail.length - 1; i++) {
        const xc = (trail[i].x + trail[i + 1].x) * 0.5;
        const yc = (trail[i].y + trail[i + 1].y) * 0.5;
        ctx.quadraticCurveTo(trail[i].x, trail[i].y, xc, yc);
      }

      ctx.lineWidth = 6;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      const spineGrad = ctx.createLinearGradient(headPos.x, headPos.y, tailPos.x, tailPos.y);
      spineGrad.addColorStop(0, "rgba(255, 255, 255, 0.75)");  // Brilliant white-green core
      spineGrad.addColorStop(0.12, "rgba(190, 242, 100, 0.65)"); // Electric chartreuse
      spineGrad.addColorStop(0.45, "rgba(74, 222, 128, 0.35)");
      spineGrad.addColorStop(1, "rgba(34, 197, 94, 0.0)");

      ctx.strokeStyle = spineGrad;
      ctx.shadowColor = "rgba(163, 230, 53, 0.9)";
      ctx.shadowBlur = 18;
      ctx.stroke();

      // -------------------------------------------------------------
      // Pass 4: Voluminous Glowing Fluid Head Droplet
      // -------------------------------------------------------------
      ctx.beginPath();
      ctx.arc(headPos.x, headPos.y, baseWidth * 0.55, 0, Math.PI * 2);
      const headRadGrad = ctx.createRadialGradient(
        headPos.x - 3,
        headPos.y - 3,
        2,
        headPos.x,
        headPos.y,
        baseWidth * 0.7
      );
      headRadGrad.addColorStop(0, "rgba(255, 255, 255, 0.85)");
      headRadGrad.addColorStop(0.35, "rgba(163, 230, 53, 0.65)");
      headRadGrad.addColorStop(0.7, "rgba(74, 222, 128, 0.35)");
      headRadGrad.addColorStop(1, "rgba(74, 222, 128, 0.0)");

      ctx.fillStyle = headRadGrad;
      ctx.shadowColor = "rgba(74, 222, 128, 0.95)";
      ctx.shadowBlur = 35;
      ctx.fill();

      ctx.restore();

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none z-0 overflow-hidden mix-blend-screen opacity-100"
      style={{
        filter: "blur(0.5px)",
      }}
    />
  );
};
