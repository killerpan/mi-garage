import { useEffect, useRef } from 'react';
import { AccessibilityInfo, Animated, Easing } from 'react-native';
import Svg, { Circle, Defs, G, Line, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

// Ilustraciones propias de la app. Los colores van fijos porque son parte del dibujo.

const RED = '#E3172B';
const ORANGE = '#FF6A13';
const YELLOW = '#FFC629';

const PAINT: Record<string, string> = {
  rojo: '#E3172B', roja: '#E3172B', azul: '#1F6BFF', celeste: '#5CC3F2', turquesa: '#14B8B0',
  verde: '#1FA652', amarillo: '#FFC629', amarilla: '#FFC629', naranja: '#FF6A13', naranjo: '#FF6A13',
  morado: '#7B35C9', morada: '#7B35C9', violeta: '#7B35C9', rosado: '#F56BA8', rosa: '#F56BA8',
  negro: '#2A2E39', negra: '#2A2E39', blanco: '#F7F8FB', blanca: '#F7F8FB', gris: '#8C94A6',
  plateado: '#B4BCCB', plata: '#B4BCCB', dorado: '#CFA032', dorada: '#CFA032', cafe: '#7A4A2B', marron: '#7A4A2B',
};

// "azul metálico" -> azul. Si no se reconoce, queda en gris azulado.
export function paintFor(color?: string | null) {
  const word = (color ?? '').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/\s+/)[0];
  return PAINT[word] ?? '#8FA3D1';
}

// Rueda con la línea roja de los modelos clásicos.
function WheelArt({ cx, cy, r }: { cx: number; cy: number; r: number }) {
  return (
    <G>
      <Circle cx={cx} cy={cy} r={r} fill="#12151D" />
      <Circle cx={cx} cy={cy} r={r * 0.78} fill="none" stroke={RED} strokeWidth={r * 0.1} />
      <Circle cx={cx} cy={cy} r={r * 0.6} fill="#D5DBE7" />
      {[0, 72, 144, 216, 288].map((a) => (
        <Path
          key={a}
          d={`M${cx - r * 0.1} ${cy - r * 0.18} L${cx - r * 0.2} ${cy - r * 0.5} L${cx + r * 0.2} ${cy - r * 0.5} L${cx + r * 0.1} ${cy - r * 0.18} Z`}
          fill="#39404F"
          transform={`rotate(${a} ${cx} ${cy})`}
        />
      ))}
      <Circle cx={cx} cy={cy} r={r * 0.14} fill="#39404F" />
    </G>
  );
}

export function Wheel({ size, spinning }: { size: number; spinning?: boolean }) {
  const turn = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!spinning) return;
    const loop = Animated.loop(
      Animated.timing(turn, { toValue: 1, duration: 800, easing: Easing.linear, useNativeDriver: true })
    );
    loop.start();
    return () => loop.stop();
  }, [spinning, turn]);
  const rotate = turn.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  return (
    <Animated.View style={{ width: size, height: size, transform: [{ rotate }] }}>
      <Svg width={size} height={size} viewBox="0 0 100 100">
        <WheelArt cx={50} cy={50} r={49} />
      </Svg>
    </Animated.View>
  );
}

// Muscle car de perfil, mirando a la derecha. Proporción 200 x 64.
export function CarArt({ width, color = RED, stripe = true }: { width: number; color?: string; stripe?: boolean }) {
  return (
    <Svg width={width} height={width * 0.32} viewBox="0 0 200 64">
      <Path
        d="M5 25 L10 21 L44 22 C56 12 68 6 88 6 C106 6 116 11 130 22 L178 26 C190 28 196 33 196 41 L195 49 L10 50 C5 48 4 44 5 38 Z"
        fill={color}
      />
      <Path d="M55 22 C64 14 72 11 85 11 L85 23 Z" fill="#15203F" />
      <Path d="M90 11 C103 11 111 15 120 23 L90 23 Z" fill="#15203F" />
      {stripe && <Path d="M8 34 L150 34 L190 39 L8 39 Z" fill="#fff" opacity={0.85} />}
      <Path d="M189 31 L195 36 L188 36 Z" fill={YELLOW} />
      <Rect x={4} y={27} width={5} height={7} rx={1} fill="#8E0B19" />
      <Path d="M62 51 L136 51 L136 47 L62 47 Z" fill="#12151D" opacity={0.55} />
      <WheelArt cx={43} cy={48} r={15} />
      <WheelArt cx={158} cy={49} r={13.5} />
    </Svg>
  );
}

type Lick = [tipX: number, tipY: number, notchX: number, notchY: number];

