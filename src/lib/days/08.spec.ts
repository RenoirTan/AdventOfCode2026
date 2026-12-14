import { describe, it, expect } from 'vitest';
import { getGeneratorReturn } from '../utils';
import { d08p1, d08p2 } from './08';

const EXAMPLE = 'Seed: abcde\nPassword start: 60\nPassword length: 8';

describe('day 8', () => {
  it('part 1', () => {
    expect(getGeneratorReturn(d08p1(EXAMPLE)).output).toStrictEqual('dceacbed');
  });
  it('part 2', () => {
    expect(getGeneratorReturn(d08p2(EXAMPLE)).output).toStrictEqual('edebcaac');
  });
});
