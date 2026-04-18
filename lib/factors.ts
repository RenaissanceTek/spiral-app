export type FactorKind = 'scale' | 'number' | 'bool';

export type Factor = {
  id: string;
  name: string;
  kind: FactorKind;
  min?: number;
  max?: number;
};

export const PRESET_FACTORS: Factor[] = [
  { id: 'mood', name: 'Mood', kind: 'scale', min: 1, max: 10 },
  { id: 'sleep_hours', name: 'Sleep (hours)', kind: 'number', min: 0, max: 14 },
  { id: 'drinks', name: 'Alcoholic drinks', kind: 'number', min: 0, max: 20 },
  { id: 'workouts', name: 'Worked out', kind: 'bool' },
  { id: 'coffee_cups', name: 'Coffee (cups)', kind: 'number', min: 0, max: 10 },
  { id: 'steps', name: 'Steps (thousands)', kind: 'number', min: 0, max: 50 },
  { id: 'screen_time', name: 'Screen time (hours)', kind: 'number', min: 0, max: 20 },
  { id: 'meditation', name: 'Meditated', kind: 'bool' },
];

export function factorById(id: string): Factor | undefined {
  return PRESET_FACTORS.find((f) => f.id === id);
}
