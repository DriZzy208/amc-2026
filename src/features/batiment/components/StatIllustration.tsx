import { useId } from 'react';
import Svg, { Defs, LinearGradient, Polygon, Polyline, Stop } from 'react-native-svg';

import { useTheme } from '@/shared/theme';

/** Shaded isometric drawings for the building's key figures, in white on the card's color. */
export type StatIllustrationName = 'crane' | 'building' | 'house' | 'paper' | 'land' | 'footprint';

type Point = [number, number, number];
type Tone = 'top' | 'right' | 'left' | 'detail' | 'shadow';
type Shape = { points: Point[]; tone: Tone } | { line: Point[] };

// Isometric projection: x goes down right, y goes down left, z goes up.
function project([x, y, z]: Point): [number, number] {
  return [(x - y) * 0.866, (x + y) * 0.5 - z];
}

/** The three visible faces of a box: front left (y = y1), front right (x = x1), then the top. */
function box(x0: number, x1: number, y0: number, y1: number, z0: number, z1: number): Shape[] {
  return [
    {
      tone: 'left',
      points: [
        [x0, y1, z0],
        [x1, y1, z0],
        [x1, y1, z1],
        [x0, y1, z1],
      ],
    },
    {
      tone: 'right',
      points: [
        [x1, y0, z0],
        [x1, y1, z0],
        [x1, y1, z1],
        [x1, y0, z1],
      ],
    },
    {
      tone: 'top',
      points: [
        [x0, y0, z1],
        [x1, y0, z1],
        [x1, y1, z1],
        [x0, y1, z1],
      ],
    },
  ];
}

/** A rectangle drawn on the front right face (x fixed). */
function onRight(x: number, y0: number, y1: number, z0: number, z1: number): Shape {
  return {
    tone: 'detail',
    points: [
      [x, y0, z0],
      [x, y1, z0],
      [x, y1, z1],
      [x, y0, z1],
    ],
  };
}

/** A rectangle drawn on the front left face (y fixed). */
function onLeft(y: number, x0: number, x1: number, z0: number, z1: number): Shape {
  return {
    tone: 'detail',
    points: [
      [x0, y, z0],
      [x1, y, z0],
      [x1, y, z1],
      [x0, y, z1],
    ],
  };
}

/** Soft shadow on the ground under a footprint. */
function shadow(x0: number, x1: number, y0: number, y1: number): Shape {
  return {
    tone: 'shadow',
    points: [
      [x0, y0, 0],
      [x1, y0, 0],
      [x1, y1, 0],
      [x0, y1, 0],
    ],
  };
}

/** Zigzag between two lines, for the crane's lattice. */
function zigzag(from: (t: number) => Point, to: (t: number) => Point, steps: number): Shape {
  return {
    line: Array.from({ length: steps + 1 }, (_, i) => (i % 2 ? to : from)(i / steps)),
  };
}

function building(): Shape[] {
  const windows: Shape[] = [];
  for (const z of [0.6, 1.6, 2.6, 3.6]) {
    for (const [a, b] of [
      [0.3, 0.8],
      [1.2, 1.7],
    ]) {
      windows.push(onRight(2, a, b, z, z + 0.55), onLeft(2, a, b, z, z + 0.55));
    }
  }
  return [
    shadow(-0.1, 2.5, -0.1, 2.5),
    ...box(0, 2, 0, 2, 0, 4.6),
    ...windows,
    ...box(0.6, 1.3, 0.5, 1.2, 4.6, 5.1),
  ];
}

function house(): Shape[] {
  return [
    shadow(-0.1, 2.6, -0.1, 2.9),
    ...box(0, 2, 0, 2.4, 0, 1.4),
    // Gable end above the front left wall.
    {
      tone: 'left',
      points: [
        [0, 2.4, 1.4],
        [2, 2.4, 1.4],
        [1, 2.4, 2.4],
      ],
    },
    onLeft(2.4, 0.35, 0.8, 0, 0.95),
    onLeft(2.4, 1.15, 1.65, 0.55, 1.05),
    onRight(2, 0.4, 1.0, 0.55, 1.05),
    onRight(2, 1.4, 2.0, 0.55, 1.05),
    ...box(1.35, 1.65, 0.5, 0.8, 1.6, 2.5),
    // Roof plane facing the viewer, with a small overhang.
    {
      tone: 'top',
      points: [
        [1, -0.1, 2.4],
        [1, 2.5, 2.4],
        [2.2, 2.5, 1.25],
        [2.2, -0.1, 1.25],
      ],
    },
    {
      tone: 'right',
      points: [
        [2.2, -0.1, 1.25],
        [2.2, 2.5, 1.25],
        [2.2, 2.5, 1.1],
        [2.2, -0.1, 1.1],
      ],
    },
  ];
}

