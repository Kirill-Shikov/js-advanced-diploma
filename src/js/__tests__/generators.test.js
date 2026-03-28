import { characterGenerator, generateTeam } from '../generators';
import Bowman from '../characters/Bowman';
import Swordsman from '../characters/Swordsman';
import Magician from '../characters/Magician';
import Character from '../Character';

describe('characterGenerator', () => {
  const playerTypes = [Bowman, Swordsman, Magician];

  test('should generate infinite characters', () => {
    const generator = characterGenerator(playerTypes, 2);
    const characters = [];
    
    for (let i = 0; i < 100; i++) {
      characters.push(generator.next().value);
    }
    
    expect(characters.length).toBe(100);
    characters.forEach(char => {
      expect(char).toBeInstanceOf(Character);
      expect(char.level).toBeGreaterThanOrEqual(1);
      expect(char.level).toBeLessThanOrEqual(2);
    });
  });

  test('should generate characters only from allowed types', () => {
    const generator = characterGenerator([Bowman], 2);
    
    for (let i = 0; i < 20; i++) {
      const char = generator.next().value;
      expect(char).toBeInstanceOf(Bowman);
    }
  });
});

describe('generateTeam', () => {
  const playerTypes = [Bowman, Swordsman, Magician];

  test('should generate team with correct number of characters', () => {
    const team = generateTeam(playerTypes, 2, 4);
    expect(team.characters.length).toBe(4);
  });

  test('should generate characters with correct level range', () => {
    const team = generateTeam(playerTypes, 3, 10);
    team.characters.forEach(char => {
      expect(char.level).toBeGreaterThanOrEqual(1);
      expect(char.level).toBeLessThanOrEqual(3);
    });
  });
});