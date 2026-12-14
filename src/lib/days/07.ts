import type { DayProgress, DayResult } from '#lib/day-worker.ts';
import { toLines } from '../utils';
import { Matrix, solve as solveSystem } from 'ml-matrix';

type Coordinates = {
  x: number;
  y: number;
};
type Equation = { terms: [string, number][]; rhs: Coordinates };

class Statement {
  subject: string;

  constructor(subject: string) {
    this.subject = subject;
  }

  toString(): string {
    return `${this.subject} is somewhere`;
  }

  public toEquation(): Equation {
    return { terms: [], rhs: { x: 0, y: 0 } };
  }
}

class LiteralStatement extends Statement {
  coords: Coordinates;

  constructor(subject: string, coords: Coordinates) {
    super(subject);
    this.coords = coords;
  }

  toString(): string {
    return `${this.subject} is at ${this.coords.x},${this.coords.y}`;
  }

  public toEquation(): Equation {
    return { terms: [[this.subject, 1]], rhs: { x: this.coords.x, y: this.coords.y } };
  }
}

class RelativeStatement extends Statement {
  offset: Coordinates;
  reference: string;

  constructor(subject: string, offset: Coordinates, reference: string) {
    super(subject);
    this.offset = offset;
    this.reference = reference;
  }

  toString(): string {
    return `${this.subject} is ${this.offset.x},${this.offset.y} from ${this.reference}`;
  }

  public toEquation(): Equation {
    return {
      terms: [
        [this.subject, 1],
        [this.reference, -1]
      ],
      rhs: { x: this.offset.x, y: this.offset.y }
    };
  }
}

class BetweenStatement extends Statement {
  a: string;
  b: string;

  constructor(subject: string, a: string, b: string) {
    super(subject);
    this.a = a;
    this.b = b;
  }

  toString(): string {
    return `${this.subject} is between ${this.a} and ${this.b}`;
  }

  public toEquation(): Equation {
    return {
      terms: [
        [this.subject, -2],
        [this.a, 1],
        [this.b, 1]
      ],
      rhs: { x: 0, y: 0 }
    };
  }
}

function parseStatements(lines: string[]): Statement[] {
  const statements = [] as Statement[];
  for (const line of lines) {
    if (/^[A-Z]+ is at \d+,\d+$/.test(line)) {
      const splat = line.split(' ');
      const subject = splat[0];
      const [x, y] = splat[3].split(',');
      statements.push(new LiteralStatement(subject, { x: +x, y: +y }));
    } else if (/^[A-Z]+ is [-\+]\d+,[-\+]\d+ from [A-Z]+$/.test(line)) {
      const splat = line.split(' ');
      const subject = splat[0];
      const [x, y] = splat[2].split(',');
      const reference = splat[4];
      statements.push(new RelativeStatement(subject, { x: +x, y: +y }, reference));
    } else if (/^[A-Z]+ is between [A-Z]+ and [A-Z]+$/.test(line)) {
      const splat = line.split(' ');
      const subject = splat[0];
      const a = splat[3];
      const b = splat[5];
      statements.push(new BetweenStatement(subject, a, b));
    }
  }
  return statements;
}

function solve(statements: Statement[], target: string): Coordinates {
  const columns = new Map<string, number>();
  const equations = statements.map((s) => s.toEquation());
  for (const equation of equations) {
    for (const [name] of equation.terms) {
      if (!columns.has(name)) columns.set(name, columns.size);
    }
  }
  const index = columns.get(target);
  if (index === undefined) {
    throw new Error(`${target} is not in the input`);
  }

  const A = new Matrix(
    equations.map((eqn) => {
      const row = new Array<number>(columns.size).fill(0);
      for (const [name, coefficient] of eqn.terms) {
        row[columns.get(name)!] += coefficient;
      }
      return row;
    })
  );
  const B = new Matrix(equations.map(({ rhs: { x, y } }) => [x, y]));
  let X: Matrix;
  if (A.rows < A.columns) {
    // For day 7, the number of equations < number of variables,
    // so ml-matrix complains of Error: LU matrix is singular
    // Instead, solve for AA^TY = B where X = A^TY and AA^T is (hopefully) full-rank square matrix
    const Y = solveSystem(A.mmul(A.transpose()), B);
    X = A.transposeMultiply(Y);
  } else {
    // can just solve normally
    X = solveSystem(A, B);
  }
  const [x, y] = X.to2DArray()[index];
  return { x: Math.round(x), y: Math.round(y) };
}

export function* d07p1(input: string): Generator<DayProgress, DayResult> {
  const statements = parseStatements(toLines(input, { trim: true, ignoreEmptyLines: true }));
  const { x, y } = solve(statements, 'SHOVEL');
  return {
    type: 'day-result',
    day: 7,
    part: 1,
    output: `${x},${y}`
  };
}

export function* d07p2(input: string): Generator<DayProgress, DayResult> {
  const statements = parseStatements(toLines(input, { trim: true, ignoreEmptyLines: true }));
  const { x, y } = solve(statements, 'X');
  return {
    type: 'day-result',
    day: 7,
    part: 2,
    output: `${x},${y}`
  };
}
