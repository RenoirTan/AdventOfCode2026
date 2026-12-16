import { describe, it, expect } from 'vitest';
import { getGeneratorReturn } from '../utils';
import { d09p1, d09p2 } from './09';

const BOARDS = [
  `...#..
......
F...F.
L..7..
......
...#..`,
  `F-7
|#|
L-J`,

  `..........
.|.F..|...
..|....-..
...L.F-..J
L...#...-.
.....-...|
..7#L..|..
|.........
..||..-.-.
..........`
];

const P1_ANS = [290521, 50104, 1853455];
const P2_ANS = [662985, 50104, 2663193];

describe('day 9', () => {
  it('part 1', () => {
    for (let i = 0; i < BOARDS.length; i++) {
      expect(+getGeneratorReturn(d09p1(BOARDS[i])).output).toStrictEqual(P1_ANS[i]);
    }
  });
  it('part 2', () => {
    for (let i = 0; i < BOARDS.length; i++) {
      expect(+getGeneratorReturn(d09p2(BOARDS[i])).output).toStrictEqual(P2_ANS[i]);
    }
  });
});
