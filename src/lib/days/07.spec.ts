import { describe, it, expect } from 'vitest';
import { getGeneratorReturn } from '../utils';
import { d07p1 } from './07';

const EXAMPLE =
  'A is at 10606,13707\nB is +17,-161 from A\nC is -91,+60 from D\nE is at 10379,13888\nG is +0,-0 from H\nSHOVEL is between F and C\nF is at 9960,13817\nD is between E and B';

describe('day 7', () => {
  it('part 1', () => {
    expect(getGeneratorReturn(d07p1(EXAMPLE)).output).toStrictEqual('10185,13797');
  });
});
