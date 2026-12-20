import { useCallback, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, TrackScene, type IconName } from '../components/art';
import { Btn, BusyOverlay, C, Checkers, errorMessage, F } from '../components/ui';
import { getStats } from '../lib/db';
import { clearDraft, setDraft } from '../lib/draft';
import { identifyCar } from '../lib/identify';
import { pickPhoto } from '../lib/photo';

export default function Home() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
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
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 28 }}>
        <View style={[s.hero, { paddingTop: insets.top + 20 }]}>
          <View style={s.heroText}>
            <Text style={s.brand} accessibilityRole="header">
              Mi Garage
            </Text>
            <View style={s.count}>
              <Text style={s.total}>{stats.total}</Text>
              <View style={s.countText}>
                <Text style={s.totalLabel}>{stats.total === 1 ? 'auto en tu garage' : 'autos en tu garage'}</Text>
                <Text style={s.sub}>
                  {stats.models} {stats.models === 1 ? 'modelo distinto' : 'modelos distintos'}
                </Text>
                {stats.hunts > 0 && (
                  <Text style={s.hunts}>
                    {stats.hunts} {stats.hunts === 1 ? 'Treasure Hunt' : 'Treasure Hunts'}
                  </Text>
                )}
              </View>
            </View>
          </View>
          <TrackScene width={width} />
        </View>

        <View style={s.actions}>
          <Text style={s.section}>¿Ya lo tienes?</Text>
          <Btn
            title="Escanear código de barras"
            icon={<Icon name="barcode" color={C.navy} />}
            style={{ minHeight: 72 }}
            onPress={() => {
              clearDraft();
              router.push('/scan');
            }}
          />
          <View style={s.tiles}>
            <Tile icon="camera" title="Sacar foto" onPress={() => identifyFrom('camera')} />
            <Tile icon="photos" title="Usar la galería" onPress={() => identifyFrom('library')} />
          </View>

          <Text style={[s.section, { marginTop: 16 }]}>Tu colección</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Ver mi colección"
            onPress={() => router.push('/collection')}
            style={({ pressed }) => [s.collection, pressed ? { opacity: 0.85 } : null]}
          >
            <Checkers color="#39404F" />
            <Text style={s.collectionText}>Ver mi colección</Text>
          </Pressable>
          <Btn
            title="Agregar a mano"
            variant="outline"
            icon={<Icon name="plus" color={C.onBg} size={22} />}
            onPress={() => {
              clearDraft();
              router.push('/add');
            }}
          />
        </View>
      </ScrollView>

      {busy && <BusyOverlay text="Identificando el auto…" />}
    </View>
  );
}

function Tile({ icon, title, onPress }: { icon: IconName; title: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      onPress={onPress}
      style={({ pressed }) => [s.tile, pressed ? { opacity: 0.85 } : null]}
    >
      <Icon name={icon} color={C.red} size={32} />
      <Text style={s.tileText}>{title}</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  hero: { backgroundColor: C.navy },
  heroText: { paddingHorizontal: 20 },
  brand: { fontFamily: F.display, fontSize: 44, lineHeight: 50, color: C.flame },
  count: { flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 12, marginBottom: 20 },
  total: { fontFamily: F.display, fontSize: 84, lineHeight: 92, color: '#fff' },
  countText: { flex: 1 },
  totalLabel: { fontFamily: F.bold, fontSize: 19, color: '#fff' },
  sub: { fontFamily: F.body, fontSize: 15, color: C.onBgMuted },
  hunts: { fontFamily: F.bold, fontSize: 15, color: C.flame },
  actions: { padding: 20, gap: 12 },
  section: { fontFamily: F.display, fontSize: 24, color: C.onBg },
  tiles: { flexDirection: 'row', gap: 12 },
  tile: {
    flex: 1,
    minHeight: 100,
    borderRadius: 14,
    backgroundColor: C.card,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 12,
  },
  tileText: { fontFamily: F.bold, fontSize: 16, color: C.text, textAlign: 'center' },
  collection: { borderRadius: 14, backgroundColor: C.asphalt, overflow: 'hidden' },
  collectionText: { fontFamily: F.display, fontSize: 24, color: '#fff', paddingHorizontal: 18, paddingVertical: 18 },
});
