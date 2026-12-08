import * as THREE from 'three';

/**
 * Shared architectural coordinates for Meridian Structural Tower (World Space, meters).
 * Both the 3D walkable building geometry, spatial exhibitions, and collision-free camera spline
 * reference these constants to guarantee spatial continuity and zero wall/slab clipping.
 */
export const TOWER_SPEC = {
  baseY: 0.25,
  width: 18.0, // X in [-9.0, +9.0]
  depth: 13.0, // Z in [-6.5, +6.5]
  halfW: 9.0,
  halfD: 6.5,
  wallT: 0.36,

  // Floor slab top elevations (World Y)
  level0FloorY: 1.2,
  level1SlabBotY: 7.1,
  level1FloorY: 7.5,
  level2SlabBotY: 12.1,
  level2FloorY: 12.5,
  level3SlabBotY: 17.7,
  level3FloorY: 18.2,

  // Open 3-story sunlit atrium void bounds (cut out of Level 1 & Level 2 slabs)
  atriumVoid: {
    minX: -4.8,
    maxX: 3.4,
    minZ: -5.6,
    maxZ: -0.4,
  },

  // South Grand Entrance Portal (Z = +6.5)
  entrancePortal: {
    minX: -3.2,
    maxX: 3.2,
    minY: 1.2,
    maxY: 6.2,
    z: 6.5,
  },

  // Level 2 East-South Sky Terrace Portal (X = +9.0)
  terracePortal: {
    minZ: -0.5,
    maxZ: 5.2,
    minY: 12.5,
    maxY: 17.4,
    x: 9.0,
  },
} as const;

export type JourneyChapterId =
  | 'arrival'
  | 'lobby'
  | 'gallery'
  | 'services'
  | 'technology'
  | 'reveal'
  | 'commission';

export interface JourneySceneChapter {
  id: JourneyChapterId;
  index: string;
  floorCode: string;
  navLabel: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  description: string;
  elevationLabel: string;
  spaceLabel: string;
  anchorProgress: number;
  range: [number, number];
  theme: 'basalt' | 'limestone';
  metrics: { label: string; value: string }[];
}

export interface ArchitecturalFeatureSpec {
  id: string;
  code: string;
  name: string;
  zone: string;
  elevation: string;
  material: string;
  summary: string;
  metrics: { label: string; value: string }[];
  /** World-space position of the 3D reticle / highlight anchor */
  anchor: [number, number, number];
  /** Target point the camera gently gazes toward during in-place inspection */
  inspectLookAt: [number, number, number];
  /** Subtle safe camera offset applied only while inspecting in-journey */
  inspectOffset: [number, number, number];
  /** Scroll progress range [minT, maxT] where this feature's pin is contextually visible */
  visibleRange: [number, number];
  /** Scroll anchor if user jumps from outside its immediate room */
  chapterProgress: number;
}

