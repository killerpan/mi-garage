import React from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { Wheel } from './art';

// Azul de blíster, naranjo de pista y llamas.
export const C = {
  bg: '#0B2F8F',
  navy: '#071D5C',
  track: '#FF6A13',
  trackDark: '#B93F05',
  flame: '#FFC629',
  red: '#E3172B',
  asphalt: '#1B1F29',
  card: '#FFFFFF',
  bubble: '#DCE5F7',
  yes: '#12804A',
  no: '#D0142A',
  variant: '#FFC629',
  text: '#0B1533',
  muted: '#56607D',
  border: '#C3CEE8',
  onBg: '#FFFFFF',
  onBgMuted: '#BFCDF3',
};

// Cada peso es una familia propia: no combinar con fontWeight.
export const F = {
  display: 'RacingSansOne_400Regular',
  body: 'Barlow_500Medium',
  bold: 'Barlow_700Bold',
};

type BtnProps = {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline';
  disabled?: boolean;
  loading?: boolean;
  icon?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
};

const BTN = {
  primary: { bg: C.track, lip: C.trackDark, fg: C.navy },
  secondary: { bg: C.card, lip: '#9FB0DA', fg: C.navy },
  outline: { bg: 'transparent', lip: '#6F8BDB', fg: C.onBg },
};

export function Btn({ title, onPress, variant = 'primary', disabled, loading, icon, style }: BtnProps) {
  const v = BTN[variant];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: !!(disabled || loading), busy: !!loading }}
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        s.btn,
        { backgroundColor: v.bg, borderColor: v.lip, opacity: disabled ? 0.5 : 1 },
        variant === 'outline' ? s.outline : s.solid,
        pressed ? s.pressed : null,
        style,
      ]}
    >
      {loading ? (
        <Wheel size={32} spinning />
      ) : (
        <>
          {icon}
          <Text style={[s.btnText, { color: v.fg }]}>{title}</Text>
        </>
      )}
    </Pressable>
  );
}

// Franja de bandera a cuadros.
export function Checkers({ color = '#fff', size = 8 }: { color?: string; size?: number }) {
  return (
    <View style={{ height: size * 2, overflow: 'hidden' }} pointerEvents="none">
      {[0, 1].map((row) => (
        <View key={row} style={{ flexDirection: 'row', marginLeft: row ? size : 0 }}>
          {Array.from({ length: 60 }, (_, i) => (
            <View key={i} style={{ width: size, height: size, marginRight: size, flexShrink: 0, backgroundColor: color }} />
          ))}
        </View>
      ))}
    </View>
  );
}

// Pantalla de espera mientras se identifica la foto.
export function BusyOverlay({ text }: { text: string }) {
  return (
    <View style={s.overlay} accessibilityLiveRegion="polite">
      <Wheel size={112} spinning />
      <Text style={s.overlayText}>{text}</Text>
    </View>
  );
}

export function errorMessage(e: unknown) {
  return e instanceof Error ? e.message : String(e);
}

const s = StyleSheet.create({
  btn: {
    minHeight: 58,
    paddingHorizontal: 20,
    borderRadius: 14,
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  solid: { borderBottomWidth: 5 },
  outline: { borderWidth: 2 },
  pressed: { transform: [{ translateY: 2 }], opacity: 0.9 },
  btnText: { fontFamily: F.bold, fontSize: 18 },
  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(7,29,92,0.94)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 20,
  },
  overlayText: { fontFamily: F.display, color: '#fff', fontSize: 24 },
});
