import type { DayProgress, DayResult } from '#lib/day-worker.ts';
import { toLines } from '../utils';

// NEWS
// o for obstructions
// v for neighboring connectable wires
type Neighbors = { o: number; v: number };
type Coordinates = { x: number; y: number };
type SideCoords = Coordinates & { vert: boolean };
type SideAssignmentGrid = (boolean | null)[][];
type SideAssignmentGrid2D = { vert: SideAssignmentGrid; hori: SideAssignmentGrid };
type Change = SideCoords & { old: boolean | null };
type State = SideAssignmentGrid2D & {
  board: string[];
  traceCellCount: number;
  dsu: RollbackDSU;
  changes: Change[];
};


// disjoint set to keep track of connected cells
class RollbackDSU {
  parent: number[];
  size: number[];
  history: { child: number; root: number; oldSize: number }[] = [];

  constructor(n: number) {
    this.parent = Array.from({ length: n }, (_, i) => i);
    this.size = new Array(n).fill(1);
  }

  find(x: number): number {
    while (this.parent[x] !== x) x = this.parent[x];
    return x;
  }

  componentSize(x: number): number {
    return this.size[this.find(x)];
  }

  // true if not previously in the same component
  // false if already in the same component -> implies a and b are now in a loop
  union(a: number, b: number): boolean {
    let ra = this.find(a);
    let rb = this.find(b);
    if (ra === rb) return false;
    if (this.size[ra] < this.size[rb]) [ra, rb] = [rb, ra];
    this.history.push({ child: rb, root: ra, oldSize: this.size[ra] });
    this.parent[rb] = ra;
    this.size[ra] += this.size[rb];
    return true;
  }

  snapshot(): number {
    return this.history.length;
  }

  rollback(snapshot: number): void {
    while (this.history.length > snapshot) {
      const { child, root, oldSize } = this.history.pop()!;
      this.parent[child] = child;
      this.size[root] = oldSize;
    }
  }
}

const BASE_PRINT_TIMES: Record<string, number> = {
  '|': 2,
  '-': 3,
  F: 5,
  '7': 7,
  L: 11,
  J: 13
};

function getNeighborsOf(board: string[], { x, y }: Coordinates): Neighbors {
  const height = board.length;
  const width = board[0].length;
  const n = y <= 0 ? null : board[y - 1][x];
  const s = y >= height - 1 ? null : board[y + 1][x];
  const w = x <= 0 ? null : board[y][x - 1];
  const e = x >= width - 1 ? null : board[y][x + 1];
  let o = 0;
  o |= 8 * Number(!n || n === '#' || n === '-' || n === 'L' || n === 'J');
  o |= 4 * Number(!e || e === '#' || e === '|' || e === 'L' || e === 'F');
  o |= 2 * Number(!w || w === '#' || w === '|' || w === 'J' || w === '7');
  o |= Number(!s || s === '#' || s === '-' || s === 'F' || s === '7');
  let v = 0;
  v |= 8 * Number(n === '|' || n === 'F' || n === '7');
  v |= 4 * Number(e === '-' || e === '7' || e === 'J');
  v |= 2 * Number(w === '-' || w === 'F' || w === 'L');
  v |= Number(s === '|' || s === 'L' || s === 'J');
  return { o, v };
}

function fixCell({ o, v }: Neighbors): string | null {
  switch (v) {
    case 9:
      return '|';
    case 6:
      return '-';
    case 5:
      return 'F';
    case 3:
      return '7';
    case 12:
      return 'L';
    case 10:
      return 'J';
  }
  switch (o) {
    case 6:
      return '|';
    case 9:
      return '-';
    case 10:
      return 'F';
    case 12:
      return '7';
    case 3:
      return 'L';
    case 5:
      return 'J';
  }
  return null;
}

function passBoard(board: string[]): boolean {
  let changed = false;
  const height = board.length;
  const width = board[0].length;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (board[y][x] !== '.') continue;
      const n = getNeighborsOf(board, { x, y });
      const c = fixCell(n);
      if (!!c) {
        board[y] = board[y].slice(0, x) + c + board[y].slice(x + 1, width);
        changed = true;
      }
    }
  }
  return changed;
}

function fixBoard(board: string[]): string[] {
  while (passBoard(board)) { }
  return board;
}

function boardToString(board: string[]): string {
  return board.join('\n');
}

function calculatePositionFactor({ x, y }: Coordinates): number {
  return 1 + x * 1000 + y;
}

function calculateCellTime(c: string, coords: Coordinates = { x: 0, y: 0 }): number {
  return (BASE_PRINT_TIMES[c] ?? 0) * calculatePositionFactor(coords);
}

function calculateTime(board: string[]): number {
  const height = board.length;
  const width = board[0].length;
  let total = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      total += calculateCellTime(board[y][x], { x, y });
    }
  }
  return total;
}

