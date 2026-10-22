import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { CarRow } from '../components/CarRow';
import { Btn, C, errorMessage } from '../components/ui';
import { changeQuantity, findByBarcode, findMatches, type Lookup } from '../lib/db';
import { clearDraft, getDraft, setDraft, type Draft } from '../lib/draft';
import { identifyCar } from '../lib/identify';
import { pickPhoto } from '../lib/photo';

type Verdict = 'yes' | 'variant' | 'no';

async function lookup(d: Draft): Promise<Lookup> {
  if (d.info && (d.info.toy_code || d.info.name)) {
    const r = await findMatches(d.info);
    if (r.cars.length) return r;
  }
  if (d.barcode) {
    const cars = await findByBarcode(d.barcode);
    if (cars.length) return { cars, by: 'barcode' };
  }
  return { cars: [], by: null };
}

const firstWord = (s: string) => s.trim().toLowerCase().split(/\s+/)[0] ?? '';

function verdictFor(res: Lookup, color?: string | null): Verdict {
  if (!res.cars.length) return 'no';
  if (res.by !== 'name' || !color) return 'yes';
  const target = firstWord(color);
  const sameColor = res.cars.some((c) => c.color && firstWord(c.color) === target);
  return sameColor ? 'yes' : 'variant';
}

const BANNER: Record<Verdict, { bg: string; title: string }> = {
  yes: { bg: C.yes, title: 'Ya lo tienes' },
  variant: { bg: C.variant, title: 'Tienes el modelo, en otra variante' },
  no: { bg: C.no, title: 'No lo tienes' },
};

export default function Result() {
  const router = useRouter();
  const [draft, setLocalDraft] = useState<Draft>(getDraft());
  const [res, setRes] = useState<Lookup | null>(null);
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(async () => {
    const d = getDraft();
    setLocalDraft(d);
    setRes(await lookup(d));
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  async function identifyWithPhoto() {
    try {
      const photo = await pickPhoto('camera');
      if (!photo) return;
      setBusy(true);
      const info = await identifyCar(photo.base64);
      setDraft({ ...getDraft(), photo: photo.thumb, info });
      await refresh();
    } catch (e) {
      Alert.alert('No se pudo identificar', errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  if (!res) {
    return (
      <View style={s.center}>
        <ActivityIndicator size="large" color={C.navy} />
      </View>
    );
  }

  const verdict = verdictFor(res, draft.info?.color);
  const banner = BANNER[verdict];
  const total = res.cars.reduce((n, c) => n + c.quantity, 0);
  const info = draft.info;

  let note: string | null = null;
  if (res.by === 'barcode') {
    note = 'Coincide por código de barras. Confírmalo mirando la foto: algunos códigos se repiten entre modelos.';
  } else if (verdict === 'no' && draft.barcode && !info) {
    note = 'Solo busqué por código de barras. Sácale una foto para buscar también por nombre y código de producto.';
  } else if (verdict === 'variant') {
    note = 'Encontré el mismo modelo con otro color. Revisa abajo si es la misma versión.';
  }

  return (
    <ScrollView contentContainerStyle={s.container}>
      <View style={[s.banner, { backgroundColor: banner.bg }]}>
        <Text style={s.bannerTitle}>{banner.title}</Text>
        {verdict !== 'no' && (
          <Text style={s.bannerSub}>
            {total} {total === 1 ? 'unidad' : 'unidades'} en tu colección
          </Text>
        )}
      </View>

      {note && <Text style={s.note}>{note}</Text>}

      {info && (
        <View style={s.card}>
          {draft.photo && <Image source={{ uri: draft.photo }} style={s.photo} />}
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={s.idName}>{info.name ?? 'Modelo no reconocido'}</Text>
            {!!info.series && <Text style={s.idDetail}>{info.series}</Text>}
            <Text style={s.idDetail}>
              {[info.year, info.color, info.toy_code].filter(Boolean).join(', ')}
            </Text>
            {info.treasure_hunt !== 'none' && (
              <Text style={s.hunt}>{info.treasure_hunt === 'sth' ? 'Super Treasure Hunt' : 'Treasure Hunt'}</Text>
            )}
            <Text style={s.confidence}>Confianza {info.confidence}</Text>
          </View>
        </View>
      )}

      {res.cars.length > 0 && (
        <View style={{ gap: 8 }}>
          <Text style={s.section}>En tu colección</Text>
          {res.cars.map((car) => (
            <CarRow
              key={car.id}
              car={car}
              onInc={async () => {
                await changeQuantity(car.id, 1);
                refresh();
              }}
            />
          ))}
        </View>
      )}

      <View style={{ gap: 10, marginTop: 8 }}>
        <Btn
          title={verdict === 'yes' ? 'Agregar como auto nuevo' : 'Agregar a mi colección'}
          variant={verdict === 'yes' ? 'outline' : 'primary'}
          onPress={() => router.push('/add')}
        />
        {!info && (
          <Btn title="Identificar con foto" variant="secondary" loading={busy} onPress={identifyWithPhoto} />
        )}
        <Btn
          title="Escanear otro"
          variant="outline"
          onPress={() => {
            clearDraft();
            router.replace('/scan');
          }}
        />
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  container: { padding: 20, gap: 14 },
  banner: { borderRadius: 16, paddingVertical: 28, paddingHorizontal: 20, alignItems: 'center' },
  bannerTitle: { color: '#fff', fontSize: 30, fontWeight: '900', textAlign: 'center' },
  bannerSub: { color: '#fff', fontSize: 16, fontWeight: '600', marginTop: 6 },
  note: { fontSize: 14, color: C.muted, lineHeight: 20 },
  card: { flexDirection: 'row', gap: 12, backgroundColor: C.card, borderRadius: 12, padding: 12 },
  photo: { width: 96, height: 96, borderRadius: 8 },
  idName: { fontSize: 18, fontWeight: '800', color: C.text },
  idDetail: { fontSize: 14, color: C.muted },
  hunt: { fontSize: 13, fontWeight: '800', color: C.track },
  confidence: { fontSize: 12, color: C.muted, marginTop: 4 },
  section: { fontSize: 15, fontWeight: '800', color: C.muted },
});
