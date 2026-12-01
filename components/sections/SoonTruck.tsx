"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "motion/react";

/* /soon: the branded WEFORWARD truck (public/assets/weforward-truck.glb) drives across the bottom of the
   page now and then. Plain three.js, loaded only here. The model faces +X and its wheels roll about +Z
   (sign -1 when moving forward, radius 0.55 m), per the file's own metadata; the wheels are turned from
   the distance travelled so they never slip. Reduced motion: no truck. Paused while the tab is hidden. */

const DRIVE_S = 7;     // seconds to cross the screen
const GAP_S = 6;       // pause between passes
const FIRST_S = 1.2;   // first pass starts after the text has come in
const WHEEL_R = 0.55;
const MARGIN = 11;     // truck is ~16.5 m long; start/end this far past the screen edges
// flat side view: orthographic camera, VIEW_H metres of world fill the strip height; road GROUND_PAD m above its bottom
const VIEW_H = 14, GROUND_PAD = 1;

export default function SoonTruck() {
  const host = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (reduce || !host.current) return;
    const el = host.current;
    let disposed = false;
    let cleanup = () => {};

    (async () => {
      const THREE = await import("three");
      const { GLTFLoader } = await import("three/examples/jsm/loaders/GLTFLoader.js");
      const { RoomEnvironment } = await import("three/examples/jsm/environments/RoomEnvironment.js");
      if (disposed) return;

      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.setClearColor(0x000000, 0);
      el.appendChild(renderer.domElement);
      renderer.domElement.style.display = "block";

      const scene = new THREE.Scene();
      const pmrem = new THREE.PMREMGenerator(renderer);
      const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
      scene.environment = envRT.texture;
      scene.add(new THREE.HemisphereLight(0xc9c5ff, 0x04042b, 0.6));
      const sun = new THREE.DirectionalLight(0xffffff, 1.6);
      sun.position.set(-6, 12, 10);
      scene.add(sun);

      const camera = new THREE.OrthographicCamera(-1, 1, VIEW_H / 2, -VIEW_H / 2, 1, 100);
      camera.position.set(0, VIEW_H / 2 - GROUND_PAD, 50);
      camera.lookAt(0, VIEW_H / 2 - GROUND_PAD, 0);

      const gltf = await new GLTFLoader().loadAsync("/assets/weforward-truck.glb");
      if (disposed) { renderer.dispose(); return; }
      const truck = new THREE.Group();
      truck.add(gltf.scene);
      truck.visible = false;
      scene.add(truck);
      const wheels: import("three").Object3D[] = [];
      gltf.scene.traverse((o) => { if (/^Wheel_[A-Z0-9]+$/.test(o.name)) wheels.push(o); });

      let halfW = 20;
      const resize = () => {
        const w = el.clientWidth, h = el.clientHeight;
        if (!w || !h) return;
        renderer.setSize(w, h, false);
        renderer.domElement.style.width = `${w}px`;
        renderer.domElement.style.height = `${h}px`;
        halfW = (VIEW_H / 2) * (w / h);
        camera.left = -halfW; camera.right = halfW;
        camera.updateProjectionMatrix();
      };
      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(el);

      // time only advances while the tab is visible, so a pass never jumps
      let t = -FIRST_S, last = performance.now(), raf = 0, wasDriving = false;
      const frame = (now: number) => {
        t += Math.min((now - last) / 1000, 0.1);
        last = now;
        const cycle = DRIVE_S + GAP_S;
        const local = t < 0 ? -1 : t % cycle;
        const driving = local >= 0 && local < DRIVE_S;
        truck.visible = driving;
        if (driving) {
          const from = -halfW - MARGIN, to = halfW + MARGIN;
          const x = from + (to - from) * (local / DRIVE_S);
          truck.position.x = x;
          const roll = -(x - from) / WHEEL_R;
          for (const w of wheels) w.rotation.z = roll;
        }
        if (driving || wasDriving) renderer.render(scene, camera); // one last empty frame clears the canvas
        wasDriving = driving;
        raf = requestAnimationFrame(frame);
      };
      raf = requestAnimationFrame((n) => { last = n; frame(n); });
      const onVis = () => { last = performance.now(); };
      document.addEventListener("visibilitychange", onVis);

      cleanup = () => {
        cancelAnimationFrame(raf);
        ro.disconnect();
        document.removeEventListener("visibilitychange", onVis);
        scene.traverse((o) => {
          const m = o as import("three").Mesh;
          if (m.geometry) m.geometry.dispose();
          const mats = m.material ? (Array.isArray(m.material) ? m.material : [m.material]) : [];
          mats.forEach((mat) => { Object.values(mat).forEach((v) => { if (v instanceof THREE.Texture) v.dispose(); }); mat.dispose(); });
        });
        envRT.dispose(); pmrem.dispose();
        renderer.dispose();
        renderer.domElement.remove();
      };
    })();

    return () => { disposed = true; cleanup(); };
  }, [reduce]);

  return <div ref={host} aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 -z-[5] h-[min(30vh,280px)]" />;
}
