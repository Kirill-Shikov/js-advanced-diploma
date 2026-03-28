/**
 * Класс, представляющий персонажей команды
 *
 * @todo Самостоятельно продумайте хранение персонажей в классе
 * Например
 * @example
 * ```js
 * const characters = [new Swordsman(2), new Bowman(1)]
 * const team = new Team(characters);
 *
 * team.characters // [swordsman, bowman]
 * ```
 * */
export default class Team {
  constructor(characters = []) {
    this.characters = characters;
  }

  addCharacter(character) {
    this.characters.push(character);
  }

  removeCharacter(character) {
    const index = this.characters.indexOf(character);
    if (index !== -1) {
      this.characters.splice(index, 1);
    }
  }

  getCharacters() {
    return this.characters;
  }

  isEmpty() {
    return this.characters.length === 0;
  }
}
