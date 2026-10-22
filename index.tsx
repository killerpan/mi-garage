import { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { Btn, C, errorMessage } from '../components/ui';
import { getStats } from '../lib/db';
import { clearDraft, setDraft } from '../lib/draft';
import { identifyCar } from '../lib/identify';
import { pickPhoto } from '../lib/photo';

export default function Home() {
  const router = useRouter();
  const [stats, setStats] = useState({ models: 0, total: 0, hunts: 0 });
  const [busy, setBusy] = useState(false);

  useFocusEffect(
    useCallback(() => {
      getStats().then(setStats).catch(() => {});
    }, [])
  );

  async function identifyFrom(source: 'camera' | 'library') {
    try {
      const photo = await pickPhoto(source);
      if (!photo) return;
      setBusy(true);
      const info = await identifyCar(photo.base64);
      setDraft({ photo: photo.thumb, info });
      router.push('/result');
    } catch (e) {
      Alert.alert('No se pudo identificar', errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={s.container}>
        <View style={s.garage}>
          <Text style={s.total}>{stats.total}</Text>
          <Text style={s.totalLabel}>{stats.total === 1 ? 'auto en tu garage' : 'autos en tu garage'}</Text>
          <Text style={s.sub}>
            {stats.models} modelos distintos{stats.hunts > 0 ? `, ${stats.hunts} Treasure Hunts` : ''}
          </Text>
        </View>

        <Text style={s.section}>En la tienda</Text>
        <Btn
          title="Escanear código de barras"
          onPress={() => {
            clearDraft();
            router.push('/scan');
          }}
        />
        <Btn title="Sacar foto al auto" variant="secondary" onPress={() => identifyFrom('camera')} />
        <Btn title="Elegir foto de la galería" variant="outline" onPress={() => identifyFrom('library')} />

        <Text style={s.section}>Tu colección</Text>
        <Btn title="Ver mi colección" variant="outline" onPress={() => router.push('/collection')} />
        <Btn
          title="Agregar a mano"
          variant="outline"
          onPress={() => {
            clearDraft();
            router.push('/add');
          }}
        />
      </ScrollView>

      {busy && (
        <View style={s.overlay}>
          <ActivityIndicator size="large" color="#fff" />
          <Text style={s.overlayText}>Identificando el auto…</Text>
        </View>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  container: { padding: 20, gap: 12 },
  garage: {
    backgroundColor: C.asphalt,
    borderRadius: 16,
    paddingVertical: 24,
    paddingHorizontal: 20,
    borderBottomWidth: 6,
    borderBottomColor: C.track,
  },
  total: { fontSize: 64, fontWeight: '900', color: '#fff', lineHeight: 68 },
  totalLabel: { fontSize: 18, fontWeight: '700', color: '#fff' },
  sub: { fontSize: 14, color: '#B9BEC8', marginTop: 6 },
  section: { fontSize: 15, fontWeight: '800', color: C.muted, marginTop: 12 },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(18,53,122,0.85)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
  },
  overlayText: { color: '#fff', fontSize: 17, fontWeight: '700' },
});
