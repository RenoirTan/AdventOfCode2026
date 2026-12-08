import { describe, it, expect } from 'vitest';
import { d01p1, d01p2 } from './01';
import { getGeneratorReturn } from '../utils';

const EXAMPLE = `
57
57
55
57
76
78
57
45
43
78
43
76
43
78
57
45
57
76
43
43
76
`;

describe('day 1', () => {
  it('part 1', () => {
    expect(getGeneratorReturn(d01p1(EXAMPLE)).output).toBe('186276');
  });
  it('part 2', () => {
    expect(getGeneratorReturn(d01p2(EXAMPLE)).output).toBe('193050');
  });
});

