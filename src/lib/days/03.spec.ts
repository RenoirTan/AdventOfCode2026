import { describe, it, expect } from 'vitest';
import { getGeneratorReturn } from '../utils';
import { d03p1, d03p2 } from './03';

const P1: Record<string, number> = {
  '#...#\n.....\n.....\n.....\n#...#': 1,
  '.#..#\n.....\n.....\n.#..#\n.....': 1,
  '.....\n.....\n.##..\n.##..\n.....': 1,
  '#.###\n.##.#\n##.##\n.#.#.\n.##.#': 1,
  '#..#\n.##.\n.##.\n#..#': 2,
  '#...#\n.....\n..#.#\n.....\n#.#.#': 2,
  '#...#..\n.......\n..#...#\n.......\n#...#..\n.......\n..#...#': 2,
  '.##..\n.##.#\n.....\n#.##.\n..##.': 2,
  '#.#.#\n.....\n#.#.#\n.....\n#.#.#': 5,
  '#####\n#####\n#####\n#####\n#####': 30
};

const P2: Record<string, number> = {
  '#...#\n.....\n.....\n.....\n#...#': 1,
  '.#...\n....#\n.....\n#....\n...#.': 1,
  '..#..\n.....\n#...#\n.....\n..#..': 1,
  '....#..\n.......\n#......\n.......\n......#\n.......\n..#....': 1,
  '#..#..#\n.......\n.......\n#..#..#\n.......\n.......\n#..#..#': 6,
  '..#....\n....#..\n.#....#\n...#...\n#....#.\n..#....\n....#..': 6,
  '#.###\n.##.#\n##.##\n.#.#.\n.##.#': 5,
  '#######\n#######\n#######\n#######\n#######\n#######\n#######': 196
};

describe('day 2', () => {
  it('part 1', () => {
    for (const [key, value] of Object.entries(P1)) {
      expect(getGeneratorReturn(d03p1(key)).output).toBe(String(value));
    }
  });
  it('part 2', () => {
    for (const [key, value] of Object.entries(P2)) {
      expect(getGeneratorReturn(d03p2(key)).output).toBe(String(value));
    }
  });
});


