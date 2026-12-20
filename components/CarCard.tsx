import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import type { Car } from '../lib/db';
import { CarArt, Flames, paintFor } from './art';
import { HuntBadge } from './HuntBadge';
import { C, F } from './ui';

type Props = {
  car: Car;
  onInc?: () => void;
  onDec?: () => void;
  onLongPress?: () => void;
  style?: StyleProp<ViewStyle>;
};

// Un auto en su blíster: cartón con llamas, agujero para colgar y burbuja con la foto.
export function CarCard({ car, onInc, onDec, onLongPress, style }: Props) {
  const [width, setWidth] = useState(0);
  const details = [car.color, car.year, car.toy_code].filter(Boolean).join(' · ');

  return (
    <Pressable
      onLongPress={onLongPress}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      style={[s.card, style]}
    >
      <View style={s.header}>
        {width > 0 && (
          <View style={s.flames}>
            <Flames width={width} height={46} />
          </View>
        )}
        <View style={s.hole} />
      </View>

      <View style={s.bubble}>
        {car.photo ? (
          <Image source={{ uri: car.photo }} style={s.photo} />
        ) : (
          width > 0 && <CarArt width={width * 0.72} color={paintFor(car.color)} stripe={false} />
        )}
        <View style={s.badge}>
          <HuntBadge hunt={car.treasure_hunt} />
        </View>
      </View>

      <View style={s.body}>
        <Text style={s.name} numberOfLines={2}>
          {car.name}
        </Text>
        {!!car.series && (
          <Text style={s.details} numberOfLines={1}>
            {car.series}
          </Text>
        )}
        {!!details && (
          <Text style={s.details} numberOfLines={1}>
            {details}
          </Text>
        )}
      </View>

      <View style={s.qty}>
        {onDec && <Step label="−" name={`Restar un ${car.name}`} onPress={onDec} />}
        <Text style={s.qtyText}>×{car.quantity}</Text>
        {onInc && <Step label="+" name={`Sumar un ${car.name}`} onPress={onInc} />}
      </View>
    </Pressable>
  );
}

function Step({ label, name, onPress }: { label: string; name: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={4}
      accessibilityRole="button"
      accessibilityLabel={name}
      style={({ pressed }) => [s.step, pressed ? { backgroundColor: C.border } : null]}
    >
      <Text style={s.stepText}>{label}</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  card: { backgroundColor: C.card, borderRadius: 14, overflow: 'hidden' },
  header: { height: 46, backgroundColor: C.navy, alignItems: 'center' },
  flames: { position: 'absolute', left: 0, top: 0 },
  hole: { width: 34, height: 10, borderRadius: 5, backgroundColor: C.bg, marginTop: 8 },
  bubble: {
    aspectRatio: 1.35,
    marginHorizontal: 10,
    marginTop: -10,
    borderRadius: 16,
    borderWidth: 3,
    borderColor: '#fff',
    backgroundColor: C.bubble,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  photo: { width: '100%', height: '100%' },
  badge: { position: 'absolute', left: 6, bottom: 6 },
  body: { flex: 1, paddingHorizontal: 12, paddingTop: 8, gap: 1 },
  name: { fontFamily: F.bold, fontSize: 17, lineHeight: 20, color: C.text },
  details: { fontFamily: F.body, fontSize: 13, color: C.muted },
  qty: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 10, minHeight: 60 },
  qtyText: { flex: 1, textAlign: 'center', fontFamily: F.display, fontSize: 22, color: C.text },
  step: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: C.bubble,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepText: { fontFamily: F.bold, fontSize: 22, lineHeight: 26, color: C.navy },
});
