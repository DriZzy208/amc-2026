import { router } from 'expo-router';
import { Alert, Platform } from 'react-native';

import { findAddress } from '@/shared/data';
import { civicLabel, splitAddressKey, type AddressKey } from '@/shared/domain';
import { t } from '@/shared/i18n';

export function homeLabel(key: AddressKey) {
  const address = findAddress(key);
  if (address) return `${civicLabel(address)} ${address.street}`;
  const { civic, street } = splitAddressKey(key);
  return `${civic} ${street}`;
}

export function beginHomeReplacement(previous: AddressKey) {
  router.push({ pathname: '/carnet/choisir', params: { previous } });
}

export function confirmHomeReplacement(
  previous: AddressKey,
  candidate: AddressKey,
  onConfirm: () => void,
) {
  const message = t(
    `Attention, votre ancienne maison sera perdue ainsi que toutes les données que vous y avez ajoutées.\n\nMaison actuelle : ${homeLabel(previous)}\nNouvelle maison : ${homeLabel(candidate)}`,
    `Warning: your current home and all the data you added to it will be lost.\n\nCurrent home: ${homeLabel(previous)}\nNew home: ${homeLabel(candidate)}`,
  );
  if (Platform.OS === 'web') {
    if (window.confirm(message)) onConfirm();
    return;
  }
  Alert.alert(
    t('Changer de maison ?', 'Change home?'),
    message,
    [
      { text: t('Annuler', 'Cancel'), style: 'cancel' },
      {
        text: t('Remplacer ma maison', 'Replace my home'),
        style: 'destructive',
        onPress: onConfirm,
      },
    ],
    { cancelable: true },
  );
}

export function confirmHomeRemoval(previous: AddressKey, onConfirm: () => void) {
  const title = t(
    'Êtes-vous sûr de vouloir enlever votre maison ?',
    'Are you sure you want to remove your home?',
  );
  const message = t(
    `${homeLabel(previous)}\n\nLes travaux et les photos que vous y avez ajoutés seront perdus.`,
    `${homeLabel(previous)}\n\nThe work and photos you added to it will be lost.`,
  );
  if (Platform.OS === 'web') {
    if (window.confirm(`${title}\n\n${message}`)) onConfirm();
    return;
  }
  Alert.alert(
    title,
    message,
    [
      { text: t('Annuler', 'Cancel'), style: 'cancel' },
      { text: t('Enlever ma maison', 'Remove my home'), style: 'destructive', onPress: onConfirm },
    ],
    { cancelable: true },
  );
}
