import * as ImageManipulator from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import { supabase } from './supabase';

async function prepareImage(uri) {
  const result = await ImageManipulator.manipulateAsync(
    uri,
    [{ resize: { width: 1600 } }],
    { compress: 0.82, format: ImageManipulator.SaveFormat.JPEG },
  );
  return result.uri;
}

export async function pickImage() {
  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) {
    throw new Error('Autorisez l’accès aux photos pour choisir une image.');
  }
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: true,
    quality: 0.9,
  });
  return result.canceled ? null : prepareImage(result.assets[0].uri);
}

export async function captureImage(cameraType = 'back') {
  const permission = await ImagePicker.requestCameraPermissionsAsync();
  if (!permission.granted) {
    throw new Error('Autorisez l’accès à la caméra pour prendre une photo.');
  }
  const result = await ImagePicker.launchCameraAsync({
    allowsEditing: true,
    quality: 0.9,
    cameraType: cameraType === 'front' ? ImagePicker.CameraType.front : ImagePicker.CameraType.back,
  });
  return result.canceled ? null : prepareImage(result.assets[0].uri);
}

export async function uploadImage(uri, folder, userId) {
  const response = await fetch(uri);
  if (!response.ok) throw new Error('Impossible de lire la photo sélectionnée.');
  const blob = await response.blob();
  const path = `${folder}/${userId}/${Date.now()}.jpg`;
  const { error } = await supabase.storage
    .from('media')
    .upload(path, blob, { contentType: 'image/jpeg', upsert: false });
  if (error) throw error;
  const { data } = supabase.storage.from('media').getPublicUrl(path);
  return data.publicUrl;
}
