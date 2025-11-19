let seed = 123456789;

export function setSeed(value: number) {
  seed = value >>> 0;
}

export function rand(): number {
  // LCG ง่าย ๆ
  seed = (1664525 * seed + 1013904223) >>> 0;
  return seed / 0xffffffff;
}

export function randomInt(min: number, max: number): number {
  return Math.floor(rand() * (max - min + 1)) + min;
}
