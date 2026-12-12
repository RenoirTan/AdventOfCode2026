export function toLines(
  input: string,
  opts?: {
    trim?: boolean;
    ignoreEdgeEmptyLines?: boolean;
    ignoreEmptyLines?: boolean;
  }
): string[] {
  let output = input.split('\n');
  if (opts?.trim) {
    output = output.map((s) => s.trim());
  }
  if (opts?.ignoreEmptyLines) {
    output = output.filter((s) => !!s);
  }
  if (opts?.ignoreEdgeEmptyLines) {
    let s = 0;
    let e = output.length;
    for (; s < output.length; s++) {
      if (!!output[s]) break;
    }
    for (; e > 0; e--) {
      if (!!output[e - 1]) break;
    }
    output = output.slice(s, e);
  }
  return output;
}

export function isBreakpoint(current: number, total: number, breaks: number = 100) {
  return current - (Math.floor((current / total) * breaks) / breaks) * total < 1;
}

export function spinSleep(ms: number) {
  const end = Date.now() + ms;
  while (Date.now() < end) {}
}

export function getGeneratorReturn<T, TReturn, TNext>(gen: Generator<T, TReturn, TNext>): TReturn {
  let step = gen.next();
  while (!step.done) {
    step = gen.next();
  }
  return step.value;
}
