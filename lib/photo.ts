import * as ImagePicker from 'expo-image-picker';
import { manipulateAsync, SaveFormat } from 'expo-image-manipulator';

export type Photo = {
  base64: string; // ~1000 px, se envía a la IA y no se guarda
  thumb: string; // ~320 px como data URI, se guarda en la base local
};

export async function pickPhoto(source: 'camera' | 'library'): Promise<Photo | null> {
  const perm =
    source === 'camera'
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!perm.granted) {
    throw new Error('Sin permiso de cámara o fotos. Actívalo en los ajustes del teléfono.');
  }

  const opts: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 1 };
  const result =
    source === 'camera'
      ? await ImagePicker.launchCameraAsync(opts)
      : await ImagePicker.launchImageLibraryAsync(opts);
  if (result.canceled || !result.assets?.length) return null;

  const uri = result.assets[0].uri;
  const big = await manipulateAsync(uri, [{ resize: { width: 1000 } }], {
    compress: 0.7,
    format: SaveFormat.JPEG,
    base64: true,
  });
  const small = await manipulateAsync(uri, [{ resize: { width: 320 } }], {
    compress: 0.6,
    format: SaveFormat.JPEG,
    base64: true,
  });

  return { base64: big.base64 ?? '', thumb: `data:image/jpeg;base64,${small.base64 ?? ''}` };
}
