import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, ViewStyle } from 'react-native';

// Paleta inspirada en la pista naranja y el azul de los blísteres.
export const C = {
  track: '#F26B1D',
  navy: '#12357A',
  asphalt: '#2B2F36',
  bg: '#EEF0F3',
  card: '#FFFFFF',
  yes: '#1E9E58',
  no: '#D7263D',
  variant: '#E8A317',
  text: '#16181D',
  muted: '#646B78',
  border: '#DADDE3',
};

type BtnProps = {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline';
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
};

export function Btn({ title, onPress, variant = 'primary', disabled, loading, style }: BtnProps) {
  const bg = variant === 'primary' ? C.track : variant === 'secondary' ? C.navy : 'transparent';
  const fg = variant === 'outline' ? C.navy : '#fff';
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        s.btn,
        { backgroundColor: bg, opacity: disabled ? 0.5 : pressed ? 0.85 : 1 },
        variant === 'outline' ? s.outline : null,
        style,
      ]}
    >
      {loading ? <ActivityIndicator color={fg} /> : <Text style={[s.btnText, { color: fg }]}>{title}</Text>}
    </Pressable>
  );
}

export function errorMessage(e: unknown) {
  return e instanceof Error ? e.message : String(e);
}

const s = StyleSheet.create({
  btn: {
    minHeight: 56,
    paddingHorizontal: 20,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  outline: { borderWidth: 2, borderColor: C.navy },
  btnText: { fontSize: 17, fontWeight: '800' },
});