// for part 2, each side is a node, and each cell is an edge
// reframe this as a constraint satisfaction problem where null is unsure
// assume board is not inconsistent
function getVerticallyConnected(board: string[], { x, y }: Coordinates): boolean | null {
  if (y === 0 || y === board.length || x === board[0].length) {
    return false;
  }
  const above = board[y - 1][x];
  const below = board[y][x];
  if (above === '.' && below === '.') {
    return null;
  }
  if (
    above === '|' ||
    above === 'F' ||
    above === '7' ||
    below === '|' ||
    below === 'L' ||
    below === 'J'
  ) {
    return true;
  }
  return false;
}

function getHorizontallyConnected(board: string[], { x, y }: Coordinates): boolean | null {
  if (x === 0 || x === board[0].length || y === board.length) {
    return false;
  }
  const left = board[y][x - 1];
  const right = board[y][x];
  if (left === '.' && right === '.') {
    return null;
  }
  if (
    left === '-' ||
    left === 'F' ||
    left === 'L' ||
    right === '-' ||
    right === '7' ||
    right === 'J'
  ) {
    return true;
  }
  return false;
}

function getSideAssignmentGrid2D(board: string[]): SideAssignmentGrid2D {
  const height = board.length;
  const width = board[0].length;
  const vert = [] as SideAssignmentGrid;
  const hori = [] as SideAssignmentGrid;
  for (let y = 0; y <= height; y++) {
    const vRow = [] as (boolean | null)[];
    const hRow = [] as (boolean | null)[];
    for (let x = 0; x <= width; x++) {
      vRow.push(getVerticallyConnected(board, { x, y }));
      hRow.push(getHorizontallyConnected(board, { x, y }));
    }
    vert.push(vRow);
    hori.push(hRow);
  }
  return { vert, hori };
}

function selectUnassignedVar({ vert, hori }: SideAssignmentGrid2D): SideCoords | null {
  const height = hori.length;
  const width = vert[0].length;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (vert[y][x] === null) return { x, y, vert: true };
    }
  }
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (hori[y][x] === null) return { x, y, vert: false };
    }
  }
  return null;
}

function getCellSides(x: number, y: number): SideCoords[] {
  return [
    { x, y, vert: true },
    { x: x + 1, y, vert: false },
    { x, y, vert: false },
    { x, y: y + 1, vert: true },
  ];
}

function getSideCells(side: SideCoords, board: string[]): [Coordinates, Coordinates] | null {
  const height = board.length;
  const width = board[0].length;
  if (side.vert) {
    if (side.y <= 0 || side.y >= height || side.x < 0 || side.x >= width) return null;
    return [
      { x: side.x, y: side.y - 1 },
      { x: side.x, y: side.y }
    ];
  }
  if (side.x <= 0 || side.x >= width || side.y < 0 || side.y >= height) return null;
  return [
    { x: side.x - 1, y: side.y },
    { x: side.x, y: side.y }
  ];
}

// connects cells that share the same side
// reject if new connection forms a loop smaller than correct size
function addTrueEdgeToDsu(state: State, side: SideCoords): boolean {
  const cells = getSideCells(side, state.board);
  if (!cells) return false;
  const width = state.board[0].length;
  const a = cells[0].y * width + cells[0].x;
  const b = cells[1].y * width + cells[1].x;
  if (!state.dsu.union(a, b)) {
    return state.dsu.componentSize(a) >= state.traceCellCount;
  }
  return true;
}

// add side to the state and update connected cells
// if connecting cells results in a loop smaller than the intended size
// return false
function assignSide(state: State, side: SideCoords, value: boolean): boolean {
  const grid = side.vert ? state.vert : state.hori;
  const current = grid[side.y][side.x];
  if (current === value) return true;
  if (current !== null) return false;
  if (value && !addTrueEdgeToDsu(state, side)) return false;
  grid[side.y][side.x] = value;
  state.changes.push({ ...side, old: current });
  return true;
}

function undoChanges(state: State, checkpoint: number): void {
  while (state.changes.length > checkpoint) {
    const change = state.changes.pop()!;
    const grid = change.vert ? state.vert : state.hori;
    grid[change.y][change.x] = change.old;
  }
}