// Lenguas de fuego que nacen a la derecha y se estiran hacia la izquierda.
function flamePath(top: number, bottom: number, licks: Lick[]) {
  let d = `M300 ${top}`;
  let x = 300;
  let y = top;
  for (const [tx, ty, nx, ny] of licks) {
    const reach = x - tx;
    d += ` C${x - reach * 0.4} ${y - 5} ${tx + reach * 0.35} ${ty + 9} ${tx} ${ty}`;
    d += ` C${tx + (nx - tx) * 0.3} ${ty + 13} ${nx - 22} ${ny - 9} ${nx} ${ny - 4}`;
    d += ` C${nx + 8} ${ny - 2} ${nx + 8} ${ny + 3} ${nx} ${ny + 3}`;
    x = nx;
    y = ny + 3;
  }
  return `${d} C${x + 30} ${bottom} 270 ${bottom} 300 ${bottom} Z`;
}

const OUTER = flamePath(4, 88, [[96, 6, 196, 28], [6, 30, 150, 48], [56, 56, 184, 68], [120, 82, 226, 84]]);
const MIDDLE = flamePath(16, 82, [[150, 17, 222, 33], [66, 37, 190, 50], [112, 58, 216, 68], [168, 77, 244, 78]]);
const INNER = flamePath(28, 74, [[198, 28, 246, 39], [130, 43, 222, 52], [168, 60, 244, 66]]);

export function Flames({ width, height }: { width: number; height: number }) {
  return (
    <Svg width={width} height={height} viewBox="0 0 300 92" preserveAspectRatio="none">
      <Path d={OUTER} fill={RED} />
      <Path d={MIDDLE} fill={ORANGE} />
      <Path d={INNER} fill={YELLOW} />
    </Svg>
  );
}

// Auto que entra por la pista naranja dejando llamas.
export function TrackScene({ width }: { width: number }) {
  const x = useRef(new Animated.Value(-1)).current;
  const carW = Math.min(width * 0.52, 230);
  const carH = carW * 0.32;
  const stop = width - carW - 18;

  useEffect(() => {
    let alive = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .catch(() => false)
      .then((reduce) => {
        if (!alive) return;
        if (reduce) x.setValue(0);
        else {
          Animated.timing(x, {
            toValue: 0,
            duration: 900,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }).start();
        }
      });
    return () => {
      alive = false;
      x.stopAnimation();
    };
  }, [x]);

  const translateX = x.interpolate({ inputRange: [-1, 0], outputRange: [-width, 0] });
  const flameW = stop + carW * 0.12;

  return (
    <Animated.View style={{ width, height: carH + 34, overflow: 'hidden' }} accessible={false}>
      <Animated.View style={{ position: 'absolute', left: 0, bottom: 22, width, height: carH + 8, transform: [{ translateX }] }}>
        <Animated.View style={{ position: 'absolute', left: 0, bottom: 2 }}>
          <Flames width={flameW} height={carH * 0.64} />
        </Animated.View>
        <Animated.View style={{ position: 'absolute', left: stop, bottom: 0 }}>
          <CarArt width={carW} />
        </Animated.View>
      </Animated.View>
      <Svg width={width} height={26} style={{ position: 'absolute', bottom: 0 }}>
        <Defs>
          <LinearGradient id="track" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#FF8A3D" />
            <Stop offset="0.35" stopColor={ORANGE} />
            <Stop offset="1" stopColor="#C94A08" />
          </LinearGradient>
        </Defs>
        <Rect x={0} y={4} width={width} height={22} fill="url(#track)" />
        <Rect x={0} y={4} width={width} height={3} fill="#FFB27A" />
        <Rect x={0} y={17} width={width} height={2} fill="#9E3604" />
      </Svg>
    </Animated.View>
  );
}

export type IconName = 'barcode' | 'camera' | 'photos' | 'plus' | 'flame';

export function Icon({ name, size = 26, color }: { name: IconName; size?: number; color: string }) {
  const line = { stroke: color, strokeWidth: 2.2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none' };
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {name === 'barcode' &&
        [[3, 2.4], [7, 1.2], [10, 2.4], [14, 1.2], [17, 1.2], [20.5, 2.4]].map(([x, w]) => (
          <Line key={x} x1={x} x2={x} y1={5} y2={19} stroke={color} strokeWidth={w} />
        ))}
      {name === 'camera' && (
        <>
          <Path d="M3 8 H7 L9 5 H15 L17 8 H21 V19 H3 Z" {...line} />
          <Circle cx={12} cy={13} r={3.4} {...line} />
        </>
      )}
      {name === 'photos' && (
        <>
          <Path d="M3 5 H21 V19 H3 Z" {...line} />
          <Path d="M3 16 L9 11 L13 15 L16 12.5 L21 17" {...line} />
        </>
      )}
      {name === 'plus' && <Path d="M12 5 V19 M5 12 H19" {...line} />}
      {name === 'flame' && (
        <Path d="M13 2 C14 7 19 9 19 15 C19 19 16 22 12 22 C8 22 5 19 5 15 C5 12 7 10 8 8 C9 10 10 11 11 11 C12 8 11 5 13 2 Z" fill={color} />
      )}
    </Svg>
  );
}
