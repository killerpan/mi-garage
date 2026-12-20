import { useRef } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useRouter } from 'expo-router';
import { Wheel } from '../components/art';
import { Btn, C, F } from '../components/ui';
import { setDraft } from '../lib/draft';

export default function Scan() {
  const router = useRouter();
  const [permission, requestPermission] = useCameraPermissions();
  const locked = useRef(false);

  if (!permission) return <View style={{ flex: 1, backgroundColor: '#000' }} />;

  if (!permission.granted) {
    return (
      <View style={s.permission}>
        <View style={{ alignItems: 'center', marginBottom: 12 }}>
          <Wheel size={96} />
        </View>
        <Text style={s.permissionText}>Para escanear códigos necesito acceso a la cámara.</Text>
        <Btn title="Dar acceso a la cámara" onPress={requestPermission} />
        <Btn title="Volver" variant="outline" onPress={() => router.back()} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#000' }}>
      <CameraView
        style={StyleSheet.absoluteFill}
        facing="back"
        barcodeScannerSettings={{ barcodeTypes: ['upc_a', 'upc_e', 'ean13', 'ean8'] }}
        onBarcodeScanned={({ data }) => {
          if (locked.current) return;
          locked.current = true;
          setDraft({ barcode: data });
          router.replace('/result');
        }}
      />
      <View style={s.overlay} pointerEvents="box-none">
        <Text style={s.hint}>Apunta al código de barras del blíster</Text>
        <View style={s.frame}>
          <View style={s.beam} />
        </View>
        <Pressable onPress={() => router.back()} style={s.close} accessibilityRole="button">
          <Text style={s.closeText}>Cancelar</Text>
        </Pressable>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  permission: { flex: 1, padding: 24, gap: 12, justifyContent: 'center', backgroundColor: C.bg },
  permissionText: { fontFamily: F.bold, fontSize: 19, color: C.onBg, textAlign: 'center', marginBottom: 8 },
  overlay: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 24 },
  hint: {
    fontFamily: F.bold,
    color: '#fff',
    fontSize: 17,
    backgroundColor: C.navy,
    borderRadius: 10,
    overflow: 'hidden',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  frame: {
    width: '84%',
    height: 180,
    borderWidth: 7,
    borderColor: C.track,
    borderRadius: 20,
    justifyContent: 'center',
  },
  beam: { height: 3, marginHorizontal: 14, borderRadius: 2, backgroundColor: C.red },
  close: {
    position: 'absolute',
    bottom: 60,
    paddingVertical: 16,
    paddingHorizontal: 36,
    borderRadius: 14,
    backgroundColor: C.navy,
  },
  closeText: { fontFamily: F.bold, color: '#fff', fontSize: 17 },
});
