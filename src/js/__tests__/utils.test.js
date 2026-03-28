import { calcTileType, calcHealthLevel, formatCharacterInfo } from '../utils';
import Bowman from '../characters/Bowman';

describe('calcTileType', () => {
  const boardSize = 8;

  test('top-left for index 0', () => {
    expect(calcTileType(0, boardSize)).toBe('top-left');
  });

  test('top-right for index 7', () => {
    expect(calcTileType(7, boardSize)).toBe('top-right');
  });

  test('bottom-left for index 56', () => {
    expect(calcTileType(56, boardSize)).toBe('bottom-left');
  });

  test('bottom-right for index 63', () => {
    expect(calcTileType(63, boardSize)).toBe('bottom-right');
  });

  test('top for indices on top row', () => {
    expect(calcTileType(1, boardSize)).toBe('top');
    expect(calcTileType(2, boardSize)).toBe('top');
  });

  test('left for indices on left column', () => {
    expect(calcTileType(8, boardSize)).toBe('left');
    expect(calcTileType(16, boardSize)).toBe('left');
  });

  test('bottom for indices on bottom row', () => {
    expect(calcTileType(57, boardSize)).toBe('bottom');
    expect(calcTileType(58, boardSize)).toBe('bottom');
  });

  test('right for indices on right column', () => {
    expect(calcTileType(15, boardSize)).toBe('right');
    expect(calcTileType(23, boardSize)).toBe('right');
  });

  test('center for interior indices', () => {
    expect(calcTileType(9, boardSize)).toBe('center');
    expect(calcTileType(18, boardSize)).toBe('center');
  });
});

describe('calcHealthLevel', () => {
  test('critical for health < 15', () => {
    expect(calcHealthLevel(10)).toBe('critical');
    expect(calcHealthLevel(14)).toBe('critical');
  });

  test('normal for health between 15 and 50', () => {
    expect(calcHealthLevel(15)).toBe('normal');
    expect(calcHealthLevel(30)).toBe('normal');
    expect(calcHealthLevel(49)).toBe('normal');
  });

  test('high for health >= 50', () => {
    expect(calcHealthLevel(50)).toBe('high');
    expect(calcHealthLevel(75)).toBe('high');
    expect(calcHealthLevel(100)).toBe('high');
  });
});

describe('formatCharacterInfo', () => {
  test('should format character info correctly', () => {
    const bowman = new Bowman(2);
    bowman.attack = 25;
    bowman.defence = 25;
    bowman.health = 75;
    
    const info = formatCharacterInfo(bowman);
    expect(info).toBe('🎖2 ⚔25 🛡25 ❤75');
  });
});