import React, { useState } from 'react';
import { StyleSheet, View, Text, ActivityIndicator, Button } from 'react-native';
import MapView, { PROVIDER_DEFAULT, Region } from 'react-native-maps';
import * as Location from 'expo-location';
import { router, Stack } from 'expo-router';
export default function AddressMapPicker() {
  const [address, setAddress] = useState<string>('Bouger la carte pour choisir une maison');
  const [loading, setLoading] = useState<boolean>(false);
  function openAddress(address: string) {
      const q = address.split(',')[0].trim();
      console.log(q);
      router.dismissTo({ pathname: '/recherche', params: { q } });
  }
  const handleRegionChangeComplete = async (region: Region) => {
    setLoading(true);
    try {
      const [place] = await Location.reverseGeocodeAsync({
        latitude: region.latitude,
        longitude: region.longitude,
      });

      if (place) {
        const street = [place.streetNumber, place.street].filter(Boolean).join(' ');
        const formatted = [street, place.city, place.region, place.postalCode]
          .filter(Boolean)
          .join(', ');
        setAddress(formatted || 'Adresse inconnue');
      }
    } catch (error) {
      setAddress("Incapable de trouver l'address");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <MapView
        provider={PROVIDER_DEFAULT}
        style={styles.map}
        initialRegion={{
          latitude: 45.5017,
          longitude: -73.5673,
          latitudeDelta: 0.005,
          longitudeDelta: 0.005,
        }}
        onRegionChangeComplete={handleRegionChangeComplete}
      />

      {/* Fixed Center Pin Overlay */}
      <View style={styles.pinContainer} pointerEvents="none">
        <View style={styles.pinHead} />
        <View style={styles.pinStick} />
      </View>

      {/* Bottom Address Card */}
      <View style={styles.card}>
        <Text style={styles.label}>Addresse sélectionner</Text>
        {loading ? (
          <ActivityIndicator size="small" color="#000" style={styles.loader} />
        ) : (
          <Text style={styles.addressText}>{address}</Text>
        )}
        <Button onPress={() => openAddress(address)} title="Choisir" color="#841584" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  map: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  pinContainer: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    alignItems: 'center',
    marginLeft: -12,
    marginTop: -36,
  },
  pinHead: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#E53935',
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  pinStick: {
    width: 3,
    height: 12,
    backgroundColor: '#333333',
  },
  card: {
    position: 'absolute',
    bottom: 40,
    left: 20,
    right: 20,
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  label: {
    fontSize: 12,
    color: '#666666',
    marginBottom: 4,
    textTransform: 'uppercase',
    fontWeight: '600',
  },
  addressText: {
    fontSize: 16,
    color: '#111111',
    fontWeight: '500',
  },
  loader: {
    alignSelf: 'flex-start',
    marginVertical: 2,
  },
});
