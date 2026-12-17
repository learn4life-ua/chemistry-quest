export type StationId = 1 | 2 | 3 | 4 | 5;

export type AppView = 'welcome' | 'lab' | 'notebook' | 'reference' | 'methodology' | 'exit';

export interface ObservationLog {
  id: string;
  stationId: StationId;
  timestamp: string;
  title: string;
  detail: string;
  equation?: string;
}

export interface StationMeta {
  id: StationId;
  shortTitle: string;
  title: string;
  topic: string;
  curriculumTag: string;
  durationMin: number;
  codeDigit: string;
  codeDerivation: string;
  verifiedEquation: string;
  learningOutcome: string;
  briefing: string;
}

export interface QuestProgress {
  startedAt: number | null;
  completedAt: number | null;
  activeStation: StationId;
  completedStations: StationId[];
  unlockedDigits: Partial<Record<StationId, string>>;
  mistakesCount: number;
  hintsUsed: number;
  observations: ObservationLog[];
  studentName: string;
  studentGroup: string;
  doorUnlocked: boolean;
  soundEnabled: boolean;
}
