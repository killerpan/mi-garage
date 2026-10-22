import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import type { Car } from '../lib/db';
import { C } from './ui';

type Props = {
  car: Car;
  onInc?: () => void;
  onDec?: () => void;
  onLongPress?: () => void;
};

export function CarRow({ car, onInc, onDec, onLongPress }: Props) {
  const line1 = [car.series, car.year].filter(Boolean).join(', ');
  const line2 = [car.color, car.toy_code].filter(Boolean).join(', ');

  return (
    <Pressable onLongPress={onLongPress} style={s.row}>
      {car.photo ? (
        <Image source={{ uri: car.photo }} style={s.img} />
      ) : (
        <View style={[s.img, s.noImg]}>
          <Text style={s.noImgText}>Sin foto</Text>
        </View>
      )}

      <View style={s.body}>
        <View style={s.titleRow}>
          <Text style={s.name} numberOfLines={1}>
            {car.name}
          </Text>
          {car.treasure_hunt !== 'none' && (
            <Text style={[s.badge, car.treasure_hunt === 'sth' ? s.sth : null]}>
              {car.treasure_hunt === 'sth' ? 'STH' : 'TH'}
            </Text>
          )}
        </View>
        {!!line1 && <Text style={s.details}>{line1}</Text>}
        {!!line2 && <Text style={s.details}>{line2}</Text>}
      </View>

      <View style={s.qty}>
        {onInc && (
          <Pressable onPress={onInc} hitSlop={10} style={s.qbtn} accessibilityLabel="Sumar uno">
            <Text style={s.qbtnText}>+</Text>
          </Pressable>
        )}
        <Text style={s.qtyText}>×{car.quantity}</Text>
        {onDec && (
          <Pressable onPress={onDec} hitSlop={10} style={s.qbtn} accessibilityLabel="Restar uno">
            <Text style={s.qbtnText}>−</Text>
          </Pressable>
        )}
      </View>
    </Pressable>
  );
}

const s = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: C.card,
    padding: 10,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: C.track,
  },
  img: { width: 72, height: 72, borderRadius: 8, backgroundColor: C.bg },
  noImg: { alignItems: 'center', justifyContent: 'center' },
  noImgText: { color: C.muted, fontSize: 11 },
  body: { flex: 1, gap: 2 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  name: { fontSize: 16, fontWeight: '800', color: C.text, flexShrink: 1 },
  badge: {
    fontSize: 11,
    fontWeight: '900',
    color: '#fff',
    backgroundColor: C.navy,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    overflow: 'hidden',
  },
  sth: { backgroundColor: C.track },
  details: { fontSize: 13, color: C.muted },
  qty: { alignItems: 'center', gap: 4, minWidth: 40 },
  qtyText: { fontSize: 15, fontWeight: '800', color: C.text },
  qbtn: {
    width: 32,
    height: 28,
    borderRadius: 6,
    backgroundColor: C.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qbtnText: { fontSize: 18, fontWeight: '800', color: C.navy },
});
