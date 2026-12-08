export type SectionId = 'hero' | 'about' | 'projects' | 'services' | 'process' | 'contact';

export type LightingMood = 'golden' | 'blueprint' | 'night';

export interface CameraShot {
  position: [number, number, number];
  target: [number, number, number];
  fov?: number;
}

export interface ProjectSpec {
  id: 'meridian' | 'aurelia' | 'vanguard';
  code: string;
  name: string;
  category: string;
  location: string;
  status: string;
  height: string;
  area: string;
  structuralSystem: string;
  year: string;
  summary: string;
  metrics: { label: string; value: string }[];
  camera: CameraShot;
  worldCenter: [number, number, number];
  highlightRadius: number;
}

export interface ServiceDiscipline {
  id: 'construction' | 'architecture' | 'engineering' | 'infrastructure';
  index: string;
  title: string;
  tagline: string;
  description: string;
  capabilities: string[];
  zoneLabel: string;
  camera: CameraShot;
  beaconPos: [number, number, number];
}

export interface ConstructionStage {
  stage: number; // 1..5
  code: string;
  title: string;
  elevation: string;
  duration: string;
  description: string;
  structuralHighlights: string[];
  camera: CameraShot;
}

export interface HotspotSpec {
  id: string;
  label: string;
  category: string;
  position: [number, number, number];
  camera: CameraShot;
  specs: string;
  metric: string;
}

export const NAV_SECTIONS: { id: SectionId; index: string; label: string }[] = [
  { id: 'hero', index: '01', label: 'Site' },
  { id: 'about', index: '02', label: 'Practice' },
  { id: 'projects', index: '03', label: 'Works' },
  { id: 'services', index: '04', label: 'Disciplines' },
  { id: 'process', index: '05', label: 'Sequence' },
  { id: 'contact', index: '06', label: 'Commission' },
];

export const SECTION_CAMERAS: Record<SectionId, CameraShot> = {
  // Architectural establishing perspective framing full 14-story Meridian crown, twin cranes & boulevard
  hero: {
    position: [51, 22, 63],
    target: [-2, 23, -3],
    fov: 42,
  },
  // Left editorial column open -> offset target slightly left so Meridian facade sits cleanly right-of-center
  about: {
    position: [26, 20, 21],
    target: [-4, 17, 0],
    fov: 37,
  },
  // Works showcase default frames Meridian Tower right-of-center
  projects: {
    position: [32, 21, 34],
    target: [-5, 17, 0],
    fov: 37,
  },
  // Right editorial column open -> elevated architectural maquette framing site left-of-center
  services: {
    position: [46, 39, 44],
    target: [4, 7, 2],
    fov: 39,
  },
  // Bottom-left sequence bar -> clean 3/4 architectural elevation showing full tower crown
  process: {
    position: [36, 21, 40],
    target: [-4, 21, 0],
    fov: 40,
  },
  // Dusk panoramic vista across full urban block
  contact: {
    position: [-42, 23, 48],
    target: [2, 13, -4],
    fov: 41,
  },
};

export const PROJECTS: ProjectSpec[] = [
  {
    id: 'meridian',
    code: 'High-Rise',
    name: 'Meridian Structural Tower',
    category: 'Mixed-Use Commercial High-Rise',
    location: 'Waterfront Financial District',
    status: 'Topping Out, Level 14 Core',
    height: '188 m (42 Floors Scaled)',
    area: '64,500 m² GFA',
    structuralSystem: 'Post-Tensioned Concrete Core & Composite Steel Perimeter',
    year: '2026',
    summary:
      'Flagship vertical campus pairing board-formed architectural concrete slabs with unitized low-iron glass curtain walls and wind-braced upper steel framing.',
    metrics: [
      { label: 'Concrete Volume', value: '38,400 m³' },
      { label: 'Structural Steel', value: '6,920 t' },
      { label: 'Glazing Units', value: '2,840 panels' },
    ],
    camera: { position: [32, 21, 34], target: [-5, 17, 0], fov: 37 },
    worldCenter: [0, 0, 0],
    highlightRadius: 12.2,
  },
  {
    id: 'aurelia',
    code: 'Cultural',
    name: 'Aurelia Cultural Pavilion',
    category: 'Cantilevered Civic & Exhibition Center',
    location: 'North Arts Promenade',
    status: 'Completed & Commissioned',
    height: '18.4 m (3 Tiered Volumes)',
    area: '11,200 m² GFA',
    structuralSystem: 'Cantilevered Board-Formed Concrete & Douglas-Fir Louvers',
    year: '2025',
    summary:
      'A sculptural three-tier gallery hovering over an open limestone plinth, filtering afternoon light through vertical timber brise-soleil and recessed sky terraces.',
    metrics: [
      { label: 'Max Cantilever', value: '9.4 m' },
      { label: 'Timber Louvers', value: '142 fins' },
      { label: 'Certification', value: 'LEED Platinum' },
    ],
    camera: { position: [-14, 12.5, 29], target: [-33, 6.5, 4], fov: 36 },
    worldCenter: [-30, 0, 4],
    highlightRadius: 11.8,
  },
  {
    id: 'vanguard',
    code: 'Infrastructure',
    name: 'Vanguard Diagrid Hub',
    category: 'Long-Span Transit & Engineering Atrium',
    location: 'East Intermodal Corridor',
    status: 'Structural Envelope Complete',
    height: '14.2 m Clear Concourse',
    area: '14,800 m² Span',
    structuralSystem: 'Exposed Steel Diagrid Truss on Sculpted Concrete V-Piers',
    year: '2026',
    summary:
      'Column-free public transit concourse engineered with triangulated tubular steel trusses resting on cast-in-place concrete V-piers and steel pin-clevis bearings.',
    metrics: [
      { label: 'Clear Span', value: '48.0 m' },
      { label: 'Truss Nodes', value: '96 joints' },
      { label: 'Seismic Drift', value: '< 0.008 h' },
    ],
    camera: { position: [21, 14.5, -5], target: [22, 6.5, -24], fov: 37 },
    worldCenter: [26, 0, -24],
    highlightRadius: 12.8,
  },
];

