import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Pressable, View } from 'react-native';
import Svg, { Defs, G, LinearGradient, Polygon, Stop } from 'react-native-svg';

import { useTheme } from '@/shared/theme';
import { Text } from '@/shared/ui';
import { t } from '@/shared/i18n';

// Same look as the key figures of the Résumé: a colored card with a shaded white isometric drawing.
const CARD_HEIGHT = 108;
const DRAWING_SIZE = 88;
const JUMP_HEIGHT = 10;
const JUMP_MS = 160;
const DOOR_MS = 320;
const DOOR_OPEN = (70 * Math.PI) / 180;

type Point = [number, number, number];
type Tone = 'top' | 'right' | 'left' | 'detail' | 'shadow' | 'path';
type Shape = { points: Point[]; tone: Tone };

// Isometric projection: x goes down right, y goes down left, z goes up.
function project([x, y, z]: Point): [number, number] {
  return [(x - y) * 0.866, (x + y) * 0.5 - z];
}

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

const onRight = (x: number, y0: number, y1: number, z0: number, z1: number): Shape => ({
  tone: 'detail',
  points: [
    [x, y0, z0],
    [x, y1, z0],
    [x, y1, z1],
    [x, y0, z1],
  ],
});

const onLeft = (y: number, x0: number, x1: number, z0: number, z1: number): Shape => ({
  tone: 'detail',
  points: [
    [x0, y, z0],
    [x1, y, z0],
    [x1, y, z1],
    [x0, y, z1],
  ],
});

/** Kind of building drawn, from the short type of the summary (Maison/House, Duplex, Triplex…). */
export type BuildingKind = 'house' | 'duplex' | 'triplex' | 'building';

export function buildingKind(type: string | null | undefined): BuildingKind {
  if (type === t('Maison', 'House')) return 'house';
  if (type === 'Duplex') return 'duplex';
  if (type === 'Triplex') return 'triplex';
  return 'building';
}

// A 2 × 2 footprint, its door on the front left face, a path leading away from it.
const SIDE = 2;
// Volume faces: opaque. Details, shadows and the path stay see-through on purpose.
const SOLID = new Set<string>(['top', 'right', 'left']);
const DOOR = { x0: 0.75, x1: 1.25, height: 1 };
const PATH_END = 3.6;
const FLOOR = 0.8; // height of an upper floor
const WINDOW = 0.5;
const PANES: [number, number][] = [
  [0.3, 0.8],
  [1.2, 1.7],
];

// Ground and path: they stay put while the building jumps.
const GROUND: Shape[] = [
  {
    tone: 'shadow',
    points: [
      [-0.1, -0.1, 0],
      [2.5, -0.1, 0],
      [2.5, 2.5, 0],
      [-0.1, 2.5, 0],
    ],
  },
  {
    tone: 'path',
    points: [
      [DOOR.x0 - 0.05, SIDE, 0],
      [DOOR.x1 + 0.05, SIDE, 0],
      [DOOR.x1 + 0.25, PATH_END, 0],
      [DOOR.x0 - 0.25, PATH_END, 0],
    ],
  },
];

/** Flat-roofed block: a ground floor with the door, then `upper` floors of windows on both faces. */
function block(upper: number): Shape[] {
  const height = 1.4 + upper * FLOOR;
  const windows: Shape[] = PANES.map(([a, b]) => onRight(SIDE, a, b, 0.45, 0.45 + WINDOW));
  for (let floor = 0; floor < upper; floor++) {
    const z = 1.4 + floor * FLOOR;
    for (const [a, b] of PANES) {
      windows.push(onRight(SIDE, a, b, z, z + WINDOW), onLeft(SIDE, a, b, z, z + WINDOW));
    }
  }
  return [
    ...box(0, SIDE, 0, SIDE, 0, height),
    ...windows,
    ...box(-0.08, SIDE + 0.08, -0.08, SIDE + 0.08, height, height + 0.18),
  ];
}

