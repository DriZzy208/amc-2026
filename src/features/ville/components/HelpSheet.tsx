import { Modal, ScrollView, View } from 'react-native';

import { useTheme } from '@/shared/theme';
import { Button, Text } from '@/shared/ui';

import { CITY } from '../cityColors';

const POINTS: { title: string; body: string }[] = [
  {
    title: 'Couleur',
    body: 'Le niveau de risque du quartier pour le critère choisi : la médiane de ses adresses, calculée comme sur la fiche d’un bâtiment.',
  },
  {
    title: 'À cibler',
    body: 'Les adresses où au moins une mesure contre l’inondation est recommandée. Les clapets connus sont retirés seulement du détail « Clapet antiretour », car ces adresses peuvent encore avoir besoin d’une autre mesure.',
  },
  {
    title: 'Ordre',
    body: 'Les quartiers où les pompiers interviennent le plus pour des inondations, par 1 000 adresses, en premier.',
  },
];

type Props = { visible: boolean; onClose: () => void };

/** What this screen shows and how to read it. Opens by itself on the first visit. */
export function HelpSheet({ visible, onClose }: Props) {
  const { spacing, radius } = useTheme();

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
      // Swiping the sheet down closes it natively: the state must follow, or the next tap on "?"
      // sets a value that is already true and nothing opens.
      onDismiss={onClose}>
      <ScrollView
        style={{ backgroundColor: CITY.surface }}
        contentContainerStyle={{ gap: spacing.lg, padding: spacing.xl }}>
        <Text variant="title" accessibilityRole="header" style={{ color: CITY.text }}>
          Où agir en priorité
        </Text>
        <Text style={{ color: CITY.textMuted }}>
          Les quartiers où une campagne contre les inondations aurait le plus d’effet.
        </Text>
        {POINTS.map((point) => (
          <View key={point.title} style={{ gap: spacing.xs }}>
            <Text variant="subtitle" style={{ color: CITY.text }}>
              {point.title}
            </Text>
            <Text style={{ color: CITY.textMuted }}>{point.body}</Text>
          </View>
        ))}
        <Button
          title="Compris"
          onPress={onClose}
          style={{ alignSelf: 'center', width: '70%', borderRadius: radius.sm }}
        />
      </ScrollView>
    </Modal>
  );
}
