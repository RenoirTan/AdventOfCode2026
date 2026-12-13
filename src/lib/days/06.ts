import type { DayProgress, DayResult } from '#lib/day-worker.ts';
import { isBreakpoint, toLines } from '../utils';
import { Matrix, solve } from 'ml-matrix';

type AdjacencyList = Map<number, Set<number>>;
type Coordinates = { x: number; y: number };
type AnchorsAndTarget = {
  anchors: Map<number, Coordinates>;
  target: number;
};

const DEFAULT_POINTS: Record<number, Coordinates> = {
  1: { x: 47, y: 30 },
  2: { x: 29, y: 59 },
  3: { x: 56, y: 35 }
};

// @1:47,30;2:29,59;3:56,35#2026
// @1:11,20;2:10,22;3:12,20#7
function getAnchorsAndTarget(lines: string[]): AnchorsAndTarget {
  for (const line of lines) {
    if (!/^@(\d+:\d+,\d+)(;\d+:\d+,\d+)*#\d+$/.test(line)) {
      continue;
    }
    const [left, right] = line.slice(1).split('#');
    const splat = left.split(';');
    const anchors = splat.map((anchorString) => {
      const [node, coords] = anchorString.split(':');
      const [x, y] = coords.split(',');
      return [+node, { x: +x, y: +y } satisfies Coordinates] as [number, Coordinates];
    });
    return {
      anchors: new Map(anchors),
      target: +right
    };
  }
  return {
    anchors: new Map(Object.entries(DEFAULT_POINTS).map(([k, v]) => [+k, v])),
    target: 2026
  };
}

function getAdjList(lines: string[]): AdjacencyList {
  const adjList = new Map<number, Set<number>>();
  for (const line of lines) {
    if (!/^\d+-\d+(,\d+)*,?$/.test(line)) {
      continue;
    }
    const [leftString, rightString] = line.split('-', 2);
    const left = +leftString;
    const right = rightString.split(',').map((s) => +s);
    const leftNeighbors = adjList.get(left) ?? new Set();
    adjList.set(left, leftNeighbors.union(new Set(right)));
    const leftSet = new Set([left]);
    for (const r of right) {
      const rightNeigbors = adjList.get(r) ?? new Set();
      adjList.set(r, rightNeigbors.union(leftSet));
    }
  }
  return adjList;
}

function findCorners(adjList: AdjacencyList): Set<number> {
  return new Set(
    adjList
      .entries()
      .filter(([_, neighbors]) => neighbors.size === 2)
      .map(([node, _]) => node)
  );
}

// travel diagonally from one corner to center
export function* d06p1(input: string): Generator<DayProgress, DayResult> {
  const adjList = getAdjList(toLines(input, { trim: true, ignoreEmptyLines: true }));
  const length = Math.floor(Math.sqrt(adjList.size));
  const targetLength = Math.floor(length / 2);
  let current = findCorners(adjList).keys().next().value!;
  let previous: number | null = null;
  for (let i = 0; i < targetLength; i++) {
    if (isBreakpoint(i, targetLength, Math.min(100, targetLength))) {
      yield {
        type: 'day-progress',
        day: 6,
        part: 1,
        progress: (i / targetLength) * 100
      };
    }
    const neighbors = adjList
      .get(current)!
      .difference(previous !== null ? adjList.get(previous)! : new Set());
    const further = neighbors
      .keys()
      .map((n) => adjList.get(n)!)
      .reduce((a, b) => a.intersection(b))
      .difference(new Set([current]));
    if (further.size !== 1) {
      throw new Error('what in the world');
    }
    previous = current;
    current = further.keys().next().value!;
  }

  return {
    type: 'day-result',
    day: 6,
    part: 1,
    output: `${current}`
  };
}

