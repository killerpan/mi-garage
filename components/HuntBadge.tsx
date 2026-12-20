import { StyleSheet, Text, View } from 'react-native';
import type { TreasureHunt } from '../lib/db';
import { Icon } from './art';
import { C, F } from './ui';

export function HuntBadge({ hunt, long }: { hunt: TreasureHunt; long?: boolean }) {
  if (hunt === 'none') return null;
  const sth = hunt === 'sth';
  const full = sth ? 'Super Treasure Hunt' : 'Treasure Hunt';
  return (
    <View style={[s.badge, { backgroundColor: sth ? C.flame : C.asphalt }]} accessible accessibilityLabel={full}>
      <Icon name="flame" size={14} color={sth ? C.red : C.flame} />
      <Text style={[s.text, { color: sth ? C.navy : '#fff' }]}>{long ? full : sth ? 'STH' : 'TH'}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 4,
    borderRadius: 7,
    paddingHorizontal: 7,
    paddingVertical: 3,
  },
  text: { fontFamily: F.bold, fontSize: 13 },
});