export const ARCHITECTURAL_FEATURES: ArchitecturalFeatureSpec[] = [
  {
    id: 'canopy',
    code: 'F-01',
    name: 'Cantilevered Entry Canopy',
    zone: 'South Arrival Portal',
    elevation: 'EL +6.42 m',
    material: 'Blackened Steel & Douglas-Fir',
    summary:
      'A 4.1-meter tension-cantilevered steel soffit lined with acoustic Douglas-fir ribs frames the bronze-trimmed automatic vestibule and shelters the travertine arrival steps.',
    metrics: [
      { label: 'Cantilever', value: '4.10 m' },
      { label: 'Portal Width', value: '6.40 m' },
      { label: 'Glazing', value: 'Low-Iron' },
    ],
    anchor: [0.0, 5.75, 7.6],
    inspectLookAt: [0.0, 5.9, 6.8],
    inspectOffset: [0.0, -0.35, 1.4],
    visibleRange: [0.04, 0.16],
    chapterProgress: 0.11,
  },
  {
    id: 'reception',
    code: 'F-02',
    name: 'Travertine Reception & Identity Wall',
    zone: 'Level 00 — Grand Reception',
    elevation: 'EL +1.20 m',
    material: 'Honed Travertine, Bronze & Board-Formed Concrete',
    summary:
      'Carved from matched honed travertine slabs floating over a recessed 3000K light cove, backed by the backlit STRATA architectural identity monolith and interactive floor directory.',
    metrics: [
      { label: 'Clear Height', value: '5.90 m' },
      { label: 'Monolith Span', value: '4.60 m' },
      { label: 'Baffles', value: '34 Timber' },
    ],
    anchor: [-5.1, 2.55, 1.7],
    inspectLookAt: [-6.4, 3.3, 1.7],
    inspectOffset: [-0.35, -0.05, 0.45],
    visibleRange: [0.18, 0.31],
    chapterProgress: 0.255,
  },
  {
    id: 'staircase',
    code: 'F-03',
    name: 'Cantilevered Atrium Staircase',
    zone: 'Levels 00–02 — Sunlit Lightwell',
    elevation: 'EL +1.20 → +12.50 m',
    material: 'Travertine Treads & Bronze Spine',
    summary:
      'Fifty-six individually cantilevered travertine treads lined with warm timber soffits wrap the three-story sunlit lightwell, anchored to patinated bronze structural stringers.',
    metrics: [
      { label: 'Vertical Rise', value: '11.30 m' },
      { label: 'Lightwell', value: '8.2 × 5.2 m' },
      { label: 'Flights', value: '04 Runs' },
    ],
    anchor: [-4.4, 5.8, -5.0],
    inspectLookAt: [-4.8, 6.4, -5.1],
    inspectOffset: [0.35, 0.2, 0.4],
    visibleRange: [0.47, 0.57],
    chapterProgress: 0.51,
  },
  {
    id: 'elevator',
    code: 'F-04',
    name: 'Panoramic Glass Lift Core',
    zone: 'Levels 00–02 — East Atrium',
    elevation: 'EL +1.40 → +12.60 m',
    material: 'Blackened Steel Frame & Clear Glass',
    summary:
      'An exposed blackened-steel and ultra-clear glass traction shaft lets visitors watch the illuminated bronze cab ascend in continuous sync through the central atrium.',
    metrics: [
      { label: 'Shaft Height', value: '16.50 m' },
      { label: 'Travel', value: '3 Levels' },
      { label: 'Enclosure', value: '360° Glass' },
    ],
    anchor: [4.35, 10.6, -4.5],
    inspectLookAt: [5.2, 10.4, -4.9],
    inspectOffset: [-0.35, 0.15, 0.35],
    visibleRange: [0.64, 0.72],
    chapterProgress: 0.675,
  },
  {
    id: 'trusses',
    code: 'F-05',
    name: 'Exposed Transfer Truss Hall',
    zone: 'Level 02 — Technology Exhibition',
    elevation: 'EL +17.15 m Soffit',
    material: 'Welded Steel & Weathered Corten',
    summary:
      'Deep triangulated steel ceiling trusses carry the upper 10-story tower load across the column-free Level 02 technical exhibition hall, opening directly onto the cantilevered Sky Terrace.',
    metrics: [
      { label: 'Clear Span', value: '18.00 m' },
      { label: 'Truss Depth', value: '1.15 m' },
      { label: 'Terrace Portal', value: '5.70 m' },
    ],
    anchor: [3.0, 16.3, 2.6],
    inspectLookAt: [3.0, 16.9, 2.8],
    inspectOffset: [-0.25, -0.2, -0.3],
    visibleRange: [0.73, 0.84],
    chapterProgress: 0.78,
  },
  {
    id: 'crown',
    code: 'F-06',
    name: 'Bronze Crown & Composite Frame',
    zone: 'Levels 08–13 — Upper Tower',
    elevation: 'EL +33.2 → +47.6 m',
    material: 'Composite H-Beams, Corten & Bronze',
    summary:
      'Above the Level 07 setback terrace, the tower transitions to a lightweight H-beam steel frame braced in weathered Corten diagonals and crowned by patinated bronze louver fins.',
    metrics: [
      { label: 'Apex Elevation', value: '47.6 m' },
      { label: 'Steel Tonnage', value: '6,920 t' },
      { label: 'Crown Fins', value: '26 Bronze' },
    ],
    anchor: [-0.9, 43.2, 5.4],
    inspectLookAt: [-0.9, 41.0, 0.0],
    inspectOffset: [0.0, 2.2, 1.5],
    visibleRange: [0.91, 1.0],
    chapterProgress: 0.96,
  },
];

