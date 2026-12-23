const LONGEST = 30;

const isSwapped = (a: string, b: string, i: number, j: number) => {
  return i > 0 && j > 0 && a[i] === b[j - 1] && a[i - 1] === b[j];
};

function distance(a: string, b: string) {
  let before: number[] = [];
  let row = Array.from({ length: b.length + 1 }, (_, index) => index);

  for (const [index, letter] of [...a].entries()) {
    const next = [index + 1];

    for (const [at, other] of [...b].entries()) {
      const swapped = isSwapped(a, b, index, at) ? before[at - 1]! + 1 : Infinity;
      const replaced = row[at]! + (letter === other ? 0 : 1);

      next.push(Math.min(next[at]! + 1, row[at + 1]! + 1, replaced, swapped));
    }

    before = row;
    row = next;
  }

  return row.at(-1)!;
}

export const quote = (word: string) => `“${word.slice(0, 60)}”`;

export function didYouMean(word: string, known: readonly string[]) {
  if (word.length > LONGEST) {
    return '';
  }

  const [closest] = known
    .map((name) => ({ name, far: distance(word.toLowerCase(), name.toLowerCase()) }))
    .filter(({ far, name }) => far <= Math.max(1, Math.floor(name.length / 3)))
    .toSorted((a, b) => a.far - b.far);

  return closest ? ` Did you mean ${quote(closest.name)}?` : '';
}

export const listOf = (names: readonly string[]) => names.join(', ');