export const SERVICES: ServiceDiscipline[] = [
  {
    id: 'construction',
    index: '01',
    title: 'General Construction',
    tagline: 'Vertical logistics, crane sequencing, and disciplined site execution.',
    description:
      'Full-scope execution for complex urban towers, coordinating concrete batching, heavy lifting, exterior material hoists, and zero-incident safety perimeters.',
    capabilities: [
      'High-rise core jump-forming & post-tensioned slabs',
      'Heavy tower crane rigging & steel erection sequencing',
      'Integrated field telemetry and schedule control',
    ],
    zoneLabel: 'Active Fleet & Crane Sector',
    camera: { position: [30, 16.5, 36], target: [16, 7.5, 12], fov: 38 },
    beaconPos: [14, 3.5, 14],
  },
  {
    id: 'architecture',
    index: '02',
    title: 'Architectural Design',
    tagline: 'Tactile concrete, structural glass, and climate-calibrated daylight.',
    description:
      'Material-first architecture celebrating honest structure, cantilevered public plinths, acoustic Douglas-fir shading, and high-performance unitized envelopes.',
    capabilities: [
      'Unitized low-iron curtain wall & facade detailing',
      'Board-formed concrete & natural timber craftsmanship',
      'BIM Level 400 parametric envelope coordination',
    ],
    zoneLabel: 'Aurelia Pavilion Showcase',
    camera: { position: [-14, 14, 30], target: [-26, 7, 4], fov: 37 },
    beaconPos: [-30, 15.5, 4],
  },
  {
    id: 'engineering',
    index: '03',
    title: 'Structural Engineering',
    tagline: 'Long-span steel diagrids, seismic shear cores, and deep foundations.',
    description:
      'Analytical rigor for slender high-rises and column-free civic spans, lowering embodied carbon through hybrid concrete-steel composite framing.',
    capabilities: [
      'Wind-tunnel & nonlinear seismic damping analysis',
      'Long-span triangulated steel trusses & transfer decks',
      'Deep mat foundations & secant-pile excavation',
    ],
    zoneLabel: 'Meridian Upper Steel Frame',
    camera: { position: [24, 35, 28], target: [4, 33, 0], fov: 37 },
    beaconPos: [0, 42, 0],
  },
  {
    id: 'infrastructure',
    index: '04',
    title: 'Urban Infrastructure',
    tagline: 'Civic transit concourses, bridges, boulevards, and utility corridors.',
    description:
      'Integrating architecture into the urban fabric with engineered roadways, subterranean utilities, stormwater stone plazas, and multi-modal transit hubs.',
    capabilities: [
      'Elevated pedestrian skybridges & intermodal halls',
      'Heavy civil grading, granite streetscapes & lighting',
      'District thermal & resilient grid integration',
    ],
    zoneLabel: 'Vanguard Hub & Boulevard',
    camera: { position: [24, 15, -2], target: [30, 6, -24], fov: 38 },
    beaconPos: [26, 12, -24],
  },
];

