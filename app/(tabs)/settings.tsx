import { useCallback, useState } from 'react';
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useRouter } from 'expo-router';
import { PRESET_FACTORS, type Factor } from '../../lib/factors';
import {
  exportJson,
  getFactors,
  resetAll,
  setFactors,
} from '../../lib/storage';
import { theme } from '../../lib/theme';

export default function Settings() {
  const router = useRouter();
  const [selected, setSelected] = useState<string[]>([]);
  const [exportPreview, setExportPreview] = useState<string | null>(null);

  const load = useCallback(async () => {
    const fs = await getFactors();
    setSelected(fs.map((f) => f.id));
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  function toggle(id: string) {
    setSelected((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 5) return prev;
      return [...prev, id];
    });
  }

  async function saveFactors() {
    const chosen: Factor[] = PRESET_FACTORS.filter((f) => selected.includes(f.id));
    await setFactors(chosen);
    notify('Factors updated.');
  }

  async function doExport() {
    const json = await exportJson();
    setExportPreview(json);
  }

  function confirmReset() {
    if (Platform.OS === 'web') {
      const ok =
        typeof globalThis !== 'undefined' &&
        typeof (globalThis as { confirm?: (msg: string) => boolean }).confirm === 'function'
          ? (globalThis as { confirm: (msg: string) => boolean }).confirm(
              'Erase all Spiral data on this device?'
            )
          : true;
      if (ok) doReset();
      return;
    }
    Alert.alert('Reset all data', 'Erase all Spiral data on this device?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Reset', style: 'destructive', onPress: doReset },
    ]);
  }

  async function doReset() {
    await resetAll();
    setExportPreview(null);
    router.replace('/onboarding');
  }

  function notify(msg: string) {
    if (Platform.OS === 'web') {
      const g = globalThis as { alert?: (s: string) => void };
      if (typeof g.alert === 'function') g.alert(msg);
      return;
    }
    Alert.alert(msg);
  }

  const canSave = selected.length >= 3 && selected.length <= 5;

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.h1}>Settings</Text>

        <Text style={styles.section}>Tracked factors</Text>
        <Text style={styles.sub}>Pick 3 to 5. Changes apply to new entries.</Text>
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
                  {on ? 'tracked' : 'add'}
                </Text>
              </Pressable>
            );
          })}
        </View>
        <Pressable
          style={[styles.primaryBtn, !canSave && styles.btnDisabled]}
          disabled={!canSave}
          onPress={saveFactors}
        >
          <Text style={styles.primaryBtnText}>Save factors</Text>
        </Pressable>

        <Text style={[styles.section, { marginTop: 28 }]}>Data</Text>
        <Pressable style={styles.secondaryBtn} onPress={doExport}>
          <Text style={styles.secondaryBtnText}>Export data as JSON</Text>
        </Pressable>
        {exportPreview && (
          <View style={styles.exportBox}>
            <Text style={styles.exportLabel}>Copy the JSON below:</Text>
            <ScrollView style={styles.exportScroll}>
              <Text style={styles.exportText} selectable>
                {exportPreview}
              </Text>
            </ScrollView>
          </View>
        )}

        <Pressable style={[styles.secondaryBtn, styles.dangerBtn]} onPress={confirmReset}>
          <Text style={[styles.secondaryBtnText, styles.dangerText]}>Reset all data</Text>
        </Pressable>

        <Text style={styles.footer}>
          Spiral is self-knowledge tooling, not a medical device. Your data lives only on
          this device.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.bg },
  scroll: { padding: 20, paddingBottom: 48 },
  h1: { color: theme.ink, fontSize: 24, fontWeight: '700', marginBottom: 16 },
  section: { color: theme.ink, fontSize: 16, fontWeight: '600', marginBottom: 4 },
  sub: { color: theme.inkDim, fontSize: 13, marginBottom: 12 },
  list: { gap: 8, marginBottom: 12 },
  row: {
    backgroundColor: theme.card,
    borderColor: theme.border,
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowOn: { borderColor: theme.accent },
  rowText: { color: theme.ink, fontSize: 15 },
  rowTextOn: { fontWeight: '600' },
  rowMark: { color: theme.inkDim, fontSize: 11, textTransform: 'uppercase' },
  rowMarkOn: { color: theme.accent },
  primaryBtn: {
    backgroundColor: theme.accent,
    paddingVertical: 13,
    borderRadius: 10,
    alignItems: 'center',
  },
  primaryBtnText: { color: theme.ink, fontSize: 15, fontWeight: '600' },
  btnDisabled: { opacity: 0.4 },
  secondaryBtn: {
    backgroundColor: theme.card,
    borderColor: theme.border,
    borderWidth: 1,
    paddingVertical: 13,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
  },
  secondaryBtnText: { color: theme.ink, fontSize: 15 },
  dangerBtn: { borderColor: theme.danger },
  dangerText: { color: theme.danger },
  exportBox: {
    backgroundColor: theme.card,
    borderColor: theme.border,
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    marginTop: 10,
  },
  exportLabel: { color: theme.inkDim, fontSize: 12, marginBottom: 6 },
  exportScroll: { maxHeight: 200 },
  exportText: { color: theme.ink, fontSize: 12, fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace' },
  footer: {
    color: theme.inkDim,
    fontSize: 12,
    fontStyle: 'italic',
    textAlign: 'center',
    marginTop: 24,
    lineHeight: 18,
  },
});