export function* d06p2(input: string): Generator<DayProgress, DayResult> {
  const lines = toLines(input, { trim: true, ignoreEmptyLines: true });
  const adjList = getAdjList(lines);
  const { anchors, target } = getAnchorsAndTarget(lines);
  const anchorIds = [...anchors.keys()];

  // build grid
  const corners = new Set(findCorners(adjList));
  const topLeft = corners.keys().next().value!;
  const topLeftNeighbors = [...adjList.get(topLeft)!.keys()];

  // top row
  const topRow = [topLeft, topLeftNeighbors[0]];
  let [previous, current] = topRow;
  while (!corners.has(current)) {
    const neighbors = adjList.get(current)!;
    for (const neighbor of neighbors) {
      if (neighbor === previous || adjList.get(neighbor)!.size >= 4) {
        continue;
      }
      topRow.push(neighbor);
      previous = current;
      current = neighbor;
      break;
    }
  }

  // left col
  const leftmostCol = [topLeft, topLeftNeighbors[1]];
  [previous, current] = leftmostCol;
  while (!corners.has(current)) {
    const neighbors = adjList.get(current)!;
    for (const neighbor of neighbors) {
      if (neighbor === previous || adjList.get(neighbor)!.size >= 4) {
        continue;
      }
      leftmostCol.push(neighbor);
      previous = current;
      current = neighbor;
      break;
    }
  }

  // build grid
  const width = topRow.length;
  const height = leftmostCol.length;
  const grid = [topRow];
  for (let i = 1; i < height; i++) {
    if (isBreakpoint(i, height, Math.min(height, 100))) {
      yield {
        type: 'day-progress',
        day: 6,
        part: 2,
        progress: (i / height) * 100
      };
    }
    const prevRow = grid[i - 1];
    const currRow = [leftmostCol[i]];
    for (let j = 1; j < width; j++) {
      const aboveNode = prevRow[j];
      const leftNode = currRow[j - 1];
      const commonNeighbors = adjList
        .get(aboveNode)!
        .intersection(adjList.get(leftNode)!)
        .keys()
        .filter((n) => n !== prevRow[j - 1]);
      const nextNode = commonNeighbors.next().value!;
      currRow.push(nextNode);
    }
    grid.push(currRow);
  }

  // find POIs
  const pois = new Map<number, Coordinates>();
  const wanted = new Set([...anchorIds, target]);
  for (let i = 0; i < height; i++) {
    for (let j = 0; j < width; j++) {
      const node = grid[i][j];
      if (wanted.has(node)) {
        pois.set(node, { x: j, y: i });
        wanted.delete(node);
      }
    }
  }

  // https://en.wikipedia.org/wiki/Affine_transformation#Augmented_matrix
  // let M^T be the matrix associated with the affine transformation y = Ax + b
  // such that the coordinates of points 1, 2 and 3 are mapped to
  // (47,30), (29,59) and (56,35) respectively
  // where M^T = [
  //     A    | b
  //  0 ... 0 | 1
  // ]
  // Then solve for the linear transformation XM = Y
  // where the rows of X are the homogenized raw coordinates of points 1, 2 and 3,
  // and the rows of Y are (47,30,1), (29,59,1) and (56,35,1).

  const X = new Matrix(
    anchorIds.map((id) => {
      const { x, y } = pois.get(id)!;
      return [x, y, 1];
    })
  );
  const Y = new Matrix(
    anchorIds.map((id) => {
      const { x, y } = anchors.get(id)!;
      return [x, y, 1];
    })
  );
  const M = solve(X, Y);
  const { x, y } = pois.get(target)!;
  const result = M.transposeMultiply(new Matrix([[x], [y], [1]]));
  const coords = [0, 1].map((i) => result.get(i, 0));

  const anchorStrings = [...anchors.entries().map(([k, { x, y }]) => `${k}:${x},${y}`)];
  const antStatus = `Using anchors @${anchorStrings.join(';')} and target #${target}.`;

  return {
    type: 'day-result',
    day: 6,
    part: 2,
    output: `${antStatus}\n${coords}`
  };
}
