import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { PRESET_FACTORS } from '../lib/factors';
import { setFactors, setOnboarded } from '../lib/storage';
import { theme } from '../lib/theme';

type Step = 'welcome' | 'pick';

export default function Onboarding() {
  const router = useRouter();
  const [step, setStep] = useState<Step>('welcome');
  const [selected, setSelected] = useState<string[]>([]);

  function toggle(id: string) {
    setSelected((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 5) return prev;
      return [...prev, id];
    });
  }

  async function finish() {
    const chosen = PRESET_FACTORS.filter((f) => selected.includes(f.id));
    await setFactors(chosen);
    await setOnboarded(true);
    router.replace('/(tabs)');
  }

  if (step === 'welcome') {
    return (
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        <View style={styles.welcomeInner}>
          <Text style={styles.logo}>Spiral</Text>
          <Text style={styles.tagline}>Know yourself, by yourself.</Text>
          <View style={styles.discBox}>
            <Text style={styles.discTitle}>Before you start</Text>
            <Text style={styles.discBody}>
              Spiral is self-knowledge tooling, not a medical device. It does not diagnose,
              treat, or advise on any condition. Your data stays on this device.
            </Text>
          </View>
          <Pressable style={styles.primaryBtn} onPress={() => setStep('pick')}>
            <Text style={styles.primaryBtnText}>I understand</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const canContinue = selected.length >= 3 && selected.length <= 5;

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.pickScroll}>
        <Text style={styles.h1}>Pick 3 to 5 factors</Text>
        <Text style={styles.sub}>
          What do you want to notice patterns in? You can change these later.
        </Text>
        <View style={styles.list}>
          {PRESET_FACTORS.map((f) => {
            const on = selected.includes(f.id);
            return (
              <Pressable
                key={f.id}
                style={[styles.row, on && styles.rowOn]}
                onPress={() => toggle(f.id)}
              >
                <Text style={[styles.rowText, on && styles.rowTextOn]}>{f.name}</Text>
                <Text style={[styles.rowMark, on && styles.rowMarkOn]}>
                  {on ? 'selected' : 'add'}
                </Text>
              </Pressable>
            );
          })}
        </View>
        <Text style={styles.count}>{selected.length} of 5 selected</Text>
        <Pressable
          style={[styles.primaryBtn, !canContinue && styles.btnDisabled]}
          disabled={!canContinue}
          onPress={finish}
        >
          <Text style={styles.primaryBtnText}>Start tracking</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.bg },
  welcomeInner: { flex: 1, padding: 24, justifyContent: 'center' },
  logo: { color: theme.ink, fontSize: 48, fontWeight: '700', letterSpacing: -1 },
  tagline: { color: theme.inkDim, fontSize: 18, marginTop: 8, marginBottom: 32 },
  discBox: {
    backgroundColor: theme.card,
    borderColor: theme.border,
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    marginBottom: 32,
  },
  discTitle: { color: theme.ink, fontSize: 14, fontWeight: '600', marginBottom: 6 },
  discBody: { color: theme.inkDim, fontSize: 14, lineHeight: 20 },
  primaryBtn: {
    backgroundColor: theme.accent,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  primaryBtnText: { color: theme.ink, fontSize: 16, fontWeight: '600' },
  btnDisabled: { opacity: 0.4 },
  pickScroll: { padding: 24, paddingBottom: 48 },
  h1: { color: theme.ink, fontSize: 28, fontWeight: '700', marginBottom: 6 },
  sub: { color: theme.inkDim, fontSize: 14, marginBottom: 20 },
  list: { gap: 10, marginBottom: 16 },
  row: {
    backgroundColor: theme.card,
    borderColor: theme.border,
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 14,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowOn: { borderColor: theme.accent },
  rowText: { color: theme.ink, fontSize: 16 },
  rowTextOn: { color: theme.ink, fontWeight: '600' },
  rowMark: { color: theme.inkDim, fontSize: 12, textTransform: 'uppercase' },
  rowMarkOn: { color: theme.accent },
  count: { color: theme.inkDim, fontSize: 13, marginBottom: 16, textAlign: 'center' },
});
