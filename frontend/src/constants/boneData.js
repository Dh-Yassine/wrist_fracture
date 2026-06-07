/** Sidebar / clinical taxonomy (markers 1–13) */
export const REGION_KEYS = ['carpus', 'radius', 'ulna', 'metacarpals', 'phalanges'];

export const CARPAL_KEYS = [
  'scaphoid',
  'lunate',
  'triquetrum',
  'pisiform',
  'trapezium',
  'trapezoid',
  'capitate',
  'hamate',
];

export const INFO_KEYS = [...REGION_KEYS, ...CARPAL_KEYS];

export const BONE_DATA = {
  carpus: {
    marker: 1,
    name: 'Carpus (Wrist)',
    latin: 'Ossa carpi',
    location: 'Cluster of eight carpal bones forming the wrist',
    clinical:
      'Carpal injuries and instability affect grip and load transfer. Evaluate alignment on PA and lateral wrist views.',
    risk: 'moderate',
  },
  radius: {
    marker: 2,
    name: 'Radius',
    latin: 'Radius',
    location: 'Lateral forearm bone (thumb side), distal articulation with carpus',
    clinical:
      'Distal radius fractures are the most common wrist fracture in adults (Colles, Smith patterns).',
    risk: 'high',
  },
  ulna: {
    marker: 3,
    name: 'Ulna',
    latin: 'Ulna',
    location: 'Medial forearm bone (pinky side), distal styloid',
    clinical:
      'Ulnar styloid fractures often accompany distal radius injuries; isolated fractures are less common.',
    risk: 'moderate',
  },
  metacarpals: {
    marker: 4,
    name: 'Metacarpals',
    latin: 'Ossa metacarpi',
    location: 'Five long bones of the palm (numbered 1 = thumb to 5 = little finger)',
    clinical:
      "Metacarpal neck fractures (e.g. boxer's fracture) are common; shaft and base injuries need careful rotation assessment.",
    risk: 'moderate',
  },
  phalanges: {
    marker: 5,
    name: 'Phalanges',
    latin: 'Phalanges digitorum',
    location: 'Finger bones: proximal, middle (digits 2–5), and distal phalanges',
    clinical:
      'Phalangeal fractures may involve joint surfaces; rotational deformity must be excluded clinically.',
    risk: 'moderate',
  },
  scaphoid: {
    marker: 6,
    name: 'Scaphoid',
    latin: 'Os scaphoideum',
    location: 'Proximal carpal row, radial side',
    clinical:
      'Most fractured carpal bone (~70%). Easily missed on initial radiographs.',
    risk: 'high',
  },
  lunate: {
    marker: 7,
    name: 'Lunate',
    latin: 'Os lunatum',
    location: 'Proximal carpal row, central',
    clinical:
      'Kienböck disease (avascular necrosis) may follow trauma; key landmark for carpal alignment.',
    risk: 'moderate',
  },
  triquetrum: {
    marker: 8,
    name: 'Triquetrum',
    latin: 'Os triquetrum',
    location: 'Proximal carpal row, ulnar side',
    clinical: 'Second most common carpal fracture; dorsal chip fractures predominate.',
    risk: 'moderate',
  },
  pisiform: {
    marker: 9,
    name: 'Pisiform',
    latin: 'Os pisiforme',
    location: 'Proximal row; sesamoid on the triquetrum (palmar)',
    clinical:
      'Fractures are uncommon; consider in ulnar-sided wrist pain and hypothenar impact.',
    risk: 'low',
  },
  trapezium: {
    marker: 10,
    name: 'Trapezium',
    latin: 'Os trapezium',
    location: 'Distal carpal row; articulates with the thumb metacarpal',
    clinical: "Often involved with thumb metacarpal injuries (Bennett fracture).",
    risk: 'low',
  },
  trapezoid: {
    marker: 11,
    name: 'Trapezoid',
    latin: 'Os trapezoideum',
    location: 'Distal carpal row, radial side',
    clinical: 'Isolated fractures are rare; assess carpal stability if suspected.',
    risk: 'low',
  },
  capitate: {
    marker: 12,
    name: 'Capitate',
    latin: 'Os capitatum',
    location: 'Distal carpal row; largest carpal bone, central wrist',
    clinical: 'Central keystone of the carpus; fractures are uncommon but may destabilize the wrist.',
    risk: 'low',
  },
  hamate: {
    marker: 13,
    name: 'Hamate',
    latin: 'Os hamatum',
    location: 'Distal carpal row, ulnar side; hook projects palmarly',
    clinical: 'Hook of hamate fractures may be occult; common in racket or club sports.',
    risk: 'low',
  },
};

export const BONE_KEYS = Object.keys(BONE_DATA);

export const WRIST_BONE_ORDER = INFO_KEYS;

