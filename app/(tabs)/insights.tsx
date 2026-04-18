import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { theme } from '../../lib/theme';

const EXAMPLES = [
  {
    title: 'Sleep and mood',
    body: 'When sleep is under 6 hours, mood averaged 4.2. On nights of 7 or more hours, mood averaged 6.8.',
  },
  {
    title: 'Workout days',
    body: 'Mood on workout days averaged 6.5 versus 5.3 on rest days.',
  },
  {
    title: 'Coffee late in the day',
    body: 'On days with 3 or more cups of coffee, sleep hours trended 0.6 lower than days with 1 or fewer.',
  },
];

export default function Insights() {
  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.h1}>Insights</Text>
        <Text style={styles.sub}>
          These are example patterns to show what insights will look like. They are not
          drawn from your data.
        </Text>
        {EXAMPLES.map((e) => (
          <View key={e.title} style={styles.card}>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>example</Text>
            </View>
            <Text style={styles.cardTitle}>{e.title}</Text>
            <Text style={styles.cardBody}>{e.body}</Text>
          </View>
        ))}
        <Text style={styles.footer}>
          Real insights from your own data will unlock after 14 days of entries.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.bg },
  scroll: { padding: 20, paddingBottom: 48 },
  h1: { color: theme.ink, fontSize: 24, fontWeight: '700', marginBottom: 6 },
  sub: { color: theme.inkDim, fontSize: 13, marginBottom: 18, lineHeight: 19 },
  card: {
    backgroundColor: theme.card,
    borderColor: theme.border,
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: theme.bg,
    borderColor: theme.accent,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 3,
    marginBottom: 10,
  },
  badgeText: {
    color: theme.accent,
    fontSize: 10,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  cardTitle: { color: theme.ink, fontSize: 16, fontWeight: '600', marginBottom: 6 },
  cardBody: { color: theme.inkDim, fontSize: 14, lineHeight: 20 },
  footer: {
    color: theme.inkDim,
    fontSize: 12,
    fontStyle: 'italic',
    textAlign: 'center',
    marginTop: 12,
  },
});