export const JOURNEY_CHAPTERS: JourneySceneChapter[] = [
  {
    id: 'arrival',
    index: '01',
    floorCode: 'EXT',
    navLabel: 'Arrival',
    eyebrow: 'Exterior Approach · South Plaza',
    title: 'Architecture engineered to endure.',
    subtitle: 'STRATA Structural Practice · Meridian Tower',
    description:
      'Enter the 47.6-meter Meridian Structural Tower across the honed limestone plaza. Every floor inside acts as a physical chapter of our practice.',
    elevationLabel: 'EL +0.25 m',
    spaceLabel: 'Exterior · South Arrival Plaza',
    anchorProgress: 0.0,
    range: [0.0, 0.15],
    theme: 'basalt',
    metrics: [
      { label: 'Height', value: '47.6 m' },
      { label: 'Practice', value: '26 Years' },
      { label: 'Built Area', value: '48M+ sq ft' },
    ],
  },
  {
    id: 'lobby',
    index: '02',
    floorCode: 'L00',
    navLabel: 'Reception',
    eyebrow: 'Level 00 · Welcome & Identity',
    title: 'Structural rigor, expressed in raw material.',
    subtitle: 'Grand Reception Hall & Building Directory',
    description:
      'Explore the backlit bronze identity wall and interactive building directory stele. Click any floor directly on the lobby monolith to navigate the building.',
    elevationLabel: 'EL +1.20 m',
    spaceLabel: 'Level 00 · Reception & Directory',
    anchorProgress: 0.255,
    range: [0.18, 0.31],
    theme: 'limestone',
    metrics: [
      { label: 'Practice', value: '26 Years' },
      { label: 'On-Time', value: '99.4%' },
      { label: 'Clear Height', value: '5.90 m' },
    ],
  },
  {
    id: 'gallery',
    index: '03',
    floorCode: 'L00E',
    navLabel: 'Projects',
    eyebrow: 'Level 00 East · Projects Gallery',
    title: 'Selected works in scale and context.',
    subtitle: 'Interactive 3D Maquette Corridor',
    description:
      'Inspect illuminated scale models of Meridian Tower, Aurelia Pavilion, and Vanguard Diagrid Hub. Click any pedestal to open its interactive 3D studio.',
    elevationLabel: 'EL +1.20 m',
    spaceLabel: 'Level 00E · Projects Exhibition',
    anchorProgress: 0.39,
    range: [0.33, 0.48],
    theme: 'basalt',
    metrics: [
      { label: 'Meridian', value: '188 m Scaled' },
      { label: 'Aurelia', value: '9.4 m Cantilever' },
      { label: 'Vanguard', value: '48.0 m Span' },
    ],
  },
  {
    id: 'services',
    index: '04',
    floorCode: 'L01',
    navLabel: 'Services',
    eyebrow: 'Level 01 · Services & Material Studio',
    title: 'One practice across every structural layer.',
    subtitle: 'Disciplines Blueprint Table & Material Library',
    description:
      'Step onto the sunlit mezzanine to explore our four integrated disciplines, tactile material swatches, and live architectural blueprint table.',
    elevationLabel: 'EL +7.50 m',
    spaceLabel: 'Level 01 · Services & Materials',
    anchorProgress: 0.62,
    range: [0.54, 0.67],
    theme: 'limestone',
    metrics: [
      { label: 'Disciplines', value: '04 Core' },
      { label: 'BIM Level', value: 'LOD 400' },
      { label: 'Envelope', value: 'U 0.72' },
    ],
  },
  {
    id: 'technology',
    index: '05',
    floorCode: 'L02',
    navLabel: 'Technology',
    eyebrow: 'Level 02 · Construction Process Hall',
    title: 'From deep mat foundation to bronze crown.',
    subtitle: 'Interactive 5-Phase Structural Cutaway',
    description:
      'Beneath exposed 18-meter steel transfer trusses, step through all five construction phases live on the illuminated cutaway table.',
    elevationLabel: 'EL +12.50 m',
    spaceLabel: 'Level 02 · Technology & Cutaway',
    anchorProgress: 0.78,
    range: [0.71, 0.84],
    theme: 'basalt',
    metrics: [
      { label: 'Sequence', value: '05 Phases' },
      { label: 'Schedule', value: '26 Months' },
      { label: 'Truss Span', value: '18.0 m' },
    ],
  },
  {
    id: 'reveal',
    index: '06',
    floorCode: 'SKY',
    navLabel: 'Terrace',
    eyebrow: 'Level 02 East · Sky Terrace & Reveal',
    title: 'Collaborate across the skyline.',
    subtitle: 'Sky Terrace Contact Monolith & Urban Panorama',
    description:
      'Glide out onto the cantilevered Sky Terrace beside our Zurich, New York, and Singapore studio contact monolith as the full district unfolds.',
    elevationLabel: 'EL +14.9 → +47.6 m',
    spaceLabel: 'Level 02E · Sky Terrace & Panorama',
    anchorProgress: 0.895,
    range: [0.86, 1.0],
    theme: 'basalt',
    metrics: [
      { label: 'Studios', value: 'ZRH · NYC · SGP' },
      { label: 'Concrete', value: '38,400 m³' },
      { label: 'Steel', value: '6,920 t' },
    ],
  },
];

