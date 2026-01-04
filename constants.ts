
import { TalaDefinition } from './types';

export const TALAS: TalaDefinition[] = [
  {
    id: 'adi',
    name: 'Adi Talam (8 Beats)',
    description: 'The most common tala in Carnatic music. It consists of a Laghu of 4 beats followed by two Drutams of 2 beats each.',
    beats: [
      { action: 'CLAP', label: 'Clap (1)' },
      { action: 'PINKY', label: 'Pinky (2)' },
      { action: 'RING', label: 'Ring (3)' },
      { action: 'MIDDLE', label: 'Middle (4)' },
      { action: 'CLAP', label: 'Clap (5)' },
      { action: 'WAVE', label: 'Wave (6)' },
      { action: 'CLAP', label: 'Clap (7)' },
      { action: 'WAVE', label: 'Wave (8)' },
    ],
  },
  {
    id: 'rupaka',
    name: 'Rupaka Talam (3 Beats)',
    description: 'Commonly counted as 3 beats in modern practice: 2 Claps followed by a Wave.',
    beats: [
      { action: 'CLAP', label: 'Clap (1)' },
      { action: 'CLAP', label: 'Clap (2)' },
      { action: 'WAVE', label: 'Wave (3)' },
    ],
  },
  {
    id: 'triputa',
    name: 'Tisra Triputa (7 Beats)',
    description: 'A Laghu of 3 beats followed by two Drutams of 2 beats each.',
    beats: [
      { action: 'CLAP', label: 'Clap (1)' },
      { action: 'PINKY', label: 'Pinky (2)' },
      { action: 'RING', label: 'Ring (3)' },
      { action: 'CLAP', label: 'Clap (4)' },
      { action: 'WAVE', label: 'Wave (5)' },
      { action: 'CLAP', label: 'Clap (6)' },
      { action: 'WAVE', label: 'Wave (7)' },
    ],
  },
  {
    id: 'misra_chapu',
    name: 'Misra Chapu (7 Beats)',
    description: 'Often counted as 3 claps with varying intervals: 2 + 3 + 2.',
    beats: [
      { action: 'CLAP', label: 'Clap (1)' },
      { action: 'CLAP', label: 'Clap (2)' },
      { action: 'CLAP', label: 'Clap (3)' },
    ],
  },
    {
    id: 'khanda_chapu',
    name: 'Khanda Chapu (5 Beats)',
    description: 'Divided as 2 + 3.',
    beats: [
      { action: 'CLAP', label: 'Clap (1)' },
      { action: 'CLAP', label: 'Clap (2)' },
    ],
  }
];

export const INITIAL_BPM = 60;
