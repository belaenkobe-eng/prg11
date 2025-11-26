
export enum TileType {
  GRASS = 0,
  TREE = 1,
  WATER = 2,
  WALL = 3,
  FLOOR = 4,
  MOUNTAIN = 5,
  DOOR = 6,
  DECORATION = 7, // Bookshelves, Pots, etc.
  EXIT = 8, // Highlighted scene transition tile
}

export enum EntityType {
  PLAYER = 'PLAYER',
  NPC = 'NPC',
  ENEMY = 'ENEMY',
  CHEST = 'CHEST',
  SIGN = 'SIGN',
  ITEM = 'ITEM', // Visible item on ground
  CRAFTING = 'CRAFTING', // Alchemy table
  OBSTACLE = 'OBSTACLE', // Destructible objects
  SPRING = 'SPRING', // Healing spring
}

export interface Position {
  x: number;
  y: number;
}

export interface Item {
  id: string;
  name: string;
  type: 'CONSUMABLE' | 'WEAPON' | 'ARMOR' | 'KEY' | 'MATERIAL' | 'TOOL';
  value: number; // HP heal amount or Damage bonus
  price: number; // Gold cost
  description: string;
  emoji: string;
  stat?: 'hp' | 'atk' | 'def'; // For elixirs
}

export interface ItemStack {
  item: Item;
  count: number;
}

export interface Recipe {
  id: string;
  resultId: string;
  materials: { itemId: string; count: number }[];
}

export interface Skill {
  id: string;
  name: string;
  mpCost: number;
  damage?: number;
  heal?: number;
  description: string;
  emoji: string;
}

export interface Entity {
  id: string;
  type: EntityType;
  position: Position;
  name: string;
  symbol: string;
  color: string;
  description: string;
  interacted?: boolean;
  hp?: number;
  maxHp?: number;
  attack?: number; // Base attack for enemies
  xpReward?: number;
  drops?: string[]; // Item IDs
  itemId?: string; // For ITEM type
  shop?: boolean; // Is a merchant
  obstacleType?: 'ROCK' | 'THICKET' | 'CRACKED_WALL'; // For OBSTACLE type
}

export interface LogEntry {
  id: string;
  speaker: string;
  text: string;
  type: 'info' | 'combat' | 'dialog' | 'narrative';
}

export interface CombatState {
  active: boolean;
  enemyId: string | null;
  turn: 'PLAYER' | 'ENEMY';
  log: string[];
}

export interface GameState {
  playerPos: Position;
  playerFacing: Position; // Direction player is looking
  currentSceneId: string;
  visitedScenes: string[]; // Unlocked teleport locations
  
  // Dynamic Map State
  sceneLayouts: Record<string, number[]>; // Stores modified layouts (exploded walls, etc)
  
  entities: Entity[];
  logs: LogEntry[];
  isThinking: boolean;
  mode: 'EXPLORE' | 'COMBAT' | 'SHOP' | 'CRAFT';
  
  // Stats
  level: number;
  hp: number;
  maxHp: number;
  mp: number;
  maxMp: number;
  xp: number;
  gold: number;
  
  // Base Stats (can be improved by Elixirs)
  baseAttack: number;
  baseDefense: number;
  
  // Quest State
  questFlags: Record<string, number>;

  // Inventory & Skills
  inventory: ItemStack[]; // Stacked items
  equippedWeapon: Item | null;
  equippedArmor: Item | null;
  skills: Skill[];
  pendingSkill: Skill | null; // New skill waiting to be learned if slots are full
  
  combat: CombatState;
}

export interface SceneDef {
  id: string;
  name: string;
  layout: number[];
  initialEntities: Entity[];
  exits: {
    north?: string;
    south?: string;
    east?: string;
    west?: string;
  };
}
