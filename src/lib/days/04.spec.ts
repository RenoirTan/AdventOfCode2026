import { describe, it, expect } from 'vitest';
import { getGeneratorReturn } from '../utils';
import { d04p1, d04p2, measureShortestInstruction } from './04';

const P1_MEASURE: Record<string, number> = {
  'rgbrgbrgbr': 3,
  '?rv': 2,
  'o??v???y': 5,
  '??bg?v??': 4,
  '??b?????': 1,
  '???': 1,
}
const P1_LINES = 'rgbrgbrgbr\n?rv\no??v???y\n??bg?v??\n??b?????\n???';
const P2_LINES = 'rro??\n?g\n?g???\n??r?????\n??g?\n??\nyy?v?o\n???v\nb?g??\n?y??v?or\n????r?o\n??\n?????\n?r??v?r';

describe('day 4', () => {
  it('part 1 unit', () => {
    for (const [key, value] of Object.entries(P1_MEASURE)) {
      expect([key, measureShortestInstruction(key)]).toStrictEqual([key, value]);
    }
  });
  it('part 1', () => {
    expect(getGeneratorReturn(d04p1(P1_LINES)).output).toStrictEqual('16');
  });
  it('part 2', () => {
    expect(getGeneratorReturn(d04p2(P2_LINES)).output).toStrictEqual('16');
  });
});
