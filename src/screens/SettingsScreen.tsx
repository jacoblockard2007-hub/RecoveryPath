// src/screens/SettingsScreen.tsx
import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Linking, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getProfiles, deleteProfile } from '../data/storage';
import { RecoveryProfile } from '../data/types';
import { exportProfileToCSV, exportAllDataToCSV } from '../services/export';
import { useTheme } from '../theme/ThemeContext';
import * as Haptics from 'expo-haptics';

export default function SettingsScreen({ navigation }: any) {
  const { colors, isDark, toggleTheme } = useTheme();
  const [profiles, setProfiles] = useState<RecoveryProfile[]>([]);

  useFocusEffect(useCallback(() => {
    (async () => { setProfiles(await getProfiles()); })();
  }, []));

  const handleDelete = (profile: RecoveryProfile) => {
    Alert.alert(`Delete "${profile.name}"?`, 'This will permanently delete this profile and all its data.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
        await deleteProfile(profile.id);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        setProfiles(await getProfiles());
      }},
    ]);
  };

  const s = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.bgPrimary },
    scrollContent: { padding: 20 },
    screenTitle: { fontSize: 26, fontWeight: '800', color: colors.textPrimary, marginTop: 10, marginBottom: 24 },
    sectionTitle: { fontSize: 16, fontWeight: '700', color: colors.textSecondary, marginBottom: 12, marginTop: 16, textTransform: 'uppercase', letterSpacing: 0.5 },
    emptyCard: { backgroundColor: colors.bgCard, borderRadius: 12, padding: 20, alignItems: 'center', borderWidth: 1, borderColor: colors.border },
    emptyText: { color: colors.textSecondary, fontSize: 14 },
    profileRow: { backgroundColor: colors.bgCard, borderRadius: 12, padding: 14, marginBottom: 8, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderWidth: 1, borderColor: colors.border },
    profileRowInfo: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
    profileRowIcon: { fontSize: 28 },
    profileRowName: { fontSize: 16, fontWeight: '600', color: colors.textPrimary },
    profileRowMeta: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
    profileRowActions: { flexDirection: 'row', gap: 8 },
    editProfileBtn: { backgroundColor: colors.info, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 6 },
    editProfileBtnText: { color: colors.textPrimary, fontSize: 13, fontWeight: '600' },
    deleteProfileBtn: { backgroundColor: colors.danger, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 6 },
    deleteProfileBtnText: { color: colors.textPrimary, fontSize: 13, fontWeight: '600' },
    createProfileBtn: { backgroundColor: colors.bgCard, borderRadius: 12, padding: 16, alignItems: 'center', marginTop: 8, borderWidth: 2, borderColor: colors.accent, borderStyle: 'dashed' },
    createProfileBtnText: { color: colors.accent, fontSize: 15, fontWeight: '600' },
    // Theme toggle
    themeCard: { backgroundColor: colors.bgCard, borderRadius: 14, padding: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderWidth: 1, borderColor: colors.border },
    themeInfo: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    themeEmoji: { fontSize: 28 },
    themeLabel: { fontSize: 16, fontWeight: '600', color: colors.textPrimary },
    themeSub: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
    themeToggle: { width: 52, height: 30, borderRadius: 15, justifyContent: 'center', paddingHorizontal: 2 },
    themeToggleOn: { backgroundColor: colors.accent },
    themeToggleOff: { backgroundColor: colors.border },
    themeToggleKnob: { width: 26, height: 26, borderRadius: 13, backgroundColor: colors.textPrimary },
    // Export
    exportDesc: { fontSize: 13, color: colors.textMuted, marginBottom: 12, lineHeight: 19 },
    exportItem: { backgroundColor: colors.bgCard, borderRadius: 12, padding: 14, marginBottom: 8, flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1, borderColor: colors.border },
    exportIcon: { fontSize: 24 },
    exportInfo: { flex: 1 },
    exportName: { fontSize: 15, fontWeight: '600', color: colors.textPrimary },
    exportSub: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
    exportArrow: { fontSize: 18, color: colors.accent, fontWeight: '700' },
    exportAllBtn: { backgroundColor: colors.accentBg, borderRadius: 12, padding: 16, alignItems: 'center', marginTop: 4, marginBottom: 8, borderWidth: 1, borderColor: colors.accent },
    exportAllBtnText: { color: colors.accent, fontSize: 15, fontWeight: '700' },
    // About
    aboutCard: { backgroundColor: colors.bgCard, borderRadius: 12, padding: 16, borderWidth: 1, borderColor: colors.border },
    aboutTitle: { fontSize: 16, fontWeight: '700', color: colors.textPrimary, marginBottom: 8 },
    aboutText: { fontSize: 14, color: colors.textSecondary, lineHeight: 21 },
    // Resources
    resourceItem: { backgroundColor: colors.bgCard, borderRadius: 12, padding: 14, marginBottom: 8, borderWidth: 1, borderColor: colors.border },
    resourceName: { fontSize: 15, fontWeight: '600', color: colors.textPrimary, marginBottom: 2 },
    resourceDesc: { fontSize: 13, color: colors.textSecondary },
  });

  return (
    <View style={s.container}>
      <ScrollView contentContainerStyle={s.scrollContent}>
        <Text style={s.screenTitle}>Settings</Text>

        {/* Theme Toggle */}
        <Text style={s.sectionTitle}>Appearance</Text>
        <TouchableOpacity style={s.themeCard} onPress={() => { toggleTheme(); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); }} activeOpacity={0.7}>
          <View style={s.themeInfo}>
            <Text style={s.themeEmoji}>{isDark ? '🌙' : '☀️'}</Text>
            <View>
              <Text style={s.themeLabel}>{isDark ? 'Dark Mode' : 'Light Mode'}</Text>
              <Text style={s.themeSub}>Tap to switch to {isDark ? 'light' : 'dark'} theme</Text>
            </View>
          </View>
          <View style={[s.themeToggle, isDark ? s.themeToggleOn : s.themeToggleOff]}>
            <View style={[s.themeToggleKnob, { alignSelf: isDark ? 'flex-end' : 'flex-start' }]} />
          </View>
        </TouchableOpacity>

        {/* Profiles Management */}
        <Text style={s.sectionTitle}>Manage Profiles</Text>
        {profiles.length === 0 ? (
          <View style={s.emptyCard}><Text style={s.emptyText}>No profiles yet. Create one to get started.</Text></View>
        ) : (
          profiles.map(profile => (
            <View key={profile.id} style={s.profileRow}>
              <View style={s.profileRowInfo}>
                <Text style={s.profileRowIcon}>{profile.icon}</Text>
                <View><Text style={s.profileRowName}>{profile.name}</Text><Text style={s.profileRowMeta}>Started {new Date(profile.startDate).toLocaleDateString()}</Text></View>
              </View>
              <View style={s.profileRowActions}>
                <TouchableOpacity style={s.editProfileBtn} onPress={() => navigation.navigate('CreateProfile', { profile })}><Text style={s.editProfileBtnText}>Edit</Text></TouchableOpacity>
                <TouchableOpacity style={s.deleteProfileBtn} onPress={() => handleDelete(profile)}><Text style={s.deleteProfileBtnText}>Delete</Text></TouchableOpacity>
              </View>
            </View>
          ))
        )}
        <TouchableOpacity style={s.createProfileBtn} onPress={() => navigation.navigate('CreateProfile')}><Text style={s.createProfileBtnText}>+ Create New Profile</Text></TouchableOpacity>

        {/* Data Export */}
        <Text style={s.sectionTitle}>Data Export</Text>
        <Text style={s.exportDesc}>Export your data as CSV files. All data stays on your device.</Text>
        {profiles.length > 0 ? (
          <>
            {profiles.map(profile => (
              <TouchableOpacity key={`export-${profile.id}`} style={s.exportItem} onPress={async () => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                const success = await exportProfileToCSV(profile);
                if (!success) Alert.alert('Export Unavailable', 'File sharing is not available on this device.');
              }}>
                <Text style={s.exportIcon}>📄</Text>
                <View style={s.exportInfo}><Text style={s.exportName}>Export: {profile.name}</Text><Text style={s.exportSub}>Cravings + Journal as CSV</Text></View>
                <Text style={s.exportArrow}>→</Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity style={s.exportAllBtn} onPress={async () => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              const success = await exportAllDataToCSV(profiles);
              if (!success) Alert.alert('Export Unavailable', 'File sharing is not available on this device.');
            }}>
              <Text style={s.exportAllBtnText}>📦 Export All Data</Text>
            </TouchableOpacity>
          </>
        ) : (
          <View style={s.emptyCard}><Text style={s.emptyText}>Create a profile first to export data.</Text></View>
        )}

        {/* Encryption */}
        <Text style={s.sectionTitle}>Security</Text>
        <View style={s.aboutCard}>
          <Text style={s.aboutTitle}>🔒 AES-256 Encryption</Text>
          <Text style={s.aboutText}>All your data is encrypted at rest using AES-256-GCM. The encryption key is stored in your device's hardware-backed keystore and never leaves your device.</Text>
        </View>

        {/* About */}
        <Text style={s.sectionTitle}>About</Text>
        <View style={s.aboutCard}>
          <Text style={s.aboutTitle}>RecoveryPath v1.0</Text>
          <Text style={s.aboutText}>A private, offline-first tool to help you overcome addictions. All data stays on your device — nothing is ever sent to a server.</Text>
        </View>

        {/* Resources */}
        <Text style={s.sectionTitle}>Resources</Text>
        <TouchableOpacity style={s.resourceItem} onPress={() => Linking.openURL('https://www.samhsa.gov/find-help/national-helpline')}>
          <Text style={s.resourceName}>SAMHSA National Helpline</Text><Text style={s.resourceDesc}>1-800-662-4357 — Free, confidential, 24/7</Text>
        </TouchableOpacity>
        <TouchableOpacity style={s.resourceItem} onPress={() => Linking.openURL('https://www.988lifeline.org')}>
          <Text style={s.resourceName}>988 Suicide & Crisis Lifeline</Text><Text style={s.resourceDesc}>Call or text 988 — Available 24/7</Text>
        </TouchableOpacity>
        <TouchableOpacity style={s.resourceItem} onPress={() => Linking.openURL('https://www.na.org')}>
          <Text style={s.resourceName}>Narcotics Anonymous</Text><Text style={s.resourceDesc}>Find meetings and support</Text>
        </TouchableOpacity>
        <TouchableOpacity style={s.resourceItem} onPress={() => Linking.openURL('https://www.aa.org')}>
          <Text style={s.resourceName}>Alcoholics Anonymous</Text><Text style={s.resourceDesc}>Find meetings and support</Text>
        </TouchableOpacity>
        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}
