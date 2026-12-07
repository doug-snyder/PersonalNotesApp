import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'note:v1';

export async function loadNote(): Promise<string> {
  try {
    return (await AsyncStorage.getItem(STORAGE_KEY)) ?? '';
  } catch {
    return '';
  }
}

export async function saveNote(text: string): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, text);
}
