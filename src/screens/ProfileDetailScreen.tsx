// src/screens/ProfileDetailScreen.tsx
import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl, Dimensions } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { RecoveryProfile, MILESTONES, CravingEntry } from '../data/types';
import { getProfiles, formatStreak, getStreakDays, getCravingsForProfile } from '../data/storage';
import { MOTIVATIONAL_QUOTES } from '../utils/helpers';
import { useTheme } from '../theme/ThemeContext';
import * as Haptics from 'expo-haptics';

const { width } = Dimensions.get('window');

export default function ProfileDetailScreen({ route, navigation }: any) {
  const { colors } = useTheme();
  const { profileId } = route.params;
  const [profile, setProfile] = useState<RecoveryProfile | null>(null);
  const [cravings, setCravings] = useState<CravingEntry[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [quote] = useState(MOTIVATIONAL_QUOTES[Math.floor(Math.random() * MOTIVATIONAL_QUOTES.length)]);

  const load = useCallback(async () => {
    const profiles = await getProfiles();
    const p = profiles.find(x => x.id === profileId);
    setProfile(p || null);
    if (p) setCravings(await getCravingsForProfile(p.id));
  }, [profileId]);

  useFocusEffect(useCallback(() => { load(); }, [load]));
  const onRefresh = async () => { setRefreshing(true); await load(); setRefreshing(false); };

  if (!profile) return <View style={{ flex: 1, backgroundColor: colors.bgPrimary }} />;

  const days = getStreakDays(profile.startDate);
  const nextMilestone = MILESTONES.find(m => days < m.days);
  const recentCravings = cravings.slice(0, 5);
  const resistedCount = cravings.filter(c => c.resisted).length;
  const avgIntensity = cravings.length > 0 ? (cravings.reduce((s, c) => s + c.intensity, 0) / cravings.length).toFixed(1) : '—';

  const s = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.bgPrimary },
    scrollContent: { padding: 20, paddingBottom: 40 },
    headerCard: { backgroundColor: colors.bgCard, borderRadius: 20, padding: 24, alignItems: 'center', marginBottom: 16, borderWidth: 1, borderColor: colors.border },
    profileIcon: { fontSize: 48, marginBottom: 8 },
    profileName: { fontSize: 24, fontWeight: '800', color: colors.textPrimary, marginBottom: 4 },
    liveStreak: { fontSize: 36, fontWeight: '900', color: colors.accent, marginBottom: 4 },
    daysCounter: { fontSize: 16, color: colors.textSecondary, marginBottom: 12 },
    quote: { fontSize: 14, color: colors.textMuted, fontStyle: 'italic', textAlign: 'center', lineHeight: 20 },
    milestoneCard: { backgroundColor: colors.bgCard, borderRadius: 16, padding: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16, borderWidth: 1, borderColor: colors.border },
    milestoneInfo: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    milestoneEmoji: { fontSize: 32 },
    milestoneLabel: { fontSize: 12, color: colors.textSecondary, textTransform: 'uppercase' },
    milestoneName: { fontSize: 18, fontWeight: '700', color: colors.textPrimary },
    milestoneCountdown: { fontSize: 14, fontWeight: '600', color: colors.accent },
    sectionTitle: { fontSize: 18, fontWeight: '700', color: colors.textPrimary, marginTop: 16, marginBottom: 12 },
    milestonesGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    milestoneBadge: { width: (width - 56) / 3, backgroundColor: colors.bgCard, borderRadius: 12, padding: 12, alignItems: 'center', borderWidth: 1, borderColor: colors.border, marginBottom: 8 },
    milestoneBadgeAchieved: { backgroundColor: colors.accentBg, borderColor: colors.accent },
    badgeEmoji: { fontSize: 28, marginBottom: 4 },
    badgeLabel: { fontSize: 11, color: colors.textSecondary, textAlign: 'center', fontWeight: '600' },
    badgeLabelAchieved: { color: colors.accent },
    badgeCheck: { fontSize: 12, color: colors.accent, marginTop: 2 },
    statsGrid: { flexDirection: 'row', gap: 8 },
    statCard: { flex: 1, backgroundColor: colors.bgCard, borderRadius: 12, padding: 16, alignItems: 'center', borderWidth: 1, borderColor: colors.border },
    statNumber: { fontSize: 24, fontWeight: '800', color: colors.textPrimary },
    statLabel: { fontSize: 12, color: colors.textSecondary, marginTop: 4 },
    cravingItem: { backgroundColor: colors.bgCard, borderRadius: 10, padding: 12, marginBottom: 6, borderWidth: 1, borderColor: colors.border },
    cravingHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    intensityDot: { width: 10, height: 10, borderRadius: 5 },
    cravingIntensity: { flex: 1, fontSize: 14, color: colors.textPrimary, fontWeight: '600' },
    cravingResisted: { fontSize: 13, color: colors.accent },
    cravingTrigger: { fontSize: 13, color: colors.textSecondary, marginTop: 4 },
    reasonChip: { backgroundColor: colors.bgCard, borderRadius: 10, padding: 12, marginBottom: 6, borderWidth: 1, borderColor: colors.border },
    reasonText: { color: colors.textPrimary, fontSize: 14 },
    actionRow: { flexDirection: 'row', gap: 12, marginTop: 20 },
    actionBtn: { flex: 1, borderRadius: 14, padding: 16, alignItems: 'center' },
    actionBtnText: { color: colors.textPrimary, fontSize: 15, fontWeight: '700' },
    editBtn: { borderWidth: 1, borderColor: colors.border, borderRadius: 14, padding: 14, alignItems: 'center', marginTop: 12 },
    editBtnText: { color: colors.textSecondary, fontSize: 14, fontWeight: '600' },
  });

  return (
    <View style={s.container}>
      <ScrollView contentContainerStyle={s.scrollContent} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}>
        <View style={s.headerCard}>
          <Text style={s.profileIcon}>{profile.icon}</Text>
          <Text style={s.profileName}>{profile.name}</Text>
          <Text style={s.liveStreak}>{formatStreak(profile.startDate)}</Text>
          <Text style={s.daysCounter}>{days} days strong</Text>
          <Text style={s.quote}>"{quote}"</Text>
        </View>
        {nextMilestone && (
          <View style={s.milestoneCard}>
            <View style={s.milestoneInfo}>
              <Text style={s.milestoneEmoji}>{nextMilestone.emoji}</Text>
              <View><Text style={s.milestoneLabel}>Next Milestone</Text><Text style={s.milestoneName}>{nextMilestone.label}</Text></View>
            </View>
            <Text style={s.milestoneCountdown}>{nextMilestone.days - days} days to go</Text>
          </View>
        )}
        <Text style={s.sectionTitle}>Milestones</Text>
        <View style={s.milestonesGrid}>
          {MILESTONES.map(m => {
            const achieved = days >= m.days;
            return (
              <View key={m.days} style={[s.milestoneBadge, achieved && s.milestoneBadgeAchieved]}>
                <Text style={s.badgeEmoji}>{m.emoji}</Text>
                <Text style={[s.badgeLabel, achieved && s.badgeLabelAchieved]}>{m.label}</Text>
                {achieved && <Text style={s.badgeCheck}>✓</Text>}
              </View>
            );
          })}
        </View>
        <Text style={s.sectionTitle}>Craving Stats</Text>
        <View style={s.statsGrid}>
          <View style={s.statCard}><Text style={s.statNumber}>{cravings.length}</Text><Text style={s.statLabel}>Total Logged</Text></View>
          <View style={s.statCard}><Text style={s.statNumber}>{resistedCount}</Text><Text style={s.statLabel}>Resisted</Text></View>
          <View style={s.statCard}><Text style={s.statNumber}>{avgIntensity}</Text><Text style={s.statLabel}>Avg Intensity</Text></View>
        </View>
        {recentCravings.length > 0 && (
          <>
            <Text style={s.sectionTitle}>Recent Cravings</Text>
            {recentCravings.map(c => (
              <View key={c.id} style={s.cravingItem}>
                <View style={s.cravingHeader}>
                  <View style={[s.intensityDot, { backgroundColor: c.intensity <= 3 ? colors.success : c.intensity <= 6 ? colors.warning : colors.danger }]} />
                  <Text style={s.cravingIntensity}>Intensity: {c.intensity}/10</Text>
                  <Text style={s.cravingResisted}>{c.resisted ? '✓ Resisted' : '✗'}</Text>
                </View>
                {c.trigger ? <Text style={s.cravingTrigger}>Trigger: {c.trigger}</Text> : null}
              </View>
            ))}
          </>
        )}
        {profile.reasons.length > 0 && (
          <>
            <Text style={s.sectionTitle}>Your Reasons</Text>
            {profile.reasons.map((r, i) => (<View key={i} style={s.reasonChip}><Text style={s.reasonText}>💚 {r}</Text></View>))}
          </>
        )}
        <View style={s.actionRow}>
          <TouchableOpacity style={[s.actionBtn, { backgroundColor: colors.info }]} onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); navigation.navigate('LogCraving', { profileId }); }}><Text style={s.actionBtnText}>📝 Log Craving</Text></TouchableOpacity>
          <TouchableOpacity style={[s.actionBtn, { backgroundColor: '#8b5cf6' }]} onPress={() => navigation.navigate('Journal', { profileId })}><Text style={s.actionBtnText}>📖 Journal</Text></TouchableOpacity>
        </View>
        <TouchableOpacity style={[s.actionBtn, { backgroundColor: colors.danger, marginTop: 12 }]} onPress={() => { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning); navigation.navigate('PanicButton', { profileId }); }}><Text style={s.actionBtnText}>🆘 Panic Button</Text></TouchableOpacity>
        <TouchableOpacity style={[s.actionBtn, { backgroundColor: colors.warning, marginTop: 12, marginBottom: 12 }]} onPress={() => navigation.navigate('Insights', { profileId })}><Text style={s.actionBtnText}>📊 Insights</Text></TouchableOpacity>
        <TouchableOpacity style={s.editBtn} onPress={() => navigation.navigate('CreateProfile', { profile })}><Text style={s.editBtnText}>Edit Profile</Text></TouchableOpacity>
        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}
