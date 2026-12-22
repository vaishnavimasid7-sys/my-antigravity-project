import React, { useEffect, useRef, useState } from 'react';

/**
 * Full-screen responsive 3D-depth Canvas + CSS parallax background renderer.
 * Smoothly cross-fades & warps between 7 distinct futuristic world themes.
 */
export default function WorldBackground({ level, isTransitioning }) {
  const canvasRef = useRef(null);
  const pointerRef = useRef({ x: 0, y: 0, targetX: 0, targetY: 0 });
  const [warpPulse, setWarpPulse] = useState(false);

  useEffect(() => {
    if (isTransitioning) {
      setWarpPulse(true);
      const t = setTimeout(() => setWarpPulse(false), 750);
      return () => clearTimeout(t);
    }
  }, [isTransitioning]);

  useEffect(() => {
    const handlePointerMove = (e) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      pointerRef.current.targetX = nx;
      pointerRef.current.targetY = ny;
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', handlePointerMove);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let animationId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    // Seeded deterministic particle & world entities per level
    const themeKey = level?.key || 'space';
    const particles = createThemeParticles(themeKey, 110);
    const secondaryEntities = createSecondaryEntities(themeKey);

    const startTime = performance.now();

    const render = (now) => {
      const t = (now - startTime) * 0.001;
      const p = pointerRef.current;
      // Smooth spring camera parallax + gentle autonomous drift
      const autoX = Math.sin(t * 0.25) * 0.22;
      const autoY = Math.cos(t * 0.19) * 0.16;
      p.x += (p.targetX * 0.65 + autoX - p.x) * 0.04;
      p.y += (p.targetY * 0.65 + autoY - p.y) * 0.04;

      const camX = p.x;
      const camY = p.y;

      ctx.clearRect(0, 0, width, height);

      // 1. Base atmospheric 3D sky gradient
      drawSkyGradient(ctx, width, height, level.skyGradient, themeKey, t);

      // 2. Theme-specific 3D scenery, clouds, lighting & particles
      switch (themeKey) {
        case 'space':
          drawSpaceGalaxy(ctx, width, height, t, camX, camY, particles, secondaryEntities);
          break;
        case 'cyber':
          drawCyberCity(ctx, width, height, t, camX, camY, particles, secondaryEntities);
          break;
        case 'underwater':
          drawUnderwaterWorld(ctx, width, height, t, camX, camY, particles, secondaryEntities);
          break;
        case 'fantasy':
          drawFantasyWorld(ctx, width, height, t, camX, camY, particles, secondaryEntities);
          break;
        case 'desert':
          drawDesertWorld(ctx, width, height, t, camX, camY, particles, secondaryEntities);
          break;
        case 'ice':
          drawIceWorld(ctx, width, height, t, camX, camY, particles, secondaryEntities);
          break;
        case 'volcano':
          drawVolcanoWorld(ctx, width, height, t, camX, camY, particles, secondaryEntities);
          break;
        default:
          drawSpaceGalaxy(ctx, width, height, t, camX, camY, particles, secondaryEntities);
      }

      animationId = requestAnimationFrame(render);
    };

    animationId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', resize);
    };
  }, [level?.key]);

  return (
    <div className="world-bg-root" aria-hidden="true">
      <canvas ref={canvasRef} className="world-bg-canvas" />
      {/* Subtle center vignette so the background stays immersive without distracting from the arrows */}
      <div className="world-bg-vignette" />
      {/* Smooth warp-portal transition overlay between levels */}
      <div
        className={`world-warp-overlay ${warpPulse ? 'is-active' : ''}`}
        style={{
          '--warp-accent': level?.accent || '#c084fc',
          '--warp-secondary': level?.secondaryAccent || '#00f5ff',
        }}
      />
    </div>
  );
}

/* =========================================================
   PARTICLE & ENTITY FACTORIES
   ========================================================= */
function createThemeParticles(key, count) {
  const paletteMap = {
    space: ['#c084fc', '#00f5ff', '#ff4ecd', '#ffd54f', '#ffffff'],
    cyber: ['#00f5ff', '#ff4ecd', '#38bdf8', '#ffd54f', '#c084fc'],
    underwater: ['#00f5ff', '#38bdf8', '#34d399', '#c084fc', '#e0f2fe'],
    fantasy: ['#ffd54f', '#ff4ecd', '#c084fc', '#00f5ff', '#fff8db'],
    desert: ['#ffd54f', '#fb923c', '#ff4ecd', '#fde68a', '#f472b6'],
    ice: ['#e0f2fe', '#00f5ff', '#38bdf8', '#c084fc', '#ffffff'],
    volcano: ['#ffd54f', '#fb923c', '#ef4444', '#ff4ecd', '#fde047'],
  };
  const colors = paletteMap[key] || paletteMap.space;
  const list = [];
  for (let i = 0; i < count; i++) {
    list.push({
      x: Math.random(),
      y: Math.random(),
      z: 0.15 + Math.random() * 0.85,
      size: 1 + Math.random() * 3.2,
      speed: 0.015 + Math.random() * 0.06,
      phase: Math.random() * Math.PI * 2,
      color: colors[i % colors.length],
    });
  }
  return list;
}

