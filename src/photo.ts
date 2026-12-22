import { Image } from 'react-native';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { Directory, File, Paths } from 'expo-file-system';
import { copyAsync, moveAsync } from 'expo-file-system/legacy';
import * as Picker from 'expo-image-picker';

const dimensions = new Map<string, { width: number; height: number }>();
const staging = new Directory(Paths.cache, 'askora-session');
export function removePhoto(uri?: string) {
  if (!uri || !uri.startsWith(staging.uri.replace(/\/$/, '') + '/')) return;
  try {
    dimensions.delete(uri);
    const file = new File(uri);
    if (file.exists) file.delete();
  } catch { /* Retry when the session closes. */ }
}
export function clearPhotos() {
  try {
    dimensions.clear();
    if (staging.exists) staging.delete();
  } catch { /* Retry at the next launch. */ }
}

export async function pickPhoto(camera: boolean, crop = true) {
  if (camera) {
    const permission = await Picker.requestCameraPermissionsAsync();
    if (!permission.granted) throw new Error('Galeriden seçebilir veya kamera iznini ayarlardan açabilirsiniz.');
  }
  const options: Picker.ImagePickerOptions = { mediaTypes: ['images'], allowsEditing: crop, quality: 0.85, exif: false };
  const result = await (camera ? Picker.launchCameraAsync(options) : Picker.launchImageLibraryAsync(options));
  if (result.canceled) return;
  const source = new File(result.assets[0].uri);
  staging.create({ idempotent: true, intermediates: true });
  const destination = new File(staging, Date.now() + '-' + source.name);
  const transfer = source.uri.startsWith(Paths.cache.uri) && source.uri.includes('/ImagePicker/') ? moveAsync : copyAsync;
  await transfer({ from: source.uri, to: destination.uri });
  const { width, height } = result.assets[0];
  if (width > 0 && height > 0) dimensions.set(destination.uri, { width, height });
  return destination.uri;
}

export async function encodePhoto(uri: string, region?: import('./services').Region, preview = false) {
  const context = ImageManipulator.manipulate(uri);
  if (region?.rotation) context.rotate(region.rotation);
  if (!region) {
    const { width, height } = dimensions.get(uri) ?? await Image.getSize(uri);
    const limit = preview ? 1440 : 2048;
    if (Math.max(width, height) > limit) context.resize(width > height ? { width: limit } : { height: limit });
  } else {
    const source = await context.renderAsync();
    const [x, y, w, h] = region.bbox;
    const originX = Math.floor(source.width * x);
    const originY = Math.floor(source.height * y);
    const width = Math.min(source.width, Math.ceil(source.width * (x+w))) - originX;
    const height = Math.min(source.height, Math.ceil(source.height * (y+h))) - originY;
    if (!width || !height) throw new Error('Fotoğraf sınırlarını kontrol edin.');
    const crop = ImageManipulator.manipulate(source);
    crop.crop({ originX, originY, width, height });
    if (Math.max(width, height) > 2048) crop.resize(width > height ? { width: 2048 } : { height: 2048 });
    return jpegData(await crop.renderAsync(), 0.85);
  }
  return jpegData(await context.renderAsync(), preview ? 0.76 : 0.85);

  async function jpegData(image: Awaited<ReturnType<typeof context.renderAsync>>, compress: number) {
    const file = await image.saveAsync({ format: SaveFormat.JPEG, compress, base64: true });
    try {
      if (!file.base64 || file.base64.length > 5_999_970) throw new Error('Fotoğrafı kırpıp tekrar deneyin.');
      return 'data:image/jpeg;base64,' + file.base64;
    } finally { new File(file.uri).delete(); }
  }
}