function crane(): Shape[] {
  const mast = 0.4;
  const jibBottom = 4.6;
  const jibTop = 5;
  return [
    shadow(-0.4, 0.8, -0.4, 0.8),
    ...box(-0.3, 0.7, -0.3, 0.7, 0, 0.25),
    ...box(0, mast, 0, mast, 0.25, jibBottom),
    zigzag(
      (t) => [mast, 0, 0.25 + t * 4.3],
      (t) => [mast, mast, 0.25 + t * 4.3],
      10,
    ),
    zigzag(
      (t) => [0, mast, 0.25 + t * 4.3],
      (t) => [mast, mast, 0.25 + t * 4.3],
      10,
    ),
    // Short counterweight arm, then the long jib: the drawing stays clear of the card's label.
    ...box(-0.8, -0.4, 0, mast, 4.1, 4.6),
    ...box(-0.8, 3.8, 0.05, 0.35, jibBottom, jibTop),
    zigzag(
      (t) => [-0.8 + t * 4.6, 0.35, jibBottom],
      (t) => [-0.8 + t * 4.6, 0.35, jibTop],
      13,
    ),
    ...box(0, mast, 0, mast, jibTop, 5.8),
    {
      line: [
        [-0.7, 0.2, jibTop],
        [0.2, 0.2, 5.8],
        [3.6, 0.2, jibTop],
      ],
    },
    // Hook hanging from the trolley.
    {
      line: [
        [3, 0.2, jibBottom],
        [3, 0.2, 2.7],
      ],
    },
    ...box(2.85, 3.15, 0.05, 0.35, 2.4, 2.7),
  ];
}

function paper(): Shape[] {
  // A sheet standing up, seen from its front left face, with a folded top right corner.
  const sheet = (dx: number, dy: number, dz: number, tone: Tone): Shape[] => {
    const y = 1 + dy;
    const at = (x: number, z: number): Point => [x + dx, y, z + dz];
    return [
      {
        tone: 'right',
        points: [at(2, 0), [2 + dx, y - 0.12, dz], [2 + dx, y - 0.12, 2.3 + dz], at(2, 2.3)],
      },
      { tone, points: [at(0, 0), at(2, 0), at(2, 2.3), at(1.5, 2.8), at(0, 2.8)] },
      { tone: 'right', points: [at(1.5, 2.8), at(1.5, 2.3), at(2, 2.3)] },
    ];
  };
  const lines: Shape[] = [2.2, 1.8, 1.4, 1.0, 0.6].map((z, i) => ({
    tone: 'detail',
    points: [
      [0.3, 1, z],
      [i === 0 ? 1.1 : 1.7, 1, z],
      [i === 0 ? 1.1 : 1.7, 1, z + 0.12],
      [0.3, 1, z + 0.12],
    ],
  }));
  return [
    shadow(-0.2, 2.6, 0.2, 1.2),
    ...sheet(0.35, -0.5, 0.25, 'left'),
    ...sheet(0, 0, 0, 'top'),
    ...lines,
  ];
}

function land(): Shape[] {
  // A plot of ground with a corner stake at each end of the front edges.
  const stake = (x: number, y: number) => box(x - 0.08, x + 0.08, y - 0.08, y + 0.08, 0.2, 0.9);
  return [
    shadow(-0.1, 3.3, -0.1, 3.3),
    ...box(0, 3, 0, 3, 0, 0.2),
    onLeft(3, 0.2, 2.8, 0.06, 0.12),
    onRight(3, 0.2, 2.8, 0.06, 0.12),
    ...stake(0.15, 0.15),
    ...stake(2.85, 0.15),
    ...stake(0.15, 2.85),
    ...stake(2.85, 2.85),
  ];
}

