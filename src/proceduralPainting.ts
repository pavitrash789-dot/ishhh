export const VIEWBOX_WIDTH = 600;
export const VIEWBOX_HEIGHT = 900;
export const TOTAL_ANIMATION_DURATION_MS = 21000;

export interface Point {
  x: number;
  y: number;
}

export interface BezierCurve {
  p0: Point;
  p1: Point;
  p2: Point;
  p3: Point;
}

export interface WashStroke {
  id: string;
  type: 'wash';
  curve: BezierCurve;
  color: string;
  width: number;
  startTime: number;
  duration: number;
  blur?: number;
}

export interface SketchLine {
  id: string;
  type: 'sketch';
  curve: BezierCurve;
  color: string;
  width: number;
  startTime: number;
  duration: number;
}

export interface GlazeStroke {
  id: string;
  type: 'glaze';
  curve: BezierCurve;
  color: string;
  highlightColor?: string;
  width: number;
  startTime: number;
  duration: number;
}

export interface VaseMotif {
  id: string;
  type: 'vase_motif';
  x: number;
  y: number;
  radiusX: number;
  radiusY: number;
  angle: number;
  color: string;
  highlightColor?: string;
  startTime: number;
  duration: number;
}

export interface StemStroke {
  id: string;
  type: 'stem';
  curve: BezierCurve;
  color: string;
  highlightColor?: string;
  width: number;
  startTime: number;
  duration: number;
}

export interface LeafElement {
  id: string;
  type: 'leaf';
  stemPoint: Point;
  tipPoint: Point;
  curveOffset: number; // control curve lateral bulge
  width: number;
  baseColor: string;
  bodyColor: string;
  veinColor?: string;
  startTime: number;
  duration: number;
}

export interface PetalElement {
  id: string;
  type: 'petal';
  flowerId: string;
  base: Point;
  tip: Point;
  leftBulge: Point;
  rightBulge: Point;
  baseColor: string;
  bodyColor: string;
  highlightColor: string;
  edgeColor?: string;
  startTime: number;
  duration: number;
}

export interface StamenElement {
  id: string;
  type: 'stamen';
  flowerId: string;
  center: Point;
  dots: Array<{
    x: number;
    y: number;
    r: number;
    color: string;
  }>;
  filaments?: Array<{
    tip: Point;
    color: string;
    width: number;
  }>;
  startTime: number;
  duration: number;
}

export interface WildflowerSprig {
  id: string;
  type: 'wildflower';
  curve: BezierCurve;
  stemColor: string;
  buds: Array<{
    x: number;
    y: number;
    r: number;
    color: string;
    delayOffset: number;
  }>;
  startTime: number;
  duration: number;
}

/** Legacy type for compatibility with earlier imports */
export interface PaintingElement {
  id: string;
  type: 'stroke' | 'petal' | 'fill' | 'stamen' | 'dot';
  category: string;
  d: string;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  delay: number;
  duration: number;
}

// ---------------------------------------------------------------------------
// Easing and Math Utilities
// ---------------------------------------------------------------------------

function cubicEaseOut(t: number): number {
  const f = t - 1;
  return f * f * f + 1;
}

