import themes from './themes';
import { generateTeam } from './generators';
import { formatCharacterInfo } from './utils';
import GamePlay from './GamePlay';
import Bowman from './characters/Bowman';
import Swordsman from './characters/Swordsman';
import Magician from './characters/Magician';
import Vampire from './characters/Vampire';
import Undead from './characters/Undead';
import Daemon from './characters/Daemon';
import PositionedCharacter from './PositionedCharacter';

export default class GameController {
  constructor(gamePlay, stateService) {
    this.gamePlay = gamePlay;
    this.stateService = stateService;
    this.positions = [];
    this.playerTeam = null;
    this.enemyTeam = null;
    this.selectedCell = null;
    this.currentTurn = 'player';
    this.highlightedCells = [];
    this.currentLevel = 1;
    this.score = 0;
    this.gameActive = true;
  }

  init() {
    this.currentLevel = 1;
    this.score = 0;
    this.gameActive = true;
    this.gamePlay.drawUi(themes.prairie);
    this.generateTeams();
    this.placeCharacters();
    this.gamePlay.redrawPositions(this.positions);
    
    this.gamePlay.addCellEnterListener(this.onCellEnter.bind(this));
    this.gamePlay.addCellLeaveListener(this.onCellLeave.bind(this));
    this.gamePlay.addCellClickListener(this.onCellClick.bind(this));
    this.gamePlay.addNewGameListener(this.onNewGame.bind(this));
    this.gamePlay.addSaveGameListener(this.onSaveGame.bind(this));
    this.gamePlay.addLoadGameListener(this.onLoadGame.bind(this));
    
    this.loadSavedGame();
  }

  loadSavedGame() {
    try {
      const savedState = this.stateService.load();
      if (savedState) {
        this.restoreGame(savedState);
        GamePlay.showError('Загружено сохранение');
      }
    } catch (e) {
      console.log('No saved game');
    }
  }

  onNewGame() {
    if (confirm('Начать новую игру?')) {
      this.resetGame();
    }
  }

  onSaveGame() {
    if (!this.gameActive) {
      GamePlay.showError('Игра окончена');
      return;
    }
    const gameState = this.getGameState();
    this.stateService.save(gameState);
    GamePlay.showError('Игра сохранена');
  }

  onLoadGame() {
    try {
      const savedState = this.stateService.load();
      if (savedState) {
        this.restoreGame(savedState);
        GamePlay.showError('Игра загружена');
      } else {
        GamePlay.showError('Нет сохранения');
      }
    } catch (e) {
      GamePlay.showError('Ошибка загрузки');
    }
  }

  getGameState() {
    return {
      positions: this.positions.map(pos => ({
        character: {
          level: pos.character.level,
          attack: pos.character.attack,
          defence: pos.character.defence,
          health: pos.character.health,
          type: pos.character.type
        },
        position: pos.position
      })),
      currentTurn: this.currentTurn,
      currentLevel: this.currentLevel,
      score: this.score,
      gameActive: this.gameActive
    };
  }

  restoreGame(state) {
    this.positions = state.positions.map(pos => {
      let CharacterClass;
      switch (pos.character.type) {
        case 'bowman': CharacterClass = Bowman; break;
        case 'swordsman': CharacterClass = Swordsman; break;
        case 'magician': CharacterClass = Magician; break;
        case 'vampire': CharacterClass = Vampire; break;
        case 'undead': CharacterClass = Undead; break;
        case 'daemon': CharacterClass = Daemon; break;
        default: CharacterClass = Bowman;
      }
      
      const character = new CharacterClass(pos.character.level);
      character.attack = pos.character.attack;
      character.defence = pos.character.defence;
      character.health = pos.character.health;
      
      return new PositionedCharacter(character, pos.position);
    });
    
    this.currentTurn = state.currentTurn;
    this.currentLevel = state.currentLevel;
    this.score = state.score;
    this.gameActive = state.gameActive;
    this.selectedCell = null;
    this.highlightedCells = [];
    
    const levelThemes = { 1: themes.prairie, 2: themes.desert, 3: themes.arctic, 4: themes.mountain };
    const theme = levelThemes[this.currentLevel] || themes.prairie;
    this.gamePlay.drawUi(theme);
    this.gamePlay.redrawPositions(this.positions);
  }

  resetGame() {
    this.currentLevel = 1;
    this.score = 0;
    this.gameActive = true;
    this.selectedCell = null;
    this.highlightedCells = [];
    this.gamePlay.drawUi(themes.prairie);
    this.generateTeams();
    this.placeCharacters();
    this.gamePlay.redrawPositions(this.positions);
    this.currentTurn = 'player';
    GamePlay.showError('Новая игра!');
  }

