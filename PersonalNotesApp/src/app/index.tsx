import { useEffect, useState } from 'react';
import {
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  useColorScheme,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { loadNotes, newId, saveNotes, type Note } from '@/lib/notes-storage';

const palettes = {
  light: {
    background: '#F4F5F7',
    card: '#FFFFFF',
    text: '#1C1C1E',
    muted: '#6B7280',
    border: '#E2E4E8',
    input: '#FFFFFF',
    accent: '#208AEF',
    danger: '#D93025',
  },
  dark: {
    background: '#0F1115',
    card: '#1B1E24',
    text: '#F2F2F7',
    muted: '#9CA3AF',
    border: '#2C3038',
    input: '#1B1E24',
    accent: '#4AA3F5',
    danger: '#FF6B5E',
  },
};

type Palette = (typeof palettes)['light'];

function formatDate(ms: number): string {
  const date = new Date(ms);
  const sameDay = date.toDateString() === new Date().toDateString();
  return sameDay
    ? date.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
    : date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

function confirmDelete(onConfirm: () => void) {
  if (Platform.OS === 'web') {
    if (window.confirm('Delete this note?')) onConfirm();
    return;
  }
  Alert.alert('Delete note', 'Delete this note?', [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Delete', style: 'destructive', onPress: onConfirm },
  ]);
}

export default function Index() {
  const scheme = useColorScheme();
  const colors = scheme === 'dark' ? palettes.dark : palettes.light;
  const styles = makeStyles(colors);
  const insets = useSafeAreaInsets();

  const [notes, setNotes] = useState<Note[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [draft, setDraft] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [query, setQuery] = useState('');

  useEffect(() => {
    loadNotes().then((stored) => {
      setNotes(stored);
      setLoaded(true);
    });
  }, []);

  useEffect(() => {
    if (loaded) saveNotes(notes).catch(() => {});
  }, [notes, loaded]);

  const trimmedQuery = query.trim().toLowerCase();
  const visibleNotes = notes
    .filter((n) => !trimmedQuery || n.text.toLowerCase().includes(trimmedQuery))
    .sort((a, b) => b.updatedAt - a.updatedAt);

  function submit() {
    const text = draft.trim();
    if (!text) return;
    const now = Date.now();
    if (editingId) {
      setNotes((prev) =>
        prev.map((n) => (n.id === editingId ? { ...n, text, updatedAt: now } : n)),
      );
    } else {
      setNotes((prev) => [...prev, { id: newId(), text, createdAt: now, updatedAt: now }]);
    }
    setDraft('');
    setEditingId(null);
  }

  function startEditing(note: Note) {
    setEditingId(note.id);
    setDraft(note.text);
  }

  function cancelEditing() {
    setEditingId(null);
    setDraft('');
  }

  function deleteNote(id: string) {
    confirmDelete(() => {
      setNotes((prev) => prev.filter((n) => n.id !== id));
      if (editingId === id) cancelEditing();
    });
  }

  const canSubmit = draft.trim().length > 0;

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={insets.top + 44}
    >
      <TextInput
        style={[styles.input, styles.search]}
        placeholder="Search notes"
        placeholderTextColor={colors.muted}
        value={query}
        onChangeText={setQuery}
        clearButtonMode="while-editing"
        autoCorrect={false}
      />

      <FlatList
        style={styles.list}
        contentContainerStyle={styles.listContent}
        data={visibleNotes}
        keyExtractor={(item) => item.id}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={
          loaded ? (
            <Text style={styles.empty}>
              {notes.length === 0 ? 'No notes yet. Write one below.' : 'No matching notes.'}
            </Text>
          ) : null
        }
        renderItem={({ item }) => (
          <Pressable
            onPress={() => startEditing(item)}
            style={({ pressed }) => [
              styles.card,
              item.id === editingId && styles.cardEditing,
              pressed && styles.cardPressed,
            ]}
          >
            <View style={styles.cardBody}>
              <Text style={styles.cardText} numberOfLines={4}>
                {item.text}
              </Text>
              <Text style={styles.cardDate}>{formatDate(item.updatedAt)}</Text>
            </View>
            <Pressable
              onPress={() => deleteNote(item.id)}
              hitSlop={10}
              accessibilityLabel="Delete note"
              style={styles.deleteButton}
            >
              <Text style={styles.deleteText}>✕</Text>
            </Pressable>
          </Pressable>
        )}
      />

      <View style={[styles.composer, { paddingBottom: Math.max(insets.bottom, 12) }]}>
        {editingId && <Text style={styles.editingLabel}>Editing note</Text>}
        <TextInput
          style={[styles.input, styles.composerInput]}
          placeholder="Write a note…"
          placeholderTextColor={colors.muted}
          value={draft}
          onChangeText={setDraft}
          multiline
        />
        <View style={styles.composerActions}>
          {editingId && (
            <Pressable onPress={cancelEditing} style={[styles.button, styles.secondaryButton]}>
              <Text style={styles.secondaryButtonText}>Cancel</Text>
            </Pressable>
          )}
          <Pressable
            onPress={submit}
            disabled={!canSubmit}
            style={[styles.button, styles.primaryButton, !canSubmit && styles.buttonDisabled]}
          >
            <Text style={styles.primaryButtonText}>{editingId ? 'Save' : 'Add'}</Text>
          </Pressable>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

function makeStyles(c: Palette) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: c.background },
    input: {
      backgroundColor: c.input,
      color: c.text,
      borderColor: c.border,
      borderWidth: 1,
      borderRadius: 10,
      paddingHorizontal: 12,
      paddingVertical: 10,
      fontSize: 16,
    },
    search: { margin: 12, marginBottom: 4 },
    list: { flex: 1 },
    listContent: { padding: 12, gap: 10, flexGrow: 1 },
    empty: { color: c.muted, textAlign: 'center', marginTop: 40, fontSize: 15 },
    card: {
      flexDirection: 'row',
      backgroundColor: c.card,
      borderColor: c.border,
      borderWidth: 1,
      borderRadius: 12,
      padding: 14,
    },
    cardEditing: { borderColor: c.accent, borderWidth: 2, padding: 13 },
    cardPressed: { opacity: 0.7 },
    cardBody: { flex: 1, gap: 6 },
    cardText: { color: c.text, fontSize: 16, lineHeight: 22 },
    cardDate: { color: c.muted, fontSize: 12 },
    deleteButton: { paddingLeft: 12, justifyContent: 'flex-start' },
    deleteText: { color: c.danger, fontSize: 16 },
    composer: {
      borderTopColor: c.border,
      borderTopWidth: 1,
      backgroundColor: c.background,
      paddingHorizontal: 12,
      paddingTop: 12,
      gap: 8,
    },
    editingLabel: { color: c.accent, fontSize: 13, fontWeight: '600' },
    composerInput: { minHeight: 60, maxHeight: 160, textAlignVertical: 'top' },
    composerActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 8 },
    button: { borderRadius: 10, paddingHorizontal: 18, paddingVertical: 10 },
    primaryButton: { backgroundColor: c.accent },
    primaryButtonText: { color: '#FFFFFF', fontWeight: '600', fontSize: 15 },
    secondaryButton: { borderColor: c.border, borderWidth: 1 },
    secondaryButtonText: { color: c.text, fontWeight: '600', fontSize: 15 },
    buttonDisabled: { opacity: 0.4 },
  });
}
