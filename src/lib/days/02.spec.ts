import { describe, it, expect } from 'vitest';
import { getGeneratorReturn } from '../utils';
import { d02p1, d02p2 } from './02';

const P1 = {
  roygbv: '11',
  vbgyor: '30',
  vvvvvv: '35',
};

const P2 = {
  rybryb: '32',
  vrvbvg: '33',
  groovyyoyo: '55',
  roygbvroygbvroygbv: '103',
};

describe('day 2', () => {
  it('part 1', () => {
    for (const [key, value] of Object.entries(P1)) {
      expect(getGeneratorReturn(d02p1(key)).output).toBe(value);
    }
  });
  it('part 2', () => {
    for (const [key, value] of Object.entries(P2)) {
      expect(getGeneratorReturn(d02p2(key)).output).toBe(value);
    }
  });
});


