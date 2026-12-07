import { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  TextInput,
  useColorScheme,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { loadNote, saveNote } from '@/lib/notes-storage';

const SAVE_DELAY_MS = 400;

const palettes = {
  light: { background: '#FFFFFF', text: '#1C1C1E', muted: '#6B7280' },
  dark: { background: '#0F1115', text: '#F2F2F7', muted: '#9CA3AF' },
};

export default function Index() {
  const colors = useColorScheme() === 'dark' ? palettes.dark : palettes.light;
  const insets = useSafeAreaInsets();

  const [text, setText] = useState('');
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    loadNote().then((stored) => {
      setText(stored);
      setLoaded(true);
    });
  }, []);

  useEffect(() => {
    if (!loaded) return;
    const timer = setTimeout(() => {
      saveNote(text).catch(() => {});
    }, SAVE_DELAY_MS);
    return () => clearTimeout(timer);
  }, [text, loaded]);

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={insets.top + 44}
    >
      <TextInput
        style={[styles.input, { color: colors.text, paddingBottom: Math.max(insets.bottom, 16) }]}
        value={text}
        onChangeText={setText}
        editable={loaded}
        multiline
        scrollEnabled
        placeholder="Start typing…"
        placeholderTextColor={colors.muted}
        textAlignVertical="top"
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  input: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 16,
    fontSize: 17,
    lineHeight: 24,
  },
});
