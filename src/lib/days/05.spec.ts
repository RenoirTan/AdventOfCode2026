import { describe, it, expect } from 'vitest';
import { getGeneratorReturn } from '../utils';
import { d05p1, d05p2 } from './05';

const EXAMPLE = '[9] [*9] [/2] [1->9] [oct] [bksp]';

describe('day 5', () => {
  it('part 1', () => {
    expect(getGeneratorReturn(d05p1(EXAMPLE)).output).toStrictEqual('4268');
  });
  it('part 2', () => {
    expect(getGeneratorReturn(d05p2(EXAMPLE)).output).toStrictEqual('35332647');
  });
});
