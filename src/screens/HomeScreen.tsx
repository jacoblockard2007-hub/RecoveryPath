// src/screens/HomeScreen.tsx
import React, { useCallback, useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl, Dimensions } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { RecoveryProfile } from '../data/types';
import { getProfiles, formatStreak, getStreakDays } from '../data/storage';
import { registerForPushNotifications, checkAllProfilesForMilestones } from '../services/notifications';
import { useTheme } from '../theme/ThemeContext';
import * as Haptics from 'expo-haptics';

const { width } = Dimensions.get('window');

export default function HomeScreen({ navigation }: any) {
  const { colors } = useTheme();
  const [profiles, setProfiles] = useState<RecoveryProfile[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const tickRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const loadProfiles = useCallback(async () => {
    const data = await getProfiles();
    setProfiles(data);
    if (data.length > 0) await checkAllProfilesForMilestones(data);
  }, []);

  useEffect(() => { registerForPushNotifications(); }, []);

  useEffect(() => {
    tickRef.current = setInterval(() => setProfiles(prev => [...prev]), 1000);
    return () => { if (tickRef.current) clearInterval(tickRef.current); };
  }, []);

  useFocusEffect(useCallback(() => { loadProfiles(); }, [loadProfiles]));

  const onRefresh = async () => { setRefreshing(true); await loadProfiles(); setRefreshing(false); };
  const handleProfilePress = (profile: RecoveryProfile) => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); navigation.navigate('ProfileDetail', { profileId: profile.id }); };
  const handlePanic = () => { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning); navigation.navigate('PanicButton'); };

  const s = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.bgPrimary },
    scrollContent: { padding: 20, paddingBottom: 40 },
    header: { alignItems: 'center', marginBottom: 24, marginTop: 20 },
    title: { fontSize: 32, fontWeight: '800', color: colors.textPrimary, letterSpacing: -0.5 },
    subtitle: { fontSize: 15, color: colors.textSecondary, marginTop: 4 },
    panicButton: { backgroundColor: colors.bgCard, borderRadius: 16, padding: 20, alignItems: 'center', marginBottom: 24, borderWidth: 2, borderColor: colors.danger },
    panicEmoji: { fontSize: 36, marginBottom: 8 },
    panicText: { fontSize: 18, fontWeight: '700', color: colors.danger },
    panicSubtext: { fontSize: 13, color: colors.textSecondary, marginTop: 4 },
    emptyState: { alignItems: 'center', paddingVertical: 60 },
    emptyEmoji: { fontSize: 64, marginBottom: 16 },
    emptyTitle: { fontSize: 22, fontWeight: '700', color: colors.textPrimary, marginBottom: 8 },
    emptyText: { fontSize: 15, color: colors.textSecondary, textAlign: 'center', lineHeight: 22, paddingHorizontal: 20 },
    profilesSection: { marginBottom: 24 },
    sectionTitle: { fontSize: 18, fontWeight: '700', color: colors.textPrimary, marginBottom: 12 },
    profileCard: { backgroundColor: colors.bgCard, borderRadius: 16, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: colors.border },
    profileHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
    profileIcon: { fontSize: 32, marginRight: 12 },
    profileInfo: { flex: 1 },
    profileName: { fontSize: 17, fontWeight: '600', color: colors.textPrimary },
    profileStreak: { fontSize: 24, fontWeight: '800', color: colors.accent, marginTop: 2 },
    daysBadge: { alignItems: 'center', backgroundColor: colors.bgPrimary, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8 },
    daysNumber: { fontSize: 22, fontWeight: '800', color: colors.accent },
    daysLabel: { fontSize: 11, color: colors.textSecondary, textTransform: 'uppercase' },
    milestonesRow: { flexDirection: 'row', justifyContent: 'space-between', paddingTop: 8, borderTopWidth: 1, borderTopColor: colors.border },
    milestoneDot: { width: 32, height: 32, borderRadius: 16, backgroundColor: colors.bgPrimary, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.border },
    milestoneDotAchieved: { backgroundColor: colors.accent, borderColor: colors.accent },
    milestoneText: { fontSize: 10, fontWeight: '700', color: colors.textSecondary },
    quickActions: { flexDirection: 'row', gap: 12 },
    actionButton: { flex: 1, backgroundColor: colors.bgCard, borderRadius: 16, padding: 20, alignItems: 'center', borderWidth: 1, borderColor: colors.border },
    actionEmoji: { fontSize: 28, marginBottom: 8 },
    actionText: { fontSize: 14, fontWeight: '600', color: colors.textPrimary },
    widgetCard: { backgroundColor: colors.bgSecondary, borderRadius: 16, padding: 16, marginBottom: 20, borderWidth: 1, borderColor: colors.border },
    widgetHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
    widgetTitle: { fontSize: 15, fontWeight: '700', color: colors.textPrimary },
    widgetDate: { fontSize: 12, color: colors.textMuted },
    widgetProfiles: { gap: 8 },
    widgetProfileItem: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.bgCard, borderRadius: 10, padding: 10, gap: 10 },
    widgetProfileIcon: { fontSize: 22 },
    widgetProfileInfo: { flex: 1 },
    widgetProfileName: { fontSize: 13, fontWeight: '600', color: colors.textSecondary },
    widgetProfileStreak: { fontSize: 18, fontWeight: '800', color: colors.accent },
    widgetDaysBox: { alignItems: 'center', backgroundColor: colors.bgPrimary, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6 },
    widgetDaysNum: { fontSize: 16, fontWeight: '800', color: colors.accent },
    widgetDaysLabel: { fontSize: 9, color: colors.textMuted, textTransform: 'uppercase' },
  });

  return (
    <View style={s.container}>
      <ScrollView contentContainerStyle={s.scrollContent} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}>
        <View style={s.header}>
          <Text style={s.title}>RecoveryPath</Text>
          <Text style={s.subtitle}>One day at a time</Text>
        </View>
        <TouchableOpacity style={s.panicButton} onPress={handlePanic}>
          <Text style={s.panicEmoji}>🆘</Text>
          <Text style={s.panicText}>Need Help Now?</Text>
          <Text style={s.panicSubtext}>Tap for immediate support</Text>
        </TouchableOpacity>

        {profiles.length > 0 && (
          <View style={s.widgetCard}>
            <View style={s.widgetHeader}>
              <Text style={s.widgetTitle}>📊 At a Glance</Text>
              <Text style={s.widgetDate}>{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}</Text>
            </View>
            <View style={s.widgetProfiles}>
              {profiles.map(profile => {
                const days = getStreakDays(profile.startDate);
                return (
                  <TouchableOpacity key={profile.id} style={s.widgetProfileItem} onPress={() => handleProfilePress(profile)} activeOpacity={0.7}>
                    <Text style={s.widgetProfileIcon}>{profile.icon}</Text>
                    <View style={s.widgetProfileInfo}>
                      <Text style={s.widgetProfileName}>{profile.name}</Text>
                      <Text style={s.widgetProfileStreak}>{formatStreak(profile.startDate)}</Text>
                    </View>
                    <View style={s.widgetDaysBox}>
                      <Text style={s.widgetDaysNum}>{days}</Text>
                      <Text style={s.widgetDaysLabel}>days</Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}

        {profiles.length === 0 ? (
          <View style={s.emptyState}>
            <Text style={s.emptyEmoji}>🌱</Text>
            <Text style={s.emptyTitle}>Start Your Journey</Text>
            <Text style={s.emptyText}>Create your first recovery profile to begin tracking your progress.</Text>
          </View>
        ) : (
          <View style={s.profilesSection}>
            <Text style={s.sectionTitle}>Your Recovery Profiles</Text>
            {profiles.map(profile => {
              const days = getStreakDays(profile.startDate);
              return (
                <TouchableOpacity key={profile.id} style={s.profileCard} onPress={() => handleProfilePress(profile)} activeOpacity={0.7}>
                  <View style={s.profileHeader}>
                    <Text style={s.profileIcon}>{profile.icon}</Text>
                    <View style={s.profileInfo}>
                      <Text style={s.profileName}>{profile.name}</Text>
                      <Text style={s.profileStreak}>{formatStreak(profile.startDate)}</Text>
                    </View>
                    <View style={s.daysBadge}>
                      <Text style={s.daysNumber}>{days}</Text>
                      <Text style={s.daysLabel}>days</Text>
                    </View>
                  </View>
                  <View style={s.milestonesRow}>
                    {[1, 7, 30, 90, 365].map(m => (
                      <View key={m} style={[s.milestoneDot, days >= m && s.milestoneDotAchieved]}>
                        <Text style={s.milestoneText}>{days >= m ? '✓' : m}</Text>
                      </View>
                    ))}
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        )}
        <View style={s.quickActions}>
          <TouchableOpacity style={s.actionButton} onPress={() => navigation.navigate('CreateProfile')}>
            <Text style={s.actionEmoji}>➕</Text><Text style={s.actionText}>New Profile</Text>
          </TouchableOpacity>
          <TouchableOpacity style={s.actionButton} onPress={() => navigation.navigate('Settings')}>
            <Text style={s.actionEmoji}>⚙️</Text><Text style={s.actionText}>Settings</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}
