import { useFocusEffect } from 'expo-router';
import { setStatusBarStyle } from 'expo-status-bar';
import { useCallback, useState } from 'react';

import { EmptyState, ErrorState, LoadingState, Screen } from '@/shared/ui';

import { CITY } from '../cityColors';
import { MapRoundButton } from '../components/MapRoundButton';
import { RiskFilterButton } from '../components/RiskFilterButton';
import { SectorFocus } from '../components/SectorFocus';
import { SectorMap } from '../components/SectorMap';
import { SectorRow } from '../components/SectorRow';
import { SectorSheet } from '../components/SectorSheet';
import { SelectedSectorPill } from '../components/SelectedSectorPill';
import { usePrioritySectors, useSectorShapes } from '../hooks';
import { matchesRiskFilter, type RiskFilter } from '../sector';

export function CityMapScreen() {
  const sectors = usePrioritySectors();
  const shapes = useSectorShapes();
  const [selection, setSelection] = useState<{ id: string } | null>(null);
  const [filter, setFilter] = useState<RiskFilter>('all');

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
  const focusSector = (id: string) => setSelection({ id });

  return (
    <Screen padded={false} edges={[]} style={{ gap: 0, backgroundColor: CITY.background }}>
      <SectorSheet
        revealSignal={selection}
        map={
          <SectorMap
            shapes={shapes.data}
            sectors={visible}
            selection={selection}
            onSelect={focusSector}
          />
        }
        controls={
          selected ? (
            <MapRoundButton
              icon="close"
              label="Fermer le secteur"
              onPress={() => setSelection(null)}
            />
          ) : (
            <RiskFilterButton value={filter} onChange={setFilter} />
          )
        }
        bar={<SelectedSectorPill selected={selected} sectors={visible} />}>
        {selected ? (
          <SectorFocus sector={selected} />
        ) : visible.length > 0 ? (
          visible.map((sector) => (
            <SectorRow
              key={sector.id}
              sector={sector}
              selected={false}
              onPress={() => focusSector(sector.id)}
            />
          ))
        ) : (
          <EmptyState title="Aucun secteur" icon="map-outline" />
        )}
      </SectorSheet>
    </Screen>
  );
}
