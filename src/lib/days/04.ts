import type { DayProgress, DayResult } from "#lib/day-worker.ts";
import { isBreakpoint, toLines } from "../utils";


function matchesInstruction(instruction: string, code: string): boolean {
  for (let i = 0; i < instruction.length && i < code.length; i++) {
    if (instruction[i] !== '?' && code[i] !== '?' && instruction[i] !== code[i]) {
      return false;
    }
  }
  return true;
}

function instructionIsFilled(instruction: string): boolean {
  return instruction.indexOf('?') === -1;
}

function fillInstruction(instruction: string, code: string): string | null {
  if (!matchesInstruction(instruction, code)) {
    return null;
  }
  for (let i = 0; i < instruction.length; i++) {
    if (instruction[i] === '?' && i < code.length) {
      instruction = instruction.slice(0, i) + code[i] + instruction.slice(i + 1);
    }
  }
  return instruction;
}


function attemptWithLength(barcode: string, length: number): boolean {
  let instruction: string = barcode.substring(0, length);
  let filled = instructionIsFilled(instruction);
  for (let i = length; i < barcode.length; i += length) {
    if (!filled) {
      const updated = fillInstruction(instruction, barcode.slice(i));
      if (updated === null) {
        return false;
      } else {
        filled = instructionIsFilled(updated);
        instruction = updated;
      }
    } else if (!matchesInstruction(instruction, barcode.slice(i))) {
      return false;
    }
  }
  return true;
}

export function measureShortestInstruction(barcode: string): number {
  for (let length = 1; length < barcode.length; length++) {
    if (attemptWithLength(barcode, length)) {
      return length;
    }
  }
  return barcode.length;
}


export function* d04p1(input: string): Generator<DayProgress, DayResult> {
  const barcodes = toLines(input, { trim: true, ignoreEmptyLines: true });
  let total = 0;
  for (let i = 0; i < barcodes.length; i++) {
    total += measureShortestInstruction(barcodes[i]);
    if (isBreakpoint(i, barcodes.length, 100)) {
      yield {
        type: 'day-progress',
        day: 4,
        part: 1,
        progress: i / barcodes.length * 100,
      };
    }
  }

  return {
    type: 'day-result',
    day: 4,
    part: 1,
    output: `${total}`,
  }
}

// can be improved with binary search but oh well
export function* d04p2(input: string): Generator<DayProgress, DayResult> {
  const barcode = toLines(input, { trim: true, ignoreEmptyLines: true }).join('');

  for (let length = 1; length < barcode.length; length++) {
    if (isBreakpoint(length, barcode.length, 100)) {
      yield {
        type: 'day-progress',
        day: 4,
        part: 2,
        progress: length / barcode.length * 100,
      };
    }
    if (attemptWithLength(barcode, length)) {
      return {
        type: 'day-result',
        day: 4,
        part: 2,
        output: `${length}`,
      };
    }
  }

  return {
    type: 'day-result',
    day: 4,
    part: 2,
    output: `${barcode.length}`,
  };
}