export const CONSTRUCTION_STAGES: ConstructionStage[] = [
  {
    stage: 1,
    code: 'Phase 01',
    title: 'Excavation & Reinforced Foundation',
    elevation: 'EL -6.0 m to +1.2 m',
    duration: 'Months 01 to 04',
    description:
      'Geotechnical stabilization, stepped reinforced-concrete mat slab, perimeter retaining curbs, and heavy anchor pier caps with steel baseplates and rebar cages.',
    structuralHighlights: ['2.4 m thick mat slab', '12 anchor pier caps', 'Perimeter retaining curbs'],
    camera: { position: [25, 11, 27], target: [-2, 3, 0], fov: 38 },
  },
  {
    stage: 2,
    code: 'Phase 02',
    title: 'Shear Core & Grand Podium',
    elevation: 'EL +1.2 m to +44.0 m Core',
    duration: 'Months 05 to 09',
    description:
      'Self-climbing formwork raises the twin board-formed elevator shear core while double-height perimeter columns establish the cantilevered transfer deck.',
    structuralHighlights: ['Twin jump-formed shear shafts', 'Double-height podium colonnade', 'Post-tensioned transfer slab'],
    camera: { position: [30, 18, 31], target: [-3, 16, 0], fov: 38 },
  },
  {
    stage: 3,
    code: 'Phase 03',
    title: 'Floor Slabs & Steel Superstructure',
    elevation: 'EL +6.0 m to +44.5 m',
    duration: 'Months 10 to 16',
    description:
      'Typical concrete decks climb to level 9 before transitioning to lightweight composite H-beam steel framing, Corten diagonal wind bracing, and active timber formwork.',
    structuralHighlights: ['9 post-tensioned decks', '4-story braced steel crown', 'Active Douglas-fir formwork'],
    camera: { position: [32, 24, 31], target: [-3, 22, 0], fov: 38 },
  },
  {
    stage: 4,
    code: 'Phase 04',
    title: 'Unitized Curtain Wall & Hoist',
    elevation: 'EL +1.2 m to +36.0 m Facade',
    duration: 'Months 17 to 22',
    description:
      'Triple-glazed low-iron panels and extruded anodized mullions seal lower levels while exterior rack-and-pinion hoists and safety scaffolding advance upward.',
    structuralHighlights: ['Unitized curtain-wall bays', 'Twin-mast exterior hoist', '5-level tubular scaffold'],
    camera: { position: [27, 20, 26], target: [-2, 17, 1], fov: 37 },
  },
  {
    stage: 5,
    code: 'Phase 05',
    title: 'Bronze Crown & Commissioning',
    elevation: 'EL +46.8 m Topping Out',
    duration: 'Months 23 to 26',
    description:
      'Cantilevered patinated-bronze crown louvers, rooftop mechanical penthouse, linear deck work-lighting, and aviation beacons complete the vertical landmark.',
    structuralHighlights: ['Patinated-bronze crown fins', 'MEP mechanical penthouse', 'Full facade commissioning'],
    camera: { position: [34, 24, 35], target: [-3, 21, 0], fov: 39 },
  },
];

export interface MaterialSampleSpec {
  id: 'concrete' | 'timber' | 'glass' | 'bronze';
  code: string;
  name: string;
  origin: string;
  application: string;
  performance: string;
  specDetail: string;
  swatchHex: string;
}

export interface CompanyInfoSpec {
  name: string;
  fullName: string;
  tagline: string;
  mission: string;
  credentials: { label: string; value: string }[];
  headquarters: { city: string; address: string; timezone: string };
  desks: string[];
  email: string;
  phone: string;
}

export const COMPANY_INFO: CompanyInfoSpec = {
  name: 'STRATA',
  fullName: 'STRATA Structural Practice',
  tagline: 'Architectural Engineering, High-Rise Construction & Urban Infrastructure',
  mission:
    'Founded by civil engineers and facade architects, STRATA removes the gap between drawing and construction. Every slab pour, steel truss node, and unitized glazing bay is coordinated from one structural model.',
  credentials: [
    { label: 'Practice', value: '26 Years' },
    { label: 'Built Area', value: '48M+ sq ft' },
    { label: 'On-Schedule', value: '99.4%' },
  ],
  headquarters: {
    city: 'Zurich Studio',
    address: 'Hardturmstrasse 161, 8005 Zurich, Switzerland',
    timezone: 'CET',
  },
  desks: ['New York · 432 Park South', 'Singapore · Marina Bay'],
  email: 'studio@strata-construct.ch',
  phone: '+41 44 580 24 00',
};

export const PROJECT_MODELS: Record<
  ProjectSpec['id'],
  { url: string; defaultScale: number; yOffset: number; turntableDist: number; elevationNote: string }
