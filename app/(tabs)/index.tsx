import { useCallback, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import { getEntries, getFactors, todayIso, upsertEntry } from '../../lib/storage';
import type { Factor } from '../../lib/factors';
import { theme } from '../../lib/theme';

type Values = Record<string, number | boolean>;

export default function Home() {
  const [factors, setFactors] = useState<Factor[]>([]);
  const [values, setValues] = useState<Values>({});
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const today = todayIso();

  const load = useCallback(async () => {
    const [fs, entries] = await Promise.all([getFactors(), getEntries()]);
    setFactors(fs);
    const todays = entries.find((e) => e.date === today);
    if (todays) {
      setValues(todays.values);
      setSavedAt(today);
    } else {
      const seed: Values = {};
      for (const f of fs) {
        if (f.kind === 'bool') seed[f.id] = false;
        else if (f.kind === 'scale') seed[f.id] = Math.floor(((f.min ?? 1) + (f.max ?? 10)) / 2);
        else seed[f.id] = 0;
      }
      setValues(seed);
      setSavedAt(null);
    }
  }, [today]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  function setNumber(id: string, raw: string) {
    const cleaned = raw.replace(/[^0-9.]/g, '');
    const n = cleaned === '' ? 0 : Number(cleaned);
    if (!Number.isFinite(n)) return;
    setValues((v) => ({ ...v, [id]: n }));
  }

  function bumpScale(id: string, delta: number, min: number, max: number) {
    setValues((v) => {
      const cur = typeof v[id] === 'number' ? (v[id] as number) : min;
      const next = Math.max(min, Math.min(max, cur + delta));
      return { ...v, [id]: next };
    });
  }

  function toggleBool(id: string) {
    setValues((v) => ({ ...v, [id]: !v[id] }));
  }

  async function save() {
    await upsertEntry({ date: today, values });
    setSavedAt(today);
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.date}>{today}</Text>
        <Text style={styles.h1}>Today&apos;s check-in</Text>
        {factors.length === 0 ? (
          <Text style={styles.empty}>
            No factors configured yet. Add some in Settings.
          </Text>
        ) : (
          factors.map((f) => (
            <View key={f.id} style={styles.card}>
              <Text style={styles.cardLabel}>{f.name}</Text>
              {f.kind === 'bool' ? (
                <Pressable
                  style={[
                    styles.boolBtn,
                    values[f.id] && styles.boolBtnOn,
                  ]}
                  onPress={() => toggleBool(f.id)}
                >
                  <Text
                    style={[
                      styles.boolBtnText,
                      values[f.id] && styles.boolBtnTextOn,
                    ]}
                  >
                    {values[f.id] ? 'Yes' : 'No'}
                  </Text>
                </Pressable>
              ) : f.kind === 'scale' ? (
                <View style={styles.scaleRow}>
                  <Pressable
                    style={styles.stepBtn}
                    onPress={() => bumpScale(f.id, -1, f.min ?? 1, f.max ?? 10)}
                  >
                    <Text style={styles.stepBtnText}>-</Text>
                  </Pressable>
                  <Text style={styles.scaleValue}>{Number(values[f.id] ?? 0)}</Text>
                  <Pressable
                    style={styles.stepBtn}
                    onPress={() => bumpScale(f.id, 1, f.min ?? 1, f.max ?? 10)}
                  >
                    <Text style={styles.stepBtnText}>+</Text>
                  </Pressable>
                  <Text style={styles.scaleHint}>
                    {f.min ?? 1} to {f.max ?? 10}
                  </Text>
                </View>
              ) : (
                <TextInput
                  style={styles.input}
                  keyboardType="decimal-pad"
                  value={String(values[f.id] ?? 0)}
                  onChangeText={(t) => setNumber(f.id, t)}
                  placeholderTextColor={theme.inkDim}
                />
              )}
            </View>
          ))
        )}
        {factors.length > 0 && (
          <Pressable style={styles.primaryBtn} onPress={save}>
            <Text style={styles.primaryBtnText}>
              {savedAt === today ? 'Update today\u2019s entry' : 'Save today\u2019s entry'}
            </Text>
          </Pressable>
        )}
        {savedAt === today && <Text style={styles.savedNote}>Saved for today.</Text>}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.bg },
  scroll: { padding: 20, paddingBottom: 48 },
  date: { color: theme.inkDim, fontSize: 13, marginBottom: 4 },
  h1: { color: theme.ink, fontSize: 24, fontWeight: '700', marginBottom: 16 },
  empty: { color: theme.inkDim, fontSize: 14, marginTop: 20 },
  card: {
    backgroundColor: theme.card,
    borderColor: theme.border,
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  cardLabel: { color: theme.ink, fontSize: 15, fontWeight: '600', marginBottom: 12 },
  boolBtn: {
    backgroundColor: theme.bg,
    borderColor: theme.border,
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
  },
  boolBtnOn: { backgroundColor: theme.accent, borderColor: theme.accent },
  boolBtnText: { color: theme.ink, fontSize: 15 },
  boolBtnTextOn: { color: theme.ink, fontWeight: '600' },
  scaleRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  stepBtn: {
    width: 40,
    height: 40,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: theme.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBtnText: { color: theme.ink, fontSize: 20, fontWeight: '600' },
  scaleValue: {
    color: theme.ink,
    fontSize: 22,
    fontWeight: '700',
    minWidth: 40,
    textAlign: 'center',
  },
  scaleHint: { color: theme.inkDim, fontSize: 12, marginLeft: 'auto' },
  input: {
    backgroundColor: theme.bg,
    borderColor: theme.border,
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
    color: theme.ink,
    fontSize: 16,
  },
  primaryBtn: {
    backgroundColor: theme.accent,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 8,
  },
  primaryBtnText: { color: theme.ink, fontSize: 16, fontWeight: '600' },
  savedNote: { color: theme.inkDim, fontSize: 13, textAlign: 'center', marginTop: 10 },
});
