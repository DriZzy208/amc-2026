import { Modal, ScrollView, View } from 'react-native';

import { useBrand } from '@/shared/brand';
import { useTheme } from '@/shared/theme';
import { Button, Icon, Text } from '@/shared/ui';
import { t } from '@/shared/i18n';

import { CITY } from '../cityColors';

// How to use the screen, in the order the user does it.
// Each detail is kept to one line.
const steps = (): { title: string; detail: string }[] => [
  {
    title: t('Parcourez les quartiers', 'Browse the neighbourhoods'),
    detail: t('Les plus prioritaires en premier.', 'Highest priority first.'),
  },
  {
    title: t('Touchez un quartier', 'Tap a neighbourhood'),
    detail: t('Voyez son risque et ses adresses.', 'See its risk and its addresses.'),
  },
];

// How to read the figures.
const terms = (): { title: string; body: string }[] => [
  {
    title: t('La couleur', 'The color'),
    body: t(
      'Le score global typique des adresses du quartier, du vert (faible) au rouge (très élevé).',
      'The typical overall score of the neighbourhood’s addresses, from green (low) to red (very high).',
    ),
  },
  {
    title: t('Les foyers à risque', 'Homes at risk'),
    body: t(
      'Les adresses où au moins une mesure contre l’inondation est recommandée, sans compter les clapets déjà installés.',
      'Addresses where at least one flood measure is recommended, not counting valves already installed.',
    ),
  },
];

type Props = { visible: boolean; onClose: () => void };

/** Overview of the screen: what it is for, how to use it, how to read it. Opens by itself on the first visit. */
export function HelpSheet({ visible, onClose }: Props) {
  const { spacing, radius } = useTheme();
  const { cityName } = useBrand();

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
        showsVerticalScrollIndicator={false}
        style={{ backgroundColor: CITY.surface }}
        contentContainerStyle={{ gap: spacing.xl, padding: spacing.xl }}>
        <View style={{ gap: spacing.sm }}>
          <Text variant="title" accessibilityRole="header" style={{ color: CITY.text }}>
            {t('Où agir en priorité', 'Where to act first')}
          </Text>
          <Text style={{ color: CITY.textMuted }}>
            {t(
              `Une vue d’ensemble de ${cityName}, quartier par quartier, pour repérer où une campagne contre les risques climatiques aurait le plus d’effet.`,
              `An overview of ${cityName}, neighbourhood by neighbourhood, to spot where a climate risk campaign would have the most impact.`,
            )}
          </Text>
        </View>

        <View style={{ gap: spacing.md }}>
          <Text variant="subtitle" accessibilityRole="header" style={{ color: CITY.text }}>
            {t('Comment ça marche', 'How it works')}
          </Text>
          {steps().map((step, index) => (
            <View
              key={step.title}
              // Same indent as when each step had its round icon.
              style={{ gap: spacing.xs, paddingLeft: spacing.xl + spacing.sm + spacing.md }}>
              <Text bold style={{ color: CITY.text }}>
                {index + 1}. {step.title}
              </Text>
              <Text numberOfLines={1} adjustsFontSizeToFit style={{ color: CITY.textMuted }}>
                {step.detail}
              </Text>
            </View>
          ))}
        </View>

        <View style={{ gap: spacing.md }}>
          <Text variant="subtitle" accessibilityRole="header" style={{ color: CITY.text }}>
            {t('Comment lire les chiffres', 'How to read the numbers')}
          </Text>
          {terms().map((term) => (
            <View key={term.title} style={{ gap: spacing.xs }}>
              <Text bold style={{ color: CITY.text }}>
                {term.title}
              </Text>
              <Text style={{ color: CITY.textMuted }}>{term.body}</Text>
            </View>
          ))}
        </View>

        <View style={{ flexDirection: 'row', gap: spacing.sm }}>
          <Icon name="info" size={16} color="textMuted" scheme="dark" />
          <Text variant="caption" style={{ flex: 1, color: CITY.textMuted }}>
            {t(
              'Estimation basée sur les données ouvertes de la Ville. Ce n’est pas une inspection.',
              'Estimate based on the City’s open data. This is not an inspection.',
            )}
          </Text>
        </View>

        <Button
          title={t('Compris', 'Got it')}
          onPress={onClose}
          style={{ alignSelf: 'center', width: '70%', borderRadius: radius.sm }}
        />
      </ScrollView>
    </Modal>
  );
}
