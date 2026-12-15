(function () {
  'use strict';

  /* ========================================================================
     1. SPACE BACKGROUND CANVAS (Accretion Disk + Star Flare + 2 Rim Planets)
     ======================================================================== */
  const spaceCanvas = document.getElementById('space-canvas');
  const sctx = spaceCanvas.getContext('2d');
  let sw = 0;
  let sh = 0;
  let dpr = 1;

  const stars = [];
  const diskParticles = [];

  function initSpaceEntities() {
    stars.length = 0;
    diskParticles.length = 0;

    const starCount = Math.min(340, Math.max(180, Math.floor((sw * sh) / 5500)));
    for (let i = 0; i < starCount; i++) {
      stars.push({
        x: Math.random() * sw,
        y: Math.random() * sh,
        r: Math.random() * 1.45 + 0.35,
        baseAlpha: Math.random() * 0.65 + 0.25,
        phase: Math.random() * Math.PI * 2,
        speed: Math.random() * 0.025 + 0.008,
        tint: Math.random() > 0.72 ? '#bae6fd' : '#ffffff'
      });
    }

    for (let i = 0; i < 160; i++) {
      diskParticles.push({
        ring: 0.28 + Math.random() * 0.72,
        angle: Math.random() * Math.PI * 2,
        speed: (0.0018 + Math.random() * 0.0032) * (Math.random() > 0.2 ? 1 : 0.6),
        size: Math.random() * 1.8 + 0.6,
        alpha: Math.random() * 0.55 + 0.25
      });
    }
  }

  function resizeSpaceCanvas() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    sw = window.innerWidth;
    sh = window.innerHeight;
    spaceCanvas.width = Math.floor(sw * dpr);
    spaceCanvas.height = Math.floor(sh * dpr);
    sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    initSpaceEntities();
  }

  function drawStarFlare(x, y, radius, intensity) {
    sctx.save();
    sctx.globalCompositeOperation = 'lighter';

    const halo = sctx.createRadialGradient(x, y, 0, x, y, radius);
    halo.addColorStop(0, `rgba(255, 255, 255, ${0.98 * intensity})`);
    halo.addColorStop(0.14, `rgba(186, 230, 253, ${0.85 * intensity})`);
    halo.addColorStop(0.38, `rgba(56, 189, 248, ${0.42 * intensity})`);
    halo.addColorStop(0.7, `rgba(0, 180, 255, ${0.12 * intensity})`);
    halo.addColorStop(1, 'rgba(0, 180, 255, 0)');
    sctx.fillStyle = halo;
    sctx.beginPath();
    sctx.arc(x, y, radius, 0, Math.PI * 2);
    sctx.fill();

    // Diffraction spikes (horizontal & vertical)
    const spikeLenX = radius * 2.1;
    const spikeLenY = radius * 1.35;

    const hGrad = sctx.createLinearGradient(x - spikeLenX, y, x + spikeLenX, y);
    hGrad.addColorStop(0, 'rgba(56, 189, 248, 0)');
    hGrad.addColorStop(0.35, `rgba(56, 189, 248, ${0.45 * intensity})`);
    hGrad.addColorStop(0.5, `rgba(255, 255, 255, ${0.95 * intensity})`);
    hGrad.addColorStop(0.65, `rgba(56, 189, 248, ${0.45 * intensity})`);
    hGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
    sctx.fillStyle = hGrad;
    sctx.beginPath();
    sctx.ellipse(x, y, spikeLenX, 1.8, -0.06, 0, Math.PI * 2);
    sctx.fill();

    const vGrad = sctx.createLinearGradient(x, y - spikeLenY, x, y + spikeLenY);
    vGrad.addColorStop(0, 'rgba(56, 189, 248, 0)');
    vGrad.addColorStop(0.5, `rgba(224, 242, 254, ${0.85 * intensity})`);
    vGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
    sctx.fillStyle = vGrad;
    sctx.beginPath();
    sctx.ellipse(x, y, 1.5, spikeLenY, -0.06, 0, Math.PI * 2);
    sctx.fill();

    sctx.restore();
  }

  function drawRimPlanet(cx, cy, r, lightDirX, lightDirY, rimStrength) {
    sctx.save();

    // Subtle outer atmospheric cyan bloom facing the core
    const bloom = sctx.createRadialGradient(
      cx + lightDirX * r * 0.45,
      cy + lightDirY * r * 0.45,
      r * 0.65,
      cx + lightDirX * r * 0.25,
      cy + lightDirY * r * 0.25,
      r * 1.45
    );
    bloom.addColorStop(0, `rgba(56, 189, 248, ${0.32 * rimStrength})`);
    bloom.addColorStop(0.6, `rgba(0, 180, 255, ${0.12 * rimStrength})`);
    bloom.addColorStop(1, 'rgba(0, 180, 255, 0)');
    sctx.fillStyle = bloom;
    sctx.beginPath();
    sctx.arc(cx, cy, r * 1.45, 0, Math.PI * 2);
    sctx.fill();

    // Dark planet sphere body
    sctx.beginPath();
    sctx.arc(cx, cy, r, 0, Math.PI * 2);
    sctx.clip();

    const bodyGrad = sctx.createRadialGradient(
      cx + lightDirX * r * 0.78,
      cy + lightDirY * r * 0.78,
      r * 0.08,
      cx - lightDirX * r * 0.25,
      cy - lightDirY * r * 0.25,
      r * 1.35
    );
    bodyGrad.addColorStop(0, '#1e4e79');
    bodyGrad.addColorStop(0.28, '#0b1d3a');
    bodyGrad.addColorStop(0.65, '#040a18');
    bodyGrad.addColorStop(1, '#02040b');
    sctx.fillStyle = bodyGrad;
    sctx.fillRect(cx - r, cy - r, r * 2, r * 2);

    // Subtle planetary surface bands/craters on lit hemisphere
    sctx.globalAlpha = 0.18;
    sctx.fillStyle = '#38bdf8';
    sctx.beginPath();
    sctx.arc(cx + lightDirX * r * 0.42, cy - r * 0.15, r * 0.22, 0, Math.PI * 2);
    sctx.fill();
    sctx.beginPath();
    sctx.arc(cx + lightDirX * r * 0.25, cy + r * 0.3, r * 0.14, 0, Math.PI * 2);
    sctx.fill();
    sctx.globalAlpha = 1;

    // Sharp Cyan Crescent Rim Lighting on edge facing the accretion core
    const shadowOffsetX = -lightDirX * r * 0.11;
    const shadowOffsetY = -lightDirY * r * 0.11;

    sctx.globalCompositeOperation = 'lighter';
    const rimGrad = sctx.createRadialGradient(
      cx + lightDirX * r * 0.92,
      cy + lightDirY * r * 0.92,
      r * 0.05,
      cx + lightDirX * r * 0.5,
      cy + lightDirY * r * 0.5,
      r * 1.05
    );
    rimGrad.addColorStop(0, `rgba(224, 242, 254, ${0.95 * rimStrength})`);
    rimGrad.addColorStop(0.35, `rgba(56, 189, 248, ${0.65 * rimStrength})`);
    rimGrad.addColorStop(1, 'rgba(0, 180, 255, 0)');

    sctx.strokeStyle = rimGrad;
    sctx.lineWidth = Math.max(2.5, r * 0.065);
    sctx.beginPath();
    const lightAngle = Math.atan2(lightDirY, lightDirX);
    sctx.arc(cx, cy, r - 1.5, lightAngle - 1.25, lightAngle + 1.25);
    sctx.stroke();

    // Crisp inner edge highlight
    sctx.strokeStyle = `rgba(224, 242, 254, ${0.85 * rimStrength})`;
    sctx.lineWidth = 1.6;
    sctx.beginPath();
    sctx.arc(cx, cy, r - 1, lightAngle - 0.95, lightAngle + 0.95);
    sctx.stroke();

    // Deep core umbra mask to keep dark side crisp
    sctx.globalCompositeOperation = 'source-over';
    const umbra = sctx.createRadialGradient(
      cx + shadowOffsetX,
      cy + shadowOffsetY,
      r * 0.55,
      cx + shadowOffsetX,
      cy + shadowOffsetY,
      r * 1.05
    );
    umbra.addColorStop(0, 'rgba(2, 5, 14, 0.72)');
    umbra.addColorStop(0.75, 'rgba(2, 5, 14, 0.25)');
    umbra.addColorStop(1, 'rgba(2, 5, 14, 0)');
    sctx.fillStyle = umbra;
    sctx.beginPath();
    sctx.arc(cx, cy, r, 0, Math.PI * 2);
    sctx.fill();

    sctx.restore();
  }

  let spaceTime = 0;

  function renderSpaceFrame() {
    if (document.documentElement.getAttribute('data-theme') !== 'light') {
      spaceTime += 0.016;

      // Deep Space Gradient (#030612 to #07142e)
      const bg = sctx.createLinearGradient(0, 0, sw * 0.85, sh);
      bg.addColorStop(0, '#030612');
      bg.addColorStop(0.5, '#050f26');
      bg.addColorStop(1, '#07142e');
      sctx.fillStyle = bg;
      sctx.fillRect(0, 0, sw, sh);

      // Diagonal Nebula Atmospheric Glow
      const cx = sw * 0.48;
      const cy = sh * 0.48;
      const diskTilt = -0.34; // Diagonal tilt matching reference image
      const diskRx = Math.max(sw, sh) * 0.16;
      const diskRy = Math.max(sw, sh) * 0.72;

      sctx.save();
      sctx.translate(cx, cy);
      sctx.rotate(diskTilt);

      const neb = sctx.createRadialGradient(0, 0, diskRx * 0.1, 0, 0, diskRy * 0.95);
      neb.addColorStop(0, 'rgba(0, 180, 255, 0.28)');
      neb.addColorStop(0.35, 'rgba(56, 189, 248, 0.12)');
      neb.addColorStop(0.7, 'rgba(7, 20, 46, 0.08)');
      neb.addColorStop(1, 'rgba(3, 6, 18, 0)');
      sctx.fillStyle = neb;
      sctx.scale(1, 2.8);
      sctx.beginPath();
      sctx.arc(0, 0, diskRx * 2.4, 0, Math.PI * 2);
      sctx.fill();
      sctx.restore();

      // Twinkling Starfield
      for (let i = 0; i < stars.length; i++) {
        const st = stars[i];
        const twinkle = Math.sin(spaceTime * st.speed * 60 + st.phase) * 0.28 + 0.72;
        sctx.globalAlpha = st.baseAlpha * twinkle;
        sctx.fillStyle = st.tint;
        sctx.beginPath();
        sctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
        sctx.fill();
      }
      sctx.globalAlpha = 1;

      // Tilted Galactic Spiral / Accretion Disk
      sctx.save();
      sctx.translate(cx, cy);
      sctx.rotate(diskTilt);
      sctx.globalCompositeOperation = 'lighter';

      const ringCount = 26;
      for (let i = 0; i < ringCount; i++) {
        const t = i / (ringCount - 1);
        const rx = diskRx * (0.22 + t * 1.15);
        const ry = diskRy * (0.3 + t * 0.92);
        const pulse = 0.78 + 0.22 * Math.sin(spaceTime * 1.3 + i * 0.6);
        const alpha = (1 - t * 0.78) * 0.34 * pulse;

        sctx.strokeStyle = i % 3 === 0
          ? `rgba(56, 189, 248, ${alpha * 1.3})`
          : `rgba(0, 180, 255, ${alpha})`;
        sctx.lineWidth = i < 6 ? 2.4 : 1.15;

        // Spiral arc segments sweeping along disk
        const rotOffset = spaceTime * (0.14 - t * 0.08) + i * 0.35;
        sctx.beginPath();
        sctx.ellipse(0, 0, rx, ry, 0, rotOffset, rotOffset + Math.PI * 1.68);
        sctx.stroke();
      }

      // Brighter inner cyan plasma crescent on lower-right side of disk
      const plasmaGrad = sctx.createLinearGradient(-diskRx * 0.5, -diskRy * 0.4, diskRx * 0.7, diskRy * 0.6);
      plasmaGrad.addColorStop(0, 'rgba(56, 189, 248, 0.08)');
      plasmaGrad.addColorStop(0.5, 'rgba(56, 189, 248, 0.42)');
      plasmaGrad.addColorStop(1, 'rgba(0, 180, 255, 0.62)');
      sctx.strokeStyle = plasmaGrad;
      sctx.lineWidth = 7;
      sctx.beginPath();
      sctx.ellipse(0, 0, diskRx * 0.55, diskRy * 0.58, 0, -0.5, 2.2);
      sctx.stroke();

      // Orbiting accretion particles
      for (let i = 0; i < diskParticles.length; i++) {
        const p = diskParticles[i];
        p.angle += p.speed;
        const px = Math.cos(p.angle) * diskRx * p.ring;
        const py = Math.sin(p.angle) * diskRy * p.ring;
        sctx.fillStyle = `rgba(186, 230, 253, ${p.alpha})`;
        sctx.beginPath();
        sctx.arc(px, py, p.size, 0, Math.PI * 2);
        sctx.fill();
      }
      sctx.restore();

      // Central Star Flare (bright white-blue core flare) + Secondary distant flare
      const flareLocalX = -diskRx * 0.22;
      const flareLocalY = -diskRy * 0.34;
      const flareX = cx + flareLocalX * Math.cos(diskTilt) - flareLocalY * Math.sin(diskTilt);
      const flareY = cy + flareLocalX * Math.sin(diskTilt) + flareLocalY * Math.cos(diskTilt);
      const flarePulse = 0.92 + 0.08 * Math.sin(spaceTime * 2.4);
      drawStarFlare(flareX, flareY, Math.min(sw, sh) * 0.11, flarePulse);
      drawStarFlare(sw * 0.66, sh * 0.22, Math.min(sw, sh) * 0.032, 0.65);

      // Left Large Planet (with cyan rim facing right toward disk core)
      const leftR = Math.max(58, Math.min(sw, sh) * 0.135);
      const leftX = sw * 0.22;
      const leftY = sh * 0.56;
      const ldx = cx - leftX;
      const ldy = cy - leftY;
      const lLen = Math.hypot(ldx, ldy) || 1;
      drawRimPlanet(leftX, leftY, leftR, ldx / lLen, ldy / lLen, 1.0);

      // Right Small Planet (with cyan rim facing left toward disk core)
      const rightR = Math.max(18, Math.min(sw, sh) * 0.038);
      const rightX = sw * 0.94;
      const rightY = sh * 0.41;
      const rdx = cx - rightX;
      const rdy = cy - rightY;
      const rLen = Math.hypot(rdx, rdy) || 1;
      drawRimPlanet(rightX, rightY, rightR, rdx / rLen, rdy / rLen, 0.92);
    }

    requestAnimationFrame(renderSpaceFrame);
  }

  window.addEventListener('resize', resizeSpaceCanvas);
  resizeSpaceCanvas();
  requestAnimationFrame(renderSpaceFrame);

  /* ========================================================================
     2. INTERACTIVE 3D WIREFRAME POLYHEDRON (Pure JS 3D Projection)
     ======================================================================== */
  const wireCanvas = document.getElementById('wireframe-canvas');
  const wctx = wireCanvas.getContext('2d');
  const angleLabel = document.getElementById('poly-angles');

  // Regular Icosahedron vertices & edges
  const phi = (1 + Math.sqrt(5)) / 2;
  const rawVerts = [
    [-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0],
    [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
    [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1]
  ].map(([x, y, z]) => {
    const len = Math.hypot(x, y, z);
    return [x / len, y / len, z / len];
  });

  const icoEdges = [];
  for (let i = 0; i < rawVerts.length; i++) {
    for (let j = i + 1; j < rawVerts.length; j++) {
      const dist = Math.hypot(
        rawVerts[i][0] - rawVerts[j][0],
        rawVerts[i][1] - rawVerts[j][1],
        rawVerts[i][2] - rawVerts[j][2]
      );
      if (dist < 1.15) {
        icoEdges.push([i, j]);
      }
    }
  }

  // Outer orbital ring points
  const ringSegments = 28;
  const ringVerts = [];
  for (let i = 0; i < ringSegments; i++) {
    const a = (i / ringSegments) * Math.PI * 2;
    ringVerts.push([Math.cos(a) * 1.38, Math.sin(a) * 0.28, Math.sin(a) * 1.38]);
  }

  let rotX = 0.42;
  let rotY = 0.65;
  let velX = 0.004;
  let velY = 0.009;
  let isDraggingPoly = false;
  let lastPointerX = 0;
  let lastPointerY = 0;

  function resizeWireCanvas() {
    const rect = wireCanvas.getBoundingClientRect();
    const wdpr = Math.min(window.devicePixelRatio || 1, 2);
    wireCanvas.width = Math.max(1, Math.floor(rect.width * wdpr));
    wireCanvas.height = Math.max(1, Math.floor(rect.height * wdpr));
    wctx.setTransform(wdpr, 0, 0, wdpr, 0, 0);
  }

  function rotatePoint(p, rx, ry) {
    const [x, y, z] = p;
    // Rotate around Y
    const cosY = Math.cos(ry);
    const sinY = Math.sin(ry);
    const x1 = x * cosY + z * sinY;
    const z1 = -x * sinY + z * cosY;

    // Rotate around X
    const cosX = Math.cos(rx);
    const sinX = Math.sin(rx);
    const y2 = y * cosX - z1 * sinX;
    const z2 = y * sinX + z1 * cosX;

    return [x1, y2, z2];
  }

  function projectPoint(p, width, height, scale) {
    const fov = 3.4;
    const factor = fov / (fov - p[2]);
    return {
      x: width / 2 + p[0] * scale * factor,
      y: height / 2 + p[1] * scale * factor,
      z: p[2]
    };
  }

  function renderWireframe() {
    const rect = wireCanvas.getBoundingClientRect();
    const w = rect.width || 300;
    const h = rect.height || 210;

    if (!isDraggingPoly) {
      rotX += velX;
      rotY += velY;
      // Gentle damping back to smooth auto-spin
      velX += (0.0035 - velX) * 0.03;
      velY += (0.0085 - velY) * 0.03;
    }

    wctx.clearRect(0, 0, w, h);

    const styles = getComputedStyle(document.documentElement);
    const strokeColor = styles.getPropertyValue('--wireframe-stroke').trim() || '#38bdf8';
    const nodeColor = styles.getPropertyValue('--wireframe-node').trim() || '#e0f2fe';
    const scale = Math.min(w, h) * 0.32;

    // Draw outer equatorial ring
    const projRing = ringVerts.map((v) => projectPoint(rotatePoint(v, rotX, rotY), w, h, scale));
    wctx.lineWidth = 1.1;
    for (let i = 0; i < projRing.length; i++) {
      const a = projRing[i];
      const b = projRing[(i + 1) % projRing.length];
      const depthAlpha = Math.max(0.18, Math.min(0.75, (a.z + 1.5) / 2.6));
      wctx.strokeStyle = strokeColor;
      wctx.globalAlpha = depthAlpha * 0.55;
      wctx.beginPath();
      wctx.moveTo(a.x, a.y);
      wctx.lineTo(b.x, b.y);
      wctx.stroke();
    }

    // Draw Icosahedron edges
    const projVerts = rawVerts.map((v) => projectPoint(rotatePoint(v, rotX, rotY), w, h, scale));
    wctx.lineWidth = 1.75;
    for (let i = 0; i < icoEdges.length; i++) {
      const [ia, ib] = icoEdges[i];
      const a = projVerts[ia];
      const b = projVerts[ib];
      const avgZ = (a.z + b.z) * 0.5;
      wctx.strokeStyle = strokeColor;
      wctx.globalAlpha = Math.max(0.25, Math.min(1, (avgZ + 1.4) / 2.2));
      wctx.beginPath();
      wctx.moveTo(a.x, a.y);
      wctx.lineTo(b.x, b.y);
      wctx.stroke();
    }

    // Draw vertices
    for (let i = 0; i < projVerts.length; i++) {
      const v = projVerts[i];
      wctx.globalAlpha = Math.max(0.35, Math.min(1, (v.z + 1.3) / 2.0));
      wctx.fillStyle = nodeColor;
      const nodeSize = v.z > 0 ? 3.2 : 2.1;
      wctx.fillRect(v.x - nodeSize / 2, v.y - nodeSize / 2, nodeSize, nodeSize);
    }

    wctx.globalAlpha = 1;

    const degX = Math.round(((rotX * 180) / Math.PI) % 360);
    const degY = Math.round(((rotY * 180) / Math.PI) % 360);
    angleLabel.textContent = `RX:${degX}° RY:${degY}°`;

    requestAnimationFrame(renderWireframe);
  }

  wireCanvas.addEventListener('pointerdown', (e) => {
    isDraggingPoly = true;
    lastPointerX = e.clientX;
    lastPointerY = e.clientY;
    wireCanvas.setPointerCapture(e.pointerId);
    e.stopPropagation();
  });

  wireCanvas.addEventListener('pointermove', (e) => {
    if (!isDraggingPoly) return;
    const dx = e.clientX - lastPointerX;
    const dy = e.clientY - lastPointerY;
    rotY += dx * 0.012;
    rotX += dy * 0.012;
    velY = dx * 0.012;
    velX = dy * 0.012;
    lastPointerX = e.clientX;
    lastPointerY = e.clientY;
    e.stopPropagation();
  });

  function stopPolyDrag(e) {
    if (isDraggingPoly) {
      isDraggingPoly = false;
      e.stopPropagation();
    }
  }

  wireCanvas.addEventListener('pointerup', stopPolyDrag);
  wireCanvas.addEventListener('pointercancel', stopPolyDrag);

  window.addEventListener('resize', resizeWireCanvas);
  resizeWireCanvas();
  requestAnimationFrame(renderWireframe);

  /* ========================================================================
     3. 3D TILT EFFECT FOR MAIN & PROJECT CARDS
     ======================================================================== */
  const tiltCards = document.querySelectorAll('[data-tilt]');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!prefersReducedMotion) {
    tiltCards.forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        if (isDraggingPoly) return;
        // Pause card tilt when interacting directly inside the 3D wireframe box
        if (e.target.closest('#poly-box')) {
          card.style.transform = 'rotateX(0deg) rotateY(0deg)';
          return;
        }
        const rect = card.getBoundingClientRect();
        const relX = (e.clientX - rect.left) / rect.width;
        const relY = (e.clientY - rect.top) / rect.height;
        const rotateY = (relX - 0.5) * 9;
        const rotateX = (0.5 - relY) * 9;
        card.style.transform = `rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`;
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = 'rotateX(0deg) rotateY(0deg)';
      });
    });
  }

  /* ========================================================================
     4. ANIMATED SKILL POWER BARS ON LOAD
     ======================================================================== */
  const skillFills = document.querySelectorAll('.skill-fill');
  function animateSkillBars() {
    requestAnimationFrame(() => {
      setTimeout(() => {
        skillFills.forEach((bar) => {
          const target = bar.getAttribute('data-level') || '0';
          bar.style.width = target + '%';
        });
      }, 120);
    });
  }

  if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', animateSkillBars);
  } else {
    animateSkillBars();
  }

  /* ========================================================================
     5. THEME SWITCHER (Space Glass Mode <-> Minimal Light Mode)
     ======================================================================== */
  const themeToggleBtn = document.getElementById('theme-toggle');
  const themeToggleIcon = document.getElementById('theme-toggle-icon');
  const themeToggleLabel = document.getElementById('theme-toggle-label');

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    if (theme === 'light') {
      themeToggleIcon.textContent = '✦';
      themeToggleLabel.textContent = 'Space Glass Mode';
    } else {
      themeToggleIcon.textContent = '☀';
      themeToggleLabel.textContent = 'Minimal Light Mode';
    }
  }

  themeToggleBtn.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    applyTheme(current === 'light' ? 'space' : 'light');
  });

  /* ========================================================================
     6. PROJECT CATEGORY FILTERING (All, AI/CV, Web, 3D/Game)
     ======================================================================== */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectStages = document.querySelectorAll('.project-stage');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const selected = btn.getAttribute('data-filter');

      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      projectStages.forEach((stage) => {
        const cats = (stage.getAttribute('data-categories') || '').split(',');
        if (selected === 'all' || cats.includes(selected)) {
          stage.classList.remove('is-hidden');
        } else {
          stage.classList.add('is-hidden');
        }
      });
    });
  });

  /* ========================================================================
     7. PRINT / SAVE AS PDF
     ======================================================================== */
  document.getElementById('print-btn').addEventListener('click', () => {
    window.print();
  });
})();
