// src/screens/LogCravingScreen.tsx
import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  ScrollView, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { CravingEntry } from '../data/types';
import { saveCraving } from '../data/storage';
import { generateId } from '../utils/helpers';
import { useTheme } from '../theme/ThemeContext';
import * as Haptics from 'expo-haptics';

const COMMON_TRIGGERS = ['Stress', 'Social situation', 'Boredom', 'Seeing it', 'Emotional', 'Celebration', 'Habit', 'Peer pressure', 'Anxiety', 'Fatigue', 'Loneliness', 'Other'];

export default function LogCravingScreen({ route, navigation }: any) {
  const { colors } = useTheme();
  const { profileId } = route.params;
  const [intensity, setIntensity] = useState(5);
  const [trigger, setTrigger] = useState('');
  const [notes, setNotes] = useState('');
  const [resisted, setResisted] = useState<boolean | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (resisted === null) { Alert.alert('Missing Info', 'Please indicate whether you resisted the craving.'); return; }
    setSaving(true);
    const entry: CravingEntry = { id: generateId(), profileId, intensity, trigger: trigger.trim(), notes: notes.trim(), timestamp: new Date().toISOString(), resisted };
    await saveCraving(entry);
    Haptics.notificationAsync(resisted ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Warning);
    setSaving(false);
    navigation.goBack();
  };

  const s = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.bgPrimary },
    scrollContent: { padding: 20 },
    screenTitle: { fontSize: 26, fontWeight: '800', color: colors.textPrimary, marginTop: 10 },
    screenSubtitle: { fontSize: 14, color: colors.textSecondary, marginBottom: 24, lineHeight: 20 },
    label: { fontSize: 15, fontWeight: '600', color: colors.textSecondary, marginBottom: 10, marginTop: 16, textTransform: 'uppercase', letterSpacing: 0.5 },
    intensityContainer: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    intensityLabel: { fontSize: 12, color: colors.textMuted },
    intensityBar: { flex: 1, flexDirection: 'row', gap: 4, justifyContent: 'space-between' },
    intensityDot: { width: 28, height: 28, borderRadius: 14, backgroundColor: colors.bgCard, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.border },
    intensityDotActive: { borderColor: 'transparent' },
    intensityDotText: { fontSize: 11, color: colors.textMuted, fontWeight: '600' },
    intensityDotTextActive: { color: colors.textPrimary },
    triggerGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 8 },
    triggerChip: { backgroundColor: colors.bgCard, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8, borderWidth: 1, borderColor: colors.border },
    triggerChipSelected: { backgroundColor: colors.accent, borderColor: colors.accent },
    triggerChipText: { color: colors.textSecondary, fontSize: 13, fontWeight: '600' },
    triggerChipTextSelected: { color: colors.bgPrimary },
    input: { backgroundColor: colors.bgInput, borderRadius: 12, padding: 14, color: colors.textPrimary, fontSize: 16, borderWidth: 1, borderColor: colors.border, marginBottom: 8 },
    textArea: { minHeight: 100 },
    resistedRow: { flexDirection: 'row', gap: 12 },
    resistedBtn: { flex: 1, borderRadius: 14, padding: 16, alignItems: 'center', borderWidth: 2 },
    resistedYes: { borderColor: colors.border, backgroundColor: colors.bgCard },
    resistedYesSelected: { borderColor: colors.success, backgroundColor: colors.accentBg },
    resistedNo: { borderColor: colors.border, backgroundColor: colors.bgCard },
    resistedNoSelected: { borderColor: colors.danger, backgroundColor: '#351a1f' },
    resistedBtnText: { color: colors.textPrimary, fontSize: 16, fontWeight: '700' },
    resistedBtnSub: { color: colors.textSecondary, fontSize: 12, marginTop: 4 },
    saveButton: { backgroundColor: colors.accent, borderRadius: 14, padding: 16, alignItems: 'center', marginTop: 24 },
    saveButtonDisabled: { opacity: 0.5 },
    saveButtonText: { color: colors.bgPrimary, fontSize: 17, fontWeight: '700' },
  });

  return (
    <KeyboardAvoidingView style={s.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={s.scrollContent} keyboardShouldPersistTaps="handled">
        <Text style={s.screenTitle}>Log a Craving</Text>
        <Text style={s.screenSubtitle}>Recording cravings helps you understand patterns and build awareness.</Text>
        <Text style={s.label}>Intensity Level: {intensity}/10</Text>
        <View style={s.intensityContainer}>
          <Text style={s.intensityLabel}>Mild</Text>
          <View style={s.intensityBar}>
            {Array.from({ length: 10 }, (_, i) => i + 1).map(level => (
              <TouchableOpacity key={level} style={[s.intensityDot, intensity >= level && s.intensityDotActive, level <= 3 && intensity >= level && { backgroundColor: colors.success }, level > 3 && level <= 6 && intensity >= level && { backgroundColor: colors.warning }, level > 6 && intensity >= level && { backgroundColor: colors.danger }]} onPress={() => { setIntensity(level); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); }}>
                <Text style={[s.intensityDotText, intensity >= level && s.intensityDotTextActive]}>{level}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <Text style={s.intensityLabel}>Intense</Text>
        </View>
        <Text style={s.label}>What triggered it?</Text>
        <View style={s.triggerGrid}>
          {COMMON_TRIGGERS.map(t => (
            <TouchableOpacity key={t} style={[s.triggerChip, trigger === t && s.triggerChipSelected]} onPress={() => { setTrigger(t); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); }}>
              <Text style={[s.triggerChipText, trigger === t && s.triggerChipTextSelected]}>{t}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <TextInput style={s.input} placeholder="Or describe your own trigger..." placeholderTextColor={colors.textMuted} value={trigger} onChangeText={setTrigger} />
        <Text style={s.label}>Notes (Optional)</Text>
        <TextInput style={[s.input, s.textArea]} placeholder="What were you feeling? What did you do?" placeholderTextColor={colors.textMuted} value={notes} onChangeText={setNotes} multiline numberOfLines={4} textAlignVertical="top" />
        <Text style={s.label}>Did you resist the craving?</Text>
        <View style={s.resistedRow}>
          <TouchableOpacity style={[s.resistedBtn, s.resistedYes, resisted === true && s.resistedYesSelected]} onPress={() => { setResisted(true); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); }}>
            <Text style={s.resistedBtnText}>Yes! 💪</Text>
            <Text style={s.resistedBtnSub}>I pushed through</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[s.resistedBtn, s.resistedNo, resisted === false && s.resistedNoSelected]} onPress={() => { setResisted(false); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); }}>
            <Text style={s.resistedBtnText}>Not this time</Text>
            <Text style={s.resistedBtnSub}>And that's okay</Text>
          </TouchableOpacity>
        </View>
        <TouchableOpacity style={[s.saveButton, saving && s.saveButtonDisabled]} onPress={handleSave} disabled={saving}>
          <Text style={s.saveButtonText}>{saving ? 'Saving...' : 'Log Craving'}</Text>
        </TouchableOpacity>
        <View style={{ height: 40 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
