import type { DayProgress, DayResult } from '#lib/day-worker.ts';
import { isBreakpoint, toLines } from '../utils';

class Button {
  public press(val: number): number {
    return val;
  }

  toString(): string {
    return '[]';
  }

  public safePress(val: number): number {
    const result = this.press(val);
    return result.toString().length > 4 ? val : result;
  }
}

class FaceButton extends Button {
  face: number;

  public constructor(face: number) {
    super();
    this.face = face;
  }
}

class NumberButton extends FaceButton {
  public press(val: number): number {
    return val * 10 + this.face;
  }

  toString(): string {
    return `[${this.face}]`;
  }
}

class MultiplyButton extends FaceButton {
  public press(val: number): number {
    return val * this.face;
  }

  toString(): string {
    return `[*${this.face}]`;
  }
}

class DivideButton extends FaceButton {
  public press(val: number): number {
    return Math.floor(val / this.face);
  }

  toString(): string {
    return `[/${this.face}]`;
  }
}

class ReplaceButton extends Button {
  original: number;
  replaced: number;

  public constructor(original: number, replaced: number) {
    super();
    this.original = original;
    this.replaced = replaced;
  }

  public press(val: number): number {
    return +val.toString(10).replaceAll(this.original.toString(), this.replaced.toString());
  }

  toString(): string {
    return `[${this.original}->${this.replaced}]`;
  }
}

class OctalButton extends Button {
  public press(val: number): number {
    return +val.toString(8);
  }

  toString(): string {
    return '[oct]';
  }
}

class BackspaceButton extends Button {
  public press(val: number): number {
    return Math.floor(val / 10);
  }

  toString(): string {
    return '[bksp]';
  }
}

function parseButtons(input: string): Button[] {
  const processed = input
    .split(' ')
    .map((s) => s.trim())
    .filter((s) => /^\[.*\]$/.test(s));
  const array: Button[] = [];
  for (const s of processed) {
    if (/^\[\d+\]$/.test(s)) {
      array.push(new NumberButton(+s.slice(1, s.length - 1)));
    } else if (/^\[\*\d+\]$/.test(s)) {
      array.push(new MultiplyButton(+s.slice(2, s.length - 1)));
    } else if (/^\[\/\d+\]$/.test(s)) {
      array.push(new DivideButton(+s.slice(2, s.length - 1)));
    } else if (/^\[\d+->\d+\]$/.test(s)) {
      const splat = s.slice(1, s.length - 1).split('->');
      array.push(new ReplaceButton(+splat[0], +splat[1]));
    } else if (s === '[oct]') {
      array.push(new OctalButton());
    } else if (s === '[bksp]') {
      array.push(new BackspaceButton());
    }
  }
  return array;
}

function pressOnceForAll(frontier: Set<number>, keypad: Button[]): Set<number> {
  const vanguard = new Set<number>();
  for (const val of frontier) {
    for (const button of keypad) {
      vanguard.add(button.press(val));
    }
  }
  return vanguard;
}

function safePressOnceForAll(frontier: Set<number>, keypad: Button[]): Set<number> {
  const vanguard = new Set<number>();
  for (const val of frontier) {
    for (const button of keypad) {
      vanguard.add(button.safePress(val));
    }
  }
  return vanguard;
}

export function* d05p1(input: string): Generator<DayProgress, DayResult> {
  const keypad = parseButtons(toLines(input, { trim: true, ignoreEmptyLines: true }).join(''));
  let possibilities = new Set([0]);
  let frontier = new Set(possibilities);
  for (let i = 0; i < 3; i++) {
    frontier = pressOnceForAll(frontier, keypad);
    possibilities = possibilities.union(frontier);
  }
  const total = [...possibilities].reduce((a, b) => a + b);

  return {
    type: 'day-result',
    day: 5,
    part: 1,
    output: `${total}`
  };
}

export function* d05p2(input: string): Generator<DayProgress, DayResult> {
  const keypad = parseButtons(toLines(input, { trim: true, ignoreEmptyLines: true }).join(''));
  let possibilities = new Set([0]);
  while (true) {
    let frontier = safePressOnceForAll(possibilities, keypad);
    if (frontier.difference(possibilities).size <= 0) {
      break;
    }
    possibilities = possibilities.union(frontier);
  }
  const total = [...possibilities].reduce((a, b) => a + b);

  return {
    type: 'day-result',
    day: 5,
    part: 2,
    output: `${total}`
  };
}
