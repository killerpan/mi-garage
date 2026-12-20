import { useState, type ComponentProps } from 'react';
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Icon } from '../components/art';
import { Btn, BusyOverlay, C, errorMessage, F } from '../components/ui';
import { addCar, type TreasureHunt } from '../lib/db';
import { clearDraft, getDraft } from '../lib/draft';
import { identifyCar } from '../lib/identify';
import { pickPhoto } from '../lib/photo';

const HUNT_OPTIONS: { value: TreasureHunt; label: string }[] = [
  { value: 'none', label: 'Normal' },
  { value: 'th', label: 'Treasure Hunt' },
  { value: 'sth', label: 'Super TH' },
];

export default function Add() {
  const router = useRouter();
  const d = getDraft();
  const [name, setName] = useState(d.info?.name ?? '');
  const [series, setSeries] = useState(d.info?.series ?? '');
  const [year, setYear] = useState(d.info?.year ? String(d.info.year) : '');
  const [color, setColor] = useState(d.info?.color ?? '');
  const [toyCode, setToyCode] = useState(d.info?.toy_code ?? '');
  const [barcode, setBarcode] = useState(d.barcode ?? '');
  const [hunt, setHunt] = useState<TreasureHunt>(d.info?.treasure_hunt ?? 'none');
  const [photo, setPhoto] = useState<string | null>(d.photo ?? null);
  const [busy, setBusy] = useState(false);
  const [saving, setSaving] = useState(false);

  async function takePhoto() {
    try {
      const p = await pickPhoto('camera');
      if (!p) return;
      setPhoto(p.thumb);
      if (name.trim()) return; // ya hay datos, solo se cambia la foto
      setBusy(true);
      const info = await identifyCar(p.base64);
      setName(info.name ?? '');
      setSeries(info.series ?? '');
      setYear(info.year ? String(info.year) : '');
      setColor(info.color ?? '');
      setToyCode(info.toy_code ?? '');
      setHunt(info.treasure_hunt);
    } catch (e) {
      Alert.alert('No se pudo identificar', errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  async function save() {
    if (!name.trim()) {
      Alert.alert('Falta el nombre', 'Escribe el nombre del modelo para guardarlo.');
      return;
    }
    const y = parseInt(year, 10);
    try {
      setSaving(true);
      await addCar({
        name,
        series: series.trim() || null,
        year: Number.isFinite(y) ? y : null,
        color: color.trim().toLowerCase() || null,
        toy_code: toyCode.trim() || null,
        barcode: barcode.trim() || null,
        treasure_hunt: hunt,
        photo,
      });
      clearDraft();
      if (router.canDismiss()) router.dismissAll();
    } catch (e) {
      Alert.alert('No se pudo guardar', errorMessage(e));
    } finally {
      setSaving(false);
    }
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={s.container} keyboardShouldPersistTaps="handled">
        <Pressable onPress={takePhoto} style={s.photoBox} accessibilityRole="button">
          {photo ? (
            <Image source={{ uri: photo }} style={s.photo} />
          ) : (
            <>
              <Icon name="camera" size={40} color={C.red} />
              <Text style={s.photoHint}>Toca para sacar una foto. Si el formulario está vacío, se completa solo.</Text>
            </>
          )}
        </Pressable>

        <Field label="Nombre del modelo" value={name} onChangeText={setName} placeholder="Ej. '67 Camaro" />
        <Field label="Serie" value={series} onChangeText={setSeries} placeholder="Ej. HW Art Cars 3/10" />
        <View style={s.row}>
          <Field label="Año" value={year} onChangeText={setYear} keyboardType="number-pad" style={{ flex: 1 }} />
          <Field label="Color" value={color} onChangeText={setColor} style={{ flex: 2 }} />
        </View>
        <View style={s.row}>
          <Field
            label="Código de producto"
            value={toyCode}
            onChangeText={setToyCode}
            autoCapitalize="characters"
            placeholder="HKG12"
            style={{ flex: 1 }}
          />
          <Field label="Código de barras" value={barcode} onChangeText={setBarcode} keyboardType="number-pad" style={{ flex: 1 }} />
        </View>

        <Text style={s.label}>Versión</Text>
        <View style={s.segment}>
          {HUNT_OPTIONS.map((o) => (
            <Pressable
              key={o.value}
              onPress={() => setHunt(o.value)}
              style={[s.segBtn, hunt === o.value ? s.segActive : null]}
              accessibilityRole="button"
              accessibilityState={{ selected: hunt === o.value }}
            >
              <Text style={[s.segText, hunt === o.value ? s.segTextActive : null]}>{o.label}</Text>
            </Pressable>
          ))}
        </View>

        <Btn title="Guardar en mi colección" onPress={save} loading={saving} style={{ marginTop: 12 }} />
      </ScrollView>
      {busy && <BusyOverlay text="Identificando el auto…" />}
    </KeyboardAvoidingView>
  );
}

type FieldProps = ComponentProps<typeof TextInput> & { label: string };

function Field({ label, style, ...props }: FieldProps) {
  return (
    <View style={[{ gap: 4 }, style]}>
      <Text style={s.label}>{label}</Text>
      <TextInput style={s.input} placeholderTextColor="#6F7894" {...props} />
    </View>
  );
}

const s = StyleSheet.create({
  container: { padding: 20, gap: 14, paddingBottom: 40 },
  photoBox: {
    height: 190,
    borderRadius: 20,
    borderWidth: 5,
    borderColor: C.card,
    backgroundColor: C.bubble,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    overflow: 'hidden',
  },
  photo: { width: '100%', height: '100%' },
  photoHint: { fontFamily: F.body, color: C.text, fontSize: 15, textAlign: 'center', paddingHorizontal: 24 },
  row: { flexDirection: 'row', gap: 12 },
  label: { fontFamily: F.bold, fontSize: 14, color: C.onBg },
  input: {
    fontFamily: F.body,
    backgroundColor: C.card,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 16,
    color: C.text,
  },
  segment: { flexDirection: 'row', gap: 8 },
  segBtn: {
    flex: 1,
    minHeight: 48,
    paddingHorizontal: 4,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#6F8BDB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  segActive: { borderColor: C.flame, backgroundColor: C.flame },
  segText: { fontFamily: F.bold, color: C.onBg, fontSize: 14, textAlign: 'center' },
  segTextActive: { color: C.navy },
});
