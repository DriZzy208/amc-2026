import { router } from 'expo-router';
import { Alert, Platform } from 'react-native';

import { findAddress } from '@/shared/data';
import type { AddressKey } from '@/shared/domain';

export function homeLabel(key: AddressKey) {
  const address = findAddress(key);
  return address ? `${address.civic} ${address.street}` : key.replace('|', ' ');
}

export function beginHomeReplacement(previous: AddressKey, candidate?: AddressKey) {
  const message = `Attention, votre ancienne maison sera perdue ainsi que toutes les données que vous y avez ajoutées.\n\nMaison actuelle : ${homeLabel(previous)}`;
  const choose = () =>
    router.push({
      pathname: '/carnet/choisir',
      params: candidate ? { previous, candidate } : { previous },
    });
  if (Platform.OS === 'web') {
    if (window.confirm(message)) choose();
    return;
  }
  Alert.alert(
    'Changer de maison ?',
    message,
    [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Choisir une nouvelle adresse', onPress: choose },
    ],
    { cancelable: true },
  );
}
