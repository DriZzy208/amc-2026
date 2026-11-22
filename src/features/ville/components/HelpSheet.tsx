import { Modal, ScrollView, View } from 'react-native';

import { useTheme } from '@/shared/theme';
import { Button, Text } from '@/shared/ui';

import { CITY } from '../cityColors';

const POINTS: { title: string; body: string }[] = [
  {
    title: 'Les couleurs',
    body: 'Chaque quartier prend la couleur de son niveau de risque pour le critère choisi en haut à droite : inondation ou chaleur.',
  },
  {
    title: 'À cibler',
    body: 'Le nombre d’adresses à qui la fiche bâtiment recommanderait la mesure choisie, par exemple un clapet antiretour. « Toutes les mesures » compte les adresses qui ont au moins une recommandation. Les clapets connus par permis sont déjà retirés.',
  },
  {
    title: 'L’ordre de la liste',
    body: 'Les quartiers où les pompiers interviennent le plus souvent pour des inondations, rapporté à 1 000 adresses, viennent en premier : c’est là qu’une campagne a le plus d’effet, pas forcément dans les plus grands quartiers.',
  },
  {
    title: 'Le détail',
    body: 'Touchez un quartier, sur la carte ou dans la liste, pour voir tous ses chiffres.',
  },
];

type Props = { visible: boolean; onClose: () => void };

/** What this screen shows and how to read it. Opens by itself on the first visit. */
export function HelpSheet({ visible, onClose }: Props) {
  const { spacing } = useTheme();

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
          Cette carte montre les quartiers où des mesures contre les inondations protégeraient le
          plus de bâtiments.
        </Text>
        {POINTS.map((point) => (
          <View key={point.title} style={{ gap: spacing.xs }}>
            <Text variant="subtitle" style={{ color: CITY.text }}>
              {point.title}
            </Text>
            <Text style={{ color: CITY.textMuted }}>{point.body}</Text>
          </View>
        ))}
        <Button title="Compris" onPress={onClose} />
      </ScrollView>
    </Modal>
  );
}