/** One storey under a gable roof, its ridge running front to back. */
function house(): Shape[] {
  const wall = 1.4;
  const ridge = 2.4;
  return [
    ...box(0, SIDE, 0, SIDE, 0, wall),
    {
      tone: 'left',
      points: [
        [0, SIDE, wall],
        [SIDE, SIDE, wall],
        [SIDE / 2, SIDE, ridge],
      ],
    },
    onLeft(SIDE, 1.45, 1.8, 0.5, 1),
    ...PANES.map(([a, b]) => onRight(SIDE, a, b, 0.5, 1)),
    // Roof plane facing the viewer, with a small overhang.
    {
      tone: 'top',
      points: [
        [SIDE / 2, -0.1, ridge],
        [SIDE / 2, SIDE + 0.2, ridge],
        [SIDE + 0.2, SIDE + 0.2, wall - 0.15],
        [SIDE + 0.2, -0.1, wall - 0.15],
      ],
    },
    {
      tone: 'right',
      points: [
        [SIDE + 0.2, -0.1, wall - 0.15],
        [SIDE + 0.2, SIDE + 0.2, wall - 0.15],
        [SIDE + 0.2, SIDE + 0.2, wall - 0.3],
        [SIDE + 0.2, -0.1, wall - 0.3],
      ],
    },
    // Barge board along the gable, so the roof overhangs on the left as on the right.
    {
      tone: 'left',
      points: [
        [-0.2, SIDE + 0.2, 1.25],
        [1, SIDE + 0.2, 2.4],
        [2.2, SIDE + 0.2, 1.25],
        [2.2, SIDE + 0.2, 1.1],
        [1, SIDE + 0.2, 2.25],
        [-0.2, SIDE + 0.2, 1.1],
      ],
    },
    // After the roof, so the roof does not cover it.
    ...chimney(),
  ];
}

/** Chimney standing on the front roof slope (ridge at x = 1, z = 2.4, eave at x = 2.2, z = 1.25). */
function chimney(): Shape[] {
  const roofZ = (x: number) => 2.4 - ((x - 1) * 1.15) / 1.2;
  const [x0, x1, y0, y1, top] = [1.35, 1.65, 0.5, 0.8, 2.5];
  return [
    {
      tone: 'left',
      points: [
        [x0, y1, roofZ(x0)],
        [x1, y1, roofZ(x1)],
        [x1, y1, top],
        [x0, y1, top],
      ],
    },
    {
      tone: 'right',
      points: [
        [x1, y0, roofZ(x1)],
        [x1, y1, roofZ(x1)],
        [x1, y1, top],
        [x1, y0, top],
      ],
    },
    {
      tone: 'top',
      points: [
        [x0, y0, top],
        [x1, y0, top],
        [x1, y1, top],
        [x0, y1, top],
      ],
    },
  ];
}

const BUILDINGS: Record<BuildingKind, Shape[]> = {
  house: house(),
  duplex: block(1),
  triplex: block(2),
  building: [
    ...block(4),
    ...box(0.6, 1.3, 0.5, 1.2, 1.4 + 4 * FLOOR + 0.18, 1.4 + 4 * FLOOR + 0.6),
  ],
};

const DOORWAY = onLeft(SIDE, DOOR.x0, DOOR.x1, 0, DOOR.height).points;

/** The door leaf, hinged on its left edge, swung toward the viewer by `angle`. */
function doorLeaf(angle: number): Point[] {
  const width = DOOR.x1 - DOOR.x0;
  const x = DOOR.x0 + width * Math.cos(angle);
  const y = SIDE + width * Math.sin(angle);
  return [
    [DOOR.x0, SIDE, 0],
    [x, y, 0],
    [x, y, DOOR.height],
    [DOOR.x0, SIDE, DOOR.height],
  ];
}

/** One view box for both layers of a kind: ground and building. */
function viewBox(kind: BuildingKind): string {
  const projected = [...GROUND, ...BUILDINGS[kind]]
    .flatMap((shape) => shape.points)
    .concat(doorLeaf(DOOR_OPEN))
    .map(project);
  const xs = projected.map(([x]) => x);
  const ys = projected.map(([, y]) => y);
  const pad = 0.2;
  const minX = Math.min(...xs) - pad;
  const minY = Math.min(...ys) - pad;
  return `${minX} ${minY} ${Math.max(...xs) + pad - minX} ${Math.max(...ys) + pad - minY}`;
}

const toPoints = (points: Point[]) => points.map((p) => project(p).join(',')).join(' ');

function useReduceMotion() {
  const [enabled, setEnabled] = useState(false);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setEnabled);
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setEnabled);
    return () => subscription.remove();
  }, []);
  return enabled;
}

