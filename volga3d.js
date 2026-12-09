/* ==========================================================================
   ВОЛЖАНИН — 3D СЦЕНА И ДИНАМИЧЕСКИЙ ФОН (volga3d.js)
   1. Ambient-фон (#bg-canvas): мягкие янтарно-медные световые пятна +
      поднимающиеся микропузырьки карбонизации с плавным параллаксом.
   2. Интерактивная 3D-сцена Hero (#hero-3d-mount) на Three.js:
      охлаждённый бокал свежего «Жигулёвского Бойлерного» с золотым пивом,
      кремовой пеной, каплями конденсата, пузырьками внутри и фирменной
      этикеткой. Поддерживает вращение мышью/пальцем, параллакс и автопаузу.
   ========================================================================== */

(function () {
  "use strict";

  const REDUCED_MOTION =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ========================================================================
     1. AMBIENT BACKGROUND (#bg-canvas)
     Лёгкий 2D-холст (не создаёт второй WebGL-контекст и не греет смартфоны)
     ======================================================================== */
  function initAmbientBackground() {
    const canvas = document.getElementById("bg-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = null;
    const pointer = { x: 0.5, y: 0.35, tx: 0.5, ty: 0.35 };

    const orbs = [
      { bx: 0.78, by: 0.22, r: 0.42, color: "rgba(232, 155, 45, 0.14)", sx: 0.04, sy: 0.03, phase: 0.0 },
      { bx: 0.18, by: 0.72, r: 0.38, color: "rgba(45, 126, 184, 0.08)", sx: 0.03, sy: 0.04, phase: 2.1 },
      { bx: 0.52, by: 0.94, r: 0.40, color: "rgba(72, 139, 83, 0.06)", sx: 0.025, sy: 0.025, phase: 4.3 }
    ];

    const bubbles = [];
    const BUBBLE_COUNT = window.innerWidth < 768 ? 24 : 46;

    function createBubble(randomY) {
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : height + 10 + Math.random() * 80,
        r: 0.9 + Math.random() * 2.2,
        speed: 0.18 + Math.random() * 0.42,
        swayAmp: 6 + Math.random() * 14,
        swayFreq: 0.004 + Math.random() * 0.008,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.1 + Math.random() * 0.28
      };
    }

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (bubbles.length === 0) {
        for (let i = 0; i < BUBBLE_COUNT; i++) {
          bubbles.push(createBubble(true));
        }
      }
    }

    resize();
    window.addEventListener("resize", resize, { passive: true });

    window.addEventListener(
      "pointermove",
      function (e) {
        pointer.tx = e.clientX / Math.max(width, 1);
        pointer.ty = e.clientY / Math.max(height, 1);
      },
      { passive: true }
    );

    let t = 0;
    function render() {
      if (document.hidden) {
        rafId = requestAnimationFrame(render);
        return;
      }

      t += 0.006;
      pointer.x += (pointer.tx - pointer.x) * 0.04;
      pointer.y += (pointer.ty - pointer.y) * 0.04;

      // Deep editorial anthracite base
      ctx.fillStyle = "#0B0D10";
      ctx.fillRect(0, 0, width, height);

      const scrollShift = (window.scrollY || 0) * 0.04;
      const maxDim = Math.max(width, height);

      // Soft drifting ambient orbs
      for (let i = 0; i < orbs.length; i++) {
        const o = orbs[i];
        const ox =
          (o.bx + Math.sin(t + o.phase) * o.sx + (pointer.x - 0.5) * 0.06) *
          width;
        const oy =
          (o.by + Math.cos(t * 0.8 + o.phase) * o.sy + (pointer.y - 0.5) * 0.05) *
            height -
          (scrollShift % (height * 0.35)) * 0.25;
        const rad = o.r * maxDim;

        const grad = ctx.createRadialGradient(ox, oy, 0, ox, oy, rad);
        grad.addColorStop(0, o.color);
        grad.addColorStop(1, "rgba(11, 13, 16, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(ox, oy, rad, 0, Math.PI * 2);
        ctx.fill();
      }

      // Subtle rising carbonation bubbles
      if (!REDUCED_MOTION) {
        for (let i = 0; i < bubbles.length; i++) {
          const b = bubbles[i];
          b.y -= b.speed;
          if (b.y < -12) {
            bubbles[i] = createBubble(false);
            continue;
          }
          const bx = b.x + Math.sin(b.y * b.swayFreq + b.phase) * b.swayAmp;
          ctx.beginPath();
          ctx.arc(bx, b.y, b.r, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(245, 198, 102, " + b.alpha.toFixed(3) + ")";
          ctx.fill();
        }
      }

      if (!REDUCED_MOTION) {
        rafId = requestAnimationFrame(render);
      }
    }

    render();

    window.addEventListener("beforeunload", function () {
      if (rafId) cancelAnimationFrame(rafId);
    });
  }

  /* ========================================================================
     2. HERO 3D INTERACTIVE VESSEL (#hero-3d-mount) — THREE.JS
     ======================================================================== */
  function createLabelTexture() {
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 512;
    const ctx = c.getContext("2d");

    // Transparent wrap around back, solid editorial medallion label on front
    ctx.clearRect(0, 0, c.width, c.height);

    const lx = 260;
    const ly = 96;
    const lw = 504;
    const lh = 320;

    // Obsidian label card
    ctx.fillStyle = "rgba(11, 13, 17, 0.94)";
    ctx.beginPath();
    ctx.roundRect(lx, ly, lw, lh, 24);
    ctx.fill();

    // Amber metallic border
    const borderGrad = ctx.createLinearGradient(lx, ly, lx + lw, ly + lh);
    borderGrad.addColorStop(0, "#F8CF78");
    borderGrad.addColorStop(0.5, "#E89B2D");
    borderGrad.addColorStop(1, "#9B5C0D");
    ctx.strokeStyle = borderGrad;
    ctx.lineWidth = 6;
    ctx.stroke();

    // Inner hairline
    ctx.strokeStyle = "rgba(245, 184, 75, 0.35)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(lx + 14, ly + 14, lw - 28, lh - 28, 16);
    ctx.stroke();

    // Top kicker
    ctx.fillStyle = "#E89B2D";
    ctx.font = "600 22px monospace";
    ctx.textAlign = "center";
    ctx.fillText("САМАРА · КОЛДРУМ +2°C", 512, ly + 62);

    // Brand Title
    ctx.fillStyle = "#F4EFE6";
    ctx.font = "800 54px sans-serif";
    ctx.fillText("ВОЛЖАНИН", 512, ly + 138);

    // Subtle Volga blue & wheat gold wave divider (homage to shop mural)
    ctx.strokeStyle = "#3894D6";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(370, ly + 168);
    ctx.quadraticCurveTo(440, ly + 154, 512, ly + 168);
    ctx.quadraticCurveTo(584, ly + 182, 654, ly + 168);
    ctx.stroke();

    ctx.strokeStyle = "#488B53";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(395, ly + 182);
    ctx.quadraticCurveTo(454, ly + 170, 512, ly + 182);
    ctx.quadraticCurveTo(570, ly + 194, 629, ly + 182);
    ctx.stroke();

    // Flagship Beer Name
    ctx.fillStyle = "#F5B84B";
    ctx.font = "700 28px sans-serif";
    ctx.fillText("ЖИГУЛЁВСКОЕ БОЙЛЕРНОЕ", 512, ly + 232);

    // Specs
    ctx.fillStyle = "#B5AFA3";
    ctx.font = "500 21px monospace";
    ctx.fillText("ИЗ ТАНКА · 4.0% ABV · 11% OG", 512, ly + 276);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }

  function initHero3D() {
    const mount = document.getElementById("hero-3d-mount");
    if (!mount || typeof window.THREE === "undefined") return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance"
      });
    } catch (err) {
      return; // Leave SVG fallback untouched
    }

    const THREE = window.THREE;
    const fallback = mount.querySelector(".stage-fallback");

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 40);
    camera.position.set(0, 0.35, 7.6);
    camera.lookAt(0, 0.1, 0);

    // Studio Lighting Setup
    const ambient = new THREE.AmbientLight(0xfff4e0, 0.72);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffcf77, 2.4);
    keyLight.position.set(4.5, 6.0, 5.5);
    scene.add(keyLight);

    // Coldroom +2°C cyan-blue rim light
    const coldRim = new THREE.DirectionalLight(0x52b6f5, 1.55);
    coldRim.position.set(-5.2, 2.2, -3.5);
    scene.add(coldRim);

    // Warm golden backlight through the liquid
    const backGlow = new THREE.PointLight(0xff9d1c, 3.2, 12);
    backGlow.position.set(0, -0.3, -2.2);
    scene.add(backGlow);

    const topSpot = new THREE.PointLight(0xffffff, 1.4, 12);
    topSpot.position.set(1.5, 4.8, 3.0);
    scene.add(topSpot);

    // Master vessel group
    const vesselGroup = new THREE.Group();
    vesselGroup.position.y = -0.05;
    scene.add(vesselGroup);

    // 1. Sculpted Pilsner/Tulip Glass Silhouette (Lathe)
    const glassPoints = [
      new THREE.Vector2(0.0, -2.0),
      new THREE.Vector2(0.76, -2.0),
      new THREE.Vector2(0.82, -1.88),
      new THREE.Vector2(0.74, -1.45),
      new THREE.Vector2(0.84, -0.55),
      new THREE.Vector2(1.06, 0.65),
      new THREE.Vector2(1.13, 1.55),
      new THREE.Vector2(1.08, 1.98),
      new THREE.Vector2(1.03, 1.98),
      new THREE.Vector2(1.07, 1.52),
      new THREE.Vector2(1.0, 0.64),
      new THREE.Vector2(0.78, -0.55),
      new THREE.Vector2(0.68, -1.52),
      new THREE.Vector2(0.64, -1.72),
      new THREE.Vector2(0.0, -1.74)
    ];

    const glassGeo = new THREE.LatheGeometry(glassPoints, 56);
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.08,
      metalness: 0.04,
      transparent: true,
      opacity: 0.24,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      reflectivity: 0.95,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const glassMesh = new THREE.Mesh(glassGeo, glassMat);
    vesselGroup.add(glassMesh);

    // Subtle glass rim highlight ring
    const rimGeo = new THREE.TorusGeometry(1.055, 0.026, 16, 64);
    const rimMat = new THREE.MeshStandardMaterial({
      color: 0xfef8ec,
      roughness: 0.15,
      metalness: 0.4,
      transparent: true,
      opacity: 0.55
    });
    const rimMesh = new THREE.Mesh(rimGeo, rimMat);
    rimMesh.rotation.x = Math.PI / 2;
    rimMesh.position.y = 1.97;
    vesselGroup.add(rimMesh);

    // 2. Golden Amber Beer Core
    const beerPoints = [
      new THREE.Vector2(0.0, -1.68),
      new THREE.Vector2(0.62, -1.68),
      new THREE.Vector2(0.67, -1.42),
      new THREE.Vector2(0.77, -0.55),
      new THREE.Vector2(0.98, 0.64),
      new THREE.Vector2(1.04, 1.38),
      new THREE.Vector2(0.0, 1.38)
    ];
    const beerGeo = new THREE.LatheGeometry(beerPoints, 48);
    const beerMat = new THREE.MeshPhysicalMaterial({
      color: 0xe8961b,
      emissive: 0x6c3504,
      emissiveIntensity: 0.48,
      roughness: 0.16,
      metalness: 0.05,
      clearcoat: 0.6,
      transparent: true,
      opacity: 0.92
    });
    const beerMesh = new THREE.Mesh(beerGeo, beerMat);
    vesselGroup.add(beerMesh);

    // 3. Creamy Foam Crown
    const foamGroup = new THREE.Group();
    const foamMat = new THREE.MeshStandardMaterial({
      color: 0xfbf4e4,
      emissive: 0x3b2d18,
      emissiveIntensity: 0.16,
      roughness: 0.78,
      metalness: 0.0
    });

    const foamBaseGeo = new THREE.CylinderGeometry(1.03, 1.04, 0.54, 48);
    const foamBase = new THREE.Mesh(foamBaseGeo, foamMat);
    foamBase.position.y = 1.66;
    foamGroup.add(foamBase);

    // Sculpted organic foam puffs along the crown
    const puffGeo = new THREE.SphereGeometry(1, 16, 14);
    const puffCoords = [
      [0, 1.98, 0, 0.62],
      [0.52, 1.93, 0.34, 0.44],
      [-0.48, 1.94, 0.42, 0.46],
      [0.44, 1.91, -0.46, 0.43],
      [-0.50, 1.92, -0.38, 0.45],
      [0.08, 1.96, 0.62, 0.42],
      [-0.12, 1.95, -0.60, 0.41],
      [0.72, 1.88, -0.05, 0.36],
      [-0.72, 1.89, 0.04, 0.37]
    ];
    puffCoords.forEach(function (p) {
      const m = new THREE.Mesh(puffGeo, foamMat);
      m.position.set(p[0], p[1], p[2]);
      m.scale.set(p[3], p[3] * 0.72, p[3]);
      foamGroup.add(m);
    });
    vesselGroup.add(foamGroup);

    // 4. Curved Brand Label Band («ВОЛЖАНИН · ТАНК +2°C»)
    const labelGeo = new THREE.CylinderGeometry(1.045, 0.875, 1.15, 48, 1, true);
    const labelMat = new THREE.MeshStandardMaterial({
      map: createLabelTexture(),
      transparent: true,
      roughness: 0.35,
      metalness: 0.25,
      depthWrite: false
    });
    const labelMesh = new THREE.Mesh(labelGeo, labelMat);
    labelMesh.position.y = 0.05;
    // Rotate so front label faces camera initially
    labelMesh.rotation.y = -Math.PI / 2;
    vesselGroup.add(labelMesh);

    // 5. Internal Rising Carbonation Bubbles (InstancedMesh)
    const BUB_COUNT = 68;
    const bubGeo = new THREE.SphereGeometry(0.024, 8, 8);
    const bubMat = new THREE.MeshBasicMaterial({
      color: 0xfff2c6,
      transparent: true,
      opacity: 0.72
    });
    const bubMesh = new THREE.InstancedMesh(bubGeo, bubMat, BUB_COUNT);
    const bubData = [];
    const dummy = new THREE.Object3D();

    for (let i = 0; i < BUB_COUNT; i++) {
      bubData.push({
        angle: Math.random() * Math.PI * 2,
        radiusFrac: 0.15 + Math.random() * 0.72,
        y: -1.55 + Math.random() * 2.85,
        speed: 0.008 + Math.random() * 0.015,
        scale: 0.45 + Math.random() * 1.15,
        wobble: Math.random() * Math.PI * 2
      });
    }
    vesselGroup.add(bubMesh);

    // 6. Exterior Cold Condensation Droplets (InstancedMesh)
    const DROP_COUNT = 110;
    const dropGeo = new THREE.SphereGeometry(0.022, 8, 8);
    const dropMat = new THREE.MeshPhysicalMaterial({
      color: 0xe8f6ff,
      roughness: 0.05,
      metalness: 0.05,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.75
    });
    const dropMesh = new THREE.InstancedMesh(dropGeo, dropMat, DROP_COUNT);

    function glassRadiusAtY(y) {
      // Approximate outer radius of glass silhouette
      if (y < -0.55) {
        const k = (y - -1.5) / 0.95;
        return 0.74 + Math.max(0, Math.min(1, k)) * 0.1;
      }
      const k = (y - -0.55) / 2.1;
      return 0.84 + Math.max(0, Math.min(1, k)) * 0.28;
    }

    for (let i = 0; i < DROP_COUNT; i++) {
      const y = -1.45 + Math.random() * 2.95;
      const a = Math.random() * Math.PI * 2;
      const r = glassRadiusAtY(y) + 0.008;
      dummy.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
      const s = 0.45 + Math.random() * 1.3;
      dummy.scale.set(s * 0.85, s * 1.25, s * 0.85);
      dummy.rotation.set(0, -a, 0);
      dummy.updateMatrix();
      dropMesh.setMatrixAt(i, dummy.matrix);
    }
    dropMesh.instanceMatrix.needsUpdate = true;
    vesselGroup.add(dropMesh);

    // 7. Architectural Pedestal Rings (Editorial minimal halo)
    const ring1 = new THREE.Mesh(
      new THREE.TorusGeometry(1.55, 0.008, 12, 96),
      new THREE.MeshBasicMaterial({ color: 0xe89b2d, transparent: true, opacity: 0.42 })
    );
    ring1.rotation.x = Math.PI / 2 + 0.12;
    ring1.position.y = -2.18;
    scene.add(ring1);

    const ring2 = new THREE.Mesh(
      new THREE.TorusGeometry(1.92, 0.005, 12, 96),
      new THREE.MeshBasicMaterial({ color: 0x3894d6, transparent: true, opacity: 0.24 })
    );
    ring2.rotation.x = Math.PI / 2 - 0.18;
    ring2.position.y = -2.28;
    scene.add(ring2);

    // Mount WebGL canvas & hide static fallback
    if (fallback) fallback.style.display = "none";
    mount.appendChild(renderer.domElement);

    function handleResize() {
      const rect = mount.getBoundingClientRect();
      const w = Math.max(rect.width, 260);
      const h = Math.max(rect.height, 280);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    }
    handleResize();

    if (typeof ResizeObserver !== "undefined") {
      const ro = new ResizeObserver(handleResize);
      ro.observe(mount);
    } else {
      window.addEventListener("resize", handleResize, { passive: true });
    }

    // Drag & Hover Interactivity
    let isDragging = false;
    let prevX = 0;
    let prevY = 0;
    let targetRotY = 0.15;
    let targetRotX = 0.08;
    let rotY = 0.15;
    let rotX = 0.08;
    let velY = 0;

    mount.addEventListener("pointerdown", function (e) {
      isDragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
      velY = 0;
      if (mount.setPointerCapture) {
        try { mount.setPointerCapture(e.pointerId); } catch (_) {}
      }
    });

    window.addEventListener(
      "pointermove",
      function (e) {
        if (isDragging) {
          const dx = e.clientX - prevX;
          const dy = e.clientY - prevY;
          prevX = e.clientX;
          prevY = e.clientY;
          targetRotY += dx * 0.011;
          targetRotX = Math.max(-0.35, Math.min(0.45, targetRotX + dy * 0.006));
          velY = dx * 0.004;
        } else {
          const rect = mount.getBoundingClientRect();
          if (
            e.clientX >= rect.left &&
            e.clientX <= rect.right &&
            e.clientY >= rect.top &&
            e.clientY <= rect.bottom
          ) {
            const nx = (e.clientX - rect.left) / rect.width - 0.5;
            const ny = (e.clientY - rect.top) / rect.height - 0.5;
            targetRotX = 0.08 + ny * 0.25;
            velY += (nx * 0.01 - velY) * 0.05;
          }
        }
      },
      { passive: true }
    );

    window.addEventListener("pointerup", function () {
      isDragging = false;
    });

    // Pause WebGL rendering when off-screen for zero wasted battery
    let isInView = true;
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(
        function (entries) {
          isInView = entries[0] ? entries[0].isIntersecting : true;
        },
        { threshold: 0.05 }
      );
      io.observe(mount);
    }

    const clock = new THREE.Clock();
    function animate() {
      requestAnimationFrame(animate);
      if (document.hidden || !isInView) return;

      const elapsed = clock.getElapsedTime();

      // Gentle auto-rotation + inertia + scroll parallax
      if (!isDragging && !REDUCED_MOTION) {
        targetRotY += 0.0038 + velY;
        velY *= 0.94;
      }

      const scrollAngle = Math.min((window.scrollY || 0) * 0.0014, 1.2);
      rotY += (targetRotY + scrollAngle - rotY) * 0.08;
      rotX += (targetRotX - rotX) * 0.08;

      vesselGroup.rotation.y = rotY;
      vesselGroup.rotation.x = rotX;
      vesselGroup.position.y = -0.05 + (REDUCED_MOTION ? 0 : Math.sin(elapsed * 1.45) * 0.09);

      ring1.rotation.z = elapsed * 0.18;
      ring2.rotation.z = -elapsed * 0.12;

      // Animate internal rising bubbles
      for (let i = 0; i < BUB_COUNT; i++) {
        const b = bubData[i];
        if (!REDUCED_MOTION) {
          b.y += b.speed;
          if (b.y > 1.32) {
            b.y = -1.58;
            b.angle = Math.random() * Math.PI * 2;
          }
        }
        const maxR = (glassRadiusAtY(b.y) - 0.14) * b.radiusFrac;
        const wob = Math.sin(elapsed * 2.2 + b.wobble) * 0.03;
        dummy.position.set(
          Math.cos(b.angle) * maxR + wob,
          b.y,
          Math.sin(b.angle) * maxR
        );
        dummy.scale.setScalar(b.scale);
        dummy.rotation.set(0, 0, 0);
        dummy.updateMatrix();
        bubMesh.setMatrixAt(i, dummy.matrix);
      }
      bubMesh.instanceMatrix.needsUpdate = true;

      renderer.render(scene, camera);
    }

    animate();
  }

  document.addEventListener("DOMContentLoaded", function () {
    initAmbientBackground();
    // Slight defer so layout dimensions are settled before WebGL init
    window.requestAnimationFrame(initHero3D);
  });
})();
