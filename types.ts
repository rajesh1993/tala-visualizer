
export type TalaAction = 'CLAP' | 'PINKY' | 'RING' | 'MIDDLE' | 'INDEX' | 'WAVE';

export interface TalaBeat {
  action: TalaAction;
  label: string;
}

export interface TalaDefinition {
  id: string;
  name: string;
  beats: TalaBeat[];
  description: string;
}

export interface SoundConfig {
  frequency: number;
  waveType: OscillatorType;
  volume: number;
}

export type SoundSettings = Record<TalaAction, SoundConfig>;

export interface AppState {
  isPlaying: boolean;
  tempo: number;
  selectedTalaId: string;
  currentBeatIndex: number;
}
