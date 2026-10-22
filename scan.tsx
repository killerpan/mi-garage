import { useRef } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useRouter } from 'expo-router';
import { Btn, C } from '../components/ui';
import { setDraft } from '../lib/draft';

export default function Scan() {
  const router = useRouter();
  const [permission, requestPermission] = useCameraPermissions();
  const locked = useRef(false);

  if (!permission) return <View style={{ flex: 1, backgroundColor: '#000' }} />;

  if (!permission.granted) {
    return (
      <View style={s.permission}>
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
        <View style={s.frame} />
        <Pressable onPress={() => router.back()} style={s.close} accessibilityRole="button">
          <Text style={s.closeText}>Cancelar</Text>
        </Pressable>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  permission: { flex: 1, padding: 24, gap: 12, justifyContent: 'center', backgroundColor: C.bg },
  permissionText: { fontSize: 17, color: C.text, textAlign: 'center', marginBottom: 8 },
  overlay: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 24 },
  hint: { color: '#fff', fontSize: 17, fontWeight: '700' },
  frame: { width: '80%', height: 160, borderWidth: 4, borderColor: C.track, borderRadius: 12 },
  close: {
    position: 'absolute',
    bottom: 60,
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 12,
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  closeText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
