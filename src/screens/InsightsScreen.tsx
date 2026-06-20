// src/screens/InsightsScreen.tsx
import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Dimensions, RefreshControl } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { LineChart, BarChart } from 'react-native-chart-kit';
import { CravingEntry } from '../data/types';
import { getCravingsForProfile, getProfiles, getStreakDays } from '../data/storage';
import { useTheme } from '../theme/ThemeContext';

const { width } = Dimensions.get('window');
const CHART_WIDTH = width - 40;

export default function InsightsScreen({ route }: any) {
  const { colors } = useTheme();
  const { profileId } = route.params;
  const [cravings, setCravings] = useState<CravingEntry[]>([]);
  const [totalDays, setTotalDays] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    const c = await getCravingsForProfile(profileId);
    setCravings(c);
    const profiles = await getProfiles();
    const p = profiles.find(x => x.id === profileId);
    if (p) setTotalDays(getStreakDays(p.startDate));
  }, [profileId]);

  useFocusEffect(useCallback(() => { load(); }, [load]));
  const onRefresh = async () => { setRefreshing(true); await load(); setRefreshing(false); };

  const recentCravings = cravings.slice(0, 14).reverse();
  const intensityData = {
    labels: recentCravings.map((_, i) => `#${i + 1}`),
    datasets: [{ data: recentCravings.length > 0 ? recentCravings.map(c => c.intensity) : [0], color: (opacity = 1) => `rgba(255, 71, 87, ${opacity})`, strokeWidth: 2 }],
  };

  const triggerCounts: Record<string, number> = {};
  cravings.forEach(c => { if (c.trigger) triggerCounts[c.trigger] = (triggerCounts[c.trigger] || 0) + 1; });
  const sortedTriggers = Object.entries(triggerCounts).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const triggerData = sortedTriggers.length > 0 ? {
    labels: sortedTriggers.map(([l]) => l.length > 8 ? l.substring(0, 8) + '..' : l),
    datasets: [{ data: sortedTriggers.map(([, c]) => c) }],
  } : null;

  const resistedCount = cravings.filter(c => c.resisted).length;
  const resistanceRate = cravings.length > 0 ? Math.round((resistedCount / cravings.length) * 100) : 0;
  const avgIntensity = cravings.length > 0 ? (cravings.reduce((s, c) => s + c.intensity, 0) / cravings.length).toFixed(1) : '—';
  const maxIntensity = cravings.length > 0 ? Math.max(...cravings.map(c => c.intensity)) : 0;

  const last7Days: { label: string; count: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const day = new Date(); day.setDate(day.getDate() - i);
    const count = cravings.filter(c => new Date(c.timestamp).toDateString() === day.toDateString()).length;
    last7Days.push({ label: day.toLocaleDateString('en-US', { weekday: 'narrow' }), count });
  }
  const frequencyData = { labels: last7Days.map(d => d.label), datasets: [{ data: last7Days.map(d => d.count), color: (opacity = 1) => `rgba(59, 130, 246, ${opacity})`, strokeWidth: 2 }] };

  const chartConfig = {
    backgroundColor: colors.bgCard, backgroundGradientFrom: colors.bgCard, backgroundGradientTo: colors.bgCard,
    decimalPlaces: 0,
    color: (opacity = 1) => colors.textPrimary.replace(')', `, ${opacity})`).replace('rgb', 'rgba'),
    labelColor: (opacity = 1) => colors.textSecondary.replace(')', `, ${opacity})`).replace('rgb', 'rgba'),
    style: { borderRadius: 16 },
    propsForDots: { r: '4', strokeWidth: '2' },
    propsForBackgroundLines: { strokeDasharray: '', stroke: colors.border, strokeWidth: 1 },
    fillShadowGradient: colors.accent, fillShadowGradientOpacity: 0.1,
  };

  const s = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.bgPrimary },
    scrollContent: { padding: 20 },
    screenTitle: { fontSize: 26, fontWeight: '800', color: colors.textPrimary, marginTop: 10 },
    screenSubtitle: { fontSize: 14, color: colors.textSecondary, marginBottom: 24, lineHeight: 20 },
    summaryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
    summaryCard: { width: (width - 48) / 2, backgroundColor: colors.bgCard, borderRadius: 14, padding: 16, alignItems: 'center', borderWidth: 1, borderColor: colors.border },
    summaryNumber: { fontSize: 28, fontWeight: '800', color: colors.textPrimary },
    summaryLabel: { fontSize: 12, color: colors.textSecondary, marginTop: 4, textAlign: 'center' },
    chartTitle: { fontSize: 16, fontWeight: '700', color: colors.textPrimary, marginTop: 20, marginBottom: 8 },
    chartContainer: { alignItems: 'center', marginBottom: 8 },
    chart: { borderRadius: 16 },
    resistanceCard: { backgroundColor: colors.bgCard, borderRadius: 14, padding: 16, marginTop: 16, borderWidth: 1, borderColor: colors.border },
    resistanceTitle: { fontSize: 16, fontWeight: '700', color: colors.textPrimary, marginBottom: 12 },
    resistanceBar: { height: 12, backgroundColor: colors.bgPrimary, borderRadius: 6, overflow: 'hidden' },
    resistanceFill: { height: '100%', backgroundColor: colors.accent, borderRadius: 6 },
    resistanceLabels: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
    resistanceResisted: { fontSize: 13, color: colors.accent, fontWeight: '600' },
    resistanceNotResisted: { fontSize: 13, color: colors.danger, fontWeight: '600' },
    tipsCard: { backgroundColor: colors.bgCard, borderRadius: 14, padding: 16, marginTop: 16, borderWidth: 1, borderColor: colors.border },
    tipsTitle: { fontSize: 16, fontWeight: '700', color: colors.textPrimary, marginBottom: 8 },
    tipsText: { fontSize: 14, color: colors.textSecondary, lineHeight: 21 },
    emptyState: { alignItems: 'center', paddingVertical: 60 },
    emptyEmoji: { fontSize: 64, marginBottom: 16 },
    emptyTitle: { fontSize: 22, fontWeight: '700', color: colors.textPrimary, marginBottom: 8 },
    emptyText: { fontSize: 15, color: colors.textSecondary, textAlign: 'center', lineHeight: 22 },
  });

  return (
    <View style={s.container}>
      <ScrollView contentContainerStyle={s.scrollContent} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}>
        <Text style={s.screenTitle}>Insights</Text>
        <Text style={s.screenSubtitle}>Understanding your patterns is key to overcoming them.</Text>
        <View style={s.summaryGrid}>
          <View style={s.summaryCard}><Text style={s.summaryNumber}>{cravings.length}</Text><Text style={s.summaryLabel}>Cravings Logged</Text></View>
          <View style={s.summaryCard}><Text style={[s.summaryNumber, { color: colors.accent }]}>{resistanceRate}%</Text><Text style={s.summaryLabel}>Resistance Rate</Text></View>
          <View style={s.summaryCard}><Text style={s.summaryNumber}>{avgIntensity}</Text><Text style={s.summaryLabel}>Avg Intensity</Text></View>
          <View style={s.summaryCard}><Text style={[s.summaryNumber, { color: colors.danger }]}>{maxIntensity}</Text><Text style={s.summaryLabel}>Peak Intensity</Text></View>
        </View>
        {cravings.length > 0 && (
          <>
            <Text style={s.chartTitle}>Daily Cravings (Last 7 Days)</Text>
            <View style={s.chartContainer}><LineChart data={frequencyData} width={CHART_WIDTH} height={200} chartConfig={chartConfig} bezier style={s.chart} /></View>
          </>
        )}
        {recentCravings.length > 1 && (
          <>
            <Text style={s.chartTitle}>Intensity Trend (Last {recentCravings.length} Cravings)</Text>
            <View style={s.chartContainer}><LineChart data={intensityData} width={CHART_WIDTH} height={200} chartConfig={{ ...chartConfig, color: (opacity = 1) => `rgba(255, 71, 87, ${opacity})` }} bezier style={s.chart} /></View>
          </>
        )}
        {triggerData && (
          <>
            <Text style={s.chartTitle}>Top Triggers</Text>
            <View style={s.chartContainer}><BarChart data={triggerData} width={CHART_WIDTH} height={200} yAxisLabel="" yAxisSuffix="" chartConfig={{ ...chartConfig, color: (opacity = 1) => `rgba(251, 191, 36, ${opacity})` }} style={s.chart} showValuesOnTopOfBars fromZero /></View>
          </>
        )}
        {cravings.length > 0 && (
          <View style={s.resistanceCard}>
            <Text style={s.resistanceTitle}>Resistance Breakdown</Text>
            <View style={s.resistanceBar}><View style={[s.resistanceFill, { width: `${resistanceRate}%` }]} /></View>
            <View style={s.resistanceLabels}>
              <Text style={s.resistanceResisted}>✓ Resisted: {resistedCount}</Text>
              <Text style={s.resistanceNotResisted}>✗ Gave in: {cravings.length - resistedCount}</Text>
            </View>
          </View>
        )}
        <View style={s.tipsCard}>
          <Text style={s.tipsTitle}>💡 Insight</Text>
          <Text style={s.tipsText}>
            {resistanceRate >= 70 ? `Amazing! You're resisting ${resistanceRate}% of cravings. You're building real strength.` : resistanceRate >= 40 ? `You're resisting ${resistanceRate}% of cravings. That's progress — every no adds up.` : cravings.length > 0 ? "Logging cravings is the first step. Awareness leads to change. Keep going!" : 'Start logging cravings to see personalized insights and patterns over time.'}
          </Text>
        </View>
        {cravings.length === 0 && (
          <View style={s.emptyState}>
            <Text style={s.emptyEmoji}>📊</Text>
            <Text style={s.emptyTitle}>No Data Yet</Text>
            <Text style={s.emptyText}>Log some cravings to see your personalized insights and patterns.</Text>
          </View>
        )}
        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}
