import { router } from 'expo-router';
import { Alert, Platform } from 'react-native';

import { findAddress } from '@/shared/data';
import { civicLabel, splitAddressKey, type AddressKey } from '@/shared/domain';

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
  const message = `Attention, votre ancienne maison sera perdue ainsi que toutes les données que vous y avez ajoutées.\n\nMaison actuelle : ${homeLabel(previous)}\nNouvelle maison : ${homeLabel(candidate)}`;
  if (Platform.OS === 'web') {
    if (window.confirm(message)) onConfirm();
    return;
  }
  Alert.alert(
    'Changer de maison ?',
    message,
    [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Remplacer ma maison', style: 'destructive', onPress: onConfirm },
    ],
    { cancelable: true },
  );
}