function createSecondaryEntities(key) {
  if (key === 'cyber') {
    const buildings = [];
    for (let i = 0; i < 24; i++) {
      buildings.push({
        xNorm: (i / 23) * 1.16 - 0.08,
        wNorm: 0.045 + ((i * 37) % 10) * 0.005,
        hNorm: 0.22 + ((i * 53) % 12) * 0.038,
        depth: 0.3 + (i % 3) * 0.3,
        neon: ['#00f5ff', '#ff4ecd', '#c084fc', '#ffd54f'][i % 4],
        seed: i * 17.3,
      });
    }
    const flyers = Array.from({ length: 14 }, (_, i) => ({
      y: 0.2 + (i % 7) * 0.075,
      speed: (i % 2 === 0 ? 1 : -1) * (0.06 + (i % 4) * 0.03),
      offset: Math.random(),
      color: i % 2 === 0 ? '#00f5ff' : '#ff4ecd',
      len: 28 + (i % 5) * 14,
    }));
    return { buildings, flyers };
  }

  if (key === 'underwater') {
    const creatures = Array.from({ length: 9 }, (_, i) => ({
      type: i < 4 ? 'jelly' : 'fish',
      x: Math.random(),
      y: 0.18 + (i % 5) * 0.14,
      scale: 0.65 + (i % 3) * 0.28,
      speed: 0.025 + (i % 4) * 0.014,
      dir: i % 2 === 0 ? 1 : -1,
      phase: i * 1.3,
      color: ['#00f5ff', '#ff4ecd', '#c084fc', '#34d399'][i % 4],
    }));
    return { creatures };
  }

  if (key === 'fantasy') {
    const islands = [
      { x: 0.14, y: 0.38, w: 170, h: 52, depth: 0.5, hue: '#c084fc', hasSpire: true, hasFall: true },
      { x: 0.85, y: 0.31, w: 205, h: 62, depth: 0.75, hue: '#00f5ff', hasSpire: true, hasFall: true },
      { x: 0.22, y: 0.72, w: 140, h: 42, depth: 0.9, hue: '#ff4ecd', hasSpire: false, hasFall: false },
      { x: 0.82, y: 0.74, w: 165, h: 46, depth: 0.85, hue: '#ffd54f', hasSpire: true, hasFall: false },
    ];
    return { islands };
  }

  return {};
}

/* =========================================================
   SHARED HELPERS
   ========================================================= */
function drawSkyGradient(ctx, w, h, colors, key, t) {
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, colors[0]);
  grad.addColorStop(0.55, colors[1]);
  grad.addColorStop(1, colors[2]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle breathing ambient light wash
  const pulse = 0.08 + Math.sin(t * 0.7) * 0.03;
  const rad = ctx.createRadialGradient(w * 0.5, h * 0.36, 10, w * 0.5, h * 0.4, Math.max(w, h) * 0.7);
  const glowColor =
    key === 'desert'
      ? `rgba(255, 195, 75, ${pulse + 0.06})`
      : key === 'volcano'
        ? `rgba(255, 90, 45, ${pulse + 0.05})`
        : key === 'underwater'
          ? `rgba(0, 225, 255, ${pulse})`
          : `rgba(192, 132, 252, ${pulse})`;
  rad.addColorStop(0, glowColor);
  rad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, w, h);
}

