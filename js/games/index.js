// Registry of all mini-games (see DEV.md for the contract).
import reindeer from './reindeer.js';
import snowball from './snowball.js';
import windowGame from './window.js';
import bridgehold from './bridgehold.js';
import gate from './gate.js';
import realspell from './realspell.js';
import sort from './sort.js';
import position from './position.js';
import middle from './middle.js';
import cage from './cage.js';
import sustain from './sustain.js';
import bursts from './bursts.js';
import syllables from './syllables.js';
import frozen from './frozen.js';
import sentences from './sentences.js';
import village from './village.js';
import echo from './echo.js';

export const GAMES = {
  reindeer, snowball, window: windowGame, bridgehold, gate,
  realspell, sort, position,
  middle, cage, sustain, bursts, syllables, frozen, sentences, village, echo,
};
