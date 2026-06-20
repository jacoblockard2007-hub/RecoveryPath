// src/screens/PanicButtonScreen.tsx
import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, Linking, ScrollView } from 'react-native';
import { getProfiles } from '../data/storage';
import { RecoveryProfile } from '../data/types';
import { BREATHING_EXERCISES, MOTIVATIONAL_QUOTES } from '../utils/helpers';
import { useTheme } from '../theme/ThemeContext';
import * as Haptics from 'expo-haptics';

type PanicMode = 'menu' | 'breathing' | 'reasons' | 'contacts';

export default function PanicButtonScreen({ route, navigation }: any) {
  const { colors } = useTheme();
  const { profileId } = route.params || {};
  const [mode, setMode] = useState<PanicMode>('menu');
  const [profile, setProfile] = useState<RecoveryProfile | null>(null);
  const [quote] = useState(MOTIVATIONAL_QUOTES[Math.floor(Math.random() * MOTIVATIONAL_QUOTES.length)]);
  const [selectedExercise, setSelectedExercise] = useState(0);
  const [breathPhase, setBreathPhase] = useState<'inhale' | 'hold' | 'exhale' | 'holdEmpty'>('inhale');
  const [breathCount, setBreathCount] = useState(0);
  const [isBreathing, setIsBreathing] = useState(false);
  const breathAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    (async () => {
      if (profileId) {
        const profiles = await getProfiles();
        setProfile(profiles.find((p: RecoveryProfile) => p.id === profileId) || null);
      }
    })();
  }, [profileId]);

  useEffect(() => {
    if (!isBreathing) return;
    const exercise = BREATHING_EXERCISES[selectedExercise];
    const phaseDuration = exercise[breathPhase] * 1000;
    if (breathPhase === 'inhale') {
      Animated.timing(breathAnim, { toValue: 1.5, duration: phaseDuration, useNativeDriver: true }).start();
    } else if (breathPhase === 'exhale') {
      Animated.timing(breathAnim, { toValue: 1, duration: phaseDuration, useNativeDriver: true }).start();
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const phases: Array<'inhale' | 'hold' | 'exhale' | 'holdEmpty'> = ['inhale', 'hold', 'exhale', 'holdEmpty'];
    const currentIdx = phases.indexOf(breathPhase);
    const nextIdx = (currentIdx + 1) % phases.length;
    const nextPhase = phases[nextIdx];
    const timer = setTimeout(() => {
      if (exercise[nextPhase] === 0) {
        const skipIdx = (nextIdx + 1) % 4;
        setBreathPhase(phases[skipIdx]);
      } else {
        setBreathPhase(nextPhase);
      }
      setBreathCount(c => c + 1);
    }, phaseDuration);
    return () => clearTimeout(timer);
  }, [breathPhase, isBreathing, selectedExercise]);

  const phaseText: Record<string, string> = { inhale: 'Breathe In', hold: 'Hold', exhale: 'Breathe Out', holdEmpty: 'Hold' };
  const phaseColors: Record<string, string> = { inhale: colors.accent, hold: colors.warning, exhale: colors.info, holdEmpty: '#a78bfa' };

  const s = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.bgPrimary },
    scrollContent: { padding: 20 },
    menuContent: { padding: 20, alignItems: 'center', justifyContent: 'center', flexGrow: 1 },
    panicTitle: { fontSize: 32, fontWeight: '900', color: colors.textPrimary, textAlign: 'center', marginBottom: 8 },
    panicSubtitle: { fontSize: 16, color: colors.textSecondary, textAlign: 'center', marginBottom: 32 },
    panicOption: { width: '100%', backgroundColor: colors.bgCard, borderRadius: 16, padding: 20, alignItems: 'center', marginBottom: 12, borderWidth: 2 },
    panicOptionEmoji: { fontSize: 36, marginBottom: 8 },
    panicOptionTitle: { fontSize: 18, fontWeight: '700', color: colors.textPrimary, marginBottom: 4 },
    panicOptionDesc: { fontSize: 13, color: colors.textSecondary, textAlign: 'center' },
    quoteBig: { fontSize: 16, color: colors.textMuted, fontStyle: 'italic', textAlign: 'center', marginTop: 20, lineHeight: 24, maxWidth: 300 },
    exitBtn: { marginTop: 24, padding: 14 },
    exitBtnText: { color: colors.textSecondary, fontSize: 15, fontWeight: '600' },
    exerciseSelector: { alignItems: 'center', marginBottom: 32, width: '100%' },
    exerciseLabel: { color: colors.textSecondary, fontSize: 14, marginBottom: 12 },
    exerciseBtn: { backgroundColor: colors.bgCard, borderRadius: 12, padding: 14, marginBottom: 8, width: '100%', borderWidth: 2, borderColor: colors.border, alignItems: 'center' },
    exerciseBtnSelected: { borderColor: colors.accent, backgroundColor: colors.accentBg },
    exerciseName: { color: colors.textPrimary, fontSize: 16, fontWeight: '700' },
    exerciseNameSelected: { color: colors.accent },
    exerciseDesc: { color: colors.textSecondary, fontSize: 12, marginTop: 2 },
    breathCircle: { width: 200, height: 200, borderRadius: 100, borderWidth: 4, alignItems: 'center', justifyContent: 'center', marginBottom: 20 },
    breathPhaseText: { fontSize: 24, fontWeight: '800', color: colors.textPrimary },
    breathTimer: { fontSize: 48, fontWeight: '900', marginTop: 4 },
    breathCounter: { fontSize: 14, color: colors.textSecondary, marginBottom: 20 },
    breathControls: { alignItems: 'center', gap: 12 },
    startBreathBtn: { backgroundColor: colors.accent, borderRadius: 14, paddingHorizontal: 32, paddingVertical: 14 },
    startBreathText: { color: colors.bgPrimary, fontSize: 17, fontWeight: '700' },
    stopBreathBtn: { backgroundColor: colors.textMuted, borderRadius: 14, paddingHorizontal: 32, paddingVertical: 14 },
    stopBreathText: { color: colors.textPrimary, fontSize: 17, fontWeight: '700' },
    backBtn: { padding: 12 },
    backBtnText: { color: colors.textSecondary, fontSize: 15, fontWeight: '600' },
    panicScreenTitle: { fontSize: 26, fontWeight: '800', color: colors.textPrimary, marginTop: 10, marginBottom: 4 },
    panicScreenSubtitle: { fontSize: 14, color: colors.textSecondary, marginBottom: 24, lineHeight: 20 },
    reasonItem: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.bgCard, borderRadius: 12, padding: 16, marginBottom: 8, borderWidth: 1, borderColor: colors.border, gap: 12 },
    reasonEmoji: { fontSize: 24 },
    reasonText: { flex: 1, fontSize: 16, color: colors.textPrimary, lineHeight: 22 },
    noReasonsCard: { backgroundColor: colors.bgCard, borderRadius: 12, padding: 20, alignItems: 'center', borderWidth: 1, borderColor: colors.border, marginBottom: 16 },
    noReasonsText: { color: colors.textSecondary, fontSize: 14, textAlign: 'center', lineHeight: 20 },
    strengthCard: { backgroundColor: colors.accentBg, borderRadius: 12, padding: 20, alignItems: 'center', borderWidth: 1, borderColor: colors.accent, marginBottom: 16, gap: 8 },
    strengthEmoji: { fontSize: 32 },
    strengthText: { color: colors.textPrimary, fontSize: 15, textAlign: 'center', lineHeight: 22 },
    quoteText: { fontSize: 15, color: colors.textMuted, fontStyle: 'italic', textAlign: 'center', lineHeight: 22, marginTop: 12, marginBottom: 20 },
    backBtnFull: { backgroundColor: colors.bgCard, borderRadius: 14, padding: 14, alignItems: 'center', borderWidth: 1, borderColor: colors.border },
    backBtnFullText: { color: colors.textSecondary, fontSize: 15, fontWeight: '600' },
    contactCard: { backgroundColor: colors.bgCard, borderRadius: 12, padding: 16, marginBottom: 8, borderWidth: 1, borderColor: colors.border },
    contactName: { fontSize: 17, fontWeight: '700', color: colors.textPrimary, marginBottom: 2 },
    contactPhone: { fontSize: 15, color: colors.accent, marginBottom: 4 },
    callHint: { fontSize: 12, color: colors.textMuted },
    crisisHeader: { fontSize: 16, fontWeight: '700', color: colors.textPrimary, marginTop: 20, marginBottom: 12 },
    crisisCard: { backgroundColor: colors.bgCard, borderRadius: 12, padding: 16, marginBottom: 8, borderWidth: 1, borderColor: colors.border },
    crisisName: { fontSize: 16, fontWeight: '700', color: colors.textPrimary, marginBottom: 2 },
    crisisPhone: { fontSize: 15, color: '#a78bfa', marginBottom: 4 },
  });

  if (mode === 'breathing') {
    const exercise = BREATHING_EXERCISES[selectedExercise];
    return (
      <View style={[s.container, { justifyContent: 'center', alignItems: 'center' }]}>
        {!isBreathing && (
          <View style={s.exerciseSelector}>
            <Text style={s.exerciseLabel}>Choose a breathing exercise:</Text>
            {BREATHING_EXERCISES.map((ex, i) => (
              <TouchableOpacity key={i} style={[s.exerciseBtn, selectedExercise === i && s.exerciseBtnSelected]} onPress={() => setSelectedExercise(i)}>
                <Text style={[s.exerciseName, selectedExercise === i && s.exerciseNameSelected]}>{ex.name}</Text>
                <Text style={s.exerciseDesc}>{ex.description}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
        <Animated.View style={[s.breathCircle, { transform: [{ scale: breathAnim }], borderColor: phaseColors[breathPhase] }]}>
          <Text style={s.breathPhaseText}>{phaseText[breathPhase]}</Text>
          <Text style={[s.breathTimer, { color: phaseColors[breathPhase] }]}>{isBreathing ? exercise[breathPhase] : '...'}</Text>
        </Animated.View>
        {isBreathing && <Text style={s.breathCounter}>Cycles: {Math.floor(breathCount / 4)}</Text>}
        <View style={s.breathControls}>
          {!isBreathing ? (
            <TouchableOpacity style={s.startBreathBtn} onPress={() => { setIsBreathing(true); setBreathPhase('inhale'); setBreathCount(0); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); }}>
              <Text style={s.startBreathText}>Start Breathing</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={s.stopBreathBtn} onPress={() => setIsBreathing(false)}>
              <Text style={s.stopBreathText}>Stop</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity style={s.backBtn} onPress={() => setMode('menu')}>
            <Text style={s.backBtnText}>← Back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  if (mode === 'reasons') {
    return (
      <View style={s.container}>
        <ScrollView contentContainerStyle={s.scrollContent}>
          <Text style={s.panicScreenTitle}>Why You're Doing This</Text>
          <Text style={s.panicScreenSubtitle}>Remember what matters most to you.</Text>
          {profile?.reasons && profile.reasons.length > 0 ? (
            profile.reasons.map((reason, i) => (
              <View key={i} style={s.reasonItem}><Text style={s.reasonEmoji}>💚</Text><Text style={s.reasonText}>{reason}</Text></View>
            ))
          ) : (
            <View style={s.noReasonsCard}><Text style={s.noReasonsText}>You haven't added any reasons yet.</Text></View>
          )}
          <View style={s.strengthCard}>
            <Text style={s.strengthEmoji}>💪</Text>
            <Text style={s.strengthText}>You've been strong. Don't let a craving take that away from you.</Text>
          </View>
          <Text style={s.quoteText}>"{quote}"</Text>
          <TouchableOpacity style={s.backBtnFull} onPress={() => setMode('menu')}><Text style={s.backBtnFullText}>← Back to Menu</Text></TouchableOpacity>
        </ScrollView>
      </View>
    );
  }

  if (mode === 'contacts') {
    return (
      <View style={s.container}>
        <ScrollView contentContainerStyle={s.scrollContent}>
          <Text style={s.panicScreenTitle}>Reach Out</Text>
          <Text style={s.panicScreenSubtitle}>You're not alone. Someone is here for you.</Text>
          {profile?.emergencyContacts && profile.emergencyContacts.length > 0 ? (
            profile.emergencyContacts.map(contact => (
              <TouchableOpacity key={contact.id} style={s.contactCard} onPress={() => Linking.openURL(`tel:${contact.phone}`)}>
                <Text style={s.contactName}>{contact.name}</Text>
                <Text style={s.contactPhone}>{contact.phone}</Text>
                <Text style={s.callHint}>Tap to call</Text>
              </TouchableOpacity>
            ))
          ) : (
            <View style={s.noReasonsCard}><Text style={s.noReasonsText}>No emergency contacts added yet.</Text></View>
          )}
          <Text style={s.crisisHeader}>Crisis Resources</Text>
          <TouchableOpacity style={s.crisisCard} onPress={() => Linking.openURL('tel:988')}>
            <Text style={s.crisisName}>988 Suicide & Crisis Lifeline</Text>
            <Text style={s.crisisPhone}>Call or text 988</Text>
            <Text style={s.callHint}>Available 24/7</Text>
          </TouchableOpacity>
          <TouchableOpacity style={s.crisisCard} onPress={() => Linking.openURL('tel:1-800-662-4357')}>
            <Text style={s.crisisName}>SAMHSA Helpline</Text>
            <Text style={s.crisisPhone}>1-800-662-4357</Text>
            <Text style={s.callHint}>Treatment referral, 24/7</Text>
          </TouchableOpacity>
          <TouchableOpacity style={s.backBtnFull} onPress={() => setMode('menu')}><Text style={s.backBtnFullText}>← Back to Menu</Text></TouchableOpacity>
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={[s.container, { justifyContent: 'center', alignItems: 'center' }]}>
      <ScrollView contentContainerStyle={s.menuContent}>
        <Text style={s.panicTitle}>You've got this.</Text>
        <Text style={s.panicSubtitle}>Choose what helps you most right now.</Text>
        <TouchableOpacity style={[s.panicOption, { borderColor: colors.accent }]} onPress={() => { setMode('breathing'); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); }}>
          <Text style={s.panicOptionEmoji}>🫁</Text>
          <Text style={s.panicOptionTitle}>Breathing Exercise</Text>
          <Text style={s.panicOptionDesc}>Guided breathing to calm your mind</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[s.panicOption, { borderColor: colors.warning }]} onPress={() => { setMode('reasons'); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); }}>
          <Text style={s.panicOptionEmoji}>💪</Text>
          <Text style={s.panicOptionTitle}>Remember Your Why</Text>
          <Text style={s.panicOptionDesc}>See your reasons for staying strong</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[s.panicOption, { borderColor: colors.info }]} onPress={() => { setMode('contacts'); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); }}>
          <Text style={s.panicOptionEmoji}>📞</Text>
          <Text style={s.panicOptionTitle}>Talk to Someone</Text>
          <Text style={s.panicOptionDesc}>Call a trusted person or helpline</Text>
        </TouchableOpacity>
        <Text style={s.quoteBig}>"{quote}"</Text>
        <TouchableOpacity style={s.exitBtn} onPress={() => navigation.canGoBack() && navigation.goBack()}>
          <Text style={s.exitBtnText}>I'm feeling better ←</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}