function drawGlowingOrb(ctx, x, y, r, inner, outer, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  const g = ctx.createRadialGradient(x - r * 0.28, y - r * 0.28, r * 0.08, x, y, r);
  g.addColorStop(0, inner);
  g.addColorStop(0.65, outer);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawSoftCloudBank(ctx, w, h, t, camX, camY, yBase, color1, color2, alpha = 0.22) {
  ctx.save();
  for (let i = 0; i < 6; i++) {
    const cx = ((w * (i * 0.24) + t * (12 + i * 3)) % (w + 420)) - 210 + camX * (15 + i * 4);
    const cy = h * yBase + Math.sin(t * 0.4 + i) * 18 + camY * 12;
    const rx = 180 + (i % 3) * 70;
    const ry = 48 + (i % 2) * 20;
    const grad = ctx.createRadialGradient(cx, cy, 10, cx, cy, rx);
    grad.addColorStop(0, i % 2 === 0 ? color1 : color2);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = alpha;
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/* =========================================================
   1. SPACE GALAXY
   ========================================================= */
function drawSpaceGalaxy(ctx, w, h, t, camX, camY, particles) {
  // Swirl Nebula Clouds
  drawGlowingOrb(ctx, w * 0.22 + camX * 22, h * 0.28 + camY * 18, Math.min(w, h) * 0.42, 'rgba(192,132,252,0.26)', 'rgba(126,34,206,0.03)');
  drawGlowingOrb(ctx, w * 0.78 + camX * 28, h * 0.65 + camY * 22, Math.min(w, h) * 0.46, 'rgba(0,245,255,0.2)', 'rgba(37,99,235,0.02)');
  drawGlowingOrb(ctx, w * 0.55 + camX * 16, h * 0.2 + camY * 12, Math.min(w, h) * 0.34, 'rgba(255,78,205,0.18)', 'rgba(0,0,0,0)');

  // 3D Depth Starfield & Gold Cosmic Dust
  for (const p of particles) {
    const px = ((p.x + t * p.speed * 0.14 * p.z) % 1) * w + camX * p.z * 48;
    const py = ((p.y + Math.sin(t * 0.5 + p.phase) * 0.008) % 1) * h + camY * p.z * 42;
    const twinkle = 0.45 + 0.55 * Math.sin(t * 2.4 + p.phase);
    ctx.save();
    ctx.globalAlpha = twinkle * p.z;
    ctx.fillStyle = p.color;
    ctx.shadowBlur = 10 * p.z;
    ctx.shadowColor = p.color;
    ctx.beginPath();
    ctx.arc((px + w) % w, (py + h) % h, p.size * p.z, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Magical Ringed Planet (Top-Right)
  const pr = Math.min(w, h) * 0.115;
  const px = w * 0.84 + camX * 36;
  const py = h * 0.23 + camY * 28;
  ctx.save();
  // Atmospheric halo
  drawGlowingOrb(ctx, px, py, pr * 1.9, 'rgba(192,132,252,0.28)', 'rgba(0,245,255,0.02)');
  // Planet body
  const pGrad = ctx.createRadialGradient(px - pr * 0.35, py - pr * 0.35, pr * 0.1, px, py, pr);
  pGrad.addColorStop(0, '#ffd54f');
  pGrad.addColorStop(0.35, '#ff4ecd');
  pGrad.addColorStop(0.75, '#7e22ce');
  pGrad.addColorStop(1, '#1e084a');
  ctx.fillStyle = pGrad;
  ctx.beginPath();
  ctx.arc(px, py, pr, 0, Math.PI * 2);
  ctx.fill();

  // Tilted Neon Planet Rings
  ctx.translate(px, py);
  ctx.rotate(-0.34 + Math.sin(t * 0.3) * 0.03);
  ctx.strokeStyle = 'rgba(0, 245, 255, 0.72)';
  ctx.lineWidth = 4;
  ctx.shadowBlur = 16;
  ctx.shadowColor = '#00f5ff';
  ctx.beginPath();
  ctx.ellipse(0, 0, pr * 1.9, pr * 0.42, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 213, 79, 0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, 0, pr * 2.25, pr * 0.5, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Distant Cyan Moon (Bottom-Left)
  const mr = Math.min(w, h) * 0.065;
  const mx = w * 0.12 + camX * 26;
  const my = h * 0.76 + camY * 22;
  drawGlowingOrb(ctx, mx, my, mr * 2, 'rgba(0,245,255,0.22)', 'rgba(0,0,0,0)');
  ctx.save();
  const mGrad = ctx.createRadialGradient(mx - mr * 0.3, my - mr * 0.3, mr * 0.1, mx, my, mr);
  mGrad.addColorStop(0, '#d6fcff');
  mGrad.addColorStop(0.5, '#0088ff');
  mGrad.addColorStop(1, '#091a3a');
  ctx.fillStyle = mGrad;
  ctx.beginPath();
  ctx.arc(mx, my, mr, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Animated Shooting Star
  const shootCycle = (t * 0.28) % 1;
  if (shootCycle < 0.22) {
    const progress = shootCycle / 0.22;
    const sx = w * (0.1 + progress * 0.65);
    const sy = h * (0.12 + progress * 0.22);
    ctx.save();
    const sGrad = ctx.createLinearGradient(sx, sy, sx - 90, sy - 30);
    sGrad.addColorStop(0, '#ffffff');
    sGrad.addColorStop(0.5, '#00f5ff');
    sGrad.addColorStop(1, 'rgba(0,245,255,0)');
    ctx.strokeStyle = sGrad;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx - 90, sy - 30);
    ctx.stroke();
    ctx.restore();
  }
}

/* =========================================================
   2. CYBER CITY
   ========================================================= */
function drawCyberCity(ctx, w, h, t, camX, camY, particles, entities) {
  const horizonY = h * 0.72 + camY * 18;

  // Neon Horizon Glow
  drawGlowingOrb(ctx, w * 0.5, horizonY, w * 0.55, 'rgba(255,78,205,0.28)', 'rgba(0,245,255,0.03)');

  // Perspective Synth Grid Floor
  ctx.save();
  ctx.strokeStyle = 'rgba(0, 245, 255, 0.24)';
  ctx.lineWidth = 1;
  const vanishX = w * 0.5 + camX * 60;
  for (let i = -14; i <= 14; i++) {
    ctx.beginPath();
    ctx.moveTo(vanishX + i * 28, horizonY);
    ctx.lineTo(vanishX + i * 190, h + 20);
    ctx.stroke();
  }
  const speedShift = (t * 0.8) % 1;
  for (let row = 0; row < 12; row++) {
    const p = Math.pow((row + speedShift) / 12, 2);
    const y = horizonY + p * (h - horizonY + 10);
    ctx.globalAlpha = 0.1 + p * 0.35;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }
  ctx.restore();

  // Futuristic 3D Skyscrapers
  for (const b of entities.buildings) {
    const bx = b.xNorm * w + camX * (18 + b.depth * 32);
    const bw = b.wNorm * w;
    const bh = b.hNorm * h;
    const by = horizonY - bh;

    ctx.save();
    // Main tower face
    const towerGrad = ctx.createLinearGradient(bx, by, bx, horizonY);
    towerGrad.addColorStop(0, '#131636');
    towerGrad.addColorStop(1, '#070919');
    ctx.fillStyle = towerGrad;
    ctx.fillRect(bx, by, bw, bh);

    // 3D side extrusion face
    ctx.fillStyle = 'rgba(7, 10, 28, 0.92)';
    ctx.fillRect(bx + bw, by + 8, bw * 0.24, bh - 8);

    // Glowing neon roof trim
    ctx.strokeStyle = b.neon;
    ctx.lineWidth = 2;
    ctx.shadowBlur = 14;
    ctx.shadowColor = b.neon;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(bx + bw, by);
    ctx.stroke();

    // Vertical neon edge strip
    ctx.beginPath();
    ctx.moveTo(bx + bw * 0.12, by + 10);
    ctx.lineTo(bx + bw * 0.12, horizonY);
    ctx.globalAlpha = 0.5;
    ctx.stroke();

    // Illuminated cyber windows
    ctx.shadowBlur = 0;
    const cols = 3;
    const rows = Math.floor(bh / 18);
    for (let r = 1; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (((r * 7 + c * 13 + Math.floor(b.seed)) % 5) === 0) continue;
        const flicker = Math.sin(t * 1.8 + r + b.seed) > -0.7 ? 0.55 : 0.15;
        ctx.fillStyle = b.neon;
        ctx.globalAlpha = flicker * 0.45;
        ctx.fillRect(bx + bw * 0.24 + c * (bw * 0.22), by + r * 16, bw * 0.12, 6);
      }
    }
    ctx.restore();
  }

  // Flying Neon Sky-Traffic Trails
  for (const f of entities.flyers) {
    const fx = (((f.offset + t * f.speed) % 1.2) + 1.2) % 1.2 - 0.1;
    const x = fx * w;
    const y = f.y * h + camY * 22;
    ctx.save();
    const grad = ctx.createLinearGradient(x, y, x - Math.sign(f.speed) * f.len, y);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.3, f.color);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.strokeStyle = grad;
    ctx.lineWidth = 2.6;
    ctx.shadowBlur = 12;
    ctx.shadowColor = f.color;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - Math.sign(f.speed) * f.len, y);
    ctx.stroke();
    ctx.restore();
  }

  // Rising Hologram Data Sparks
  for (const p of particles) {
    const px = p.x * w + camX * p.z * 36;
    const py = (((p.y - t * p.speed * 0.4) % 1) + 1) % 1 * h;
    ctx.save();
    ctx.globalAlpha = 0.55 * p.z;
    ctx.fillStyle = p.color;
    ctx.fillRect(px, py, 2 * p.z, 7 * p.z);
    ctx.restore();
  }
}

/* =========================================================
   3. UNDERWATER WORLD
   ========================================================= */
function drawUnderwaterWorld(ctx, w, h, t, camX, camY, particles, entities) {
  // Volumetric Swaying Light Shafts from Ocean Surface
  ctx.save();
  for (let i = 0; i < 6; i++) {
    const bx = w * (0.1 + i * 0.16) + Math.sin(t * 0.45 + i) * 35 + camX * 20;
    const rayGrad = ctx.createLinearGradient(bx, 0, bx + 90, h * 0.88);
    rayGrad.addColorStop(0, 'rgba(0, 245, 255, 0.22)');
    rayGrad.addColorStop(0.5, 'rgba(56, 189, 248, 0.08)');
    rayGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = rayGrad;
    ctx.beginPath();
    ctx.moveTo(bx - 30, 0);
    ctx.lineTo(bx + 45, 0);
    ctx.lineTo(bx + 175, h * 0.92);
    ctx.lineTo(bx + 15, h * 0.92);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Animated Glowing Sea Creatures (Jellyfish & Fish)
  for (const c of entities.creatures) {
    const cx = (((c.x + t * c.speed * c.dir) % 1.2) + 1.2) % 1.2 - 0.1;
    const x = cx * w + camX * 24;
    const y = c.y * h + Math.sin(t * 1.4 + c.phase) * 18 + camY * 18;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(c.scale * (c.type === 'fish' ? c.dir : 1), c.scale);
    ctx.shadowBlur = 18;
    ctx.shadowColor = c.color;

    if (c.type === 'jelly') {
      // Bioluminescent Jellyfish
      const pulse = Math.sin(t * 3 + c.phase) * 3;
      ctx.fillStyle = c.color;
      ctx.globalAlpha = 0.52;
      ctx.beginPath();
      ctx.arc(0, 0, 20 + pulse * 0.5, Math.PI, 0);
      ctx.fill();

      ctx.strokeStyle = c.color;
      ctx.lineWidth = 2;
      for (let k = -2; k <= 2; k++) {
        ctx.beginPath();
        ctx.moveTo(k * 6, 0);
        ctx.quadraticCurveTo(k * 8 + Math.sin(t * 4 + k) * 6, 18, k * 6, 36);
        ctx.stroke();
      }
    } else {
      // Sleek Glowing Fish
      ctx.fillStyle = c.color;
      ctx.globalAlpha = 0.55;
      ctx.beginPath();
      ctx.ellipse(0, 0, 18, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-16, 0);
      ctx.lineTo(-27, -8);
      ctx.lineTo(-27, 8);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  // Layered Bioluminescent Coral Reef Silhouette
  ctx.save();
  const coralColors = ['#072647', '#0a335c'];
  coralColors.forEach((col, layer) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(0, h);
    const step = 48;
    for (let x = 0; x <= w + step; x += step) {
      const peak =
        Math.sin(x * 0.015 + layer * 2) * 34 +
        Math.cos(x * 0.04 + t * 0.35 + layer) * 14;
      ctx.lineTo(x + camX * (15 + layer * 12), h - (90 - layer * 28) - peak);
    }
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();
  });

  // Glowing coral tips
  for (let i = 0; i < 14; i++) {
    const cx = w * (0.04 + i * 0.072) + camX * 26;
    const cy = h - 48 - (i % 3) * 22;
    drawGlowingOrb(
      ctx,
      cx,
      cy,
      26,
      i % 2 === 0 ? 'rgba(255,78,205,0.45)' : 'rgba(0,245,255,0.45)',
      'rgba(0,0,0,0)'
    );
  }
  ctx.restore();

  // Rising Glowing Specular Bubbles
  for (const p of particles) {
    const bx = p.x * w + Math.sin(t * 1.5 + p.phase) * 14 + camX * p.z * 32;
    const by = (((p.y - t * p.speed * 0.85) % 1) + 1) % 1 * h + camY * p.z * 20;
    const r = (2 + p.size * 1.7) * p.z;
    ctx.save();
    ctx.strokeStyle = p.color;
    ctx.globalAlpha = 0.6 * p.z;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(bx, by, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(bx - r * 0.32, by - r * 0.32, r * 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

/* =========================================================
   4. FANTASY WORLD
   ========================================================= */
function drawFantasyWorld(ctx, w, h, t, camX, camY, particles, entities) {
  // Magical Aurora & Twin Moon Glow
  drawGlowingOrb(ctx, w * 0.5 + camX * 15, h * 0.22 + camY * 14, Math.min(w, h) * 0.22, 'rgba(255,213,79,0.34)', 'rgba(255,78,205,0.04)');
  drawSoftCloudBank(ctx, w, h, t, camX, camY, 0.25, 'rgba(255,78,205,0.35)', 'rgba(192,132,252,0.35)', 0.25);
  drawSoftCloudBank(ctx, w, h, t * 0.7, camX, camY, 0.78, 'rgba(0,245,255,0.28)', 'rgba(255,213,79,0.25)', 0.22);

  // Floating Magical Islands with Crystal Spires & Waterfalls
  for (const isl of entities.islands) {
    const hover = Math.sin(t * 1.1 + isl.x * 10) * 12;
    const ix = isl.x * w + camX * isl.depth * 36;
    const iy = isl.y * h + hover + camY * isl.depth * 24;
    const iw = isl.w * (w < 640 ? 0.65 : 1);
    const ih = isl.h * (w < 640 ? 0.65 : 1);

    ctx.save();
    // Underneath aura
    drawGlowingOrb(ctx, ix, iy + ih * 0.5, iw * 0.65, `${isl.hue}44`, 'rgba(0,0,0,0)');

    // Waterfall cascading into mist
    if (isl.hasFall) {
      const fallGrad = ctx.createLinearGradient(ix + iw * 0.12, iy, ix + iw * 0.12, iy + ih * 3.1);
      fallGrad.addColorStop(0, 'rgba(0, 245, 255, 0.75)');
      fallGrad.addColorStop(1, 'rgba(0, 245, 255, 0)');
      ctx.fillStyle = fallGrad;
      ctx.fillRect(ix + iw * 0.08, iy + 2, 10, ih * 3);
    }

    // Island rock cone
    const rockGrad = ctx.createLinearGradient(ix, iy, ix, iy + ih * 1.9);
    rockGrad.addColorStop(0, '#4c1d95');
    rockGrad.addColorStop(0.5, '#2e1065');
    rockGrad.addColorStop(1, '#11072b');
    ctx.fillStyle = rockGrad;
    ctx.beginPath();
    ctx.moveTo(ix - iw * 0.5, iy);
    ctx.lineTo(ix + iw * 0.5, iy);
    ctx.lineTo(ix + iw * 0.18, iy + ih * 1.45);
    ctx.lineTo(ix - iw * 0.05, iy + ih * 1.85);
    ctx.lineTo(ix - iw * 0.34, iy + ih * 1.15);
    ctx.closePath();
    ctx.fill();

    // Glowing top turf
    ctx.fillStyle = isl.hue;
    ctx.shadowBlur = 16;
    ctx.shadowColor = isl.hue;
    ctx.beginPath();
    ctx.ellipse(ix, iy, iw * 0.5, ih * 0.24, 0, 0, Math.PI * 2);
    ctx.fill();

    // Crystal spire on island
    if (isl.hasSpire) {
      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath();
      ctx.moveTo(ix - iw * 0.18, iy);
      ctx.lineTo(ix - iw * 0.1, iy - ih * 1.05);
      ctx.lineTo(ix - iw * 0.02, iy);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  // Enchanted Floating Runes / Firefly Sparkles
  for (const p of particles) {
    const px = p.x * w + Math.sin(t * 0.9 + p.phase) * 22 + camX * p.z * 34;
    const py = p.y * h + Math.cos(t * 0.8 + p.phase) * 18 + camY * p.z * 28;
    const alpha = 0.35 + 0.65 * Math.abs(Math.sin(t * 2 + p.phase));
    ctx.save();
    ctx.globalAlpha = alpha * p.z;
    ctx.fillStyle = p.color;
    ctx.shadowBlur = 12;
    ctx.shadowColor = p.color;
    ctx.beginPath();
    ctx.arc(px, py, p.size * 1.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

/* =========================================================
   5. DESERT WORLD
   ========================================================= */
function drawDesertWorld(ctx, w, h, t, camX, camY, particles) {
  // Radiant Sunset Twin Suns
  const sunX = w * 0.5 + camX * 18;
  const sunY = h * 0.42 + camY * 14;
  const sunR = Math.min(w, h) * 0.16;
  drawGlowingOrb(ctx, sunX, sunY, sunR * 2.6, 'rgba(255,213,79,0.52)', 'rgba(255,78,205,0.02)');
  ctx.save();
  const sGrad = ctx.createLinearGradient(sunX, sunY - sunR, sunX, sunY + sunR);
  sGrad.addColorStop(0, '#fff8db');
  sGrad.addColorStop(0.55, '#ffd54f');
  sGrad.addColorStop(1, '#ff4ecd');
  ctx.fillStyle = sGrad;
  ctx.beginPath();
  ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Secondary Purple-Gold Moon
  drawGlowingOrb(ctx, w * 0.22 + camX * 12, h * 0.22 + camY * 10, 42, 'rgba(255,180,230,0.45)', 'rgba(0,0,0,0)');

  // Warm Sunset Clouds
  drawSoftCloudBank(ctx, w, h, t * 0.6, camX, camY, 0.34, 'rgba(255,213,79,0.35)', 'rgba(255,78,205,0.28)', 0.22);

  // Futuristic Golden Obelisk Silhouettes on Distant Ridge
  ctx.save();
  const obX = w * 0.16 + camX * 20;
  const obY = h * 0.66 + camY * 12;
  ctx.fillStyle = '#3b152f';
  ctx.beginPath();
  ctx.moveTo(obX - 18, obY);
  ctx.lineTo(obX - 7, obY - 95);
  ctx.lineTo(obX, obY - 115);
  ctx.lineTo(obX + 7, obY - 95);
  ctx.lineTo(obX + 18, obY);
  ctx.closePath();
  ctx.fill();
  drawGlowingOrb(ctx, obX, obY - 115, 16, 'rgba(255,213,79,0.8)', 'rgba(0,0,0,0)');
  ctx.restore();

  // Sculpted 3D Layered Golden Dunes
  const duneLayers = [
    { y: 0.64, amp: 32, freq: 0.0045, col1: '#7c2d12', col2: '#431407', depth: 18 },
    { y: 0.74, amp: 42, freq: 0.0055, col1: '#b45309', col2: '#5c210b', depth: 30 },
    { y: 0.85, amp: 48, freq: 0.0065, col1: '#f59e0b', col2: '#78350f', depth: 44 },
  ];
  duneLayers.forEach((d, idx) => {
    ctx.save();
    const grad = ctx.createLinearGradient(0, h * d.y - 40, 0, h);
    grad.addColorStop(0, d.col1);
    grad.addColorStop(1, d.col2);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w + 30; x += 24) {
      const wave =
        Math.sin(x * d.freq + idx * 1.8 + camX * 0.6) * d.amp +
        Math.cos(x * d.freq * 0.5 + idx) * (d.amp * 0.45);
      ctx.lineTo(x, h * d.y + wave + camY * d.depth * 0.35);
    }
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  });

  // Wind-Swept Golden Sand Sparkles
  for (const p of particles) {
    const px = ((p.x + t * p.speed * 1.4) % 1) * w;
    const py = p.y * h + Math.sin(t * 2 + p.phase) * 10;
    ctx.save();
    ctx.globalAlpha = 0.5 * p.z;
    ctx.fillStyle = p.color;
    ctx.fillRect(px, py, 3.5 * p.z, 1.5);
    ctx.restore();
  }
}

/* =========================================================
   6. ICE WORLD
   ========================================================= */
function drawIceWorld(ctx, w, h, t, camX, camY, particles) {
  // Shimmering Aurora Borealis Ribbons
  ctx.save();
  for (let band = 0; band < 3; band++) {
    const grad = ctx.createLinearGradient(0, h * 0.08, 0, h * 0.48);
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(0.5, band === 1 ? 'rgba(192,132,252,0.28)' : 'rgba(0,245,255,0.32)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, h * 0.35);
    for (let x = 0; x <= w + 40; x += 36) {
      const y = h * (0.18 + band * 0.06) + Math.sin(x * 0.006 + t * 0.8 + band * 2) * 38;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(w, h * 0.52);
    ctx.lineTo(0, h * 0.52);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Jagged Frozen 3D Mountain Peaks
  const peaks = [
    { y: 0.62, amp: 130, colA: '#1e3a8a', colB: '#0f172a', depth: 16 },
    { y: 0.74, amp: 110, colA: '#0284c7', colB: '#082f49', depth: 32 },
  ];
  peaks.forEach((pk, idx) => {
    ctx.save();
    const grad = ctx.createLinearGradient(0, h * pk.y - pk.amp, 0, h);
    grad.addColorStop(0, pk.colA);
    grad.addColorStop(1, pk.colB);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, h);
    const seg = w / 7;
    for (let i = 0; i <= 8; i++) {
      const x = i * seg + camX * pk.depth;
      const peakH = ((i + idx) % 2 === 0 ? 1 : 0.42) * pk.amp;
      ctx.lineTo(x, h * pk.y - peakH + camY * 12);
    }
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  });

  // Glowing Blue Ice Crystals in Foreground Corners
  const crystals = [
    { x: 0.09, y: 0.88, scale: 1.1, tilt: -0.22 },
    { x: 0.16, y: 0.92, scale: 0.78, tilt: 0.18 },
    { x: 0.9, y: 0.88, scale: 1.15, tilt: 0.24 },
    { x: 0.83, y: 0.93, scale: 0.8, tilt: -0.15 },
  ];
  for (const cr of crystals) {
    const cx = cr.x * w + camX * 42;
    const cy = cr.y * h + camY * 22;
    const glowPulse = 0.65 + 0.35 * Math.sin(t * 2 + cr.x * 10);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(cr.tilt);
    ctx.scale(cr.scale, cr.scale);
    ctx.shadowBlur = 24 * glowPulse;
    ctx.shadowColor = '#00f5ff';
    const cGrad = ctx.createLinearGradient(0, -140, 0, 20);
    cGrad.addColorStop(0, '#e0f2fe');
    cGrad.addColorStop(0.5, '#00f5ff');
    cGrad.addColorStop(1, '#1d4ed8');
    ctx.fillStyle = cGrad;
    ctx.beginPath();
    ctx.moveTo(-22, 30);
    ctx.lineTo(-14, -95);
    ctx.lineTo(0, -138);
    ctx.lineTo(16, -90);
    ctx.lineTo(22, 30);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Drifting Diamond Snow Particles
  for (const p of particles) {
    const px = ((p.x + Math.sin(t * 0.7 + p.phase) * 0.04) % 1) * w + camX * p.z * 36;
    const py = ((p.y + t * p.speed * 0.55) % 1) * h;
    ctx.save();
    ctx.globalAlpha = 0.7 * p.z;
    ctx.fillStyle = p.color;
    ctx.shadowBlur = 8;
    ctx.shadowColor = '#00f5ff';
    ctx.beginPath();
    ctx.arc(px, py, p.size * p.z, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

/* =========================================================
   7. VOLCANO WORLD
   ========================================================= */
function drawVolcanoWorld(ctx, w, h, t, camX, camY, particles) {
  // Pulsing Volcanic Storm Clouds & Distant Lightning
  const flash = Math.sin(t * 3.7) * Math.sin(t * 7.3) > 0.88 ? 0.36 : 0;
  if (flash > 0) {
    ctx.save();
    ctx.fillStyle = `rgba(255, 78, 205, ${flash * 0.35})`;
    ctx.fillRect(0, 0, w, h * 0.5);
    ctx.restore();
  }

  drawSoftCloudBank(ctx, w, h, t * 0.8, camX, camY, 0.22, 'rgba(239,68,68,0.28)', 'rgba(126,34,206,0.28)', 0.28);

  // Caldera Heat Glow Behind Main Peak
  const peakX = w * 0.5 + camX * 22;
  const peakY = h * 0.48 + camY * 16;
  drawGlowingOrb(ctx, peakX, peakY, Math.min(w, h) * 0.35, 'rgba(255,213,79,0.42)', 'rgba(239,68,68,0.03)');

  // Dramatic Obsidian Volcanic Landscape
  ctx.save();
  const volGrad = ctx.createLinearGradient(0, peakY, 0, h);
  volGrad.addColorStop(0, '#2a0a14');
  volGrad.addColorStop(0.5, '#19050b');
  volGrad.addColorStop(1, '#0c0206');
  ctx.fillStyle = volGrad;
  ctx.beginPath();
  ctx.moveTo(0, h);
  ctx.lineTo(0, h * 0.78);
  ctx.lineTo(w * 0.22 + camX * 15, h * 0.62);
  ctx.lineTo(w * 0.41 + camX * 22, peakY + 12);
  ctx.lineTo(w * 0.46 + camX * 22, peakY + 28);
  ctx.lineTo(w * 0.54 + camX * 22, peakY + 28);
  ctx.lineTo(w * 0.59 + camX * 22, peakY + 12);
  ctx.lineTo(w * 0.78 + camX * 15, h * 0.64);
  ctx.lineTo(w, h * 0.76);
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();

  // Flowing Molten Gold & Crimson Lava Rivers
  const lavaPulse = 0.75 + 0.25 * Math.sin(t * 3.1);
  ctx.strokeStyle = '#ffd54f';
  ctx.lineWidth = 6;
  ctx.shadowBlur = 22 * lavaPulse;
  ctx.shadowColor = '#f97316';
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(w * 0.48 + camX * 22, peakY + 28);
  ctx.quadraticCurveTo(w * 0.42 + camX * 25, h * 0.7, w * 0.28 + camX * 30, h);
  ctx.stroke();

  ctx.strokeStyle = '#fb923c';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(w * 0.52 + camX * 22, peakY + 28);
  ctx.quadraticCurveTo(w * 0.62 + camX * 25, h * 0.72, w * 0.74 + camX * 30, h);
  ctx.stroke();
  ctx.restore();

  // Rising Glowing Volcanic Embers
  for (const p of particles) {
    const px = p.x * w + Math.sin(t * 2.2 + p.phase) * 26 + camX * p.z * 38;
    const py = (((p.y - t * p.speed * 1.15) % 1) + 1) % 1 * h;
    ctx.save();
    ctx.globalAlpha = (0.45 + 0.5 * Math.sin(t * 4 + p.phase)) * p.z;
    ctx.fillStyle = p.color;
    ctx.shadowBlur = 12;
    ctx.shadowColor = p.color;
    ctx.beginPath();
    ctx.arc(px, py, p.size * 1.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
