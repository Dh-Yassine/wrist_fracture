import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Bounds, Center, Html, OrbitControls, useBounds, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import {
  getMeshesForSelection,
  isAnatomyLabelPlane,
  meshKeyToInfoKey,
  resolveMeshKey,
} from '../constants/boneData';
import { useLanguage } from '../context/LanguageContext';
import { WRIST_MODEL_PATH } from '../constants/models';
import {
  formatLabelDisplayName,
  resolveLabelImageName,
} from '../constants/labelTextures';

const HOVER_EMISSIVE = '#1a4a55';
const SELECT_EMISSIVE = '#00e5ff';

function cloneMaterial(mat) {
  if (!mat) return mat;
  if (Array.isArray(mat)) return mat.map((m) => m.clone());
  return mat.clone();
}

function applyEmissive(mesh, color, intensity) {
  const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
  mats.forEach((m) => {
    if (!m?.emissive) return;
    m.emissive.set(color);
    m.emissiveIntensity = intensity;
  });
}

function clearEmissive(mesh) {
  applyEmissive(mesh, '#000000', 0);
}

const labelTextureCache = new Map();

function getLabelTexture(text) {
  const cached = labelTextureCache.get(text);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const fontSize = Math.min(44, 520 / Math.max(text.length, 4));
  ctx.font = `700 ${fontSize}px Arial, Helvetica, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const cx = canvas.width / 2;
  const cy = canvas.height / 2;
  ctx.strokeStyle = '#f4efe6';
  ctx.lineWidth = Math.max(3, fontSize * 0.12);
  ctx.lineJoin = 'round';
  ctx.strokeText(text, cx, cy);
  ctx.fillStyle = '#111111';
  ctx.fillText(text, cx, cy);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.premultiplyAlpha = false;
  texture.needsUpdate = true;
  labelTextureCache.set(text, texture);
  return texture;
}

/** Keep original label plane pose; only replace the broken black texture. */
function applyLabelPlaneMaterial(mesh, text) {
  const prev = mesh.material;
  const toDispose = Array.isArray(prev) ? prev : [prev];
  toDispose.forEach((m) => {
    m?.map?.dispose?.();
    m?.dispose?.();
  });

  const map = getLabelTexture(text);
  map.flipY = false;

  mesh.material = new THREE.MeshBasicMaterial({
    map,
    transparent: true,
    opacity: 1,
    depthWrite: false,
    depthTest: true,
    side: THREE.DoubleSide,
    toneMapped: false,
    alphaTest: 0.01,
    polygonOffset: true,
    polygonOffsetFactor: -4,
    polygonOffsetUnits: -4,
  });
  mesh.renderOrder = 15;
  mesh.visible = true;
  mesh.raycast = () => {};
  mesh.userData.isLabelPlane = true;
}

/** Frame the model once on load — chip / bone selection does not move the camera */
function OverviewCamera() {
  const api = useBounds();
  const controls = useThree((s) => s.controls);
  const initialFit = useRef(false);

  useEffect(() => {
    if (!controls || initialFit.current) return;

    const id = requestAnimationFrame(() => {
      api.refresh().fit();
      initialFit.current = true;
    });
    return () => cancelAnimationFrame(id);
  }, [api, controls]);

  return null;
}

function WristModel({ meshRegistryRef, autoRotate, onBonePointerOver, onBonePointerOut, onBoneClick }) {
  const { scene } = useGLTF(WRIST_MODEL_PATH);
  const groupRef = useRef();

  const model = useMemo(() => {
    const clone = scene.clone(true);
    clone.updateMatrixWorld(true);
    meshRegistryRef.current = {};

    clone.traverse((child) => {
      if (!child.isMesh) return;

      const parentName = child.parent?.name || '';
      if (isAnatomyLabelPlane(child)) {
        const text = formatLabelDisplayName(resolveLabelImageName(child));
        if (text) applyLabelPlaneMaterial(child, text);
        else child.visible = false;
        return;
      }

      const meshKey = resolveMeshKey(child.name, parentName);
      if (!meshKey) return;

      child.userData.meshKey = meshKey;
      child.material = cloneMaterial(child.material);

      const mats = Array.isArray(child.material) ? child.material : [child.material];
      mats.forEach((m) => {
        if (m?.map) m.map.colorSpace = THREE.SRGBColorSpace;
      });

      if (!meshRegistryRef.current[meshKey]) {
        meshRegistryRef.current[meshKey] = [];
      }
      meshRegistryRef.current[meshKey].push(child);
    });

    return clone;
  }, [scene, meshRegistryRef]);

  useFrame(() => {
    if (autoRotate && groupRef.current) {
      groupRef.current.rotation.y += 0.004;
    }
  });

  const handlePointer = (e, handler) => {
    const meshKey = e.object?.userData?.meshKey;
    if (!meshKey) return;
    e.stopPropagation();
    handler(e.object);
  };

  return (
    <group ref={groupRef}>
      <primitive
        object={model}
        onPointerOver={(e) => handlePointer(e, onBonePointerOver)}
        onPointerOut={(e) => handlePointer(e, onBonePointerOut)}
        onClick={(e) => handlePointer(e, onBoneClick)}
      />
    </group>
  );
}

function SceneContent({
  onBoneSelect,
  onInteraction,
  autoRotate,
  setAutoRotate,
  selectedBoneKey,
  selectedMeshKey,
}) {
  const selectedMeshesRef = useRef([]);
  const hoveredMeshRef = useRef(null);
  const meshRegistryRef = useRef({});
  const controlsRef = useRef();
  const { gl } = useThree();
  const idleTimerRef = useRef(null);

  const resetMeshVisual = useCallback((mesh) => {
    clearEmissive(mesh);
  }, []);

  const applyHover = useCallback(
    (mesh, active) => {
      if (!mesh || selectedMeshesRef.current.includes(mesh)) return;
      if (active) {
        applyEmissive(mesh, HOVER_EMISSIVE, 0.18);
      } else {
        resetMeshVisual(mesh);
      }
    },
    [resetMeshVisual]
  );

  const applySelection = useCallback(
    (infoKey, meshKey = null) => {
      for (const mesh of selectedMeshesRef.current) {
        resetMeshVisual(mesh);
      }
      selectedMeshesRef.current = [];

      if (!infoKey) {
        onBoneSelect(null, null);
        return;
      }

      const meshes = getMeshesForSelection(infoKey, meshRegistryRef.current, meshKey);
      for (const mesh of meshes) {
        applyEmissive(mesh, SELECT_EMISSIVE, 0.22);
        selectedMeshesRef.current.push(mesh);
      }

      onBoneSelect(infoKey, meshKey);
    },
    [onBoneSelect, resetMeshVisual]
  );

  const selectMesh = useCallback(
    (meshKey) => {
      const infoKey = meshKeyToInfoKey(meshKey);
      if (!infoKey) return;
      applySelection(infoKey, meshKey);
    },
    [applySelection]
  );

  const onBonePointerOver = useCallback(
    (mesh) => {
      if (hoveredMeshRef.current !== mesh) {
        if (hoveredMeshRef.current) applyHover(hoveredMeshRef.current, false);
        hoveredMeshRef.current = mesh;
        applyHover(mesh, true);
        gl.domElement.style.cursor = 'pointer';
      }
    },
    [applyHover, gl]
  );

  const onBonePointerOut = useCallback(
    (mesh) => {
      if (hoveredMeshRef.current === mesh) {
        applyHover(mesh, false);
        hoveredMeshRef.current = null;
        gl.domElement.style.cursor = 'auto';
      }
    },
    [applyHover, gl]
  );

  const onBoneClick = useCallback(
    (mesh) => {
      selectMesh(mesh.userData.meshKey);
    },
    [selectMesh]
  );

  const resetIdleTimer = useCallback(() => {
    setAutoRotate(false);
    onInteraction?.();
    if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    if (!selectedBoneKey) {
      idleTimerRef.current = setTimeout(() => setAutoRotate(true), 4000);
    }
  }, [onInteraction, setAutoRotate, selectedBoneKey]);

  useEffect(() => () => idleTimerRef.current && clearTimeout(idleTimerRef.current), []);

  useEffect(() => {
    if (!selectedBoneKey) {
      applySelection(null);
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
      idleTimerRef.current = setTimeout(() => setAutoRotate(true), 4000);
      return;
    }

    setAutoRotate(false);
    if (idleTimerRef.current) clearTimeout(idleTimerRef.current);

    let cancelled = false;
    let attempts = 0;

    const trySelect = () => {
      if (cancelled) return;
      const meshes = getMeshesForSelection(
        selectedBoneKey,
        meshRegistryRef.current,
        selectedMeshKey
      );
      if (meshes.length) {
        applySelection(selectedBoneKey, selectedMeshKey);
        return;
      }
      if (attempts < 60) {
        attempts += 1;
        requestAnimationFrame(trySelect);
      }
    };

    trySelect();
    return () => {
      cancelled = true;
    };
  }, [selectedBoneKey, selectedMeshKey, applySelection, setAutoRotate]);

  return (
    <>
      <color attach="background" args={['#050810']} />
      <ambientLight intensity={0.55} />
      <directionalLight position={[4, 6, 5]} intensity={1.1} color="#fff8ee" castShadow />
      <directionalLight position={[-3, 2, -2]} intensity={0.35} color="#8899aa" />
      <hemisphereLight intensity={0.4} groundColor="#1a2030" color="#e8dcc8" />

      <Bounds margin={1.55} fit maxDuration={0.6}>
        <Center>
          <WristModel
            meshRegistryRef={meshRegistryRef}
            autoRotate={autoRotate}
            onBonePointerOver={onBonePointerOver}
            onBonePointerOut={onBonePointerOut}
            onBoneClick={onBoneClick}
          />
        </Center>
        <OverviewCamera />
      </Bounds>

      <OrbitControls
        ref={controlsRef}
        makeDefault
        target={[0, 0, 0]}
        enableDamping
        dampingFactor={0.05}
        enablePan
        rotateSpeed={0.65}
        zoomSpeed={1.35}
        minDistance={0.055}
        maxDistance={25}
        minPolarAngle={0.1}
        maxPolarAngle={Math.PI - 0.1}
        onStart={resetIdleTimer}
        onChange={resetIdleTimer}
      />
    </>
  );
}

export default function WristViewer3D({
  onBoneSelect,
  selectedBoneKey,
  selectedMeshKey,
}) {
  const { t } = useLanguage();
  const [autoRotate, setAutoRotate] = useState(true);
  const [showHint, setShowHint] = useState(true);
  const idleHintRef = useRef(null);

  const handleInteraction = useCallback(() => {
    setShowHint(true);
    if (idleHintRef.current) clearTimeout(idleHintRef.current);
    idleHintRef.current = setTimeout(() => setShowHint(false), 5000);
  }, []);

  useEffect(() => {
    idleHintRef.current = setTimeout(() => setShowHint(false), 5000);
    return () => idleHintRef.current && clearTimeout(idleHintRef.current);
  }, []);

  return (
    <div className="relative h-full w-full" style={{ background: 'var(--bg-base)' }}>
      <Canvas
        shadows
        camera={{ position: [0, 0.08, 2.4], fov: 38, near: 0.001, far: 200 }}
        gl={{ toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05 }}
        onCreated={({ camera }) => {
          camera.lookAt(0, 0, 0);
        }}
      >
        <Suspense
          fallback={
            <Html center>
              <span className="font-ui text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                {t('viewer.loading')}
              </span>
            </Html>
          }
        >
          <SceneContent
            key="hand-labels-planes-v6"
            onBoneSelect={onBoneSelect}
            onInteraction={handleInteraction}
            autoRotate={autoRotate}
            setAutoRotate={setAutoRotate}
            selectedBoneKey={selectedBoneKey}
            selectedMeshKey={selectedMeshKey}
          />
        </Suspense>
      </Canvas>
      <div className={`viewer-hint ${showHint ? '' : 'hidden'}`}>{t('viewer.hint')}</div>
    </div>
  );
}

useGLTF.preload(WRIST_MODEL_PATH);
