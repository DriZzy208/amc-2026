import { DateTimePicker } from '@expo/ui/community/datetime-picker';
import { useState } from 'react';
import { Keyboard, Modal, Platform, View } from 'react-native';

import { useTheme } from '@/shared/theme';
import { Button, Screen, Text } from '@/shared/ui';

import { toPickerDate, toWorkDate } from '../workDate';

export function WorkDateField({
  value,
  onChange,
}: {
  value: string;
  onChange: (day: string) => void;
}) {
  const { colors, spacing } = useTheme();
  const [draft, setDraft] = useState<Date | null>(null);
  const selected = toPickerDate(value);
  const label = selected.toLocaleDateString('fr-CA', { dateStyle: 'long' });

  function confirm(date: Date) {
    onChange(toWorkDate(date));
    setDraft(null);
  }

  return (
    <View style={{ gap: spacing.sm }}>
      <Text variant="caption" color="textMuted" bold>
        Date des travaux
      </Text>
      <Button
        title={label}
        variant="secondary"
        accessibilityLabel={`Date des travaux, ${label}`}
        accessibilityHint="Ouvre le calendrier"
        onPress={() => {
          Keyboard.dismiss();
          setDraft(selected);
        }}
      />
      {draft &&
        (Platform.OS === 'android' ? (
          <DateTimePicker
            mode="date"
            presentation="dialog"
            value={draft}
            positiveButton={{ label: 'Confirmer' }}
            negativeButton={{ label: 'Annuler' }}
            onValueChange={(_, date) => confirm(date)}
            onDismiss={() => setDraft(null)}
          />
        ) : (
          <Modal
            animationType="slide"
            presentationStyle="pageSheet"
            onRequestClose={() => setDraft(null)}>
            <Screen scroll edges={['top', 'bottom']}>
              <Text variant="title" accessibilityRole="header">
                Date des travaux
              </Text>
              <DateTimePicker
                mode="date"
                display="inline"
                locale="fr-CA"
                value={draft}
                accentColor={colors.primary}
                onValueChange={(_, date) => setDraft(date)}
              />
              <Button title="Confirmer" onPress={() => confirm(draft)} />
              <Button title="Annuler" variant="secondary" onPress={() => setDraft(null)} />
            </Screen>
          </Modal>
        ))}
    </View>
  );
}