function cubicEaseInOut(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function splitCubicBezier(
  p0: Point,
  p1: Point,
  p2: Point,
  p3: Point,
  u: number
): { p0: Point; p1: Point; p2: Point; p3: Point } {
  const p01: Point = { x: lerp(p0.x, p1.x, u), y: lerp(p0.y, p1.y, u) };
  const p12: Point = { x: lerp(p1.x, p2.x, u), y: lerp(p1.y, p2.y, u) };
  const p23: Point = { x: lerp(p2.x, p3.x, u), y: lerp(p2.y, p3.y, u) };

  const p012: Point = { x: lerp(p01.x, p12.x, u), y: lerp(p01.y, p12.y, u) };
  const p123: Point = { x: lerp(p12.x, p23.x, u), y: lerp(p12.y, p23.y, u) };

  const p0123: Point = { x: lerp(p012.x, p123.x, u), y: lerp(p012.y, p123.y, u) };

  return { p0, p1: p01, p2: p012, p3: p0123 };
}

// ---------------------------------------------------------------------------
// Procedural Still Life Artwork Definition
// ---------------------------------------------------------------------------

// PHASE 1: BACKGROUND WASHES & SHADOW (0.0s - 2.0s)
const backgroundWashes: WashStroke[] = [
  // Soft ambient washes around the perimeter
  {
    id: 'wash-top-left',
    type: 'wash',
    curve: {
      p0: { x: -30, y: 80 },
      p1: { x: 140, y: 40 },
      p2: { x: 260, y: 160 },
      p3: { x: 380, y: 110 },
    },
    color: 'rgba(196, 208, 192, 0.22)', // sage wash
    width: 140,
    startTime: 0.1,
    duration: 1.2,
  },
  {
    id: 'wash-top-right',
    type: 'wash',
    curve: {
      p0: { x: 630, y: 70 },
      p1: { x: 480, y: 120 },
      p2: { x: 360, y: 60 },
      p3: { x: 240, y: 130 },
    },
    color: 'rgba(242, 226, 201, 0.26)', // warm honey wash
    width: 150,
    startTime: 0.25,
    duration: 1.2,
  },
  {
    id: 'wash-mid-left',
    type: 'wash',
    curve: {
      p0: { x: -20, y: 340 },
      p1: { x: 120, y: 280 },
      p2: { x: 240, y: 380 },
      p3: { x: 400, y: 320 },
    },
    color: 'rgba(235, 214, 198, 0.22)', // blush tint
    width: 130,
    startTime: 0.45,
    duration: 1.1,
  },
  {
    id: 'wash-mid-right',
    type: 'wash',
    curve: {
      p0: { x: 620, y: 390 },
      p1: { x: 460, y: 320 },
      p2: { x: 340, y: 420 },
      p3: { x: 180, y: 370 },
    },
    color: 'rgba(202, 218, 216, 0.20)', // celadon wash
    width: 130,
    startTime: 0.65,
    duration: 1.1,
  },
  {
    id: 'wash-lower-backdrop',
    type: 'wash',
    curve: {
      p0: { x: -20, y: 640 },
      p1: { x: 200, y: 600 },
      p2: { x: 400, y: 610 },
      p3: { x: 620, y: 650 },
    },
    color: 'rgba(226, 216, 198, 0.28)', // warm alabaster ground
    width: 140,
    startTime: 0.85,
    duration: 1.0,
  },
];

// Vase table contact shadows (grounding the still life)
interface GroundShadow {
  startTime: number;
  duration: number;
}
const groundShadow: GroundShadow = {
  startTime: 1.3,
  duration: 0.8,
};

// PHASE 2: CERAMIC VASE (POT) & DECORATIVE MOTIFS (2.0s - 4.5s)
// Charcoal underdrawing sketch contours
const vaseSketchLines: SketchLine[] = [
  // Left shoulder and flank
  {
    id: 'pot-sketch-l',
    type: 'sketch',
    curve: {
      p0: { x: 250, y: 585 },
      p1: { x: 215, y: 620 },
      p2: { x: 210, y: 720 },
      p3: { x: 228, y: 815 },
    },
    color: 'rgba(56, 46, 38, 0.72)',
    width: 3.2,
    startTime: 2.0,
    duration: 0.7,
  },
  // Right shoulder and flank
  {
    id: 'pot-sketch-r',
    type: 'sketch',
    curve: {
      p0: { x: 350, y: 585 },
      p1: { x: 385, y: 620 },
      p2: { x: 390, y: 720 },
      p3: { x: 372, y: 815 },
    },
    color: 'rgba(56, 46, 38, 0.72)',
    width: 3.2,
    startTime: 2.1,
    duration: 0.7,
  },
  // Base foot contour
  {
    id: 'pot-sketch-foot',
    type: 'sketch',
    curve: {
      p0: { x: 228, y: 815 },
      p1: { x: 275, y: 825 },
      p2: { x: 325, y: 825 },
      p3: { x: 372, y: 815 },
    },
    color: 'rgba(48, 38, 32, 0.8)',
    width: 3.5,
    startTime: 2.3,
    duration: 0.5,
  },
  // Rim lip contour
  {
    id: 'pot-sketch-rim',
    type: 'sketch',
    curve: {
      p0: { x: 245, y: 585 },
      p1: { x: 285, y: 593 },
      p2: { x: 315, y: 593 },
      p3: { x: 355, y: 585 },
    },
    color: 'rgba(48, 38, 32, 0.8)',
    width: 3.5,
    startTime: 2.4,
    duration: 0.5,
  },
];

// Glaze sweeps building cylindrical volume
const vaseGlazeSweeps: GlazeStroke[] = [
  // Shadowed left flank
  {
    id: 'glaze-shadow-left',
    type: 'glaze',
    curve: {
      p0: { x: 252, y: 590 },
      p1: { x: 226, y: 640 },
      p2: { x: 224, y: 740 },
      p3: { x: 244, y: 814 },
    },
    color: 'rgba(195, 186, 172, 0.75)', // cool grey-cream shadow
    width: 34,
    startTime: 2.5,
    duration: 0.7,
  },
  // Mid-left ivory body
  {
    id: 'glaze-mid-left',
    type: 'glaze',
    curve: {
      p0: { x: 278, y: 590 },
      p1: { x: 258, y: 645 },
      p2: { x: 256, y: 745 },
      p3: { x: 275, y: 816 },
    },
    color: 'rgba(238, 232, 222, 0.85)',
    width: 42,
    startTime: 2.6,
    duration: 0.7,
  },
  // Center alabaster core
  {
    id: 'glaze-center-core',
    type: 'glaze',
    curve: {
      p0: { x: 300, y: 590 },
      p1: { x: 298, y: 650 },
      p2: { x: 298, y: 750 },
      p3: { x: 300, y: 818 },
    },
    color: 'rgba(247, 243, 235, 0.9)',
    width: 46,
    startTime: 2.7,
    duration: 0.7,
  },
  // Mid-right warm porcelain
  {
    id: 'glaze-mid-right',
    type: 'glaze',
    curve: {
      p0: { x: 326, y: 590 },
      p1: { x: 338, y: 648 },
      p2: { x: 338, y: 748 },
      p3: { x: 328, y: 816 },
    },
    color: 'rgba(244, 238, 228, 0.88)',
    width: 42,
    startTime: 2.8,
    duration: 0.7,
  },
  // Right flank soft shadow
  {
    id: 'glaze-right-flank',
    type: 'glaze',
    curve: {
      p0: { x: 346, y: 590 },
      p1: { x: 372, y: 642 },
      p2: { x: 374, y: 742 },
      p3: { x: 356, y: 814 },
    },
    color: 'rgba(215, 207, 195, 0.75)',
    width: 32,
    startTime: 2.9,
    duration: 0.7,
  },
  // Specular sheen along right shoulder
  {
    id: 'glaze-specular-light',
    type: 'glaze',
    curve: {
      p0: { x: 336, y: 605 },
      p1: { x: 354, y: 660 },
      p2: { x: 352, y: 750 },
      p3: { x: 340, y: 805 },
    },
    color: 'rgba(255, 255, 255, 0.72)', // bright glazed sheen
    width: 14,
    startTime: 3.05,
    duration: 0.6,
  },
  // Rim lip glaze highlight
  {
    id: 'glaze-rim-lip',
    type: 'glaze',
    curve: {
      p0: { x: 242, y: 586 },
      p1: { x: 285, y: 594 },
      p2: { x: 315, y: 594 },
      p3: { x: 358, y: 586 },
    },
    color: 'rgba(255, 255, 255, 0.85)',
    width: 5,
    startTime: 3.15,
    duration: 0.5,
  },
  // Base rim glaze highlight
  {
    id: 'glaze-base-lip',
    type: 'glaze',
    curve: {
      p0: { x: 232, y: 814 },
      p1: { x: 275, y: 824 },
      p2: { x: 325, y: 824 },
      p3: { x: 368, y: 814 },
    },
    color: 'rgba(224, 216, 202, 0.8)',
    width: 4.5,
    startTime: 3.25,
    duration: 0.5,
  },
];

// Impressionist floral motif painterly dabs on the porcelain vase surface
const vaseMotifs: VaseMotif[] = [
  // Vermilion & coral central flower motif
  { id: 'vm-c1', type: 'vase_motif', x: 295, y: 730, radiusX: 11, radiusY: 8, angle: -0.2, color: '#c9392e', highlightColor: '#ea5a4d', startTime: 3.3, duration: 0.4 },
  { id: 'vm-c2', type: 'vase_motif', x: 310, y: 726, radiusX: 12, radiusY: 9, angle: 0.3, color: '#d64234', highlightColor: '#f16758', startTime: 3.35, duration: 0.4 },
  { id: 'vm-c3', type: 'vase_motif', x: 302, y: 742, radiusX: 13, radiusY: 9, angle: 0.05, color: '#be2f24', highlightColor: '#e04c3e', startTime: 3.42, duration: 0.4 },
  { id: 'vm-c4', type: 'vase_motif', x: 286, y: 740, radiusX: 10, radiusY: 7, angle: -0.4, color: '#dc4e40', highlightColor: '#f77b6e', startTime: 3.48, duration: 0.4 },
  { id: 'vm-c5', type: 'vase_motif', x: 318, y: 740, radiusX: 9, radiusY: 7, angle: 0.4, color: '#b52c22', highlightColor: '#d6483b', startTime: 3.52, duration: 0.4 },
  { id: 'vm-c-gold', type: 'vase_motif', x: 302, y: 732, radiusX: 4.5, radiusY: 4, angle: 0, color: '#e5ad24', highlightColor: '#fcd354', startTime: 3.58, duration: 0.3 },

  // Cobalt & Prussian blue motif clusters
  { id: 'vm-b1', type: 'vase_motif', x: 254, y: 686, radiusX: 10, radiusY: 7, angle: -0.5, color: '#254e78', highlightColor: '#3d6ea2', startTime: 3.65, duration: 0.35 },
  { id: 'vm-b2', type: 'vase_motif', x: 265, y: 698, radiusX: 11, radiusY: 8, angle: -0.2, color: '#1c3e62', highlightColor: '#305b8a', startTime: 3.7, duration: 0.35 },
  { id: 'vm-b3', type: 'vase_motif', x: 248, y: 704, radiusX: 9, radiusY: 6, angle: -0.7, color: '#2d5c8c', highlightColor: '#477bb3', startTime: 3.75, duration: 0.35 },
  { id: 'vm-b4', type: 'vase_motif', x: 338, y: 775, radiusX: 12, radiusY: 8, angle: 0.4, color: '#20466e', highlightColor: '#356396', startTime: 3.8, duration: 0.35 },
  { id: 'vm-b5', type: 'vase_motif', x: 352, y: 785, radiusX: 10, radiusY: 7, angle: 0.6, color: '#2a5584', highlightColor: '#4376af', startTime: 3.85, duration: 0.35 },

  // Golden-yellow & amber motif dabs
  { id: 'vm-y1', type: 'vase_motif', x: 278, y: 658, radiusX: 9, radiusY: 7, angle: 0.1, color: '#d89418', highlightColor: '#f5b938', startTime: 3.9, duration: 0.35 },
  { id: 'vm-y2', type: 'vase_motif', x: 292, y: 665, radiusX: 8, radiusY: 6, angle: 0.3, color: '#e6a622', highlightColor: '#ffd152', startTime: 3.95, duration: 0.35 },
  { id: 'vm-y3', type: 'vase_motif', x: 268, y: 752, radiusX: 8, radiusY: 6, angle: -0.3, color: '#cc8412', highlightColor: '#eaa329', startTime: 4.0, duration: 0.35 },

  // Sage & olive green leaf dabs on vase
  { id: 'vm-g1', type: 'vase_motif', x: 270, y: 720, radiusX: 12, radiusY: 5, angle: -0.6, color: '#446342', highlightColor: '#638c60', startTime: 4.05, duration: 0.3 },
  { id: 'vm-g2', type: 'vase_motif', x: 326, y: 715, radiusX: 11, radiusY: 5, angle: 0.5, color: '#3d5b3c', highlightColor: '#5c845b', startTime: 4.1, duration: 0.3 },
  { id: 'vm-g3', type: 'vase_motif', x: 288, y: 760, radiusX: 11, radiusY: 5, angle: -0.3, color: '#4a6b48', highlightColor: '#6d976b', startTime: 4.15, duration: 0.3 },
  { id: 'vm-g4', type: 'vase_motif', x: 320, y: 762, radiusX: 10, radiusY: 5, angle: 0.4, color: '#3a5439', highlightColor: '#567a55', startTime: 4.2, duration: 0.3 },

  // Soft sky-blue & porcelain accent speckles
  { id: 'vm-s1', type: 'vase_motif', x: 284, y: 686, radiusX: 8, radiusY: 6, angle: 0.2, color: '#5684a8', highlightColor: '#7caecf', startTime: 4.25, duration: 0.3 },
  { id: 'vm-s2', type: 'vase_motif', x: 334, y: 680, radiusX: 9, radiusY: 6, angle: -0.3, color: '#4d7b9e', highlightColor: '#6f9fc2', startTime: 4.3, duration: 0.3 },
  { id: 'vm-s3', type: 'vase_motif', x: 308, y: 778, radiusX: 7, radiusY: 5, angle: 0.1, color: '#5280a3', highlightColor: '#78a6c7', startTime: 4.35, duration: 0.3 },
];

// PHASE 3: ARCHING STEMS & GREENERY (4.5s - 6.2s)
const floralStems: StemStroke[] = [
  // Main central stem
  {
    id: 'stem-center',
    type: 'stem',
    curve: {
      p0: { x: 300, y: 585 },
      p1: { x: 295, y: 520 },
      p2: { x: 305, y: 440 },
      p3: { x: 310, y: 395 },
    },
    color: '#344e2f',
    highlightColor: '#587a52',
    width: 6.5,
    startTime: 4.5,
    duration: 0.75,
  },
  // Left arching stem (leads to coral peony & golden marigold)
  {
    id: 'stem-left',
    type: 'stem',
    curve: {
      p0: { x: 285, y: 585 },
      p1: { x: 260, y: 540 },
      p2: { x: 230, y: 490 },
      p3: { x: 205, y: 450 },
    },
    color: '#3d5937',
    highlightColor: '#62895b',
    width: 5.5,
    startTime: 4.65,
    duration: 0.75,
  },
  // Right arching stem (leads to flame orange & anemone)
  {
    id: 'stem-right',
    type: 'stem',
    curve: {
      p0: { x: 315, y: 585 },
      p1: { x: 335, y: 540 },
      p2: { x: 360, y: 495 },
      p3: { x: 385, y: 455 },
    },
    color: '#375232',
    highlightColor: '#5c8056',
    width: 5.5,
    startTime: 4.8,
    duration: 0.75,
  },
  // Top center plume stem (leads to goldenrod)
  {
    id: 'stem-top',
    type: 'stem',
    curve: {
      p0: { x: 305, y: 410 },
      p1: { x: 320, y: 330 },
      p2: { x: 340, y: 260 },
      p3: { x: 355, y: 210 },
    },
    color: '#496641',
    highlightColor: '#719567',
    width: 4.2,
    startTime: 4.95,
    duration: 0.75,
  },
  // Right drooping stem (leads to cornflower blue floret)
  {
    id: 'stem-droop-r',
    type: 'stem',
    curve: {
      p0: { x: 340, y: 585 },
      p1: { x: 375, y: 580 },
      p2: { x: 410, y: 600 },
      p3: { x: 425, y: 635 },
    },
    color: '#3e5837',
    highlightColor: '#64885c',
    width: 4.0,
    startTime: 5.1,
    duration: 0.7,
  },
  // Left outer twig stem
  {
    id: 'stem-outer-l',
    type: 'stem',
    curve: {
      p0: { x: 265, y: 585 },
      p1: { x: 210, y: 560 },
      p2: { x: 165, y: 520 },
      p3: { x: 135, y: 480 },
    },
    color: '#486341',
    highlightColor: '#6f9266',
    width: 3.8,
    startTime: 5.25,
    duration: 0.7,
  },
  // Upper right stem (leads to peacock teal blossom)
  {
    id: 'stem-teal',
    type: 'stem',
    curve: {
      p0: { x: 330, y: 510 },
      p1: { x: 365, y: 460 },
      p2: { x: 395, y: 410 },
      p3: { x: 418, y: 375 },
    },
    color: '#395333',
    highlightColor: '#608457',
    width: 4.4,
    startTime: 4.85,
    duration: 0.75,
  },
  // Upper left stem (leads to magenta wild rose)
  {
    id: 'stem-magenta',
    type: 'stem',
    curve: {
      p0: { x: 275, y: 510 },
      p1: { x: 255, y: 465 },
      p2: { x: 240, y: 420 },
      p3: { x: 230, y: 380 },
    },
    color: '#3c5736',
    highlightColor: '#63885b',
    width: 4.5,
    startTime: 4.75,
    duration: 0.75,
  },
  // High center stem (leads to sunlit white daisy)
  {
    id: 'stem-daisy',
    type: 'stem',
    curve: {
      p0: { x: 300, y: 420 },
      p1: { x: 295, y: 380 },
      p2: { x: 290, y: 345 },
      p3: { x: 288, y: 310 },
    },
    color: '#496641',
    highlightColor: '#729768',
    width: 3.8,
    startTime: 5.0,
    duration: 0.7,
  },
  // Low left drape stem (leads to apricot peach blossom)
  {
    id: 'stem-peach',
    type: 'stem',
    curve: {
      p0: { x: 255, y: 585 },
      p1: { x: 225, y: 580 },
      p2: { x: 200, y: 575 },
      p3: { x: 185, y: 572 },
    },
    color: '#3e5837',
    highlightColor: '#64885c',
    width: 4.0,
    startTime: 5.15,
    duration: 0.65,
  },
  // Mid right flank stem (leads to royal violet bellflower)
  {
    id: 'stem-violet',
    type: 'stem',
    curve: {
      p0: { x: 360, y: 520 },
      p1: { x: 395, y: 505 },
      p2: { x: 425, y: 495 },
      p3: { x: 448, y: 485 },
    },
    color: '#3a5435',
    highlightColor: '#5e8256',
    width: 4.0,
    startTime: 5.2,
    duration: 0.7,
  },
];

// Foliage leaves along stems
const foliageLeaves: LeafElement[] = [
  // Low leaves flanking vase rim
  {
    id: 'leaf-low-l',
    type: 'leaf',
    stemPoint: { x: 265, y: 582 },
    tipPoint: { x: 215, y: 562 },
    curveOffset: -16,
    width: 24,
    baseColor: '#283e23',
    bodyColor: '#43653b',
    veinColor: '#6b9261',
    startTime: 5.2,
    duration: 0.55,
  },
  {
    id: 'leaf-low-r',
    type: 'leaf',
    stemPoint: { x: 335, y: 582 },
    tipPoint: { x: 385, y: 568 },
    curveOffset: 16,
    width: 24,
    baseColor: '#263b22',
    bodyColor: '#3f5f37',
    veinColor: '#65895c',
    startTime: 5.35,
    duration: 0.55,
  },
  // Mid leaves
  {
    id: 'leaf-mid-l1',
    type: 'leaf',
    stemPoint: { x: 245, y: 525 },
    tipPoint: { x: 185, y: 505 },
    curveOffset: -18,
    width: 26,
    baseColor: '#2f4528',
    bodyColor: '#4e7343',
    veinColor: '#79a36d',
    startTime: 5.5,
    duration: 0.55,
  },
  {
    id: 'leaf-mid-l2',
    type: 'leaf',
    stemPoint: { x: 275, y: 485 },
    tipPoint: { x: 235, y: 430 },
    curveOffset: -14,
    width: 22,
    baseColor: '#354b2d',
    bodyColor: '#567c4a',
    veinColor: '#80a873',
    startTime: 5.65,
    duration: 0.55,
  },
  {
    id: 'leaf-mid-r1',
    type: 'leaf',
    stemPoint: { x: 350, y: 525 },
    tipPoint: { x: 410, y: 510 },
    curveOffset: 18,
    width: 26,
    baseColor: '#2b3f25',
    bodyColor: '#496c3d',
    veinColor: '#739a65',
    startTime: 5.78,
    duration: 0.55,
  },
  {
    id: 'leaf-mid-r2',
    type: 'leaf',
    stemPoint: { x: 370, y: 475 },
    tipPoint: { x: 430, y: 440 },
    curveOffset: 16,
    width: 22,
    baseColor: '#364c2e',
    bodyColor: '#587f4c',
    veinColor: '#84ad77',
    startTime: 5.9,
    duration: 0.55,
  },
  // Upper eucalyptus/willow leaves
  {
    id: 'leaf-up-1',
    type: 'leaf',
    stemPoint: { x: 325, y: 345 },
    tipPoint: { x: 375, y: 310 },
    curveOffset: 12,
    width: 18,
    baseColor: '#4d6957',
    bodyColor: '#6f937d',
    veinColor: '#98b9a4',
    startTime: 6.0,
    duration: 0.5,
  },
  {
    id: 'leaf-up-2',
    type: 'leaf',
    stemPoint: { x: 300, y: 330 },
    tipPoint: { x: 255, y: 300 },
    curveOffset: -12,
    width: 18,
    baseColor: '#4a6553',
    bodyColor: '#6b8e78',
    veinColor: '#93b49f',
    startTime: 6.1,
    duration: 0.5,
  },
  {
    id: 'leaf-teal-up',
    type: 'leaf',
    stemPoint: { x: 380, y: 435 },
    tipPoint: { x: 440, y: 410 },
    curveOffset: 15,
    width: 22,
    baseColor: '#36513e',
    bodyColor: '#557860',
    veinColor: '#7ea48b',
    startTime: 5.85,
    duration: 0.55,
  },
  {
    id: 'leaf-magenta-up',
    type: 'leaf',
    stemPoint: { x: 245, y: 440 },
    tipPoint: { x: 190, y: 415 },
    curveOffset: -16,
    width: 23,
    baseColor: '#2f482a',
    bodyColor: '#4f7446',
    veinColor: '#79a16f',
    startTime: 5.7,
    duration: 0.55,
  },
  {
    id: 'leaf-peach-low',
    type: 'leaf',
    stemPoint: { x: 220, y: 580 },
    tipPoint: { x: 165, y: 610 },
    curveOffset: -14,
    width: 22,
    baseColor: '#283c24',
    bodyColor: '#42633a',
    veinColor: '#6a9060',
    startTime: 5.6,
    duration: 0.55,
  },
];

// Helper to generate organic flower petals radiating from center
function createFlowerPetals(
  flowerId: string,
  center: Point,
  petalCount: number,
  radius: number,
  width: number,
  colors: { base: string; body: string; highlight: string; edge?: string },
  startAngle: number,
  startTime: number,
  durationTotal: number
): PetalElement[] {
  const petals: PetalElement[] = [];
  const angleStep = (Math.PI * 2) / petalCount;
  const petalDur = durationTotal / petalCount;

  for (let i = 0; i < petalCount; i++) {
    const angle = startAngle + i * angleStep;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const perpCos = -sin;
    const perpSin = cos;

    // Organic jitter for painterly realism
    const lengthJitter = 0.92 + 0.16 * Math.sin(i * 2.7);
    const widthJitter = 0.9 + 0.2 * Math.cos(i * 3.1);
    const r = radius * lengthJitter;
    const w = width * widthJitter;

    const base: Point = {
      x: center.x + cos * (radius * 0.12),
      y: center.y + sin * (radius * 0.12),
    };

    const tip: Point = {
      x: center.x + cos * r,
      y: center.y + sin * r,
    };

    const midDistance = r * 0.55;
    const midX = center.x + cos * midDistance;
    const midY = center.y + sin * midDistance;

    const leftBulge: Point = {
      x: midX + perpCos * (w * 0.5),
      y: midY + perpSin * (w * 0.5),
    };

    const rightBulge: Point = {
      x: midX - perpCos * (w * 0.5),
      y: midY - perpSin * (w * 0.5),
    };

    petals.push({
      id: `${flowerId}-petal-${i + 1}`,
      type: 'petal',
      flowerId,
      base,
      tip,
      leftBulge,
      rightBulge,
      baseColor: colors.base,
      bodyColor: colors.body,
      highlightColor: colors.highlight,
      edgeColor: colors.edge,
      startTime: startTime + i * (petalDur * 0.85),
      duration: petalDur * 1.3,
    });
  }

  return petals;
}

// ===========================================================================
// SEQUENTIAL FLOWER BY FLOWER DEFINITIONS
// ===========================================================================

// FLOWER 1: CORAL-PINK PEONY / ROSE (6.2s - 7.5s)
// Center: (265, 535)
const flower1Center: Point = { x: 265, y: 535 };
const flower1OuterPetals = createFlowerPetals(
  'f1-outer',
  flower1Center,
  6,
  58,
  34,
  {
    base: '#a82c40',
    body: '#d84c63',
    highlight: '#eb6c82',
    edge: '#f590a2',
  },
  0.2,
  6.2,
  0.65
);
const flower1MidPetals = createFlowerPetals(
  'f1-mid',
  flower1Center,
  5,
  42,
  28,
  {
    base: '#c6384f',
    body: '#e95a72',
    highlight: '#f88599',
    edge: '#fbc0cb',
  },
  0.6,
  6.65,
  0.55
);
const flower1InnerPetals = createFlowerPetals(
  'f1-inner',
  flower1Center,
  4,
  26,
  20,
  {
    base: '#8a1b2d',
    body: '#d4435b',
    highlight: '#f494a5',
  },
  1.1,
  7.0,
  0.35
);
const flower1Stamen: StamenElement = {
  id: 'f1-stamen',
  type: 'stamen',
  flowerId: 'flower-1',
  center: flower1Center,
  dots: [
    { x: 265, y: 535, r: 4.5, color: '#e5aa1c' },
    { x: 261, y: 531, r: 3.2, color: '#f7cd3e' },
    { x: 269, y: 532, r: 3.2, color: '#f7cd3e' },
    { x: 263, y: 539, r: 3.0, color: '#fcdb5e' },
    { x: 268, y: 538, r: 3.0, color: '#f7cd3e' },
    { x: 265, y: 534, r: 2.2, color: '#fff094' },
  ],
  startTime: 7.28,
  duration: 0.25,
};

// FLOWER 2: DEEP MIDNIGHT PRUSSIAN BLUE STAR BLOSSOM (7.5s - 8.8s)
// Center: (310, 395)
const flower2Center: Point = { x: 310, y: 395 };
const flower2Petals = createFlowerPetals(
  'f2',
  flower2Center,
  6,
  56,
  26,
  {
    base: '#0f1f33',
    body: '#1b375b',
    highlight: '#325e94',
    edge: '#5a8fcb',
  },
  0.25,
  7.5,
  0.95
);
const flower2Stamen: StamenElement = {
  id: 'f2-stamen',
  type: 'stamen',
  flowerId: 'flower-2',
  center: flower2Center,
  dots: [
    { x: 310, y: 395, r: 5.0, color: '#09131f' },
    { x: 307, y: 392, r: 2.8, color: '#eab420' },
    { x: 314, y: 392, r: 2.8, color: '#fed74c' },
    { x: 308, y: 398, r: 2.8, color: '#fed74c' },
    { x: 313, y: 398, r: 2.8, color: '#eab420' },
  ],
  filaments: [
    { tip: { x: 310, y: 382 }, color: '#fed74c', width: 1.8 },
    { tip: { x: 321, y: 389 }, color: '#fed74c', width: 1.8 },
    { tip: { x: 321, y: 401 }, color: '#fed74c', width: 1.8 },
    { tip: { x: 310, y: 408 }, color: '#fed74c', width: 1.8 },
    { tip: { x: 299, y: 401 }, color: '#fed74c', width: 1.8 },
    { tip: { x: 299, y: 389 }, color: '#fed74c', width: 1.8 },
  ],
  startTime: 8.45,
  duration: 0.35,
};

// FLOWER 3: WARM CADMIUM FLAME ORANGE BLOSSOM (8.8s - 10.0s)
// Center: (380, 460)
const flower3Center: Point = { x: 380, y: 460 };
const flower3Petals = createFlowerPetals(
  'f3',
  flower3Center,
  7,
  52,
  27,
  {
    base: '#992d11',
    body: '#db4f1a',
    highlight: '#ee6f2b',
    edge: '#f99e52',
  },
  0.15,
  8.8,
  0.9
);
const flower3Stamen: StamenElement = {
  id: 'f3-stamen',
  type: 'stamen',
  flowerId: 'flower-3',
  center: flower3Center,
  dots: [
    { x: 380, y: 460, r: 6.5, color: '#3b1509' },
    { x: 377, y: 456, r: 2.5, color: '#e59e19' },
    { x: 384, y: 457, r: 2.5, color: '#f7c336' },
    { x: 376, y: 463, r: 2.5, color: '#f7c336' },
    { x: 383, y: 464, r: 2.5, color: '#e59e19' },
    { x: 380, y: 460, r: 2.0, color: '#ffea78' },
  ],
  startTime: 9.65,
  duration: 0.35,
};

// FLOWER 4: RADIANT GOLDEN YELLOW MARIGOLD (10.0s - 11.2s)
// Center: (215, 465)
const flower4Center: Point = { x: 215, y: 465 };
const flower4OuterPetals = createFlowerPetals(
  'f4-outer',
  flower4Center,
  8,
  46,
  22,
  {
    base: '#b56d0d',
    body: '#e59718',
    highlight: '#fab928',
    edge: '#fedc58',
  },
  0.1,
  10.0,
  0.65
);
const flower4InnerPetals = createFlowerPetals(
  'f4-inner',
  flower4Center,
  6,
  30,
  18,
  {
    base: '#9e5a07',
    body: '#f2a81b',
    highlight: '#fed542',
  },
  0.4,
  10.55,
  0.45
);
const flower4Stamen: StamenElement = {
  id: 'f4-stamen',
  type: 'stamen',
  flowerId: 'flower-4',
  center: flower4Center,
  dots: [
    { x: 215, y: 465, r: 5.5, color: '#6e3505' },
    { x: 212, y: 462, r: 2.6, color: '#ffdf54' },
    { x: 218, y: 463, r: 2.6, color: '#ffdf54' },
    { x: 215, y: 468, r: 2.6, color: '#ffdf54' },
    { x: 215, y: 465, r: 1.8, color: '#fff9b8' },
  ],
  startTime: 10.95,
  duration: 0.25,
};

// FLOWER 5: LUMINOUS IVORY / WHITE ANEMONE (11.2s - 12.4s)
// Center: (340, 520)
const flower5Center: Point = { x: 340, y: 520 };
const flower5Petals = createFlowerPetals(
  'f5',
  flower5Center,
  6,
  48,
  30,
  {
    base: '#cdc3b2',
    body: '#eae3d5',
    highlight: '#ffffff',
    edge: '#ffffff',
  },
  0.35,
  11.2,
  0.85
);
const flower5Stamen: StamenElement = {
  id: 'f5-stamen',
  type: 'stamen',
  flowerId: 'flower-5',
  center: flower5Center,
  dots: [
    // Velvet navy eye
    { x: 340, y: 520, r: 7.5, color: '#101622' },
    // Halo of golden stamen flecks
    { x: 334, y: 515, r: 2.0, color: '#f7cd3e' },
    { x: 345, y: 514, r: 2.0, color: '#f7cd3e' },
    { x: 348, y: 522, r: 2.0, color: '#f7cd3e' },
    { x: 343, y: 528, r: 2.0, color: '#f7cd3e' },
    { x: 334, y: 526, r: 2.0, color: '#f7cd3e' },
    { x: 331, y: 520, r: 2.0, color: '#f7cd3e' },
    { x: 340, y: 520, r: 3.5, color: '#090e17' },
  ],
  startTime: 12.05,
  duration: 0.35,
};

// FLOWER 6: CORNFLOWER BLUE & SKY AZURE FLORETS (12.4s - 13.5s)
// Cluster 6A (drooping at vase shoulder: 425, 625)
const flower6ACenter: Point = { x: 425, y: 625 };
const flower6APetals = createFlowerPetals(
  'f6a',
  flower6ACenter,
  5,
  28,
  16,
  {
    base: '#1f4875',
    body: '#356ea8',
    highlight: '#5d97d4',
    edge: '#94c0ec',
  },
  0.2,
  12.4,
  0.55
);
const flower6AStamen: StamenElement = {
  id: 'f6a-stamen',
  type: 'stamen',
  flowerId: 'flower-6a',
  center: flower6ACenter,
  dots: [
    { x: 425, y: 625, r: 3.5, color: '#122c4a' },
    { x: 425, y: 625, r: 1.8, color: '#fcf8ec' },
  ],
  startTime: 12.9,
  duration: 0.2,
};

// Cluster 6B (upper left floret: 145, 485)
const flower6BCenter: Point = { x: 145, y: 485 };
const flower6BPetals = createFlowerPetals(
  'f6b',
  flower6BCenter,
  5,
  26,
  15,
  {
    base: '#224e7e',
    body: '#3d7ab8',
    highlight: '#69a3db',
    edge: '#a4cef4',
  },
  0.5,
  12.75,
  0.55
);
const flower6BStamen: StamenElement = {
  id: 'f6b-stamen',
  type: 'stamen',
  flowerId: 'flower-6b',
  center: flower6BCenter,
  dots: [
    { x: 145, y: 485, r: 3.2, color: '#143152' },
    { x: 145, y: 485, r: 1.6, color: '#fcf8ec' },
  ],
  startTime: 13.25,
  duration: 0.2,
};

// FLOWER 7: PEACOCK TEAL & SEAFOAM BLOSSOM (13.5s - 14.7s)
// Center: (418, 368) — Upper right canopy
const flower7Center: Point = { x: 418, y: 368 };
const flower7OuterPetals = createFlowerPetals(
  'f7-outer',
  flower7Center,
  6,
  50,
  28,
  {
    base: '#0c3538',
    body: '#185d63',
    highlight: '#2a8b94',
    edge: '#5ec2cb',
  },
  0.15,
  13.5,
  0.65
);
const flower7InnerPetals = createFlowerPetals(
  'f7-inner',
  flower7Center,
  5,
  32,
  20,
  {
    base: '#0f4448',
    body: '#237a82',
    highlight: '#48b8c2',
    edge: '#8ae2ea',
  },
  0.5,
  14.05,
  0.45
);
const flower7Stamen: StamenElement = {
  id: 'f7-stamen',
  type: 'stamen',
  flowerId: 'flower-7',
  center: flower7Center,
  dots: [
    { x: 418, y: 368, r: 5.5, color: '#092124' },
    { x: 414, y: 364, r: 2.2, color: '#fcdb44' },
    { x: 422, y: 365, r: 2.2, color: '#fcdb44' },
    { x: 415, y: 372, r: 2.2, color: '#ffe778' },
    { x: 421, y: 371, r: 2.2, color: '#fcdb44' },
    { x: 418, y: 368, r: 1.8, color: '#ffffff' },
  ],
  startTime: 14.45,
  duration: 0.25,
};

// FLOWER 8: VIVID MAGENTA & FUCHSIA WILD ROSE (14.7s - 15.9s)
// Center: (230, 375) — Upper left canopy
const flower8Center: Point = { x: 230, y: 375 };
const flower8OuterPetals = createFlowerPetals(
  'f8-outer',
  flower8Center,
  6,
  48,
  27,
  {
    base: '#6d1233',
    body: '#a82252',
    highlight: '#d5457a',
    edge: '#f582ab',
  },
  0.2,
  14.7,
  0.65
);
const flower8InnerPetals = createFlowerPetals(
  'f8-inner',
  flower8Center,
  5,
  30,
  19,
  {
    base: '#85163f',
    body: '#bf2d62',
    highlight: '#ea5f93',
    edge: '#fca8c6',
  },
  0.55,
  15.25,
  0.45
);
const flower8Stamen: StamenElement = {
  id: 'f8-stamen',
  type: 'stamen',
  flowerId: 'flower-8',
  center: flower8Center,
  dots: [
    { x: 230, y: 375, r: 5.2, color: '#4a0b22' },
    { x: 226, y: 371, r: 2.2, color: '#f7cd3e' },
    { x: 234, y: 371, r: 2.2, color: '#f7cd3e' },
    { x: 227, y: 379, r: 2.2, color: '#fedd62' },
    { x: 233, y: 378, r: 2.2, color: '#f7cd3e' },
    { x: 230, y: 375, r: 1.8, color: '#fff0a6' },
  ],
  filaments: [
    { tip: { x: 230, y: 366 }, color: '#fedd62', width: 1.5 },
    { tip: { x: 239, y: 371 }, color: '#fedd62', width: 1.5 },
    { tip: { x: 237, y: 381 }, color: '#fedd62', width: 1.5 },
    { tip: { x: 228, y: 384 }, color: '#fedd62', width: 1.5 },
    { tip: { x: 221, y: 377 }, color: '#fedd62', width: 1.5 },
    { tip: { x: 223, y: 369 }, color: '#fedd62', width: 1.5 },
  ],
  startTime: 15.65,
  duration: 0.25,
};

// FLOWER 9: SUNLIT WHITE CHAMOMILE / WILD DAISY (15.9s - 17.0s)
// Center: (288, 305) — High center canopy
const flower9Center: Point = { x: 288, y: 305 };
const flower9Petals = createFlowerPetals(
  'f9',
  flower9Center,
  9,
  38,
  16,
  {
    base: '#c9c0b1',
    body: '#f2ece2',
    highlight: '#ffffff',
    edge: '#ffffff',
  },
  0.1,
  15.9,
  0.75
);
const flower9Stamen: StamenElement = {
  id: 'f9-stamen',
  type: 'stamen',
  flowerId: 'flower-9',
  center: flower9Center,
  dots: [
    { x: 288, y: 305, r: 6.5, color: '#8a5207' },
    { x: 288, y: 305, r: 5.5, color: '#d89412' },
    { x: 285, y: 302, r: 2.2, color: '#f7c32e' },
    { x: 291, y: 302, r: 2.2, color: '#f7c32e' },
    { x: 286, y: 307, r: 2.2, color: '#fee05e' },
    { x: 291, y: 307, r: 2.2, color: '#f7c32e' },
    { x: 288, y: 305, r: 2.0, color: '#fff4a8' },
  ],
  startTime: 16.65,
  duration: 0.35,
};

// FLOWER 10: DRAPING APRICOT & SOFT PEACH BLOSSOM (17.0s - 18.1s)
// Center: (185, 570) — Cascading softly over left vase shoulder
const flower10Center: Point = { x: 185, y: 570 };
const flower10Petals = createFlowerPetals(
  'f10',
  flower10Center,
  5,
  34,
  22,
  {
    base: '#9e3f1e',
    body: '#d86a3e',
    highlight: '#f4946b',
    edge: '#fcbe9f',
  },
  0.3,
  17.0,
  0.8
);
const flower10Stamen: StamenElement = {
  id: 'f10-stamen',
  type: 'stamen',
  flowerId: 'flower-10',
  center: flower10Center,
  dots: [
    { x: 185, y: 570, r: 4.8, color: '#561c0a' },
    { x: 182, y: 567, r: 2.0, color: '#fed046' },
    { x: 188, y: 567, r: 2.0, color: '#fed046' },
    { x: 183, y: 573, r: 2.0, color: '#ffe57a' },
    { x: 187, y: 573, r: 2.0, color: '#fed046' },
    { x: 185, y: 570, r: 1.6, color: '#ffffff' },
  ],
  startTime: 17.75,
  duration: 0.35,
};

// FLOWER 11: ROYAL VIOLET & LAVENDER BELLFLOWER (18.1s - 19.2s)
// Center: (450, 480) — Outer right flank
const flower11Center: Point = { x: 450, y: 480 };
const flower11Petals = createFlowerPetals(
  'f11',
  flower11Center,
  5,
  36,
  20,
  {
    base: '#35164f',
    body: '#5f2f8a',
    highlight: '#9057be',
    edge: '#bd94dc',
  },
  0.4,
  18.1,
  0.75
);
const flower11Stamen: StamenElement = {
  id: 'f11-stamen',
  type: 'stamen',
  flowerId: 'flower-11',
  center: flower11Center,
  dots: [
    { x: 450, y: 480, r: 4.2, color: '#1c082e' },
    { x: 447, y: 477, r: 1.8, color: '#fcf0d0' },
    { x: 453, y: 478, r: 1.8, color: '#fcf0d0' },
    { x: 449, y: 483, r: 1.8, color: '#ffffff' },
  ],
  startTime: 18.8,
  duration: 0.35,
};

// PHASE 15: WILDFLOWER SPRIGS, GOLDENROD, LAVENDER, BUDS & GLAZE (19.2s - 21.0s)
const wildflowerSprigs: WildflowerSprig[] = [
  // Top goldenrod plume
  {
    id: 'wf-goldenrod',
    type: 'wildflower',
    curve: {
      p0: { x: 350, y: 220 },
      p1: { x: 365, y: 180 },
      p2: { x: 380, y: 155 },
      p3: { x: 395, y: 135 },
    },
    stemColor: '#5c7849',
    buds: [
      { x: 355, y: 215, r: 3.8, color: '#e5a519', delayOffset: 0.05 },
      { x: 362, y: 195, r: 3.8, color: '#f5bd28', delayOffset: 0.12 },
      { x: 368, y: 185, r: 4.2, color: '#fed442', delayOffset: 0.2 },
      { x: 375, y: 170, r: 3.6, color: '#fed442', delayOffset: 0.28 },
      { x: 382, y: 160, r: 3.2, color: '#f5bd28', delayOffset: 0.35 },
      { x: 390, y: 148, r: 3.0, color: '#fee56d', delayOffset: 0.42 },
      { x: 395, y: 136, r: 2.5, color: '#fee56d', delayOffset: 0.5 },
    ],
    startTime: 19.2,
    duration: 0.8,
  },
  // Coral bell buds on the left
  {
    id: 'wf-coral-bells',
    type: 'wildflower',
    curve: {
      p0: { x: 155, y: 510 },
      p1: { x: 130, y: 475 },
      p2: { x: 110, y: 435 },
      p3: { x: 95, y: 395 },
    },
    stemColor: '#4f6942',
    buds: [
      { x: 140, y: 490, r: 4.5, color: '#d8442e', delayOffset: 0.08 },
      { x: 124, y: 462, r: 5.0, color: '#eb5842', delayOffset: 0.18 },
      { x: 112, y: 438, r: 4.8, color: '#f4705a', delayOffset: 0.28 },
      { x: 102, y: 412, r: 4.2, color: '#f7836e', delayOffset: 0.38 },
      { x: 95, y: 395, r: 3.5, color: '#fca292', delayOffset: 0.48 },
    ],
    startTime: 19.35,
    duration: 0.8,
  },
  // Mauve / lavender spike on the far right
  {
    id: 'wf-lavender',
    type: 'wildflower',
    curve: {
      p0: { x: 440, y: 450 },
      p1: { x: 470, y: 420 },
      p2: { x: 495, y: 395 },
      p3: { x: 515, y: 370 },
    },
    stemColor: '#53684a',
    buds: [
      { x: 455, y: 435, r: 4.2, color: '#7a5a7c', delayOffset: 0.06 },
      { x: 472, y: 418, r: 4.5, color: '#917193', delayOffset: 0.15 },
      { x: 486, y: 404, r: 4.2, color: '#a88baa', delayOffset: 0.25 },
      { x: 500, y: 388, r: 3.8, color: '#bfa7c0', delayOffset: 0.35 },
      { x: 514, y: 372, r: 3.2, color: '#d6c4d7', delayOffset: 0.45 },
    ],
    startTime: 19.5,
    duration: 0.8,
  },
];

// Delicate baby's breath starburst dots nestled in the bouquet
interface BabyBreathDot {
  x: number;
  y: number;
  r: number;
  startTime: number;
}
const babyBreathDots: BabyBreathDot[] = [
  { x: 235, y: 390, r: 2.2, startTime: 19.7 },
  { x: 242, y: 382, r: 2.6, startTime: 19.74 },
  { x: 250, y: 395, r: 2.0, startTime: 19.78 },
  { x: 360, y: 365, r: 2.4, startTime: 19.82 },
  { x: 370, y: 355, r: 2.2, startTime: 19.86 },
  { x: 365, y: 380, r: 2.5, startTime: 19.9 },
  { x: 410, y: 485, r: 2.4, startTime: 19.94 },
  { x: 422, y: 475, r: 2.2, startTime: 19.98 },
  { x: 180, y: 535, r: 2.4, startTime: 20.02 },
  { x: 192, y: 545, r: 2.0, startTime: 20.06 },
  { x: 430, y: 345, r: 2.2, startTime: 20.1 },
  { x: 442, y: 355, r: 2.5, startTime: 20.14 },
  { x: 215, y: 350, r: 2.2, startTime: 20.18 },
  { x: 205, y: 362, r: 2.4, startTime: 20.22 },
  { x: 275, y: 285, r: 2.3, startTime: 20.26 },
  { x: 305, y: 285, r: 2.5, startTime: 20.3 },
  { x: 460, y: 460, r: 2.4, startTime: 20.34 },
  { x: 170, y: 550, r: 2.3, startTime: 20.38 },
];

// ===========================================================================
// CANVAS PAINTERLY RENDERING ENGINE
// ===========================================================================

export function renderProceduralPainting(
  ctx: CanvasRenderingContext2D,
  elapsedSeconds: number,
  canvasWidth: number,
  canvasHeight: number
): void {
  // Clear and scale
  ctx.save();
  ctx.clearRect(0, 0, canvasWidth, canvasHeight);

  const scaleX = canvasWidth / VIEWBOX_WIDTH;
  const scaleY = canvasHeight / VIEWBOX_HEIGHT;
  ctx.scale(scaleX, scaleY);

  // 1. Primed Linen Ground
  const baseGrad = ctx.createLinearGradient(0, 0, 0, VIEWBOX_HEIGHT);
  baseGrad.addColorStop(0, '#f8f4ec');
  baseGrad.addColorStop(0.55, '#f3ece0');
  baseGrad.addColorStop(1, '#e8ded0');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, VIEWBOX_WIDTH, VIEWBOX_HEIGHT);

  // 2. Background Washes (Phase 1)
  for (const wash of backgroundWashes) {
    if (elapsedSeconds < wash.startTime) continue;
    const progress = Math.min(1, (elapsedSeconds - wash.startTime) / wash.duration);
    const ease = cubicEaseInOut(progress);
    const subCurve = splitCubicBezier(
      wash.curve.p0,
      wash.curve.p1,
      wash.curve.p2,
      wash.curve.p3,
      Math.max(0.001, ease)
    );

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(subCurve.p0.x, subCurve.p0.y);
    ctx.bezierCurveTo(
      subCurve.p1.x,
      subCurve.p1.y,
      subCurve.p2.x,
      subCurve.p2.y,
      subCurve.p3.x,
      subCurve.p3.y
    );
    ctx.strokeStyle = wash.color;
    ctx.lineWidth = wash.width;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.restore();
  }

  // 3. Ground Tabletop Shadow (Phase 1)
  if (elapsedSeconds >= groundShadow.startTime) {
    const shadowProgress = Math.min(
      1,
      (elapsedSeconds - groundShadow.startTime) / groundShadow.duration
    );
    const shadowEase = cubicEaseOut(shadowProgress);

    ctx.save();
    ctx.beginPath();
    ctx.ellipse(300, 825, 145 * shadowEase, 20 * shadowEase, 0, 0, Math.PI * 2);
    const shadowGrad = ctx.createRadialGradient(300, 825, 10, 300, 825, 145);
    shadowGrad.addColorStop(0, 'rgba(45, 36, 28, 0.42)');
    shadowGrad.addColorStop(0.5, 'rgba(65, 52, 42, 0.22)');
    shadowGrad.addColorStop(1, 'rgba(80, 68, 56, 0)');
    ctx.fillStyle = shadowGrad;
    ctx.fill();

    // Dark contact line right at the foot
    ctx.beginPath();
    ctx.moveTo(232, 818);
    ctx.quadraticCurveTo(300, 827, 368, 818);
    ctx.strokeStyle = `rgba(32, 24, 18, ${0.75 * shadowEase})`;
    ctx.lineWidth = 4.5;
    ctx.stroke();
    ctx.restore();
  }

  // 4. Ceramic Vase: Charcoal Sketch Underdrawing (Phase 2)
  for (const sketch of vaseSketchLines) {
    if (elapsedSeconds < sketch.startTime) continue;
    const progress = Math.min(1, (elapsedSeconds - sketch.startTime) / sketch.duration);
    const ease = cubicEaseOut(progress);
    const subCurve = splitCubicBezier(
      sketch.curve.p0,
      sketch.curve.p1,
      sketch.curve.p2,
      sketch.curve.p3,
      Math.max(0.001, ease)
    );

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(subCurve.p0.x, subCurve.p0.y);
    ctx.bezierCurveTo(
      subCurve.p1.x,
      subCurve.p1.y,
      subCurve.p2.x,
      subCurve.p2.y,
      subCurve.p3.x,
      subCurve.p3.y
    );
    ctx.strokeStyle = sketch.color;
    ctx.lineWidth = sketch.width;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.restore();
  }

  // 5. Ceramic Vase: Glaze Sweeps & Volumetric Body (Phase 2)
  for (const glaze of vaseGlazeSweeps) {
    if (elapsedSeconds < glaze.startTime) continue;
    const progress = Math.min(1, (elapsedSeconds - glaze.startTime) / glaze.duration);
    const ease = cubicEaseInOut(progress);
    const subCurve = splitCubicBezier(
      glaze.curve.p0,
      glaze.curve.p1,
      glaze.curve.p2,
      glaze.curve.p3,
      Math.max(0.001, ease)
    );

    ctx.save();
    // Multi-filament bristle effect for authentic oil glaze texture
    const filaments = 4;
    for (let f = 0; f < filaments; f++) {
      const offset = (f - (filaments - 1) / 2) * (glaze.width * 0.22);
      ctx.beginPath();
      ctx.moveTo(subCurve.p0.x + offset, subCurve.p0.y);
      ctx.bezierCurveTo(
        subCurve.p1.x + offset,
        subCurve.p1.y,
        subCurve.p2.x + offset,
        subCurve.p2.y,
        subCurve.p3.x + offset,
        subCurve.p3.y
      );
      ctx.strokeStyle = glaze.color;
      ctx.lineWidth = glaze.width / filaments;
      ctx.lineCap = 'round';
      ctx.stroke();
    }
    ctx.restore();
  }

  // Dark interior mouth opening of the vase
  if (elapsedSeconds >= 2.7) {
    const mouthProg = Math.min(1, (elapsedSeconds - 2.7) / 0.5);
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(300, 586, 48 * mouthProg, 7 * mouthProg, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#1e261e';
    ctx.fill();
    ctx.restore();
  }

  // 6. Impressionist Floral Motifs on Vase (Phase 2)
  for (const motif of vaseMotifs) {
    if (elapsedSeconds < motif.startTime) continue;
    const progress = Math.min(1, (elapsedSeconds - motif.startTime) / motif.duration);
    const ease = cubicEaseOut(progress);

    ctx.save();
    ctx.translate(motif.x, motif.y);
    ctx.rotate(motif.angle);
    ctx.beginPath();
    ctx.ellipse(0, 0, motif.radiusX * ease, motif.radiusY * ease, 0, 0, Math.PI * 2);
    ctx.fillStyle = motif.color;
    ctx.fill();

    // Impasto highlight ridge on the dab
    if (motif.highlightColor && ease > 0.6) {
      ctx.beginPath();
      ctx.ellipse(
        -motif.radiusX * 0.2,
        -motif.radiusY * 0.2,
        motif.radiusX * 0.45 * ease,
        motif.radiusY * 0.4 * ease,
        0,
        0,
        Math.PI * 2
      );
      ctx.fillStyle = motif.highlightColor;
      ctx.fill();
    }
    ctx.restore();
  }

  // 7. Greenery: Stems (Phase 3)
  for (const stem of floralStems) {
    if (elapsedSeconds < stem.startTime) continue;
    const progress = Math.min(1, (elapsedSeconds - stem.startTime) / stem.duration);
    const ease = cubicEaseOut(progress);
    const subCurve = splitCubicBezier(
      stem.curve.p0,
      stem.curve.p1,
      stem.curve.p2,
      stem.curve.p3,
      Math.max(0.001, ease)
    );

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(subCurve.p0.x, subCurve.p0.y);
    ctx.bezierCurveTo(
      subCurve.p1.x,
      subCurve.p1.y,
      subCurve.p2.x,
      subCurve.p2.y,
      subCurve.p3.x,
      subCurve.p3.y
    );
    ctx.strokeStyle = stem.color;
    ctx.lineWidth = stem.width;
    ctx.lineCap = 'round';
    ctx.stroke();

    // Lighter highlight ridge along stem
    if (stem.highlightColor) {
      ctx.beginPath();
      ctx.moveTo(subCurve.p0.x - 1, subCurve.p0.y);
      ctx.bezierCurveTo(
        subCurve.p1.x - 1,
        subCurve.p1.y,
        subCurve.p2.x - 1,
        subCurve.p2.y,
        subCurve.p3.x - 1,
        subCurve.p3.y
      );
      ctx.strokeStyle = stem.highlightColor;
      ctx.lineWidth = stem.width * 0.35;
      ctx.stroke();
    }
    ctx.restore();
  }

  // 8. Greenery: Foliage Leaves (Phase 3)
  for (const leaf of foliageLeaves) {
    if (elapsedSeconds < leaf.startTime) continue;
    const progress = Math.min(1, (elapsedSeconds - leaf.startTime) / leaf.duration);
    const ease = cubicEaseOut(progress);

    const currentTip: Point = {
      x: lerp(leaf.stemPoint.x, leaf.tipPoint.x, ease),
      y: lerp(leaf.stemPoint.y, leaf.tipPoint.y, ease),
    };

    const midX = (leaf.stemPoint.x + currentTip.x) / 2;
    const midY = (leaf.stemPoint.y + currentTip.y) / 2;
    const dx = currentTip.x - leaf.stemPoint.x;
    const dy = currentTip.y - leaf.stemPoint.y;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;

    const leftCp: Point = {
      x: midX + nx * (leaf.width * 0.5 * ease) + leaf.curveOffset * 0.5,
      y: midY + ny * (leaf.width * 0.5 * ease),
    };
    const rightCp: Point = {
      x: midX - nx * (leaf.width * 0.4 * ease) + leaf.curveOffset * 0.5,
      y: midY - ny * (leaf.width * 0.4 * ease),
    };

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(leaf.stemPoint.x, leaf.stemPoint.y);
    ctx.quadraticCurveTo(leftCp.x, leftCp.y, currentTip.x, currentTip.y);
    ctx.quadraticCurveTo(rightCp.x, rightCp.y, leaf.stemPoint.x, leaf.stemPoint.y);
    ctx.closePath();

    const leafGrad = ctx.createLinearGradient(
      leaf.stemPoint.x,
      leaf.stemPoint.y,
      currentTip.x,
      currentTip.y
    );
    leafGrad.addColorStop(0, leaf.baseColor);
    leafGrad.addColorStop(0.7, leaf.bodyColor);
    leafGrad.addColorStop(1, leaf.veinColor || leaf.bodyColor);
    ctx.fillStyle = leafGrad;
    ctx.fill();

    // Central leaf vein
    if (leaf.veinColor && ease > 0.4) {
      ctx.beginPath();
      ctx.moveTo(leaf.stemPoint.x, leaf.stemPoint.y);
      ctx.quadraticCurveTo(
        midX + leaf.curveOffset * 0.3,
        midY,
        currentTip.x,
        currentTip.y
      );
      ctx.strokeStyle = leaf.veinColor;
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
    ctx.restore();
  }

  // 9. Flower Petal Painter Function
  const renderPetal = (petal: PetalElement) => {
    if (elapsedSeconds < petal.startTime) return;
    const progress = Math.min(1, (elapsedSeconds - petal.startTime) / petal.duration);
    const ease = cubicEaseOut(progress);

    // Tip advances outward from base toward full tip
    const currentTip: Point = {
      x: lerp(petal.base.x, petal.tip.x, ease),
      y: lerp(petal.base.y, petal.tip.y, ease),
    };
    const currentLeft: Point = {
      x: lerp(petal.base.x, petal.leftBulge.x, ease),
      y: lerp(petal.base.y, petal.leftBulge.y, ease),
    };
    const currentRight: Point = {
      x: lerp(petal.base.x, petal.rightBulge.x, ease),
      y: lerp(petal.base.y, petal.rightBulge.y, ease),
    };

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(petal.base.x, petal.base.y);
    ctx.quadraticCurveTo(currentLeft.x, currentLeft.y, currentTip.x, currentTip.y);
    ctx.quadraticCurveTo(currentRight.x, currentRight.y, petal.base.x, petal.base.y);
    ctx.closePath();

    const petalGrad = ctx.createLinearGradient(
      petal.base.x,
      petal.base.y,
      currentTip.x,
      currentTip.y
    );
    petalGrad.addColorStop(0, petal.baseColor);
    petalGrad.addColorStop(0.55, petal.bodyColor);
    petalGrad.addColorStop(1, petal.highlightColor);
    ctx.fillStyle = petalGrad;
    ctx.fill();

    // Subtle edge highlight stroke
    if (petal.edgeColor) {
      ctx.strokeStyle = petal.edgeColor;
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }

    // Brush bristle stroke grooves along the petal for authentic oil impasto texture
    if (ease > 0.3) {
      ctx.beginPath();
      ctx.moveTo(petal.base.x, petal.base.y);
      ctx.quadraticCurveTo(
        (currentLeft.x + currentRight.x) / 2,
        (currentLeft.y + currentRight.y) / 2,
        currentTip.x,
        currentTip.y
      );
      ctx.strokeStyle = petal.highlightColor;
      ctx.lineWidth = 1.8;
      ctx.globalAlpha = 0.65;
      ctx.stroke();
    }

    ctx.restore();
  };

  // Stamen Painter Function
  const renderStamen = (stamen: StamenElement) => {
    if (elapsedSeconds < stamen.startTime) return;
    const progress = Math.min(1, (elapsedSeconds - stamen.startTime) / stamen.duration);
    const ease = cubicEaseOut(progress);

    ctx.save();
    // Radiating filament wires if present
    if (stamen.filaments) {
      for (const fil of stamen.filaments) {
        ctx.beginPath();
        ctx.moveTo(stamen.center.x, stamen.center.y);
        ctx.lineTo(
          lerp(stamen.center.x, fil.tip.x, ease),
          lerp(stamen.center.y, fil.tip.y, ease)
        );
        ctx.strokeStyle = fil.color;
        ctx.lineWidth = fil.width;
        ctx.stroke();
      }
    }

    // Textured pollen dots
    for (const dot of stamen.dots) {
      ctx.beginPath();
      ctx.arc(dot.x, dot.y, dot.r * ease, 0, Math.PI * 2);
      ctx.fillStyle = dot.color;
      ctx.fill();
    }
    ctx.restore();
  };

  // =========================================================================
  // ONE BY ONE FLOWER CHOREOGRAPHY
  // =========================================================================

  // PHASE 4: FLOWER 1 — CORAL-PINK PEONY / ROSE (6.2s - 7.5s)
  for (const p of flower1OuterPetals) renderPetal(p);
  for (const p of flower1MidPetals) renderPetal(p);
  for (const p of flower1InnerPetals) renderPetal(p);
  renderStamen(flower1Stamen);

  // PHASE 5: FLOWER 2 — DEEP MIDNIGHT PRUSSIAN BLUE STAR (7.5s - 8.8s)
  for (const p of flower2Petals) renderPetal(p);
  renderStamen(flower2Stamen);

  // PHASE 6: FLOWER 3 — WARM CADMIUM FLAME ORANGE BLOSSOM (8.8s - 10.0s)
  for (const p of flower3Petals) renderPetal(p);
  renderStamen(flower3Stamen);

  // PHASE 7: FLOWER 4 — RADIANT GOLDEN YELLOW MARIGOLD (10.0s - 11.2s)
  for (const p of flower4OuterPetals) renderPetal(p);
  for (const p of flower4InnerPetals) renderPetal(p);
  renderStamen(flower4Stamen);

  // PHASE 8: FLOWER 5 — LUMINOUS IVORY / WHITE ANEMONE (11.2s - 12.4s)
  for (const p of flower5Petals) renderPetal(p);
  renderStamen(flower5Stamen);

  // PHASE 9: FLOWER 6 — CORNFLOWER BLUE & SKY AZURE FLORETS (12.4s - 13.5s)
  for (const p of flower6APetals) renderPetal(p);
  renderStamen(flower6AStamen);
  for (const p of flower6BPetals) renderPetal(p);
  renderStamen(flower6BStamen);

  // PHASE 10: FLOWER 7 — PEACOCK TEAL & SEAFOAM BLOSSOM (13.5s - 14.7s)
  for (const p of flower7OuterPetals) renderPetal(p);
  for (const p of flower7InnerPetals) renderPetal(p);
  renderStamen(flower7Stamen);

  // PHASE 11: FLOWER 8 — VIVID MAGENTA & FUCHSIA WILD ROSE (14.7s - 15.9s)
  for (const p of flower8OuterPetals) renderPetal(p);
  for (const p of flower8InnerPetals) renderPetal(p);
  renderStamen(flower8Stamen);

  // PHASE 12: FLOWER 9 — SUNLIT WHITE CHAMOMILE / WILD DAISY (15.9s - 17.0s)
  for (const p of flower9Petals) renderPetal(p);
  renderStamen(flower9Stamen);

  // PHASE 13: FLOWER 10 — DRAPING APRICOT & SOFT PEACH BLOSSOM (17.0s - 18.1s)
  for (const p of flower10Petals) renderPetal(p);
  renderStamen(flower10Stamen);

  // PHASE 14: FLOWER 11 — ROYAL VIOLET & LAVENDER BELLFLOWER (18.1s - 19.2s)
  for (const p of flower11Petals) renderPetal(p);
  renderStamen(flower11Stamen);

  // PHASE 15: WILDFLOWER SPRIGS, GOLDENROD, LAVENDER & BUDS (19.2s - 21.0s)
  for (const sprig of wildflowerSprigs) {
    if (elapsedSeconds < sprig.startTime) continue;
    const progress = Math.min(1, (elapsedSeconds - sprig.startTime) / sprig.duration);
    const ease = cubicEaseOut(progress);
    const subCurve = splitCubicBezier(
      sprig.curve.p0,
      sprig.curve.p1,
      sprig.curve.p2,
      sprig.curve.p3,
      Math.max(0.001, ease)
    );

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(subCurve.p0.x, subCurve.p0.y);
    ctx.bezierCurveTo(
      subCurve.p1.x,
      subCurve.p1.y,
      subCurve.p2.x,
      subCurve.p2.y,
      subCurve.p3.x,
      subCurve.p3.y
    );
    ctx.strokeStyle = sprig.stemColor;
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.stroke();

    // Buds along the sprig
    for (const bud of sprig.buds) {
      const budStart = sprig.startTime + bud.delayOffset;
      if (elapsedSeconds >= budStart) {
        const budProg = Math.min(1, (elapsedSeconds - budStart) / 0.35);
        const budEase = cubicEaseOut(budProg);
        ctx.beginPath();
        ctx.arc(bud.x, bud.y, bud.r * budEase, 0, Math.PI * 2);
        ctx.fillStyle = bud.color;
        ctx.fill();
      }
    }
    ctx.restore();
  }

  // Baby's breath starburst dots
  for (const bb of babyBreathDots) {
    if (elapsedSeconds >= bb.startTime) {
      const bbProg = Math.min(1, (elapsedSeconds - bb.startTime) / 0.4);
      const bbEase = cubicEaseOut(bbProg);
      ctx.save();
      ctx.beginPath();
      ctx.arc(bb.x, bb.y, bb.r * bbEase, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = 'rgba(255, 255, 255, 0.8)';
      ctx.shadowBlur = 3;
      ctx.fill();
      ctx.restore();
    }
  }

  // Final luminous glaze bloom (20.4s - 21.0s)
  if (elapsedSeconds >= 20.4) {
    const glazeProg = Math.min(1, (elapsedSeconds - 20.4) / 0.6);
    ctx.save();
    const bloomGrad = ctx.createRadialGradient(
      300,
      480,
      50,
      300,
      480,
      380
    );
    bloomGrad.addColorStop(0, `rgba(255, 250, 240, ${0.12 * glazeProg})`);
    bloomGrad.addColorStop(0.6, `rgba(255, 248, 235, ${0.06 * glazeProg})`);
    bloomGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = bloomGrad;
    ctx.fillRect(0, 0, VIEWBOX_WIDTH, VIEWBOX_HEIGHT);
    ctx.restore();
  }

  ctx.restore();
}

/**
 * Backwards compatibility helper returning procedural element descriptors
 */
export function getPaintingElements(): PaintingElement[] {
  return [
    {
      id: 'compat-bg',
      type: 'fill',
      category: 'bg',
      d: 'M 0 0 H 600 V 900 H 0 Z',
      delay: 0,
      duration: 1.5,
    },
  ];
}
