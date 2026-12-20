import { useCallback, useEffect, useState } from 'react';
import { Alert, Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { CarArt, Icon, paintFor, Wheel } from '../components/art';
import { CarCard } from '../components/CarCard';
import { HuntBadge } from '../components/HuntBadge';
import { Btn, BusyOverlay, C, Checkers, errorMessage, F } from '../components/ui';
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

const BANNER: Record<Verdict, { bg: string; fg: string; title: string }> = {
  yes: { bg: C.yes, fg: '#fff', title: 'Ya lo tienes' },
  variant: { bg: C.variant, fg: C.navy, title: 'Tienes el modelo, en otra variante' },
  no: { bg: C.no, fg: '#fff', title: 'No lo tienes' },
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
        <Wheel size={72} spinning />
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
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={s.container}>
        <View style={[s.banner, { backgroundColor: banner.bg }]}>
          <Checkers color={verdict === 'variant' ? 'rgba(7,29,92,0.22)' : 'rgba(255,255,255,0.28)'} size={10} />
          <View style={s.bannerBody}>
            <Text style={[s.bannerTitle, { color: banner.fg }]}>{banner.title}</Text>
            {verdict !== 'no' && (
              <Text style={[s.bannerSub, { color: banner.fg }]}>
                {total} {total === 1 ? 'unidad' : 'unidades'} en tu colección
              </Text>
            )}
          </View>
        </View>

        {note && <Text style={s.note}>{note}</Text>}

        {info && (
          <View style={s.card}>
            <View style={s.photo}>
              {draft.photo ? (
                <Image source={{ uri: draft.photo }} style={{ width: '100%', height: '100%' }} />
              ) : (
                <CarArt width={84} color={paintFor(info.color)} stripe={false} />
              )}
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={s.idName}>{info.name ?? 'Modelo no reconocido'}</Text>
              {!!info.series && <Text style={s.idDetail}>{info.series}</Text>}
              <Text style={s.idDetail}>{[info.year, info.color, info.toy_code].filter(Boolean).join(', ')}</Text>
              <HuntBadge hunt={info.treasure_hunt} long />
              <Text style={s.confidence}>Confianza {info.confidence}</Text>
            </View>
          </View>
        )}

        {res.cars.length > 0 && (
          <View style={{ gap: 10 }}>
            <Text style={s.section}>En tu colección</Text>
            <View style={s.grid}>
              {res.cars.map((car) => (
                <CarCard
                  key={car.id}
                  style={s.gridItem}
                  car={car}
                  onInc={async () => {
                    await changeQuantity(car.id, 1);
                    refresh();
                  }}
                />
              ))}
            </View>
          </View>
        )}

        <View style={{ gap: 10, marginTop: 8 }}>
          <Btn
            title={verdict === 'yes' ? 'Agregar como auto nuevo' : 'Agregar a mi colección'}
            variant={verdict === 'yes' ? 'outline' : 'primary'}
            onPress={() => router.push('/add')}
          />
          {!info && (
            <Btn
              title="Identificar con foto"
              variant="secondary"
              icon={<Icon name="camera" color={C.navy} />}
              onPress={identifyWithPhoto}
            />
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
      {busy && <BusyOverlay text="Identificando el auto…" />}
    </View>
  );
}

const s = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  container: { padding: 20, gap: 16, paddingBottom: 40 },
  banner: { borderRadius: 18, overflow: 'hidden' },
  bannerBody: { paddingTop: 18, paddingBottom: 26, paddingHorizontal: 20, alignItems: 'center' },
  bannerTitle: { fontFamily: F.display, fontSize: 40, lineHeight: 46, textAlign: 'center' },
  bannerSub: { fontFamily: F.bold, fontSize: 17, marginTop: 4 },
  note: { fontFamily: F.body, fontSize: 15, color: C.onBgMuted, lineHeight: 21 },
  card: { flexDirection: 'row', gap: 14, backgroundColor: C.card, borderRadius: 14, padding: 12 },
  photo: {
    width: 104,
    height: 104,
    borderRadius: 14,
    backgroundColor: C.bubble,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  idName: { fontFamily: F.bold, fontSize: 20, lineHeight: 24, color: C.text },
  idDetail: { fontFamily: F.body, fontSize: 15, color: C.muted },
  confidence: { fontFamily: F.body, fontSize: 13, color: C.muted, marginTop: 4 },
  section: { fontFamily: F.display, fontSize: 24, color: C.onBg },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 12 },
  gridItem: { width: '48.2%' },
});
