import { describe, it, expect } from 'vitest';
import { getGeneratorReturn } from '../utils';
import { d06p1, d06p2 } from './06';

const EXAMPLE = '7-8\n6-9,8\n1-4,6\n5-7,6,2\n9-2,4\n3-1\n8-3\n@1:11,20;2:10,22;3:12,20#7';

describe('day 6', () => {
  it('part 1', () => {
    expect(getGeneratorReturn(d06p1(EXAMPLE)).output).toStrictEqual('6');
  });
  it('part 2', () => {
    expect(getGeneratorReturn(d06p2(EXAMPLE)).output.split('\n')[1]).toStrictEqual('12,22');
  });
});