export const NAV_CHAPTERS: {
  id: JourneyChapterId;
  index: string;
  floorCode: string;
  label: string;
}[] = [
  { id: 'arrival', index: '01', floorCode: 'EXT', label: 'Arrival' },
  { id: 'lobby', index: '02', floorCode: 'L00', label: 'Reception' },
  { id: 'gallery', index: '03', floorCode: 'L00E', label: 'Projects' },
  { id: 'services', index: '04', floorCode: 'L01', label: 'Services' },
  { id: 'technology', index: '05', floorCode: 'L02', label: 'Technology' },
  { id: 'reveal', index: '06', floorCode: 'SKY', label: 'Terrace' },
  { id: 'commission', index: '07', floorCode: 'RFP', label: 'Contact' },
];

export type SegmentTempo = 'linear' | 'easeInOut' | 'easeOut' | 'easeIn' | 'dwell';

export interface CameraKeyframe {
  t: number; // Normalized scroll progress 0..1
  pos: [number, number, number];
  look: [number, number, number];
  fov: number;
  /** Subtle cinematographic bank roll in radians (positive = clockwise) */
  roll: number;
  /** Tempo curve applied across the segment starting at this keyframe */
  tempo?: SegmentTempo;
}

/**
 * 19-waypoint collision-free spatial architectural walkthrough.
 * Visits EVERY floor's physical exhibition space:
 *  - Exterior Plaza -> South Entrance Canopy
 *  - Level 00 Grand Reception (Identity Wall + Interactive Floor Directory)
 *  - Level 00 East Projects Gallery (3 Interactive GLB Maquette Vitrines)
 *  - Atrium Ascent -> Level 01 Mezzanine (Services Studio + Blueprint Table + Materials)
 *  - Glass Lift Ascent -> Level 02 Truss Hall (Interactive 5-Phase Cutaway + Structural Wall)
 *  - Level 02 East Sky Terrace (Contact Monolith) -> Full District Reveal
 */