  generateTeams() {
    const playerTypes = [Bowman, Swordsman, Magician];
    const enemyTypes = [Vampire, Undead, Daemon];
    const maxEnemyLevel = Math.min(this.currentLevel, 4);
    
    this.playerTeam = generateTeam(playerTypes, this.currentLevel, 4);
    this.enemyTeam = generateTeam(enemyTypes, maxEnemyLevel, 4);
  }

  placeCharacters() {
    const boardSize = 8;
    const playerPositions = [];
    const enemyPositions = [];
    
    for (let row = 0; row < boardSize; row++) {
      playerPositions.push(row * boardSize + 0);
      playerPositions.push(row * boardSize + 1);
      enemyPositions.push(row * boardSize + 6);
      enemyPositions.push(row * boardSize + 7);
    }
    
    const shuffledPlayer = this.shuffleArray([...playerPositions]);
    const shuffledEnemy = this.shuffleArray([...enemyPositions]);
    
    this.positions = [];
    
    this.playerTeam.characters.forEach((char, idx) => {
      if (idx < shuffledPlayer.length) {
        this.positions.push(new PositionedCharacter(char, shuffledPlayer[idx]));
      }
    });
    
    this.enemyTeam.characters.forEach((char, idx) => {
      if (idx < shuffledEnemy.length) {
        this.positions.push(new PositionedCharacter(char, shuffledEnemy[idx]));
      }
    });
  }

  shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
  }

  isPlayerCharacter(character) {
    const playerTypes = ['bowman', 'swordsman', 'magician'];
    return playerTypes.includes(character.type);
  }

  getCharacterByPosition(index) {
    const positioned = this.positions.find(pos => pos.position === index);
    return positioned ? positioned.character : null;
  }

  getMoveDistance(characterType) {
    const distances = {
      'swordsman': 4, 'bowman': 2, 'magician': 1,
      'vampire': 2, 'undead': 4, 'daemon': 1
    };
    return distances[characterType] || 1;
  }

  getAttackDistance(characterType) {
    const distances = {
      'swordsman': 1, 'bowman': 2, 'magician': 4,
      'vampire': 2, 'undead': 1, 'daemon': 4
    };
    return distances[characterType] || 1;
  }

  getMovePositions(position, moveDistance) {
    const boardSize = 8;
    const row = Math.floor(position / boardSize);
    const col = position % boardSize;
    const positions = [];

    for (let i = -moveDistance; i <= moveDistance; i++) {
      for (let j = -moveDistance; j <= moveDistance; j++) {
        const newRow = row + i;
        const newCol = col + j;
        
        if (newRow >= 0 && newRow < boardSize && newCol >= 0 && newCol < boardSize) {
          if (i === 0 && j === 0) continue;
          if (Math.abs(i) === Math.abs(j) || i === 0 || j === 0) {
            const distance = Math.max(Math.abs(i), Math.abs(j));
            if (distance <= moveDistance) {
              positions.push(newRow * boardSize + newCol);
            }
          }
        }
      }
    }
    return positions;
  }

  getAttackPositions(position, attackDistance) {
    return this.getMovePositions(position, attackDistance);
  }

  clearHighlights() {
    if (this.highlightedCells) {
      this.highlightedCells.forEach(cellIndex => {
        this.gamePlay.deselectCell(cellIndex);
      });
    }
    this.highlightedCells = [];
  }

  canMoveTo(cellIndex) {
    const character = this.getCharacterByPosition(this.selectedCell);
    if (!character) return false;
    
    const moveDistance = this.getMoveDistance(character.type);
    const movePositions = this.getMovePositions(this.selectedCell, moveDistance);
    
    if (!movePositions.includes(cellIndex)) return false;
    const targetChar = this.getCharacterByPosition(cellIndex);
    return targetChar === null;
  }

  canAttackTo(cellIndex) {
    const character = this.getCharacterByPosition(this.selectedCell);
    if (!character) return false;
    
    const attackDistance = this.getAttackDistance(character.type);
    const attackPositions = this.getAttackPositions(this.selectedCell, attackDistance);
    
    if (!attackPositions.includes(cellIndex)) return false;
    const targetChar = this.getCharacterByPosition(cellIndex);
    return targetChar !== null && !this.isPlayerCharacter(targetChar);
  }

  updateHighlightForSelectedCharacter() {
    if (this.selectedCell === null) return;
    
    const character = this.getCharacterByPosition(this.selectedCell);
    if (!character) return;
    
    const moveDistance = this.getMoveDistance(character.type);
    const attackDistance = this.getAttackDistance(character.type);
    
    const movePositions = this.getMovePositions(this.selectedCell, moveDistance);
    const attackPositions = this.getAttackPositions(this.selectedCell, attackDistance);
    
    this.clearHighlights();
    this.highlightedCells = [];
    
    movePositions.forEach(pos => {
      if (!this.getCharacterByPosition(pos)) {
        this.gamePlay.selectCell(pos, 'green');
        this.highlightedCells.push(pos);
      }
    });
    
    attackPositions.forEach(pos => {
      const targetChar = this.getCharacterByPosition(pos);
      if (targetChar && !this.isPlayerCharacter(targetChar)) {
        this.gamePlay.selectCell(pos, 'red');
        this.highlightedCells.push(pos);
      }
    });
  }

  onCellClick(index) {
    if (!this.gameActive) {
      GamePlay.showError('Игра окончена');
      return;
    }
    
    if (this.currentTurn !== 'player') {
      GamePlay.showError('Ход компьютера');
      return;
    }

    const character = this.getCharacterByPosition(index);
    
    if (this.selectedCell !== null) {
      if (this.canAttackTo(index)) {
        this.attack(index);
        return;
      }
      
      if (this.canMoveTo(index)) {
        this.moveCharacter(index);
        return;
      }
      
      if (character && this.isPlayerCharacter(character)) {
        this.gamePlay.deselectCell(this.selectedCell);
        this.clearHighlights();
        this.selectedCell = index;
        this.gamePlay.selectCell(index, 'yellow');
        this.updateHighlightForSelectedCharacter();
        return;
      }
      
      GamePlay.showError('Невозможное действие');
    } else {
      if (character && this.isPlayerCharacter(character)) {
        this.selectedCell = index;
        this.gamePlay.selectCell(index, 'yellow');
        this.updateHighlightForSelectedCharacter();
      } else {
        GamePlay.showError('Выберите персонажа');
      }
    }
  }

  attack(targetIndex) {
    const attacker = this.getCharacterByPosition(this.selectedCell);
    const target = this.getCharacterByPosition(targetIndex);
    
    if (!attacker || !target) return;
    
    const damage = Math.max(attacker.attack - target.defence, attacker.attack * 0.1);
    target.health = Math.max(0, target.health - damage);
    
    this.gamePlay.showDamage(targetIndex, Math.floor(damage)).then(() => {
      if (target.health <= 0) {
        const posIndex = this.positions.findIndex(pos => pos.position === targetIndex);
        if (posIndex !== -1) {
          this.positions.splice(posIndex, 1);
        }
      }
      
      this.gamePlay.redrawPositions(this.positions);
      this.clearHighlights();
      this.gamePlay.deselectCell(this.selectedCell);
      this.selectedCell = null;
      this.currentTurn = 'computer';
      this.computerTurn();
    });
  }

  moveCharacter(newIndex) {
    const selectedPosition = this.positions.find(pos => pos.position === this.selectedCell);
    if (!selectedPosition) return;
    
    selectedPosition.position = newIndex;
    
    this.gamePlay.redrawPositions(this.positions);
    this.clearHighlights();
    this.gamePlay.deselectCell(this.selectedCell);
    this.selectedCell = null;
    this.currentTurn = 'computer';
    this.computerTurn();
  }

  computerTurn() {
    const enemies = this.positions.filter(pos => !this.isPlayerCharacter(pos.character));
    if (enemies.length === 0) {
      this.nextLevel();
      return;
    }
    
    const players = this.positions.filter(pos => this.isPlayerCharacter(pos.character));
    if (players.length === 0) {
      this.endGame(false);
      return;
    }
    
    for (const enemy of enemies) {
      const attackPositions = this.getAttackPositions(enemy.position, this.getAttackDistance(enemy.character.type));
      const target = players.find(p => attackPositions.includes(p.position));
      if (target) {
        this.computerAttack(enemy.position, target.position);
        return;
      }
    }
    
    const randomEnemy = enemies[Math.floor(Math.random() * enemies.length)];
    const randomPlayer = players[Math.floor(Math.random() * players.length)];
    const movePositions = this.getMovePositions(randomEnemy.position, this.getMoveDistance(randomEnemy.character.type));
    const freePositions = movePositions.filter(pos => !this.getCharacterByPosition(pos));
    
    if (freePositions.length > 0) {
      const newPos = freePositions[Math.floor(Math.random() * freePositions.length)];
      this.computerMove(randomEnemy.position, newPos);
    } else {
      this.currentTurn = 'player';
      GamePlay.showError('Ваш ход');
    }
  }

  computerAttack(attackerPos, targetPos) {
    const attacker = this.getCharacterByPosition(attackerPos);
    const target = this.getCharacterByPosition(targetPos);
    if (!attacker || !target) return;
    
    const damage = Math.max(attacker.attack - target.defence, attacker.attack * 0.1);
    target.health = Math.max(0, target.health - damage);
    
    this.gamePlay.showDamage(targetPos, Math.floor(damage)).then(() => {
      if (target.health <= 0) {
        const posIndex = this.positions.findIndex(pos => pos.position === targetPos);
        if (posIndex !== -1) this.positions.splice(posIndex, 1);
      }
      
      this.gamePlay.redrawPositions(this.positions);
      if (this.positions.filter(p => this.isPlayerCharacter(p.character)).length === 0) {
        this.endGame(false);
      } else {
        this.currentTurn = 'player';
        GamePlay.showError('Ваш ход');
      }
    });
  }

  computerMove(oldPos, newPos) {
    const positionedChar = this.positions.find(pos => pos.position === oldPos);
    if (positionedChar) positionedChar.position = newPos;
    this.gamePlay.redrawPositions(this.positions);
    this.currentTurn = 'player';
    GamePlay.showError('Ваш ход');
  }

  levelUpCharacter(character) {
    character.level += 1;
    character.health = Math.min(character.level + 80, 100);
    character.attack = Math.max(character.attack, Math.floor(character.attack * (80 + character.health) / 100));
    character.defence = Math.max(character.defence, Math.floor(character.defence * (80 + character.health) / 100));
  }

  nextLevel() {
    const playerCharacters = this.positions.filter(p => this.isPlayerCharacter(p.character)).map(p => p.character);
    playerCharacters.forEach(c => this.levelUpCharacter(c));
    
    this.score = Math.max(this.score, this.currentLevel);
    this.currentLevel++;
    
    if (this.currentLevel > 4) {
      this.endGame(true);
      return;
    }
    
    const levelThemes = { 1: themes.prairie, 2: themes.desert, 3: themes.arctic, 4: themes.mountain };
    this.gamePlay.drawUi(levelThemes[this.currentLevel]);
    
    this.generateTeams();
    
    const playerPositionsData = this.positions.filter(p => this.isPlayerCharacter(p.character)).map(p => ({
      character: p.character,
      position: p.position
    }));
    
    const boardSize = 8;
    const enemyPositions = [];
    for (let row = 0; row < boardSize; row++) {
      enemyPositions.push(row * boardSize + 6);
      enemyPositions.push(row * boardSize + 7);
    }
    const shuffledEnemy = this.shuffleArray([...enemyPositions]);
    
    this.positions = playerPositionsData.map(data => new PositionedCharacter(data.character, data.position));
    
    this.enemyTeam.characters.forEach((char, idx) => {
      if (idx < shuffledEnemy.length) {
        this.positions.push(new PositionedCharacter(char, shuffledEnemy[idx]));
      }
    });
    
    this.gamePlay.redrawPositions(this.positions);
    this.clearHighlights();
    this.selectedCell = null;
    this.currentTurn = 'player';
    GamePlay.showError(`Уровень ${this.currentLevel - 1} пройден! Уровень ${this.currentLevel}`);
  }

  endGame(isVictory) {
    this.gameActive = false;
    if (isVictory) {
      GamePlay.showError(`Победа! Максимальный уровень: ${this.score}`);
    } else {
      GamePlay.showError(`Поражение! Максимальный уровень: ${this.score}`);
    }
  }

  onCellEnter(index) {
    const positionedChar = this.positions.find(pos => pos.position === index);
    if (positionedChar) {
      this.gamePlay.showCellTooltip(formatCharacterInfo(positionedChar.character), index);
    }
    
    if (!this.gameActive) return;
    
    if (this.selectedCell !== null) {
      if (this.canAttackTo(index)) {
        this.gamePlay.setCursor('crosshair');
      } else if (this.canMoveTo(index)) {
        this.gamePlay.setCursor('pointer');
      } else if (this.getCharacterByPosition(index) && this.isPlayerCharacter(this.getCharacterByPosition(index))) {
        this.gamePlay.setCursor('pointer');
      } else {
        this.gamePlay.setCursor('not-allowed');
      }
    } else if (this.getCharacterByPosition(index) && this.isPlayerCharacter(this.getCharacterByPosition(index))) {
      this.gamePlay.setCursor('pointer');
    } else {
      this.gamePlay.setCursor('auto');
    }
  }

  onCellLeave(index) {
    this.gamePlay.hideCellTooltip(index);
    this.gamePlay.setCursor('auto');
  }
}