/** Map model mesh → unique mesh id (matches GLB node names) */
export function resolveMeshKey(meshName = '', parentName = '') {
  if (isLabelMesh(meshName, parentName)) return null;

  const text = `${parentName} ${meshName}`.toLowerCase();

  if (/ulna/.test(text)) return 'ulna';
  if (/radius/.test(text)) return 'radius';
  if (/scaphoid/.test(text)) return 'scaphoid';
  if (/lunate/.test(text)) return 'lunate';
  if (/triquetral|triquetrum/.test(text)) return 'triquetrum';
  if (/pisiform/.test(text)) return 'pisiform';
  if (/trapezium/.test(text)) return 'trapezium';
  if (/trapezoid/.test(text)) return 'trapezoid';
  if (/capitate/.test(text)) return 'capitate';
  if (/hamate/.test(text)) return 'hamate';

  const mc = text.match(/metacarpal\s*(\d)/);
  if (mc) return `metacarpal_${mc[1]}`;

  const prox = text.match(/proximal\s*phalanx\s*(\d)/);
  if (prox) return `proximal_phalanx_${prox[1]}`;

  const mid = text.match(/middle\s*phalanx\s*(\d)/);
  if (mid) return `middle_phalanx_${mid[1]}`;

  const dist = text.match(/distal\s*phalanx\s*(\d)/);
  if (dist) return `distal_phalanx_${dist[1]}`;

  return null;
}

/** Map mesh id → one of 13 info keys (sidebar / panel) */
export function meshKeyToInfoKey(meshKey) {
  if (!meshKey) return null;
  if (CARPAL_KEYS.includes(meshKey) || meshKey === 'radius' || meshKey === 'ulna') return meshKey;
  if (meshKey.startsWith('metacarpal_')) return 'metacarpals';
  if (meshKey.includes('phalanx_')) return 'phalanges';
  return null;
}

/** Human-readable name from mesh id (matches model labels) */
export function getMeshDisplayName(meshKey, lang, t) {
  if (!meshKey) return '';

  if (t) {
    const translated = t(`meshParts.${meshKey}`);
    if (typeof translated === 'string' && !translated.startsWith('meshParts.')) {
      return translated;
    }
  }

  if (BONE_DATA[meshKey]) return BONE_DATA[meshKey].name;

  const mc = meshKey.match(/^metacarpal_(\d)$/);
  if (mc) return `Metacarpal ${mc[1]}`;

  const prox = meshKey.match(/^proximal_phalanx_(\d)$/);
  if (prox) return `Proximal Phalanx ${prox[1]}`;

  const mid = meshKey.match(/^middle_phalanx_(\d)$/);
  if (mid) return `Middle Phalanx ${mid[1]}`;

  const dist = meshKey.match(/^distal_phalanx_(\d)$/);
  if (dist) return `Distal Phalanx ${dist[1]}`;

  return meshKey.replace(/_/g, ' ');
}

export function getMeshesForSelection(infoKey, registry, specificMeshKey = null) {
  if (!registry) return [];
  if (specificMeshKey && registry[specificMeshKey]?.length) {
    return registry[specificMeshKey];
  }
  if (!infoKey) return [];

  if (infoKey === 'carpus') {
    return CARPAL_KEYS.flatMap((k) => registry[k] || []);
  }
  if (infoKey === 'metacarpals') {
    return Object.keys(registry)
      .filter((k) => k.startsWith('metacarpal_'))
      .flatMap((k) => registry[k] || []);
  }
  if (infoKey === 'phalanges') {
    return Object.keys(registry)
      .filter((k) => k.includes('phalanx_'))
      .flatMap((k) => registry[k] || []);
  }

  return registry[infoKey] || [];
}

export function getBoneDetail(boneKey, field, lang, t) {
  const bone = BONE_DATA[boneKey];
  if (!bone) return '';

  if (t) {
    const translated = t(`bones.${boneKey}.${field}`);
    if (typeof translated === 'string' && !translated.startsWith('bones.')) {
      return translated;
    }
  }

  const fallbackKey = field === 'label' ? 'name' : field;
  return bone[fallbackKey] ?? '';
}

export function getBoneLabel(boneKey, lang, t) {
  return getBoneDetail(boneKey, 'label', lang, t) || boneKey;
}

export function getBoneMarker(boneKey) {
  return BONE_DATA[boneKey]?.marker ?? null;
}

export function isLabelMesh(meshName = '', parentName = '') {
  const combined = `${parentName} ${meshName}`.toLowerCase();
  return /plane/i.test(combined);
}

/** GLB label quads (texture name = bone name, not a bone mesh) */
export function isAnatomyLabelPlane(mesh) {
  if (!mesh?.isMesh) return false;

  const meshName = mesh.name || '';
  const parentName = mesh.parent?.name || '';
  if (isLabelMesh(meshName, parentName)) return true;

  const labelName = resolveLabelImageNameFromMesh(mesh);
  if (!labelName) return false;
  return !resolveMeshKey(meshName, parentName);
}

function resolveLabelImageNameFromMesh(mesh) {
  const mat = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
  const raw = mat?.map?.name || mat?.name || '';
  const t = raw.trim();
  if (!t || /bones_lower|material|roughness|normalopengl/i.test(t)) return null;
  return t;
}

/** @deprecated use resolveMeshKey */
export function resolveBoneFromMeshName(meshName, parentName) {
  const meshKey = resolveMeshKey(meshName, parentName);
  return meshKeyToInfoKey(meshKey);
}
