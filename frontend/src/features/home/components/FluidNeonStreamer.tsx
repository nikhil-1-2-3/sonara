import React, { useEffect, useRef } from "react";

interface FluidPoint {
  x: number;
  y: number;
  dx: number;
  dy: number;
  age: number;
}

interface FluidDroplet {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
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
    let height = (canvas.height = canvas.parentElement?.clientHeight || 650);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = canvas.parentElement?.clientWidth || window.innerWidth;
      height = canvas.height = canvas.parentElement?.clientHeight || 650;
    };

    window.addEventListener("resize", handleResize);

    // Trail parameters for the lengthy fluid streamer
    const MAX_TRAIL = 150;
    const trail: FluidPoint[] = [];
    const droplets: FluidDroplet[] = [];

    let time = 0;
    let prevX = width * 0.5;
    let prevY = height * 0.45;

    // Pre-populate trail to avoid abrupt startup
    for (let i = 0; i < MAX_TRAIL; i++) {
      trail.push({ x: prevX, y: prevY, dx: 0, dy: 0, age: i });
    }

    const render = () => {
      time += 0.018;

      ctx.clearRect(0, 0, width, height);

      // Trajectory designed to loop, weave, and wind gracefully around the headline letters
      const cx = width * 0.46;
      const cy = height * 0.44;
      const rx = Math.min(width * 0.44, 480);
      const ry = Math.min(height * 0.38, 220);

      // Sinuous harmonic curve weaving around the letters
      const headX = cx + Math.sin(time * 0.85) * rx + Math.cos(time * 1.9) * (rx * 0.28);
      const headY = cy + Math.sin(time * 1.45) * ry + Math.cos(time * 0.55) * (ry * 0.32);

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
        age: 0,
      });

      if (trail.length > MAX_TRAIL) {
        trail.pop();
      }

      // Occasionally emit bioluminescent wake droplets
      if (Math.random() < 0.35 && trail.length > 10) {
        const emitIdx = Math.floor(Math.random() * 25);
        const p = trail[emitIdx];
        if (p) {
          droplets.push({
            x: p.x + (Math.random() - 0.5) * 16,
            y: p.y + (Math.random() - 0.5) * 16,
            vx: (Math.random() - 0.5) * 0.6 - p.dx * 0.3,
            vy: (Math.random() - 0.5) * 0.6 - p.dy * 0.3,
            size: Math.random() * 3.5 + 1.5,
            alpha: 0.5,
            maxLife: 60 + Math.random() * 40,
            life: 0,
          });
        }
      }

      // Update and render droplets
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
        ctx.fillStyle = `rgba(74, 222, 128, ${0.45 * lifeRatio})`;
        ctx.shadowColor = "rgba(34, 197, 94, 0.6)";
        ctx.shadowBlur = 10;
        ctx.fill();
        ctx.restore();
      }

      if (trail.length < 3) {
        animationFrameId = requestAnimationFrame(render);
        return;
      }

      // Build left and right ribbon boundary points with fluid wave physics
      const leftBoundary: { x: number; y: number }[] = [];
      const rightBoundary: { x: number; y: number }[] = [];

      const baseWidth = Math.min(width * 0.035, 34);

      for (let i = 0; i < trail.length; i++) {
        const p = trail[i];
        const next = trail[i + 1] || p;
        const prev = trail[i - 1] || p;

        // Direction vector
        const dirX = next.x - prev.x;
        const dirY = next.y - prev.y;
        const dLen = Math.hypot(dirX, dirY) || 1;

        // Normal perpendicular vector
        const normX = -dirY / dLen;
        const normY = dirX / dLen;

        const progress = i / trail.length; // 0 at head, 1 at tail tip
        // Smooth droplet tapering: rounded head, thick body, razor tail
        const taper = Math.sin(Math.PI * Math.pow(1 - progress, 0.65));
        
        // Fluid harmonic wave undulation traveling down the body
        const wave = Math.sin(time * 3.8 - i * 0.14) * (1 - progress) * 11;
        const widthHalf = (baseWidth * 0.5 * taper) + 1;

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
      // Pass 1: Wide, Dim Neon Green Atmospheric Ambient Glow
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

      // Dim neon green gradient
      const headPos = trail[0];
      const tailPos = trail[trail.length - 1];
      const glowGrad = ctx.createLinearGradient(headPos.x, headPos.y, tailPos.x, tailPos.y);
      glowGrad.addColorStop(0, "rgba(74, 222, 128, 0.22)");   // Dim luminous neon green
      glowGrad.addColorStop(0.3, "rgba(34, 197, 94, 0.16)");  // Soft emerald
      glowGrad.addColorStop(0.7, "rgba(21, 128, 61, 0.08)");  // Deep fading green
      glowGrad.addColorStop(1, "rgba(21, 128, 61, 0.0)");     // Transparent tail tip

      ctx.fillStyle = glowGrad;
      ctx.shadowColor = "rgba(74, 222, 128, 0.45)";
      ctx.shadowBlur = 40;
      ctx.fill();

      // -------------------------------------------------------------
      // Pass 2: Main Fluid Body Ribbon (Dense, Viscous Neon Liquid)
      // -------------------------------------------------------------
      const bodyGrad = ctx.createLinearGradient(headPos.x, headPos.y, tailPos.x, tailPos.y);
      bodyGrad.addColorStop(0, "rgba(163, 230, 53, 0.40)");  // Light neon chartreuse
      bodyGrad.addColorStop(0.2, "rgba(74, 222, 128, 0.30)"); // Neon green
      bodyGrad.addColorStop(0.6, "rgba(34, 197, 94, 0.18)");  // Dim green
      bodyGrad.addColorStop(1, "rgba(21, 128, 61, 0.0)");

      ctx.fillStyle = bodyGrad;
      ctx.shadowColor = "rgba(163, 230, 53, 0.5)";
      ctx.shadowBlur = 20;
      ctx.fill();

      // -------------------------------------------------------------
      // Pass 3: Luminous Fluid Core Filament (Inner Light Spine)
      // -------------------------------------------------------------
      ctx.beginPath();
      ctx.moveTo(trail[0].x, trail[0].y);

      for (let i = 1; i < trail.length - 1; i++) {
        const xc = (trail[i].x + trail[i + 1].x) * 0.5;
        const yc = (trail[i].y + trail[i + 1].y) * 0.5;
        ctx.quadraticCurveTo(trail[i].x, trail[i].y, xc, yc);
      }

      ctx.lineWidth = 3.5;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      const spineGrad = ctx.createLinearGradient(headPos.x, headPos.y, tailPos.x, tailPos.y);
      spineGrad.addColorStop(0, "rgba(240, 253, 244, 0.55)"); // Pale white-green highlight at head
      spineGrad.addColorStop(0.15, "rgba(163, 230, 53, 0.45)"); // Neon green-yellow core
      spineGrad.addColorStop(0.5, "rgba(74, 222, 128, 0.25)");
      spineGrad.addColorStop(1, "rgba(34, 197, 94, 0.0)");

      ctx.strokeStyle = spineGrad;
      ctx.shadowColor = "rgba(74, 222, 128, 0.7)";
      ctx.shadowBlur = 12;
      ctx.stroke();

      // -------------------------------------------------------------
      // Pass 4: Glowing Head Droplet
      // -------------------------------------------------------------
      ctx.beginPath();
      ctx.arc(headPos.x, headPos.y, baseWidth * 0.45, 0, Math.PI * 2);
      const headRadGrad = ctx.createRadialGradient(
        headPos.x - 2,
        headPos.y - 2,
        1,
        headPos.x,
        headPos.y,
        baseWidth * 0.6
      );
      headRadGrad.addColorStop(0, "rgba(240, 253, 244, 0.65)");
      headRadGrad.addColorStop(0.4, "rgba(163, 230, 53, 0.45)");
      headRadGrad.addColorStop(1, "rgba(74, 222, 128, 0.0)");

      ctx.fillStyle = headRadGrad;
      ctx.shadowColor = "rgba(74, 222, 128, 0.8)";
      ctx.shadowBlur = 24;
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
      className="absolute inset-0 w-full h-full pointer-events-none z-0 overflow-hidden mix-blend-screen opacity-95"
      style={{
        filter: "blur(0.5px)",
      }}
    />
  );
};
