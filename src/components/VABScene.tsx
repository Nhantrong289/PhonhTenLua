import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RocketStage, PartType } from '../types';
import { PART_DEFINITIONS } from '../constants';

interface VABSceneProps {
  stages: RocketStage[];
}

export const VABScene: React.FC<VABSceneProps> = ({ stages }) => {
  const mountRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth;
    const height = container.clientHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x060913);
    scene.fog = new THREE.FogExp2(0x060913, 0.012);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(0, 5, 15);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.shadowMap.enabled = true;
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.target.set(0, 2.5, 0);

    // Studio Environment & Lighting
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.9);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0x38bdf8, 2.2);
    dirLight.position.set(15, 25, 15);
    dirLight.castShadow = true;
    scene.add(dirLight);

    const fillLight = new THREE.DirectionalLight(0xffffff, 0.8);
    fillLight.position.set(-15, 10, -15);
    scene.add(fillLight);

    // Grid floor at y = 0
    const floorGrid = new THREE.GridHelper(40, 40, 0x0284c7, 0x1e293b);
    floorGrid.position.y = 0;
    scene.add(floorGrid);

    // Build Rocket 3D Model seamlessly stacked from bottom (y=0) to top
    const rocketGroup = new THREE.Group();
    scene.add(rocketGroup);

    // Stages sorted from stage 1 (bottom) to stage N (top)
    const sortedStages = [...stages].sort((a, b) => a.stageNumber - b.stageNumber);
    const allParts = sortedStages.flatMap(s => s.parts);

    let currentBottomY = 0; // Starts right on the floor y = 0

    allParts.forEach((item) => {
      const partHeight = getPartHeight(item.partId);
      const partMesh = createPartMesh(item.partId);
      
      // Position center of part so its bottom rests at currentBottomY
      partMesh.position.y = currentBottomY + partHeight / 2;
      rocketGroup.add(partMesh);

      currentBottomY += partHeight;
    });

    let animationId: number;
    const animate = () => {
      animationId = requestAnimationFrame(animate);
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
  }, [stages]);

  return <div ref={mountRef} className="w-full h-full relative" />;
};

function getPartHeight(partId: PartType): number {
  switch (partId) {
    case 'command': return 1.4;
    case 'parachute': return 0.5;
    case 'tank_small': return 1.8;
    case 'tank_large': return 3.2;
    case 'decoupler': return 0.3;
    case 'engine_vacuum': return 1.0;
    case 'engine_booster': return 1.3;
    case 'fins': return 0.8;
    default: return 1.0;
  }
}

function createPartMesh(partId: PartType): THREE.Group {
  const group = new THREE.Group();

  switch (partId) {
    case 'command': {
      const geom = new THREE.CylinderGeometry(0.7, 1.0, 1.4, 24);
      const mat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85, roughness: 0.25 });
      const mesh = new THREE.Mesh(geom, mat);
      group.add(mesh);

      const winGeom = new THREE.CylinderGeometry(0.25, 0.25, 0.1, 16);
      const winMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.9 });
      const win = new THREE.Mesh(winGeom, winMat);
      win.rotation.x = Math.PI / 2;
      win.position.set(0, 0.2, 0.96);
      group.add(win);
      break;
    }
    case 'parachute': {
      const geom = new THREE.ConeGeometry(0.5, 0.5, 16);
      const mat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.4, metalness: 0.1 });
      const mesh = new THREE.Mesh(geom, mat);
      group.add(mesh);
      break;
    }
    case 'tank_small': {
      const geom = new THREE.CylinderGeometry(0.98, 0.98, 1.8, 24);
      const mat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3, metalness: 0.1 });
      const mesh = new THREE.Mesh(geom, mat);
      group.add(mesh);
      break;
    }
    case 'tank_large': {
      const geom = new THREE.CylinderGeometry(0.98, 0.98, 3.2, 24);
      const mat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.3, metalness: 0.2 });
      const mesh = new THREE.Mesh(geom, mat);
      group.add(mesh);
      break;
    }
    case 'decoupler': {
      const geom = new THREE.CylinderGeometry(1.0, 1.0, 0.3, 24);
      const mat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.4, metalness: 0.8 });
      const mesh = new THREE.Mesh(geom, mat);
      group.add(mesh);
      break;
    }
    case 'engine_vacuum': {
      const geom = new THREE.ConeGeometry(1.0, 1.0, 24);
      const mat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.9, roughness: 0.25 });
      const mesh = new THREE.Mesh(geom, mat);
      mesh.rotation.x = Math.PI;
      group.add(mesh);
      break;
    }
    case 'engine_booster': {
      const bodyGeom = new THREE.CylinderGeometry(0.9, 1.0, 1.3, 24);
      const bodyMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.85, roughness: 0.3 });
      const body = new THREE.Mesh(bodyGeom, bodyMat);
      group.add(body);

      for (let i = 0; i < 4; i++) {
        const bellGeom = new THREE.ConeGeometry(0.4, 0.6, 16);
        const bell = new THREE.Mesh(bellGeom, bodyMat);
        bell.rotation.x = Math.PI;
        const angle = (i * Math.PI) / 2;
        bell.position.set(Math.cos(angle) * 0.5, -0.65, Math.sin(angle) * 0.5);
        group.add(bell);
      }
      break;
    }
    case 'fins': {
      for (let i = 0; i < 4; i++) {
        const finGeom = new THREE.BoxGeometry(0.1, 0.8, 0.6);
        const finMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, metalness: 0.6, roughness: 0.35 });
        const fin = new THREE.Mesh(finGeom, finMat);
        const angle = (i * Math.PI) / 2;
        fin.position.set(Math.cos(angle) * 1.0, 0, Math.sin(angle) * 1.0);
        fin.rotation.y = -angle;
        group.add(fin);
      }
      break;
    }
  }

  return group;
}
