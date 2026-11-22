import { useFocusEffect } from 'expo-router';
import { setStatusBarStyle } from 'expo-status-bar';
import { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ErrorState, LoadingState, Screen } from '@/shared/ui';

import { CITY } from '../cityColors';
import { MapRoundButton } from '../components/MapRoundButton';
import { NoSectors } from '../components/NoSectors';
import { RiskFilterButton } from '../components/RiskFilterButton';
import { SectorFocus } from '../components/SectorFocus';
import { SectorMap } from '../components/SectorMap';
import { SectorRow } from '../components/SectorRow';
import { SectorSheet } from '../components/SectorSheet';
import { SelectedSectorPill } from '../components/SelectedSectorPill';
import { usePrioritySectors, useSectorShapes } from '../hooks';
import { CAMERA_MS } from '../mapCamera';
import { matchesRiskFilter, type RiskFilter } from '../sector';

// Releases the screen even if the map never reports the end of its move.
const LOCK_SAFETY_MS = 200;

export function CityMapScreen() {
  const sectors = usePrioritySectors();
  const shapes = useSectorShapes();
  const [selection, setSelection] = useState<{ id: string } | null>(null);
  const [filter, setFilter] = useState<RiskFilter>('all');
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
      return () => setStatusBarStyle('auto');
    }, []),
  );

  if (sectors.isPending || shapes.isPending) return <LoadingState />;
  if (sectors.error) return <ErrorState error={sectors.error} onRetry={sectors.refetch} />;
  if (shapes.error) return <ErrorState error={shapes.error} onRetry={shapes.refetch} />;

  const visible = sectors.data.filter((sector) => matchesRiskFilter(sector, filter));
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
          selected ? (
            <MapRoundButton
              icon="close"
              label="Fermer le secteur"
              onPress={() => animateTo(null)}
            />
          ) : (
            <RiskFilterButton value={filter} onChange={setFilter} />
          )
        }
        bar={<SelectedSectorPill selected={selected} sectors={visible} />}>
        {(firstBlockInset) =>
          selected ? (
            <SectorFocus sector={selected} topExtension={firstBlockInset} />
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
