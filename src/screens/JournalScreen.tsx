// src/screens/JournalScreen.tsx
import React, { useCallback, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Modal, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { JournalEntry } from '../data/types';
import { getJournalForProfile, saveJournalEntry } from '../data/storage';
import { generateId, getRelativeTime } from '../utils/helpers';
import { useTheme } from '../theme/ThemeContext';
import * as Haptics from 'expo-haptics';

const MOODS = [
  { value: 1, emoji: '😢', label: 'Terrible' },
  { value: 2, emoji: '😟', label: 'Bad' },
  { value: 3, emoji: '😐', label: 'Okay' },
  { value: 4, emoji: '🙂', label: 'Good' },
  { value: 5, emoji: '😄', label: 'Great' },
];

export default function JournalScreen({ route, navigation }: any) {
  const { colors } = useTheme();
  const { profileId } = route.params;
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [showEditor, setShowEditor] = useState(false);
  const [mood, setMood] = useState(3);
  const [content, setContent] = useState('');

  const load = useCallback(async () => {
    const data = await getJournalForProfile(profileId);
    setEntries(data);
  }, [profileId]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const handleSave = async () => {
    if (!content.trim()) return;
    const entry: JournalEntry = { id: generateId(), profileId, mood, content: content.trim(), timestamp: new Date().toISOString() };
    await saveJournalEntry(entry);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setContent(''); setMood(3); setShowEditor(false);
    await load();
  };

  const s = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.bgPrimary },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, paddingBottom: 12 },
    title: { fontSize: 26, fontWeight: '800', color: colors.textPrimary },
    newEntryBtn: { backgroundColor: colors.info, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 8 },
    newEntryBtnText: { color: colors.textPrimary, fontSize: 14, fontWeight: '600' },
    emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 40 },
    emptyEmoji: { fontSize: 64, marginBottom: 16 },
    emptyTitle: { fontSize: 22, fontWeight: '700', color: colors.textPrimary, marginBottom: 8 },
    emptyText: { fontSize: 15, color: colors.textSecondary, textAlign: 'center', lineHeight: 22 },
    entriesList: { padding: 20, paddingTop: 0 },
    entryCard: { backgroundColor: colors.bgCard, borderRadius: 14, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: colors.border },
    entryHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
    entryMood: { fontSize: 20 },
    entryMoodLabel: { fontSize: 14, fontWeight: '600', color: colors.textPrimary, flex: 1 },
    entryTime: { fontSize: 12, color: colors.textMuted },
    entryContent: { fontSize: 15, color: colors.textSecondary, lineHeight: 22, marginBottom: 8 },
    entryDate: { fontSize: 12, color: colors.textMuted },
    modalContainer: { flex: 1, backgroundColor: colors.bgPrimary },
    modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, paddingTop: 60, borderBottomWidth: 1, borderBottomColor: colors.border },
    modalCancel: { color: colors.textSecondary, fontSize: 16 },
    modalTitle: { color: colors.textPrimary, fontSize: 18, fontWeight: '700' },
    modalSave: { color: colors.accent, fontSize: 16, fontWeight: '700' },
    modalContent: { padding: 20 },
    label: { fontSize: 15, fontWeight: '600', color: colors.textSecondary, marginBottom: 10, marginTop: 16, textTransform: 'uppercase', letterSpacing: 0.5 },
    moodRow: { flexDirection: 'row', gap: 8 },
    moodBtn: { flex: 1, alignItems: 'center', padding: 10, borderRadius: 12, backgroundColor: colors.bgCard, borderWidth: 2, borderColor: colors.border },
    moodBtnSelected: { borderColor: colors.info, backgroundColor: colors.accentBg },
    moodEmoji: { fontSize: 24, marginBottom: 4 },
    moodLabel: { fontSize: 11, color: colors.textSecondary, fontWeight: '600' },
    moodLabelSelected: { color: colors.textPrimary },
    journalInput: { backgroundColor: colors.bgInput, borderRadius: 12, padding: 16, color: colors.textPrimary, fontSize: 16, minHeight: 200, borderWidth: 1, borderColor: colors.border, textAlignVertical: 'top' },
  });

  return (
    <View style={s.container}>
      <View style={s.header}>
        <Text style={s.title}>Journal</Text>
        <TouchableOpacity style={s.newEntryBtn} onPress={() => { setShowEditor(true); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); }}>
          <Text style={s.newEntryBtnText}>✏️ New Entry</Text>
        </TouchableOpacity>
      </View>
      {entries.length === 0 ? (
        <View style={s.emptyState}>
          <Text style={s.emptyEmoji}>📖</Text>
          <Text style={s.emptyTitle}>Start Writing</Text>
          <Text style={s.emptyText}>Journaling helps process emotions and track your mental state over time.</Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={s.entriesList}>
          {entries.map(entry => {
            const moodData = MOODS.find(m => m.value === entry.mood);
            return (
              <View key={entry.id} style={s.entryCard}>
                <View style={s.entryHeader}>
                  <Text style={s.entryMood}>{moodData?.emoji}</Text>
                  <Text style={s.entryMoodLabel}>{moodData?.label}</Text>
                  <Text style={s.entryTime}>{getRelativeTime(entry.timestamp)}</Text>
                </View>
                <Text style={s.entryContent}>{entry.content}</Text>
                <Text style={s.entryDate}>{new Date(entry.timestamp).toLocaleString()}</Text>
              </View>
            );
          })}
          <View style={{ height: 40 }} />
        </ScrollView>
      )}
      <Modal visible={showEditor} animationType="slide" presentationStyle="pageSheet">
        <KeyboardAvoidingView style={s.modalContainer} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View style={s.modalHeader}>
            <TouchableOpacity onPress={() => setShowEditor(false)}><Text style={s.modalCancel}>Cancel</Text></TouchableOpacity>
            <Text style={s.modalTitle}>New Entry</Text>
            <TouchableOpacity onPress={handleSave}><Text style={s.modalSave}>Save</Text></TouchableOpacity>
          </View>
          <ScrollView contentContainerStyle={s.modalContent} keyboardShouldPersistTaps="handled">
            <Text style={s.label}>How are you feeling?</Text>
            <View style={s.moodRow}>
              {MOODS.map(m => (
                <TouchableOpacity key={m.value} style={[s.moodBtn, mood === m.value && s.moodBtnSelected]} onPress={() => { setMood(m.value); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); }}>
                  <Text style={s.moodEmoji}>{m.emoji}</Text>
                  <Text style={[s.moodLabel, mood === m.value && s.moodLabelSelected]}>{m.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <Text style={s.label}>What's on your mind?</Text>
            <TextInput style={s.journalInput} placeholder="Write about your day, your struggles, your victories..." placeholderTextColor={colors.textMuted} value={content} onChangeText={setContent} multiline autoFocus textAlignVertical="top" />
          </ScrollView>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}
