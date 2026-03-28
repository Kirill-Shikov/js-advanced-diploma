import Team from './Team';

export function* characterGenerator(allowedTypes, maxLevel) {
  while (true) {
    const randomType = allowedTypes[Math.floor(Math.random() * allowedTypes.length)];
    const randomLevel = Math.floor(Math.random() * maxLevel) + 1;
    yield new randomType(randomLevel);
  }
}

export function generateTeam(allowedTypes, maxLevel, characterCount) {
  const generator = characterGenerator(allowedTypes, maxLevel);
  const characters = [];
  
  for (let i = 0; i < characterCount; i++) {
    characters.push(generator.next().value);
  }
  
  return new Team(characters);
}