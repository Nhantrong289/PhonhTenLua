import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { FlightTelemetry, RocketStage } from '../types';
import { PART_DEFINITIONS } from '../constants';

interface FlightSceneProps {
  telemetry: FlightTelemetry;
  stages: RocketStage[];
  isMapMode: boolean;
}

export const FlightScene: React.FC<FlightSceneProps> = ({ telemetry, stages, isMapMode }) => {
  const mountRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth;
    const height = container.clientHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x020617);

    const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 50000);
    camera.position.set(0, 15, 35);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
    scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(0xffffff, 2.2);
    sunLight.position.set(120, 80, 120);
    scene.add(sunLight);

    // Earth Sphere
    const earthRadius = 60;
    const earthGeom = new THREE.SphereGeometry(earthRadius, 64, 64);
    const earthMat = new THREE.MeshStandardMaterial({
      color: 0x1d4ed8,
      roughness: 0.8,
      metalness: 0.1
    });
    const earth = new THREE.Mesh(earthGeom, earthMat);
    earth.position.y = -earthRadius;
    scene.add(earth);

    // Atmosphere Glow Shell
    const atmosGeom = new THREE.SphereGeometry(earthRadius * 1.08, 64, 64);
    const atmosMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.25,
      side: THREE.BackSide
    });
    const atmosphere = new THREE.Mesh(atmosGeom, atmosMat);
    atmosphere.position.y = -earthRadius;
    scene.add(atmosphere);

    // Launchpad at y = 0
    const padGroup = new THREE.Group();
    const padBaseGeom = new THREE.CylinderGeometry(4, 4, 0.5, 32);
    const padMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.8, roughness: 0.3 });
    const padBase = new THREE.Mesh(padBaseGeom, padMat);
    padBase.position.y = 0.25;
    padGroup.add(padBase);

    // Launch tower structure
    const towerGeom = new THREE.BoxGeometry(0.8, 12, 0.8);
    const tower = new THREE.Mesh(towerGeom, padMat);
    tower.position.set(3, 6, 0);
    padGroup.add(tower);
    scene.add(padGroup);

    // Starfield
    const starGeom = new THREE.BufferGeometry();
    const starCount = 1200;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount * 3; i += 3) {
      starPos[i] = (Math.random() - 0.5) * 4000;
      starPos[i + 1] = (Math.random() - 0.5) * 4000;
      starPos[i + 2] = (Math.random() - 0.5) * 4000;
    }
    starGeom.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const starMat = new THREE.PointsMaterial({ color: 0xffffff, size: 2.5, sizeAttenuation: true });
    const stars = new THREE.Points(starGeom, starMat);
    scene.add(stars);

    // Rocket Group (Standing strictly upright along Y-axis)
    const rocketGroup = new THREE.Group();
    scene.add(rocketGroup);

    const sortedStages = [...stages].sort((a, b) => a.stageNumber - b.stageNumber);
    const allParts = sortedStages.flatMap(s => s.parts);
    let currentBottomY = 0;
    allParts.forEach((item) => {
      const partHeight = 1.2;
      const mesh = createFlightPartMesh(item.partId);
      mesh.position.y = currentBottomY + partHeight / 2;
      rocketGroup.add(mesh);
      currentBottomY += partHeight;
    });

    // Dynamic Engine Exhaust Flame Mesh attached at the bottom of rocket
    const flameGeom = new THREE.ConeGeometry(0.8, 2.5, 16);
    flameGeom.rotateX(Math.PI); // point downwards
    const flameMat = new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.9 });
    const flameMesh = new THREE.Mesh(flameGeom, flameMat);
    flameMesh.position.y = -0.6;
    rocketGroup.add(flameMesh);

    // Launchpad Smoke Particles
    const smokeCount = 50;
    const smokeGeom = new THREE.BufferGeometry();
    const smokePos = new Float32Array(smokeCount * 3);
    for (let i = 0; i < smokeCount * 3; i += 3) {
      smokePos[i] = (Math.random() - 0.5) * 6;
      smokePos[i + 1] = Math.random() * 2;
      smokePos[i + 2] = (Math.random() - 0.5) * 6;
    }
    smokeGeom.setAttribute('position', new THREE.BufferAttribute(smokePos, 3));
    const smokeMat = new THREE.PointsMaterial({ color: 0x94a3b8, size: 1.5, transparent: true, opacity: 0.6 });
    const smokeParticles = new THREE.Points(smokeGeom, smokeMat);
    smokeParticles.position.y = 0;
    scene.add(smokeParticles);

    let animationId: number;
    const animate = () => {
      animationId = requestAnimationFrame(animate);

      // Rocket altitude scaling for visualization
      const altDisplay = Math.max(0, telemetry.altitude / 40);
      
      // Micro-vibration when engines are active at low altitude
      let vibrationX = 0;
      let vibrationZ = 0;
      if (telemetry.throttle > 0 && altDisplay < 20 && telemetry.fuelRemaining > 0) {
        vibrationX = (Math.random() - 0.5) * 0.08 * telemetry.throttle;
        vibrationZ = (Math.random() - 0.5) * 0.08 * telemetry.throttle;
      }

      rocketGroup.position.set(vibrationX, altDisplay, vibrationZ);

      // Scale flame based on throttle and fuel
      if (telemetry.throttle > 0 && telemetry.fuelRemaining > 0) {
        flameMesh.visible = true;
        flameMesh.scale.set(telemetry.throttle, telemetry.throttle * (1 + Math.random() * 0.3), telemetry.throttle);
      } else {
        flameMesh.visible = false;
      }

      // Smoke visibility near ground
      if (altDisplay < 50 && telemetry.throttle > 0) {
        smokeParticles.visible = true;
        const positions = smokeGeom.attributes.position.array as Float32Array;
        for (let i = 1; i < smokeCount * 3; i += 3) {
          positions[i] += 0.2;
          if (positions[i] > 10) positions[i] = 0;
        }
        smokeGeom.attributes.position.needsUpdate = true;
      } else {
        smokeParticles.visible = false;
      }

      // Camera smoothly follows rocket position
      const targetPos = new THREE.Vector3(0, altDisplay + 2, 0);
      controls.target.copy(targetPos);

      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [stages, isMapMode, telemetry.altitude, telemetry.throttle, telemetry.fuelRemaining]);

  return <div ref={mountRef} className="w-full h-full relative" />;
};

function createFlightPartMesh(partId: string): THREE.Mesh {
  let geom: THREE.BufferGeometry = new THREE.CylinderGeometry(0.8, 0.8, 1.2, 16);
  let color = 0xf8fafc;

  if (partId === 'command') {
    geom = new THREE.ConeGeometry(0.9, 1.2, 16);
    color = 0x94a3b8;
  } else if (partId === 'parachute') {
    geom = new THREE.ConeGeometry(0.4, 0.4, 16);
    color = 0xef4444;
  } else if (partId === 'tank_large') {
    geom = new THREE.CylinderGeometry(0.95, 0.95, 2.5, 16);
    color = 0xe2e8f0;
  } else if (partId === 'engine_booster' || partId === 'engine_vacuum') {
    geom = new THREE.ConeGeometry(1.0, 1.0, 16);
    color = 0x475569;
  }

  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.3, metalness: 0.5 });
  return new THREE.Mesh(geom, mat);
}
