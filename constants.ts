
import { TalaDefinition } from './types';

export const TALAS: TalaDefinition[] = [
  {
    id: 'adi',
    name: 'Adi Talam (8 Beats)',
    description: 'The most common tala. 4-beat Laghu + two 2-beat Drutams.',
    beats: [
      { action: 'CLAP', label: '1' },
      { action: 'PINKY', label: '2' },
      { action: 'RING', label: '3' },
      { action: 'MIDDLE', label: '4' },
      { action: 'CLAP', label: '5' },
      { action: 'WAVE', label: '6' },
      { action: 'CLAP', label: '7' },
      { action: 'WAVE', label: '8' },
    ],
  },
  {
    id: 'adi_2_kalai',
    name: 'Adi Talam (2 Kalai)',
    description: 'Slow Adi Tala where each movement is performed twice.',
    beats: [
      { action: 'CLAP', label: '1' }, { action: 'CLAP', label: '·' },
      { action: 'PINKY', label: '2' }, { action: 'PINKY', label: '·' },
      { action: 'RING', label: '3' }, { action: 'RING', label: '·' },
      { action: 'MIDDLE', label: '4' }, { action: 'MIDDLE', label: '·' },
      { action: 'CLAP', label: '5' }, { action: 'CLAP', label: '·' },
      { action: 'WAVE', label: '6' }, { action: 'WAVE', label: '·' },
      { action: 'CLAP', label: '7' }, { action: 'CLAP', label: '·' },
      { action: 'WAVE', label: '8' }, { action: 'WAVE', label: '·' },
    ],
  },
  {
    id: 'rupaka',
    name: 'Rupaka Talam (3 Beats)',
    description: '2 Claps followed by a Wave.',
    beats: [
      { action: 'CLAP', label: '1' },
      { action: 'CLAP', label: '2' },
      { action: 'WAVE', label: '3' },
    ],
  },
  {
    id: 'misra_chapu',
    name: 'Misra Chapu (7 Beats)',
    description: '7-beat cycle with specific clap positions: 1, 2, 4, 6.',
    beats: [
      { action: 'CLAP', label: '1' },
      { action: 'CLAP', label: '2' },
      { action: 'WAVE', label: '3' },
      { action: 'CLAP', label: '4' },
      { action: 'WAVE', label: '5' },
      { action: 'CLAP', label: '6' },
      { action: 'WAVE', label: '7' },
    ],
  },
  {
    id: 'khanda_chapu',
    name: 'Khanda Chapu (5 Beats)',
    description: 'Commonly 2 + 3.',
    beats: [
      { action: 'CLAP', label: '1' },
      { action: 'CLAP', label: '2' },
      { action: 'WAVE', label: '3' },
      { action: 'CLAP', label: '4' },
      { action: 'WAVE', label: '5' },
    ],
  }
];

export const INITIAL_BPM = 60;