export const CAMERA_KEYFRAMES: CameraKeyframe[] = [
  // 1. EXTERIOR ARRIVAL
  { t: 0.0, pos: [28.0, 15.2, 52.0], look: [-0.5, 20.5, 0.0], fov: 40, roll: 0.0, tempo: 'easeInOut' },
  { t: 0.06, pos: [10.5, 6.4, 31.0], look: [0.0, 7.2, 4.5], fov: 42, roll: 0.012, tempo: 'easeOut' },
  { t: 0.11, pos: [0.0, 3.35, 16.5], look: [0.0, 4.15, 4.0], fov: 45, roll: 0.0, tempo: 'dwell' },
  { t: 0.16, pos: [0.0, 3.05, 8.2], look: [-0.4, 3.4, -1.2], fov: 48, roll: 0.0, tempo: 'easeOut' },

  // 2. LEVEL 00 — GRAND RECEPTION, IDENTITY WALL & BUILDING DIRECTORY
  { t: 0.21, pos: [0.1, 2.95, 4.1], look: [-4.2, 3.55, 1.2], fov: 50, roll: 0.0, tempo: 'dwell' },
  { t: 0.265, pos: [0.45, 2.92, 2.55], look: [-5.4, 3.35, 0.85], fov: 51, roll: -0.006, tempo: 'dwell' },

  // 3. LEVEL 00 EAST — PROJECTS EXHIBITION GALLERY (3 GLB MAQUETTE VITRINES)
  { t: 0.32, pos: [2.35, 2.98, 2.25], look: [7.2, 2.55, 1.3], fov: 49, roll: 0.01, tempo: 'easeInOut' },
  { t: 0.39, pos: [4.65, 2.92, 1.95], look: [7.45, 2.35, 0.15], fov: 48, roll: 0.0, tempo: 'dwell' },
  { t: 0.455, pos: [4.65, 2.92, -2.55], look: [7.45, 2.3, -2.85], fov: 49, roll: -0.008, tempo: 'easeInOut' },

  // 4. ATRIUM ASCENT -> LEVEL 01 SERVICES & MATERIAL LIBRARY MEZZANINE
  { t: 0.51, pos: [1.25, 3.85, -2.85], look: [-3.2, 8.6, -3.6], fov: 53, roll: -0.008, tempo: 'easeInOut' },
  { t: 0.565, pos: [0.25, 9.05, -2.2], look: [-1.4, 9.15, 2.9], fov: 51, roll: 0.006, tempo: 'easeInOut' },
  { t: 0.62, pos: [1.25, 9.55, 0.9], look: [-2.3, 8.75, 3.65], fov: 50, roll: 0.0, tempo: 'dwell' },

  // 5. GLASS LIFT ASCENT -> LEVEL 02 CONSTRUCTION TECHNOLOGY & 5-PHASE CUTAWAY HALL
  { t: 0.675, pos: [0.35, 10.6, -2.15], look: [3.2, 11.7, -3.8], fov: 52, roll: 0.008, tempo: 'easeInOut' },
  { t: 0.725, pos: [0.5, 14.4, -1.65], look: [-2.2, 14.05, 2.7], fov: 50, roll: 0.004, tempo: 'easeInOut' },
  { t: 0.78, pos: [2.45, 14.65, 1.15], look: [-2.2, 13.95, 2.85], fov: 49, roll: 0.0, tempo: 'dwell' },

  // 6. LEVEL 02 EAST SKY TERRACE (CONTACT MONOLITH) -> GRAND ARCHITECTURAL REVEAL
  { t: 0.835, pos: [5.5, 14.65, 2.0], look: [10.4, 14.1, 1.15], fov: 48, roll: 0.0, tempo: 'easeOut' },
  { t: 0.89, pos: [10.1, 14.85, 2.75], look: [11.2, 14.15, -0.35], fov: 46, roll: -0.008, tempo: 'dwell' },
  { t: 0.94, pos: [22.0, 18.4, 17.5], look: [1.2, 19.2, 0.4], fov: 43, roll: -0.016, tempo: 'easeInOut' },
  { t: 1.0, pos: [48.5, 25.0, 56.0], look: [-1.5, 21.0, -2.0], fov: 40, roll: 0.0, tempo: 'linear' },
];

function applyTempo(x: number, tempo: SegmentTempo = 'easeInOut'): number {
  const c = THREE.MathUtils.clamp(x, 0, 1);
  switch (tempo) {
    case 'easeInOut':
      return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2;
    case 'easeOut':
      return 1 - Math.pow(1 - c, 2.2);
    case 'easeIn':
      return Math.pow(c, 1.85);
    case 'dwell': {
      const smooth = c * c * (3 - 2 * c);
      return THREE.MathUtils.lerp(c, smooth, 0.65);
    }
    default:
      return c;
  }
}

export interface CameraSampleMeta {
  fov: number;
  roll: number;
}

class PrecomputedCameraJourney {
  readonly posCurve: THREE.CatmullRomCurve3;
  readonly lookCurve: THREE.CatmullRomCurve3;
  readonly keyframes: CameraKeyframe[];
  private readonly count: number;

  constructor(keyframes: CameraKeyframe[]) {
    this.keyframes = keyframes;
    this.count = keyframes.length;

    const posPts = keyframes.map((k) => new THREE.Vector3(...k.pos));
    const lookPts = keyframes.map((k) => new THREE.Vector3(...k.look));

    this.posCurve = new THREE.CatmullRomCurve3(posPts, false, 'centripetal', 0.5);
    this.lookCurve = new THREE.CatmullRomCurve3(lookPts, false, 'centripetal', 0.5);
  }

