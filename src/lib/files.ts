import * as DocumentPicker from 'expo-document-picker';
import { Directory, File, Paths } from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';

function dir(name: string) {
  const d = new Directory(Paths.document, name);
  if (!d.exists) d.create({ intermediates: true, idempotent: true });
  return d;
}

function removeFile(uri: string | null | undefined) {
  if (!uri) return;
  try {
    const f = new File(uri);
    if (f.exists) f.delete();
  } catch {}
}

/** Let the person choose a photo, and keep a copy inside the app. Returns its address, or null. */
export async function pickPhoto(countdownId: string, old: string | null): Promise<string | null> {
  const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [3, 4], quality: 0.8 });
  if (res.canceled || !res.assets?.[0]) return null;
  const src = new File(res.assets[0].uri);
  const dest = new File(dir('photos'), `${countdownId}-${Date.now()}.jpg`);
  await src.copy(dest);
  removeFile(old);
  return dest.uri;
}

export const deletePhoto = removeFile;

/** Let the person choose a song file from their phone, and keep a copy for the alarm. */
export async function pickSong(old: string | null): Promise<{ uri: string; name: string } | null> {
  const res = await DocumentPicker.getDocumentAsync({ type: 'audio/*', copyToCacheDirectory: true, multiple: false });
  if (res.canceled || !res.assets?.[0]) return null;
  const a = res.assets[0];
  const ext = (a.name.split('.').pop() || 'mp3').toLowerCase().replace(/[^a-z0-9]/g, '');
  const dest = new File(dir('songs'), `song-${Date.now()}.${ext}`);
  await new File(a.uri).copy(dest);
  removeFile(old);
  return { uri: dest.uri, name: a.name.replace(/\.[^.]+$/, '') };
}
