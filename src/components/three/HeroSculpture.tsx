import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { cn } from '../../lib/utils';

type HeroSculptureProps = {
  className?: string;
};

function createEnvironmentTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
  gradient.addColorStop(0, '#0b0b09');
  gradient.addColorStop(0.52, '#1b1a16');
  gradient.addColorStop(0.78, '#3a362b');
  gradient.addColorStop(1, '#0d0d0b');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const glow = ctx.createRadialGradient(canvas.width * 0.72, canvas.height * 0.42, 0, canvas.width * 0.72, canvas.height * 0.42, canvas.width * 0.5);
  glow.addColorStop(0, 'rgba(216, 255, 62, 0.18)');
  glow.addColorStop(0.45, 'rgba(216, 255, 62, 0.05)');
  glow.addColorStop(1, 'rgba(216, 255, 62, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const warm = ctx.createRadialGradient(canvas.width * 0.25, canvas.height * 0.65, 0, canvas.width * 0.25, canvas.height * 0.65, canvas.width * 0.45);
  warm.addColorStop(0, 'rgba(244, 240, 232, 0.16)');
  warm.addColorStop(1, 'rgba(244, 240, 232, 0)');
  ctx.fillStyle = warm;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.mapping = THREE.EquirectangularReflectionMapping;
  return texture;
}

