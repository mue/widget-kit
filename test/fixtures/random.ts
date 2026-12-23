export function createRandom(seed: number) {
  let state = seed;

  const next = (below: number) => {
    state = (Math.imul(state, 1_103_515_245) + 12_345) >>> 0;

    return Math.floor(((state >>> 8) / 2 ** 24) * below);
  };

  return { next };
}
