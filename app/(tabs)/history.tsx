import { useCallback, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import { getEntries, getFactors, last30DatesIso } from '../../lib/storage';
import type { DailyEntry } from '../../lib/storage';
import type { Factor } from '../../lib/factors';
import { theme } from '../../lib/theme';

export default function History() {
  const [factors, setFactors] = useState<Factor[]>([]);
  const [entries, setEntries] = useState<DailyEntry[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);

  const load = useCallback(async () => {
    const [fs, es] = await Promise.all([getFactors(), getEntries()]);
    setFactors(fs);
    setEntries(es);
    if (!activeId && fs.length > 0) setActiveId(fs[0].id);
  }, [activeId]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const activeFactor = factors.find((f) => f.id === activeId);
  const dates = useMemo(() => last30DatesIso(), []);

  const series = useMemo(() => {
    if (!activeFactor) return [] as { date: string; value: number | null }[];
    const map = new Map(entries.map((e) => [e.date, e]));
    return dates.map((d) => {
      const e = map.get(d);
      if (!e) return { date: d, value: null };
      const raw = e.values[activeFactor.id];
      if (raw === undefined) return { date: d, value: null };
      const n = typeof raw === 'boolean' ? (raw ? 1 : 0) : Number(raw);
      return { date: d, value: Number.isFinite(n) ? n : null };
    });
  }, [activeFactor, entries, dates]);

  const maxValue = useMemo(() => {
    const nums = series.map((s) => s.value).filter((v): v is number => v !== null);
    if (nums.length === 0) return 1;
    const m = Math.max(...nums);
    return m > 0 ? m : 1;
  }, [series]);

  const haveAny = series.some((s) => s.value !== null);

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.h1}>Last 30 days</Text>
        {factors.length === 0 ? (
          <Text style={styles.empty}>Add factors in Settings to see history.</Text>
        ) : (
          <>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.tabRow}
            >
              {factors.map((f) => {
                const on = f.id === activeId;
                return (
                  <Pressable
                    key={f.id}
                    style={[styles.tab, on && styles.tabOn]}
                    onPress={() => setActiveId(f.id)}
                  >
                    <Text style={[styles.tabText, on && styles.tabTextOn]}>{f.name}</Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            <View style={styles.chartCard}>
              {!haveAny ? (
                <Text style={styles.empty}>No entries yet for this factor.</Text>
              ) : (
                <View style={styles.chartRow}>
                  {series.map((s) => (
                    <View key={s.date} style={styles.barCol}>
                      <View style={styles.barTrack}>
                        {s.value !== null && (
                          <View
                            style={[
                              styles.barFill,
                              { height: `${Math.max(4, (s.value / maxValue) * 100)}%` },
                            ]}
                          />
                        )}
                      </View>
                    </View>
                  ))}
                </View>
              )}
              <View style={styles.axisRow}>
                <Text style={styles.axisText}>30d ago</Text>
                <Text style={styles.axisText}>today</Text>
              </View>
            </View>

            {activeFactor && (
              <View style={styles.legend}>
                <Text style={styles.legendText}>
                  {activeFactor.kind === 'bool'
                    ? 'Bool factor: filled bar = yes.'
                    : `Range scale: 0 to ${maxValue}.`}
                </Text>
              </View>
            )}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.bg },
  scroll: { padding: 20, paddingBottom: 48 },
  h1: { color: theme.ink, fontSize: 24, fontWeight: '700', marginBottom: 16 },
  empty: { color: theme.inkDim, fontSize: 14 },
  tabRow: { gap: 8, paddingBottom: 12 },
  tab: {
    backgroundColor: theme.card,
    borderColor: theme.border,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  tabOn: { backgroundColor: theme.accent, borderColor: theme.accent },
  tabText: { color: theme.inkDim, fontSize: 13 },
  tabTextOn: { color: theme.ink, fontWeight: '600' },
  chartCard: {
    backgroundColor: theme.card,
    borderColor: theme.border,
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    marginTop: 8,
  },
  chartRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    height: 140,
    gap: 2,
  },
  barCol: { flex: 1, height: '100%' },
  barTrack: {
    flex: 1,
    backgroundColor: theme.bg,
    borderRadius: 2,
    justifyContent: 'flex-end',
  },
  barFill: {
    backgroundColor: theme.accent,
    borderRadius: 2,
  },
  axisRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  axisText: { color: theme.inkDim, fontSize: 11 },
  legend: { marginTop: 12 },
  legendText: { color: theme.inkDim, fontSize: 12 },
});
