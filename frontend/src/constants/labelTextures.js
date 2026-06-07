/** External label PNGs (transparent + text) — GLB embedded images are blank */
export const LABEL_TEXTURE_BASE =
  '/models/anatomy-of-hand-and-wrist-bones-labels/textures/';

/** GLB texture image name → filename in textures/ */
export const LABEL_TEXTURE_FILES = {
  Ulna: 'Ulna_3.png',
  Radius: 'Radius_4.png',
  Pisiform: 'Pisiform_5.png',
  Triquetral: 'Triquetral_6.png',
  Hamate: 'Hamate_7.png',
  Trapezoid: 'Trapezoid_8.png',
  Trapezium: 'Trapezium_9.png',
  Lunate: 'Lunate_10.png',
  Scaphoid: 'Scaphoid_11.png',
  Capitate: 'Capitate_12.png',
  'Distal Phalanx': 'Distal Phalanx_13.png',
  'Middle Phalanx': 'Middle Phalanx_14.png',
  'Proximal Phalanax': 'Proximal Phalanax_15.png',
  'Proximal Phalanx': 'Proximal Phalanax_15.png',
  'Metacarpal 5': 'Metacarpal 5_16.png',
  'Metacarpal 4': 'Metacarpal 4_17.png',
  'Metacarpal 3': 'Metacarpal 3_18.png',
  'Metacarpal 2': 'Metacarpal 2_19.png',
  'Metacarpal 1': 'Metacarpal 1_20.png',
};

export function labelTextureUrl(imageName) {
  const file = LABEL_TEXTURE_FILES[imageName?.trim()];
  if (!file) return null;
  return `${LABEL_TEXTURE_BASE}${encodeURIComponent(file)}`;
}

export function resolveLabelImageName(mesh) {
  const mat = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
  const raw = mat?.map?.name || mat?.name || '';
  const t = raw.trim();
  if (!t || /bones_lower|material|roughness|normalopengl/i.test(t)) return null;
  return t;
}

export function formatLabelDisplayName(imageName) {
  if (!imageName) return '';
  if (imageName === 'Triquetral') return 'Triquetrum';
  if (imageName === 'Proximal Phalanax') return 'Proximal Phalanx';
  return imageName;
}