export default function HeroSculpture({ className }: HeroSculptureProps) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      host.classList.add('is-fallback');
      return;
    }

    const compact = window.innerWidth < 1025;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, compact ? 1 : 1.5));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 120);
    camera.position.set(3.6, 2.8, 10.4);

    const environmentTexture = createEnvironmentTexture();
    let environmentRT: THREE.WebGLRenderTarget | null = null;
    if (environmentTexture) {
      const pmrem = new THREE.PMREMGenerator(renderer);
      environmentRT = pmrem.fromEquirectangular(environmentTexture);
      scene.environment = environmentRT.texture;
      scene.environmentIntensity = 0.72;
      environmentTexture.dispose();
      pmrem.dispose();
    }

    scene.add(new THREE.HemisphereLight(0xf4f0e8, 0x080806, 0.55));
    const keyLight = new THREE.DirectionalLight(0xfff3df, 1.6);
    keyLight.position.set(6, 9, 8);
    scene.add(keyLight);
    const fillLight = new THREE.DirectionalLight(0x8fa6b8, 0.5);
    fillLight.position.set(-8, 2, -6);
    scene.add(fillLight);
    const acidLight = new THREE.PointLight(0xd8ff3e, 24, 16, 2);
    acidLight.position.set(-7, 4.5, 7);
    scene.add(acidLight);

    const sculpture = new THREE.Group();
    scene.add(sculpture);

    const knotGeometry = new THREE.TorusKnotGeometry(1.18, 0.3, 170, 62);
    const knotMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x171611,
      metalness: 1,
      roughness: 0.22,
      envMapIntensity: 1.1,
    });
    const knot = new THREE.Mesh(knotGeometry, knotMaterial);
    knot.rotation.set(0.18, 0.32, 0.08);
    sculpture.add(knot);

    const shellGeometry = new THREE.IcosahedronGeometry(3.05, 1);
    const shellEdges = new THREE.EdgesGeometry(shellGeometry);
    const shellMaterial = new THREE.LineBasicMaterial({
      color: 0xf4f0e8,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
    });
    const shell = new THREE.LineSegments(shellEdges, shellMaterial);
    shell.rotation.set(-0.2, 0.35, 0.1);
    sculpture.add(shell);

    const ringGroup = new THREE.Group();
    sculpture.add(ringGroup);
    const ringSpecs = [
      { radius: 3.3, tube: 0.006, color: 0xf4f0e8, opacity: 0.2, tilt: [0.2, 0.55, 0.1] },
      { radius: 3.62, tube: 0.005, color: 0xd8ff3e, opacity: 0.5, tilt: [1.15, 0.35, -0.2] },
      { radius: 3.95, tube: 0.004, color: 0xa9a396, opacity: 0.26, tilt: [-0.75, 0.2, 0.4] },
    ];
    const ringMaterials: THREE.Material[] = [];
    ringSpecs.forEach((spec) => {
      const geometry = new THREE.TorusGeometry(spec.radius, spec.tube, 8, 140);
      const material = new THREE.MeshBasicMaterial({
        color: spec.color,
        transparent: true,
        opacity: spec.opacity,
        depthWrite: false,
      });
      ringMaterials.push(material);
      const ring = new THREE.Mesh(geometry, material);
      ring.rotation.set(spec.tilt[0], spec.tilt[1], spec.tilt[2]);
      ringGroup.add(ring);
    });

    const orbitDots = new THREE.Group();
    ringGroup.add(orbitDots);
    const dotMaterial = new THREE.MeshBasicMaterial({ color: 0xd8ff3e });
    for (let index = 0; index < 3; index += 1) {
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 12), dotMaterial);
      dot.position.x = 3.62;
      dot.position.y = 0;
      dot.position.z = 0;
      orbitDots.add(dot);
    }

    const particleCount = 160;
    const positions = new Float32Array(particleCount * 3);
    const particleColors: number[] = [];
    for (let index = 0; index < particleCount; index += 1) {
      const radius = 3.4 + Math.random() * 1.25;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[index * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[index * 3 + 1] = radius * Math.cos(phi) * 0.92;
      positions[index * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);
      const acid = index % 11 === 0;
      particleColors.push(
        acid ? 0.85 : 0.96,
        acid ? 1 : 0.95,
        acid ? 0.24 : 0.9,
      );
    }
    const particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    particleGeometry.setAttribute('color', new THREE.BufferAttribute(new Float32Array(particleColors), 3));
    const particleMaterial = new THREE.PointsMaterial({
      size: 0.032,
      transparent: true,
      opacity: 0.62,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexColors: true,
      sizeAttenuation: true,
    });
    const particles = new THREE.Points(particleGeometry, particleMaterial);
    sculpture.add(particles);

    const pointer = { x: 0, y: 0 };
    const target = { x: 0, y: 0 };
    const reduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let visible = true;
    let running = false;
    let raf = 0;
    let elapsed = 0;
    let lastTime = performance.now();

    let lastWidth = 0;
    let lastHeight = 0;
    const resize = () => {
      const width = host.clientWidth;
      const height = host.clientHeight;
      if (!width || !height) return;
      if (width === lastWidth && height === lastHeight) return;
      lastWidth = width;
      lastHeight = height;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth < 1025 ? 1 : 1.5));
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      if (!running) renderFrame(0);
    };

    const renderFrame = (delta: number) => {
      elapsed += delta;
      const scroll = Math.min(1, Math.max(0, window.scrollY / (window.innerHeight * 1.15)));
      pointer.x += (target.x - pointer.x) * 0.06;
      pointer.y += (target.y - pointer.y) * 0.06;

      const sway = reduced ? 0 : Math.sin(elapsed * 0.22) * 0.04;
      sculpture.rotation.set(
        -0.28 + pointer.y * 0.12 + scroll * 0.34 + sway,
        0.42 + pointer.x * 0.2 + elapsed * 0.09 + scroll * 0.55,
        -0.06 + Math.sin(elapsed * 0.3) * 0.035,
      );
      knot.rotation.x = elapsed * 0.17;
      knot.rotation.y = -elapsed * 0.12;
      shell.rotation.x = -elapsed * 0.055;
      shell.rotation.y = elapsed * 0.075;
      ringGroup.rotation.z = elapsed * 0.07;
      ringGroup.rotation.x = Math.sin(elapsed * 0.28) * 0.12;
      orbitDots.rotation.z = elapsed * 0.55;
      particles.rotation.y = elapsed * 0.025;
      const scale = 1 - scroll * 0.055;
      sculpture.scale.setScalar(scale);
      camera.position.x += (pointer.x * 0.7 - camera.position.x) * 0.05;
      camera.position.y += (2.8 - pointer.y * 0.55 - camera.position.y) * 0.05;
      camera.position.z += (10.4 - scroll * 1.2 - camera.position.z) * 0.05;
      renderer.render(scene, camera);
    };

    const loop = (time: number) => {
      if (!running) return;
      const delta = Math.min(0.05, (time - lastTime) / 1000);
      lastTime = time;
      renderFrame(delta);
      raf = window.requestAnimationFrame(loop);
    };

    const start = () => {
      if (running || reduced) return;
      running = true;
      lastTime = performance.now();
      raf = window.requestAnimationFrame(loop);
    };
    const stop = () => {
      running = false;
      window.cancelAnimationFrame(raf);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            visible = true;
            start();
          } else {
            visible = false;
            stop();
          }
        }
      },
      { threshold: 0.05 },
    );
    observer.observe(host);

    const onVisibility = () => {
      if (document.hidden) stop();
      else if (visible) start();
    };
    document.addEventListener('visibilitychange', onVisibility);

    const onPointerMove = (event: PointerEvent) => {
      target.x = (event.clientX / window.innerWidth - 0.5) * 2;
      target.y = -(event.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    let resizeObserver: ResizeObserver | undefined;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(host);
    } else {
      window.addEventListener('resize', resize);
    }
    resize();

    if (reduced) {
      renderFrame(0);
    } else {
      start();
    }

    return () => {
      observer.disconnect();
      resizeObserver?.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', resize);
      stop();
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh || object instanceof THREE.LineSegments || object instanceof THREE.Points) {
          object.geometry?.dispose();
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          materials.forEach((material) => {
            if (material instanceof THREE.MeshPhysicalMaterial) {
              material.clearcoatMap?.dispose();
              material.envMap?.dispose();
            }
            material.dispose();
          });
        }
      });
      environmentRT?.dispose();
      renderer.dispose();
      try {
        renderer.forceContextLoss?.();
      } catch {
        // The context may already have been lost; nothing to release.
      }
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={hostRef} className={cn('hero-canvas', className)} aria-hidden="true" />;
}
