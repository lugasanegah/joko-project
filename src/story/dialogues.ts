import { BRANCH_DIALOGUES } from './branches';
import type { CardDialogueScript } from './types';
import { ACT1_DIALOGUES } from './dialogues/act1';
import { ACT2_DIALOGUES } from './dialogues/act2';
import { ACT3_DIALOGUES } from './dialogues/act3';
import { ACT4_DIALOGUES } from './dialogues/act4';
import { ACT5_DIALOGUES } from './dialogues/act5';
import { ACT6_DIALOGUES } from './dialogues/act6';

export const CARD_DIALOGUES: Record<string, CardDialogueScript> = {
  ...BRANCH_DIALOGUES,
  ...ACT1_DIALOGUES,
  ...ACT2_DIALOGUES,
  ...ACT3_DIALOGUES,
  ...ACT4_DIALOGUES,
  ...ACT5_DIALOGUES,
  ...ACT6_DIALOGUES,
};
