import Team from '../Team';
import Bowman from '../characters/Bowman';
import Swordsman from '../characters/Swordsman';

describe('Team', () => {
  test('should create team with characters', () => {
    const characters = [new Bowman(1), new Swordsman(2)];
    const team = new Team(characters);
    
    expect(team.characters.length).toBe(2);
    expect(team.characters[0]).toBeInstanceOf(Bowman);
    expect(team.characters[1]).toBeInstanceOf(Swordsman);
  });
});