function footprint(): Shape[] {
  // A floor plan: slab, the two back walls and one inner wall, low so the rooms show.
  const wall = 0.12;
  const height = 0.8;
  return [
    shadow(-0.1, 3.1, -0.1, 3.1),
    ...box(0, 2.8, 0, 2.8, 0, 0.15),
    ...box(0, 2.8, 0, wall, 0.15, height),
    ...box(0, wall, wall, 2.8, 0.15, height),
    ...box(1.5, 1.5 + wall, wall, 1.7, 0.15, height),
    ...box(wall, 1.1, 1.6, 1.6 + wall, 0.15, height),
  ];
}

const DRAWINGS: Record<StatIllustrationName, () => Shape[]> = {
  crane,
  building,
  house,
  paper,
  land,
  footprint,
};

/** Projected bounding box of a drawing, with a little padding. */
function bounds(shapes: Shape[]) {
  const all = shapes.flatMap((shape) => ('line' in shape ? shape.line : shape.points)).map(project);
  const xs = all.map(([x]) => x);
  const ys = all.map(([, y]) => y);
  const pad = 0.2;
  const minX = Math.min(...xs) - pad;
  const minY = Math.min(...ys) - pad;
  return { minX, minY, width: Math.max(...xs) + pad - minX, height: Math.max(...ys) + pad - minY };
}

// The drawings never change: build each one and its bounds once, not on every render of a tile.
const BUILT = new Map<StatIllustrationName, { shapes: Shape[]; box: ReturnType<typeof bounds> }>();

function drawing(name: StatIllustrationName) {
  let built = BUILT.get(name);
  if (!built) {
    const shapes = DRAWINGS[name]();
    built = { shapes, box: bounds(shapes) };
    BUILT.set(name, built);
  }
  return built;
}

/** Width the drawing actually takes in its size x size box (it is fitted to the bottom right). */
export function drawnWidth(name: StatIllustrationName, size: number): number {
  const { width, height } = drawing(name).box;
  return size * Math.min(1, width / height);
}

export function StatIllustration({ name, size }: { name: StatIllustrationName; size: number }) {
  const { colors, dark } = useTheme();
  const id = useId();
  // The drawing stays white in both schemes: in dark mode onPrimary turns dark, so use the light text color, a bit dimmed.
  const ink = dark ? colors.text : colors.onPrimary;
  const dim = dark ? 0.9 : 1;
  const {
    shapes,
    box: { minX, minY, width, height },
  } = drawing(name);
  const viewBox = `${minX} ${minY} ${width} ${height}`;

  // Each face gets a light-to-shade gradient so the white reads as a lit volume.
  const tones: Record<Exclude<Tone, 'detail' | 'shadow'>, [number, number]> = {
    top: [1, 0.85],
    right: [0.7, 0.5],
    left: [0.5, 0.3],
  };
  const fill = (tone: Tone) =>
    tone === 'detail'
      ? colors.primaryDark
      : tone === 'shadow'
        ? colors.primaryDark
        : `url(#${id}-${tone})`;
  const opacity = (tone: Tone) => (tone === 'detail' ? 0.45 : tone === 'shadow' ? 0.3 : 1);

  return (
    <Svg width={size} height={size} viewBox={viewBox} preserveAspectRatio="xMaxYMax meet">
      <Defs>
        {Object.entries(tones).map(([tone, [from, to]]) => (
          <LinearGradient key={tone} id={`${id}-${tone}`} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={ink} stopOpacity={from * dim} />
            <Stop offset="1" stopColor={ink} stopOpacity={to * dim} />
          </LinearGradient>
        ))}
      </Defs>
      {shapes.map((shape, i) => {
        if ('line' in shape) {
          return (
            <Polyline
              key={i}
              points={shape.line.map((p) => project(p).join(',')).join(' ')}
              fill="none"
              stroke={colors.primaryDark}
              strokeOpacity={0.45}
              strokeWidth={0.06}
              strokeLinejoin="round"
            />
          );
        }
        return (
          <Polygon
            key={i}
            points={shape.points.map((p) => project(p).join(',')).join(' ')}
            fill={fill(shape.tone)}
            fillOpacity={opacity(shape.tone)}
          />
        );
      })}
    </Svg>
  );
}
