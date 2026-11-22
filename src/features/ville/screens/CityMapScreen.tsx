import { useFocusEffect } from 'expo-router';
import { setStatusBarStyle } from 'expo-status-bar';
import { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/shared/theme';
import { ErrorState, LoadingState, Screen } from '@/shared/ui';

import { CITY } from '../cityColors';
import { HelpSheet } from '../components/HelpSheet';
import { MapRoundButton } from '../components/MapRoundButton';
import { NoSectors } from '../components/NoSectors';
import { SectorFocus } from '../components/SectorFocus';
import { SectorMap } from '../components/SectorMap';
import { SectorRow } from '../components/SectorRow';
import { SectorSheet } from '../components/SectorSheet';
import { SelectedSectorPill } from '../components/SelectedSectorPill';
import { shownSectors, type Criterion } from '../criteria';
import {
  useHelpSeen,
  useMarkHelpSeen,
  useSectors,
  useSectorShapes,
  useSectorStats,
} from '../hooks';
import { CAMERA_MS } from '../mapCamera';

// Releases the screen even if the map never reports the end of its move.
const LOCK_SAFETY_MS = 200;

export function CityMapScreen() {
  const { spacing } = useTheme();
  const insets = useSafeAreaInsets();
  const sectors = useSectors();
  const shapes = useSectorShapes();
  const stats = useSectorStats();
  const helpSeen = useHelpSeen();
  const markHelpSeen = useMarkHelpSeen();
  const [helpOpen, setHelpOpen] = useState(false);
  // A new key on each tap mounts a fresh sheet: a sheet swiped away natively can leave React
  // believing it is still open, and setting `visible` to true again would then show nothing.
  const [helpKey, setHelpKey] = useState(0);
  const [focused, setFocused] = useState(false);
  const [selection, setSelection] = useState<{ id: string } | null>(null);
  const [criterion, setCriterion] = useState<Criterion>('flood');
  const [locked, setLocked] = useState(false);
  const lockedRef = useRef(false);
  const lockTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (lockTimerRef.current) clearTimeout(lockTimerRef.current);
    },
    [],
  );

  // This screen is always dark, whatever the phone's theme: other tabs get the default back.
  useFocusEffect(
    useCallback(() => {
      setStatusBarStyle('light');
      setFocused(true);
      return () => {
        setStatusBarStyle('auto');
        setFocused(false);
      };
    }, []),
  );

  if (sectors.isPending || shapes.isPending || stats.isPending) return <LoadingState />;
  if (sectors.error) return <ErrorState error={sectors.error} onRetry={sectors.refetch} />;
  if (shapes.error) return <ErrorState error={shapes.error} onRetry={shapes.refetch} />;
  if (stats.error) return <ErrorState error={stats.error} onRetry={stats.refetch} />;

  const visible = shownSectors(sectors.data, stats.data, criterion, 'all');
  // First visit: the explanation opens by itself, once, and only while this tab is on screen:
  // a sheet presented from a hidden tab never shows and leaves `visible` stuck on true.
  const showHelp = focused && (helpOpen || helpSeen.data === false);

  function closeHelp() {
    setHelpOpen(false);
    if (helpSeen.data === false) markHelpSeen.mutate();
  }
  const selected = visible.find((sector) => sector.id === selection?.id);

  function unlock() {
    if (lockTimerRef.current) clearTimeout(lockTimerRef.current);
    lockedRef.current = false;
    setLocked(false);
  }

  // The ref blocks a second tap that lands before the overlay is rendered.
  function animateTo(next: { id: string } | null) {
    if (lockedRef.current) return;
    lockedRef.current = true;
    setLocked(true);
    lockTimerRef.current = setTimeout(unlock, CAMERA_MS + LOCK_SAFETY_MS);
    setSelection(next);
  }

  const focusSector = (id: string) => animateTo({ id });

  return (
    <Screen padded={false} edges={[]} style={{ gap: 0, backgroundColor: CITY.background }}>
      <SectorSheet
        revealSignal={selection}
        renderMap={(coveredBottom) => (
          <SectorMap
            shapes={shapes.data}
            sectors={visible}
            selection={selection}
            onSelect={focusSector}
            onMoveEnd={unlock}
            coveredBottom={coveredBottom}
          />
        )}
        controls={
          // Not just under the status bar: on iOS 27 devices that strip takes the touches.
          <MapRoundButton
            icon="help"
            label="Comprendre cette carte"
            placement={{ top: insets.top + spacing.xxl + spacing.xs, right: spacing.xl }}
            onPress={() => {
              setHelpKey((key) => key + 1);
              setHelpOpen(true);
            }}
          />
        }
        bar={
          <SelectedSectorPill
            selected={selected}
            criterion={criterion}
            onCriterionChange={setCriterion}
            onClose={() => animateTo(null)}
          />
        }>
        {(firstBlockInset) =>
          selected ? (
            <SectorFocus
              sector={selected}
              criterion={criterion}
              rank={visible.indexOf(selected) + 1}
              total={visible.length}
              topExtension={firstBlockInset}
            />
          ) : visible.length > 0 ? (
            visible.map((sector, index) => (
              <SectorRow
                key={sector.id}
                sector={sector}
                selected={false}
                topExtension={index === 0 ? firstBlockInset : 0}
                onPress={() => focusSector(sector.id)}
              />
            ))
          ) : (
            <NoSectors topInset={firstBlockInset} />
          )
        }
      </SectorSheet>
      {showHelp ? <HelpSheet key={helpKey} visible onClose={closeHelp} /> : null}
      {/* Above the map, the panel and the buttons while the camera moves. */}
      {locked ? (
        <View
          collapsable={false}
          onStartShouldSetResponder={() => true}
          style={StyleSheet.absoluteFill}
        />
      ) : null}
    </Screen>
  );
}