// fix sides to true or false if we already hit the target for that cell
// for example, if a '.' already has 2 connected sides, the other 2 sides must be disconnected
function propagate(state: State, initialSides: SideCoords[] | null): boolean {
  const height = state.board.length;
  const width = state.board[0].length;
  const queue: number[] = [];
  const inQueue = new Set<number>();
  const getId = ({ x, y }: Coordinates) => y * width + x;
  const getCoords = (id: number): Coordinates => ({
    x: id % width,
    y: Math.floor(id / width)
  });
  const enqueueCell = ({ x, y }: Coordinates) => {
    if (x < 0 || x >= width || y < 0 || y >= height) return;
    const id = getId({ x, y });
    if (inQueue.has(id)) return;
    inQueue.add(id);
    queue.push(id);
  };
  const enqueueSide = (side: SideCoords) => {
    const cells = getSideCells(side, state.board);
    if (!cells) return;
    enqueueCell({ x: cells[0].x, y: cells[0].y });
    enqueueCell({ x: cells[1].x, y: cells[1].y });
  };
  if (initialSides === null) {
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) enqueueCell({ x, y });
    }
  } else {
    for (const side of initialSides) enqueueSide(side);
  }
  let head = 0;
  while (head < queue.length) {
    const id = queue[head++];
    inQueue.delete(id);
    const { x, y } = getCoords(id);
    const target = state.board[y][x] === '#' ? 0 : 2;
    let trueCount = 0;
    let falseCount = 0;
    const unknowns: SideCoords[] = [];
    for (const side of getCellSides(x, y)) {
      const value = side.vert ? state.vert[side.y][side.x] : state.hori[side.y][side.x];
      if (value === true) trueCount++;
      else if (value === false) falseCount++;
      else unknowns.push(side);
    }
    // invalid states, return false
    if (trueCount > target || falseCount > 4 - target) return false;
    if (unknowns.length === 0) {
      if (trueCount !== target) return false;
      continue;
    }
    // fix the other sides when target reached
    if (trueCount === target) {
      for (const side of unknowns) {
        if (!assignSide(state, side, false)) return false;
        enqueueSide(side);
      }
    } else if (falseCount === 4 - target) {
      for (const side of unknowns) {
        if (!assignSide(state, side, true)) return false;
        enqueueSide(side);
      }
    }
  }
  return true;
}

function createSearchState(board: string[]): State | null {
  const grids = getSideAssignmentGrid2D(board);
  const height = board.length;
  const width = board[0].length;
  let traceCellCount = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (board[y][x] !== '#') traceCellCount++;
    }
  }
  const state: State = {
    ...grids,
    board,
    traceCellCount,
    dsu: new RollbackDSU(height * width),
    changes: []
  };
  for (let y = 0; y <= height; y++) {
    for (let x = 0; x <= width; x++) {
      if (grids.vert[y][x] === true && !addTrueEdgeToDsu(state, { x, y, vert: true })) return null;
      if (grids.hori[y][x] === true && !addTrueEdgeToDsu(state, { x, y, vert: false })) return null;
    }
  }
  return state;
}

// le traditional CSP
function backtrackingSearch(state: State): boolean {
  const variable = selectUnassignedVar(state);
  if (!variable) return true;
  for (const value of [true, false]) {
    // store checkpoints to restore later
    const changeCheckpoint = state.changes.length;
    const dsuCheckpoint = state.dsu.snapshot();
    // assign and propagate updates state and checks for satisfiability
    if (assignSide(state, variable, value) && propagate(state, [variable])) {
      if (backtrackingSearch(state)) return true;
    }
    // unassign if fail
    undoChanges(state, changeCheckpoint);
    state.dsu.rollback(dsuCheckpoint);
  }
  return false;
}

function solvePart2(board: string[]): SideAssignmentGrid2D | null {
  const state = createSearchState(board);
  if (!state) return null;
  if (!propagate(state, null)) return null;
  if (!backtrackingSearch(state)) return null;
  return { vert: state.vert, hori: state.hori };
}

function tileFromSides(n: boolean, e: boolean, w: boolean, s: boolean): string | null {
  if (n && s) return '|';
  if (e && w) return '-';
  if (e && s) return 'F';
  if (w && s) return '7';
  if (n && e) return 'L';
  if (n && w) return 'J';
  return null;
}

function applySideAssignment(
  board: string[],
  { vert, hori }: SideAssignmentGrid2D
): string[] | null {
  const result = [...board];
  const height = board.length;
  const width = board[0].length;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (board[y][x] !== '.') continue;
      const n = vert[y][x];
      const e = hori[y][x + 1];
      const w = hori[y][x];
      const s = vert[y + 1][x];
      if (n === null || e === null || w === null || s === null) return null;
      const tile = tileFromSides(n, e, w, s);
      if (!tile) return null;
      result[y] = result[y].slice(0, x) + tile + result[y].slice(x + 1);
    }
  }
  return result;
}

export function* d09p1(input: string): Generator<DayProgress, DayResult> {
  const board = toLines(input, { trim: true, ignoreEmptyLines: true });
  fixBoard(board);
  return {
    type: 'day-result',
    day: 9,
    part: 1,
    output: `${calculateTime(board)}`
  };
}

export function* d09p2(input: string): Generator<DayProgress, DayResult> {
  const board = toLines(input, { trim: true, ignoreEmptyLines: true });
  fixBoard(board);
  const assignment = solvePart2(board);
  if (!assignment) throw new Error('no solution for day 9 part 2');
  const repaired = applySideAssignment(board, assignment);
  if (!repaired) throw new Error('invalid assignment for day 9 part 2');
  return {
    type: 'day-result',
    day: 9,
    part: 2,
    output: `${calculateTime(repaired)}`
  };
}