/** Card leading to the building's record (or to the search): tapping it opens the door, then makes the building jump. */
export function FicheScene({
  title,
  kind,
  onEnter,
  cta = t('Voir ma fiche', 'View my report'),
}: {
  title: string;
  kind: BuildingKind;
  onEnter: () => void;
  /** The underlined link under the title. */
  cta?: string;
}) {
  const { colors, spacing, radius, dark } = useTheme();
  const id = useId();
  const reduceMotion = useReduceMotion();
  // White on the card in both schemes, like the Résumé tiles: in dark mode onPrimary turns dark.
  const ink = dark ? colors.text : colors.onPrimary;
  const dim = dark ? 0.9 : 1;

  const [jump] = useState(() => new Animated.Value(0));
  const [door] = useState(() => new Animated.Value(0));
  const [doorOpen, setDoorOpen] = useState(0);
  const running = useRef(false);

  useEffect(() => {
    const listener = door.addListener(({ value }) => setDoorOpen(value));
    return () => door.removeListener(listener);
  }, [door]);

  // Back on the screen: the door is closed again.
  useFocusEffect(
    useCallback(
      () => () => {
        running.current = false;
        jump.setValue(0);
        door.setValue(0);
      },
      [jump, door],
    ),
  );

  function enter() {
    if (running.current) return;
    if (reduceMotion) {
      onEnter();
      return;
    }
    running.current = true;
    Animated.sequence([
      // The leaf is redrawn from its angle, so this one runs on the JS side.
      Animated.timing(door, {
        toValue: 1,
        duration: DOOR_MS,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }),
      Animated.timing(jump, {
        toValue: 1,
        duration: JUMP_MS,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.timing(jump, {
        toValue: 0,
        duration: JUMP_MS * 2,
        easing: Easing.bounce,
        useNativeDriver: true,
      }),
    ]).start(({ finished }) => {
      if (finished) onEnter();
    });
  }

  // Each face gets a light-to-shade gradient so the white reads as a lit volume.
  const tones: Record<'top' | 'right' | 'left', [number, number]> = {
    top: [1, 0.85],
    right: [0.7, 0.5],
    left: [0.5, 0.3],
  };
  const fill = (tone: Tone) =>
    tone === 'detail' || tone === 'shadow'
      ? colors.primaryDark
      : tone === 'path'
        ? ink
        : `url(#${id}-${tone})`;
  const opacity = (tone: Tone) =>
    tone === 'detail' ? 0.45 : tone === 'shadow' ? 0.3 : tone === 'path' ? 0.35 * dim : 1;
  const shapes = (list: Shape[]) =>
    list.map((shape, i) => (
      <G key={i}>
        {/* Painted in the card's color first, so faces behind never show through. */}
        {SOLID.has(shape.tone) ? (
          <Polygon points={toPoints(shape.points)} fill={colors.primary} />
        ) : null}
        <Polygon
          points={toPoints(shape.points)}
          fill={fill(shape.tone)}
          fillOpacity={opacity(shape.tone)}
        />
      </G>
    ));

  const svgProps = {
    width: DRAWING_SIZE,
    height: DRAWING_SIZE,
    viewBox: viewBox(kind),
    preserveAspectRatio: 'xMaxYMax meet',
  } as const;
  const corner = { position: 'absolute', right: spacing.md, bottom: spacing.sm } as const;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title}, ${cta}`}
      onPress={enter}
      style={({ pressed }) => ({
        minHeight: CARD_HEIGHT,
        padding: spacing.lg,
        borderRadius: radius.md,
        backgroundColor: colors.primary,
        overflow: 'hidden',
        marginBottom: spacing.sm,
        justifyContent: 'center',
        transform: [{ scale: pressed ? 0.99 : 1 }],
      })}>
      <View style={corner}>
        <Svg {...svgProps}>{shapes(GROUND)}</Svg>
      </View>
      <Animated.View
        style={[
          corner,
          {
            transform: [
              {
                translateY: jump.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0, -JUMP_HEIGHT],
                }),
              },
            ],
          },
        ]}>
        <Svg {...svgProps}>
          <Defs>
            {Object.entries(tones).map(([tone, [from, to]]) => (
              <LinearGradient key={tone} id={`${id}-${tone}`} x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor={ink} stopOpacity={from * dim} />
                <Stop offset="1" stopColor={ink} stopOpacity={to * dim} />
              </LinearGradient>
            ))}
          </Defs>
          {shapes(BUILDINGS[kind])}
          {/* The doorway darkens as the door opens. */}
          <Polygon
            points={toPoints(DOORWAY)}
            fill={colors.primaryDark}
            fillOpacity={0.45 + 0.5 * doorOpen}
          />
          <Polygon points={toPoints(doorLeaf(doorOpen * DOOR_OPEN))} fill={colors.primary} />
          <Polygon
            points={toPoints(doorLeaf(doorOpen * DOOR_OPEN))}
            fill={`url(#${id}-${doorOpen > 0 ? 'top' : 'right'})`}
          />
        </Svg>
      </Animated.View>
      {/* Clear of the drawing in the bottom right corner. */}
      <View style={{ gap: spacing.xs, marginRight: DRAWING_SIZE }}>
        <Text variant="title" color={dark ? 'text' : 'onPrimary'} style={{ opacity: dim }}>
          {title}
        </Text>
        <Text
          color={dark ? 'text' : 'onPrimary'}
          style={{ alignSelf: 'flex-start', textDecorationLine: 'underline', opacity: 0.85 * dim }}>
          {cta}
        </Text>
      </View>
    </Pressable>
  );
}