> = {
  meridian: {
    url: '/models/hero_tower_stages.glb',
    defaultScale: 0.045,
    yOffset: -0.95,
    turntableDist: 4.8,
    elevationNote: '5-Stage Structural Assembly Model (EL -6.0 m to +47.6 m)',
  },
  aurelia: {
    url: '/models/aurelia_pavilion.glb',
    defaultScale: 0.11,
    yOffset: -0.55,
    turntableDist: 4.2,
    elevationNote: 'Three-Tier Cantilevered Exhibition Volume (9.4 m Clear Overhang)',
  },
  vanguard: {
    url: '/models/vanguard_hub.glb',
    defaultScale: 0.095,
    yOffset: -0.45,
    turntableDist: 4.5,
    elevationNote: '48.0 m Column-Free Diagrid Truss & Sculpted Concrete V-Piers',
  },
};

export const MATERIAL_SAMPLES: MaterialSampleSpec[] = [
  {
    id: 'concrete',
    code: 'MAT-01',
    name: 'Board-Formed Concrete',
    origin: 'Architectural Cast-in-Place',
    application: 'Jump-formed shear cores, transfer decks & structural piers',
    performance: 'C50/60 Structural Mix',
    specDetail: '38,400 m³ poured across Meridian Tower with Douglas-fir timber shuttering grain.',
    swatchHex: '#cfc8bc',
  },
  {
    id: 'timber',
    code: 'MAT-02',
    name: 'Douglas-Fir Louvers',
    origin: 'Acoustic & Solar Control',
    application: 'Lobby acoustic baffles, canopy soffits & Aurelia brise-soleil',
    performance: '142 Vertical Fins',
    specDetail: 'Precision-milled vertical fins calibrated for late-afternoon solar shading and acoustic damping.',
    swatchHex: '#b88352',
  },
  {
    id: 'glass',
    code: 'MAT-03',
    name: 'Low-Iron Unitized Glass',
    origin: 'Triple-Glazed Curtain Wall',
    application: 'Full-height structural facade & 360° panoramic lift shaft',
    performance: 'U-Value 0.72 W/m²K',
    specDetail: '2,840 pre-assembled thermally broken curtain wall bays with recessed shadow-box spandrels.',
    swatchHex: '#6c8ea3',
  },
  {
    id: 'bronze',
    code: 'MAT-04',
    name: 'Patinated Bronze & Corten',
    origin: 'Weathering Structural Metals',
    application: 'Crown louver fins, atrium stringers & diagonal wind bracing',
    performance: '6,920 t Structural Steel',
    specDetail: 'Self-passivating Corten diagonal bracing paired with architectural bronze trim across portals and crown.',
    swatchHex: '#a5673b',
  },
];

export const SITE_HOTSPOTS: HotspotSpec[] = [
  {
    id: 'crane-alpha',
    label: 'Tower Crane TC-01',
    category: 'Heavy Lifting',
    position: [-14.5, 47.5, -9.5],
    camera: { position: [12, 46, 19], target: [-12, 42, -9], fov: 37 },
    specs: '52 m freestanding tubular lattice mast with 26 m main jib and 18-tonne tip capacity slewing live over the Meridian core.',
    metric: '18.0 t Tip, 44 m Hook',
  },
  {
    id: 'curtain-wall',
    label: 'Unitized Glass Facade',
    category: 'Envelope Engineering',
    position: [7.8, 15.0, 5.8],
    camera: { position: [21, 16, 19], target: [4, 14, 2], fov: 34 },
    specs: 'Triple-glazed low-iron solar control bays framed in thermally broken anodized mullions with recessed spandrel shadow-boxes.',
    metric: 'U-Value 0.72, 2,840 Units',
  },
  {
    id: 'excavator-fleet',
    label: 'Earthworks & Concrete Fleet',
    category: 'Site Logistics',
    position: [14.5, 3.6, 14.5],
    camera: { position: [26, 9, 25], target: [13, 2.5, 13], fov: 35 },
    specs: '30-tonne tracked hydraulic excavator and 6x4 concrete transit mixer coordinating apron utilities and structural pours.',
    metric: '320 HP, 10 m³ Drum',
  },
  {
    id: 'site-command',
    label: 'BIM Field Command',
    category: 'Site Operations',
    position: [-16.5, 6.2, 22.0],
    camera: { position: [-4, 10, 35], target: [-16, 3.5, 22], fov: 35 },
    specs: 'Two-story corrugated steel modular engineering headquarters coordinating live structural tolerances across the block.',
    metric: '24/7 Telemetry, Zero LTI',
  },
];