  sample(
    scrollProgress: number,
    outPos: THREE.Vector3,
    outLook: THREE.Vector3,
    outMeta: CameraSampleMeta,
  ): void {
    const t = THREE.MathUtils.clamp(scrollProgress, 0, 1);
    const n = this.count - 1;

    let segIndex = n - 1;
    let localEased = 1;

    if (t <= 0) {
      segIndex = 0;
      localEased = 0;
    } else if (t < 1) {
      for (let i = 0; i < n; i++) {
        const k0 = this.keyframes[i];
        const k1 = this.keyframes[i + 1];
        if (t >= k0.t && t <= k1.t) {
          segIndex = i;
          const rawLocal = k1.t > k0.t ? (t - k0.t) / (k1.t - k0.t) : 0;
          localEased = applyTempo(rawLocal, k0.tempo);
          break;
        }
      }
    }

    const u = (segIndex + localEased) / n;
    this.posCurve.getPoint(u, outPos);
    this.lookCurve.getPoint(u, outLook);

    const k0 = this.keyframes[segIndex];
    const k1 = this.keyframes[Math.min(n, segIndex + 1)];
    outMeta.fov = THREE.MathUtils.lerp(k0.fov, k1.fov, localEased);
    outMeta.roll = THREE.MathUtils.lerp(k0.roll, k1.roll, localEased);
  }
}

export const CAMERA_JOURNEY = new PrecomputedCameraJourney(CAMERA_KEYFRAMES);

export function smoothRange(t: number, start: number, end: number): number {
  if (t <= start) return 0;
  if (t >= end) return 1;
  const x = (t - start) / (end - start);
  return x * x * (3 - 2 * x);
}

/** Smooth 0..1..0 proximity envelope for synchronizing room lighting & display prominence */
export function roomProximity(
  t: number,
  fadeInStart: number,
  peakStart: number,
  peakEnd: number,
  fadeOutEnd: number,
): number {
  if (t <= fadeInStart || t >= fadeOutEnd) return 0;
  if (t < peakStart) return smoothRange(t, fadeInStart, peakStart);
  if (t > peakEnd) return 1 - smoothRange(t, peakEnd, fadeOutEnd);
  return 1;
}

export interface JourneySyncState {
  entranceDoorsOpen: number;
  terraceDoorsOpen: number;
  elevatorY: number;
  interiorFactor: number;
  interiorLightBoost: number;
  sunArcProgress: number;
  outdoorAcoustics: number;
  /** Per-room proximity illumination & prominence weights (0..1) */
  lobbyProminence: number;
  galleryProminence: number;
  servicesProminence: number;
  techProminence: number;
  terraceProminence: number;
}

export function computeJourneySync(t: number): JourneySyncState {
  // Entrance doors glide open smoothly before camera reaches Z=+6.5 (t~0.18)
  const entranceOpenIn = smoothRange(t, 0.08, 0.145);
  const entranceCloseOut = 1 - smoothRange(t, 0.31, 0.40);
  const entranceDoorsOpen = Math.min(entranceOpenIn, entranceCloseOut);

  // Level 2 Sky Terrace sliding glass doors open gracefully ahead of exit (t~0.87)
  const terraceDoorsOpen = smoothRange(t, 0.77, 0.85);

  // Panoramic glass elevator ascends in continuous sync with atrium vertical travel
  const elevatorProgress = smoothRange(t, 0.46, 0.74);
  const elevatorY = THREE.MathUtils.lerp(1.4, 12.6, elevatorProgress);

  // Smooth interior presence factor (0 outside, 1 inside building)
  const enterBlend = smoothRange(t, 0.14, 0.20);
  const exitBlend = 1 - smoothRange(t, 0.85, 0.91);
  const interiorFactor = Math.min(enterBlend, exitBlend);

  const interiorLightBoost = 0.72 + interiorFactor * 0.86;
  const sunArcProgress = THREE.MathUtils.clamp(t, 0, 1);
  const outdoorAcoustics = 1 - interiorFactor;

  return {
    entranceDoorsOpen,
    terraceDoorsOpen,
    elevatorY,
    interiorFactor,
    interiorLightBoost,
    sunArcProgress,
    outdoorAcoustics,
    lobbyProminence: roomProximity(t, 0.14, 0.20, 0.29, 0.35),
    galleryProminence: roomProximity(t, 0.29, 0.35, 0.46, 0.52),
    servicesProminence: roomProximity(t, 0.52, 0.57, 0.65, 0.70),
    techProminence: roomProximity(t, 0.68, 0.73, 0.82, 0.87),
    terraceProminence: roomProximity(t, 0.81, 0.86, 0.92, 0.96),
  };
}

export function getChapterForProgress(t: number): JourneySceneChapter {
  for (let i = JOURNEY_CHAPTERS.length - 1; i >= 0; i--) {
    if (t >= JOURNEY_CHAPTERS[i].range[0] - 0.015) {
      return JOURNEY_CHAPTERS[i];
    }
  }
  return JOURNEY_CHAPTERS[0];
}
