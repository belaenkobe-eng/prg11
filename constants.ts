
import { TileType, Entity, EntityType, SceneDef, Item, Skill, Recipe } from './types';

export const MAP_WIDTH = 15;
export const MAP_HEIGHT = 15;
export const TILE_SIZE = 32;

// Tailwind classes for tiles
export const TILE_COLORS: Record<number, string> = {
  [TileType.GRASS]: 'bg-green-700',
  [TileType.TREE]: 'bg-green-900',
  [TileType.WATER]: 'bg-blue-600',
  [TileType.WALL]: 'bg-stone-600',
  [TileType.FLOOR]: 'bg-stone-800',
  [TileType.MOUNTAIN]: 'bg-stone-500',
  [TileType.DOOR]: 'bg-amber-700',
  [TileType.DECORATION]: 'bg-emerald-800', 
  [TileType.EXIT]: 'bg-amber-400 animate-pulse', // Highlighted exit (Brighter)
};

export const TILE_SYMBOLS: Record<number, string> = {
  [TileType.GRASS]: ' ',
  [TileType.TREE]: '🌲',
  [TileType.WATER]: '🌊',
  [TileType.WALL]: '🧱',
  [TileType.FLOOR]: '.',
  [TileType.MOUNTAIN]: '⛰️',
  [TileType.DOOR]: '🚪',
  [TileType.DECORATION]: '🌺', // Changed symbol to look more like flowers/plants
  [TileType.EXIT]: '✨', 
};

// --- ITEMS & SKILLS ---

export const ITEMS: Record<string, Item> = {
  potion: { id: 'potion', name: '回复药水', type: 'CONSUMABLE', value: 30, price: 50, description: '恢复 30 点生命值', emoji: '🧪' },
  ether: { id: 'ether', name: '魔力药水', type: 'CONSUMABLE', value: 20, price: 80, description: '恢复 20 点魔法值', emoji: '💧' },
  bomb: { id: 'bomb', name: '炼金炸弹', type: 'CONSUMABLE', value: 50, price: 100, description: '可以在3x3范围内炸开普通墙壁/树木/岩石，或造成伤害', emoji: '💣' },
  teleport_scroll: { id: 'teleport_scroll', name: '传送卷轴', type: 'CONSUMABLE', value: 0, price: 150, description: '瞬间传送回【我的家】', emoji: '📜' },
  
  // New Consumables
  max_potion: { id: 'max_potion', name: '大红药', type: 'CONSUMABLE', value: 999, price: 200, description: '完全恢复生命值', emoji: '🍷' },
  herbal_tea: { id: 'herbal_tea', name: '特制混合茶', type: 'CONSUMABLE', value: 50, price: 150, description: '恢复 50 点魔法值', emoji: '🍵' },
  cookie: { id: 'cookie', name: '奶奶的饼干', type: 'CONSUMABLE', value: 50, price: 10, description: '充满爱意的饼干 (HP+50)', emoji: '🍪' },

  // Tools
  pickaxe: { id: 'pickaxe', name: '矿工镐', type: 'TOOL', value: 0, price: 0, description: '可以破坏坚硬的黑岩障碍', emoji: '⛏️' },
  machete: { id: 'machete', name: '猎人砍刀', type: 'TOOL', value: 0, price: 200, description: '可以砍断魔法荆棘障碍', emoji: '🔪' },

  // Materials (Drops & Gathering)
  fiber: { id: 'fiber', name: '植物纤维', type: 'MATERIAL', value: 0, price: 5, description: '随处可见的植物根茎', emoji: '🌾' },
  herb: { id: 'herb', name: '药草', type: 'MATERIAL', value: 0, price: 10, description: '路边常见的草药', emoji: '🌿' },
  blue_herb: { id: 'blue_herb', name: '蓝药草', type: 'MATERIAL', value: 0, price: 20, description: '生长在阴凉处的蓝色草药', emoji: '❄️' },
  sunflower: { id: 'sunflower', name: '太阳花', type: 'MATERIAL', value: 0, price: 25, description: '吸收阳光的花朵', emoji: '🌻' },
  moon_grass: { id: 'moon_grass', name: '月光草', type: 'MATERIAL', value: 0, price: 30, description: '在夜晚发出微光的草', emoji: '🌙' },

  slime_gel: { id: 'slime_gel', name: '史莱姆凝胶', type: 'MATERIAL', value: 0, price: 15, description: '粘稠的液体', emoji: '💧' },
  wolf_fang: { id: 'wolf_fang', name: '狼牙', type: 'MATERIAL', value: 0, price: 20, description: '锋利的牙齿', emoji: '🦷' },
  bat_wing: { id: 'bat_wing', name: '蝙蝠翅膀', type: 'MATERIAL', value: 0, price: 15, description: '用于药剂制作', emoji: '🦇' },
  rusty_scrap: { id: 'rusty_scrap', name: '生锈铁片', type: 'MATERIAL', value: 0, price: 25, description: '可以提炼金属', emoji: '🔩' },
  magic_dust: { id: 'magic_dust', name: '魔法粉尘', type: 'MATERIAL', value: 0, price: 50, description: '蕴含魔力', emoji: '✨' },
  dragon_scale: { id: 'dragon_scale', name: '龙鳞', type: 'MATERIAL', value: 0, price: 500, description: '极度坚硬', emoji: '🐲' },
  black_powder: { id: 'black_powder', name: '黑火药', type: 'MATERIAL', value: 0, price: 40, description: '易燃易爆', emoji: '🌑' },
  dark_essence: { id: 'dark_essence', name: '暗影精华', type: 'MATERIAL', value: 0, price: 60, description: '亡灵的遗物', emoji: '👻' },

  // Elixirs (Permanent Buffs)
  str_elixir: { id: 'str_elixir', name: '力量药剂', type: 'CONSUMABLE', value: 2, price: 300, stat: 'atk', description: '永久增加 2 点基础攻击', emoji: '💪' },
  def_elixir: { id: 'def_elixir', name: '铁皮药剂', type: 'CONSUMABLE', value: 2, price: 300, stat: 'def', description: '永久增加 2 点基础防御', emoji: '🛡️' },
  hp_elixir: { id: 'hp_elixir', name: '生命灵药', type: 'CONSUMABLE', value: 10, price: 300, stat: 'hp', description: '永久增加 10 点最大生命', emoji: '❤️' },

  // Equipment
  sword: { id: 'sword', name: '铁剑', type: 'WEAPON', value: 5, price: 150, description: '普通的铁剑 (攻击+5)', emoji: '🗡️' },
  mythril_sword: { id: 'mythril_sword', name: '秘银剑', type: 'WEAPON', value: 12, price: 800, description: '轻盈而锋利 (攻击+12)', emoji: '⚔️' },
  shield: { id: 'shield', name: '圆盾', type: 'ARMOR', value: 3, price: 100, description: '木制圆盾 (防御+3)', emoji: '🛡️' },
  plate_armor: { id: 'plate_armor', name: '板甲', type: 'ARMOR', value: 8, price: 600, description: '坚固的铠甲 (防御+8)', emoji: '🛡️' },
  vampire_cape: { id: 'vampire_cape', name: '吸血鬼斗篷', type: 'ARMOR', value: 6, price: 1200, description: '神秘的斗篷 (防御+6)', emoji: '🧛' },
  
  // Charms (Passive in inventory, theoretically, but here treated as WEAPON/ARMOR for simplicity or just collectible)
  str_charm: { id: 'str_charm', name: '力量护符', type: 'WEAPON', value: 3, price: 500, description: '放在装备栏可增加攻击力 (攻击+3)', emoji: '🧿' },

  // Special
  coin: { id: 'coin', name: '金币袋', type: 'CONSUMABLE', value: 0, price: 0, description: '一小袋金币', emoji: '💰' }, 
  key: { id: 'key', name: '古老钥匙', type: 'KEY', value: 0, price: 0, description: '似乎能打开某个遗迹', emoji: '🗝️' },
};

export const RECIPES: Recipe[] = [
  { id: 'brew_potion', resultId: 'potion', materials: [{ itemId: 'herb', count: 2 }, { itemId: 'slime_gel', count: 1 }] },
  { id: 'brew_max_potion', resultId: 'max_potion', materials: [{ itemId: 'potion', count: 2 }, { itemId: 'sunflower', count: 2 }] },
  { id: 'brew_ether', resultId: 'ether', materials: [{ itemId: 'blue_herb', count: 2 }, { itemId: 'magic_dust', count: 1 }] },
  { id: 'brew_tea', resultId: 'herbal_tea', materials: [{ itemId: 'fiber', count: 3 }, { itemId: 'moon_grass', count: 1 }] },
  { id: 'brew_bomb', resultId: 'bomb', materials: [{ itemId: 'black_powder', count: 2 }, { itemId: 'rusty_scrap', count: 1 }] },
  { id: 'brew_scroll', resultId: 'teleport_scroll', materials: [{ itemId: 'magic_dust', count: 2 }, { itemId: 'fiber', count: 2 }] },
  { id: 'brew_str', resultId: 'str_elixir', materials: [{ itemId: 'wolf_fang', count: 3 }, { itemId: 'rusty_scrap', count: 1 }] },
  { id: 'brew_def', resultId: 'def_elixir', materials: [{ itemId: 'rusty_scrap', count: 3 }, { itemId: 'slime_gel', count: 2 }] },
  { id: 'brew_hp', resultId: 'hp_elixir', materials: [{ itemId: 'herb', count: 5 }, { itemId: 'bat_wing', count: 2 }] },
];

export const SHOP_ITEMS = [
  ITEMS.potion,
  ITEMS.ether,
  ITEMS.teleport_scroll,
  ITEMS.machete,
  ITEMS.bomb,
  ITEMS.sword,
  ITEMS.shield,
  ITEMS.str_charm,
  ITEMS.mythril_sword,
  ITEMS.plate_armor,
  ITEMS.vampire_cape,
  ITEMS.magic_dust
];

export const SKILLS: Record<string, Skill> = {
  heal: { id: 'heal', name: '治愈术', mpCost: 5, heal: 20, description: '恢复少量生命', emoji: '✨' },
  fireball: { id: 'fireball', name: '火球术', mpCost: 8, damage: 20, description: '造成大量火焰伤害', emoji: '🔥' },
  thunder: { id: 'thunder', name: '雷击', mpCost: 12, damage: 35, description: '召唤雷电攻击', emoji: '⚡' },
  double_strike: { id: 'double_strike', name: '二连斩', mpCost: 6, damage: 15, description: '快速攻击两次', emoji: '⚔️' },
  vampire: { id: 'vampire', name: '吸血', mpCost: 10, damage: 15, heal: 15, description: '造成伤害并回复生命', emoji: '🩸' },
  blizzard: { id: 'blizzard', name: '暴风雪', mpCost: 15, damage: 45, description: '冻结一切的魔法', emoji: '❄️' },
  ultimate: { id: 'ultimate', name: '星辰爆裂', mpCost: 30, damage: 100, description: '究极毁灭魔法', emoji: '☄️' },
};

export const SKILL_TREE: Record<number, string> = {
  2: 'double_strike',
  3: 'fireball',
  4: 'vampire',
  5: 'thunder',
  7: 'blizzard',
  10: 'ultimate',
};

// --- LAYOUT GENERATORS (IMPROVED CONNECTIVITY) ---

const fill = (type: number) => Array(MAP_WIDTH * MAP_HEIGHT).fill(type);
const box = (layout: number[], type: number) => {
  for(let i=0; i<MAP_WIDTH; i++) { layout[i] = type; layout[(MAP_HEIGHT-1)*MAP_WIDTH + i] = type; }
  for(let i=0; i<MAP_HEIGHT; i++) { layout[i*MAP_WIDTH] = type; layout[i*MAP_WIDTH + MAP_WIDTH-1] = type; }
  return layout;
};

// Helper to draw a horizontal path
const pathH = (layout: number[], y: number, type: number, startX: number = 0, endX: number = MAP_WIDTH) => {
  for(let i=Math.max(0, startX); i<Math.min(MAP_WIDTH, endX); i++) layout[y*MAP_WIDTH + i] = type;
};
// Helper to draw a vertical path
const pathV = (layout: number[], x: number, type: number, startY: number = 0, endY: number = MAP_HEIGHT) => {
  for(let i=Math.max(0, startY); i<Math.min(MAP_HEIGHT, endY); i++) layout[i*MAP_WIDTH + x] = type;
};
// Helper to scatter decorations
const scatter = (layout: number[], type: number, count: number, baseType: number) => {
  for(let i=0; i<count; i++) {
    const idx = Math.floor(Math.random() * layout.length);
    if(layout[idx] === baseType) layout[idx] = type;
  }
};

// --- LAYOUTS ---

// 1. Player Home
const HOME_LAYOUT = fill(TileType.FLOOR);
box(HOME_LAYOUT, TileType.WALL);
HOME_LAYOUT[7 * MAP_WIDTH + 7] = TileType.DECORATION; 
HOME_LAYOUT[2 * MAP_WIDTH + 2] = TileType.DECORATION; 
HOME_LAYOUT[14 * MAP_WIDTH + 7] = TileType.DOOR;

// 2. Village Square
const SQUARE_LAYOUT = fill(TileType.FLOOR);
box(SQUARE_LAYOUT, TileType.TREE);
// Pond
for(let y=6; y<=8; y++) for(let x=6; x<=8; x++) SQUARE_LAYOUT[y*MAP_WIDTH + x] = TileType.WATER;
pathV(SQUARE_LAYOUT, 7, TileType.FLOOR);
pathH(SQUARE_LAYOUT, 7, TileType.FLOOR);
SQUARE_LAYOUT[7 * MAP_WIDTH + 7] = TileType.FLOOR; // Bridge
SQUARE_LAYOUT[0 * MAP_WIDTH + 7] = TileType.DOOR;
SQUARE_LAYOUT[14 * MAP_WIDTH + 7] = TileType.FLOOR;
SQUARE_LAYOUT[7 * MAP_WIDTH + 14] = TileType.FLOOR;
SQUARE_LAYOUT[7 * MAP_WIDTH + 0] = TileType.FLOOR;
scatter(SQUARE_LAYOUT, TileType.DECORATION, 10, TileType.FLOOR);

// 3. Shop
const SHOP_LAYOUT = fill(TileType.FLOOR);
box(SHOP_LAYOUT, TileType.WALL);
SHOP_LAYOUT[3 * MAP_WIDTH + 3] = TileType.DECORATION;
SHOP_LAYOUT[3 * MAP_WIDTH + 4] = TileType.DECORATION;
SHOP_LAYOUT[7 * MAP_WIDTH + 0] = TileType.DOOR;

// 4. Fields
const FIELDS_LAYOUT = fill(TileType.GRASS);
box(FIELDS_LAYOUT, TileType.TREE);
pathV(FIELDS_LAYOUT, 7, TileType.FLOOR); // Main road
scatter(FIELDS_LAYOUT, TileType.DECORATION, 20, TileType.GRASS);
FIELDS_LAYOUT[0 * MAP_WIDTH + 7] = TileType.FLOOR;
FIELDS_LAYOUT[14 * MAP_WIDTH + 7] = TileType.FLOOR;

// 5. Forest Entrance (Redesigned Complex)
const FOREST_ENT_LAYOUT = fill(TileType.TREE);

// Path logic:
// 1. East Entry (7, 14) -> Center (7, 7)
pathH(FOREST_ENT_LAYOUT, 7, TileType.GRASS, 7, 15); 

// 2. Center -> South Exit (Fields) - Winding path
FOREST_ENT_LAYOUT[8 * MAP_WIDTH + 7] = TileType.GRASS;
FOREST_ENT_LAYOUT[9 * MAP_WIDTH + 7] = TileType.GRASS;
FOREST_ENT_LAYOUT[10 * MAP_WIDTH + 7] = TileType.GRASS;
FOREST_ENT_LAYOUT[10 * MAP_WIDTH + 8] = TileType.GRASS;
FOREST_ENT_LAYOUT[11 * MAP_WIDTH + 8] = TileType.GRASS;
FOREST_ENT_LAYOUT[12 * MAP_WIDTH + 8] = TileType.GRASS;
FOREST_ENT_LAYOUT[12 * MAP_WIDTH + 7] = TileType.GRASS;
FOREST_ENT_LAYOUT[13 * MAP_WIDTH + 7] = TileType.GRASS;
FOREST_ENT_LAYOUT[14 * MAP_WIDTH + 7] = TileType.EXIT; // SOUTH EXIT

// 3. Center -> West Exit (Deep Forest) - Winding path through woods
FOREST_ENT_LAYOUT[7 * MAP_WIDTH + 6] = TileType.GRASS;
FOREST_ENT_LAYOUT[7 * MAP_WIDTH + 5] = TileType.GRASS;
FOREST_ENT_LAYOUT[6 * MAP_WIDTH + 5] = TileType.GRASS;
FOREST_ENT_LAYOUT[5 * MAP_WIDTH + 5] = TileType.GRASS;
FOREST_ENT_LAYOUT[5 * MAP_WIDTH + 4] = TileType.GRASS;
FOREST_ENT_LAYOUT[5 * MAP_WIDTH + 3] = TileType.GRASS;
FOREST_ENT_LAYOUT[6 * MAP_WIDTH + 3] = TileType.GRASS;
FOREST_ENT_LAYOUT[7 * MAP_WIDTH + 3] = TileType.GRASS;
FOREST_ENT_LAYOUT[7 * MAP_WIDTH + 2] = TileType.GRASS;
FOREST_ENT_LAYOUT[7 * MAP_WIDTH + 1] = TileType.GRASS;
FOREST_ENT_LAYOUT[7 * MAP_WIDTH + 0] = TileType.EXIT; // WEST EXIT

// Pond
for(let y=2; y<5; y++) for(let x=8; x<12; x++) FOREST_ENT_LAYOUT[y*MAP_WIDTH + x] = TileType.WATER;

// Scatter Decorations (Harvestable) everywhere except water and walls
for(let i=0; i<FOREST_ENT_LAYOUT.length; i++) {
  if (FOREST_ENT_LAYOUT[i] === TileType.TREE && Math.random() > 0.8) FOREST_ENT_LAYOUT[i] = TileType.DECORATION; 
  if (FOREST_ENT_LAYOUT[i] === TileType.GRASS && Math.random() > 0.9) FOREST_ENT_LAYOUT[i] = TileType.DECORATION;
}

// Ensure Exits are walkable/highlighted
FOREST_ENT_LAYOUT[7 * MAP_WIDTH + 14] = TileType.FLOOR; // East to Square

// 6. Forest Deep
const FOREST_DEEP_LAYOUT = fill(TileType.TREE);
// Clear path from East (Entrance) to Center
pathH(FOREST_DEEP_LAYOUT, 7, TileType.GRASS, 8, 15);
// Clear path from Center to North (Mountain)
pathV(FOREST_DEEP_LAYOUT, 7, TileType.GRASS, 0, 8);
// Clear path from Center to West (Secret Garden)
pathH(FOREST_DEEP_LAYOUT, 7, TileType.GRASS, 0, 8);

// Clearing center
for(let y=6; y<9; y++) for(let x=6; x<9; x++) FOREST_DEEP_LAYOUT[y*MAP_WIDTH+x] = TileType.GRASS;
scatter(FOREST_DEEP_LAYOUT, TileType.DECORATION, 15, TileType.GRASS);
FOREST_DEEP_LAYOUT[7 * MAP_WIDTH + 14] = TileType.EXIT; // Exit East
FOREST_DEEP_LAYOUT[0 * MAP_WIDTH + 7] = TileType.DOOR; // Exit North (Mountain)
FOREST_DEEP_LAYOUT[7 * MAP_WIDTH + 0] = TileType.EXIT; // Exit West (Garden)

// 7. Mountain Path (Winding but clear)
const MOUNTAIN_LAYOUT = fill(TileType.MOUNTAIN);
for(let y=0; y<MAP_HEIGHT; y++) {
    // Zig zag path
    const offset = Math.floor(Math.sin(y/2) * 2);
    const x = 7 + offset;
    // Make path 2-3 wide to prevent blocking
    MOUNTAIN_LAYOUT[y*MAP_WIDTH + x] = TileType.FLOOR;
    MOUNTAIN_LAYOUT[y*MAP_WIDTH + x-1] = TileType.FLOOR;
    MOUNTAIN_LAYOUT[y*MAP_WIDTH + x+1] = TileType.FLOOR;
}
MOUNTAIN_LAYOUT[14 * MAP_WIDTH + 7] = TileType.FLOOR; // South Exit
MOUNTAIN_LAYOUT[0 * MAP_WIDTH + 7] = TileType.DOOR; // North Exit

// 8. Cave Entrance (Connected Rooms)
const CAVE_LAYOUT = fill(TileType.WALL);
pathV(CAVE_LAYOUT, 7, TileType.FLOOR); // Central Corridor
// Room Left
for(let y=4; y<9; y++) for(let x=2; x<6; x++) CAVE_LAYOUT[y*MAP_WIDTH+x] = TileType.FLOOR;
// Room Right
for(let y=9; y<13; y++) for(let x=9; x<13; x++) CAVE_LAYOUT[y*MAP_WIDTH+x] = TileType.FLOOR;
// Connect rooms to corridor definitely
pathH(CAVE_LAYOUT, 6, TileType.FLOOR, 5, 8);
pathH(CAVE_LAYOUT, 11, TileType.FLOOR, 7, 10);
CAVE_LAYOUT[14 * MAP_WIDTH + 7] = TileType.FLOOR;
CAVE_LAYOUT[0 * MAP_WIDTH + 7] = TileType.DOOR;

// 9. Boss Room
const BOSS_LAYOUT = fill(TileType.FLOOR);
box(BOSS_LAYOUT, TileType.WALL);
for(let i=0; i<MAP_WIDTH*MAP_HEIGHT; i+=2) if(BOSS_LAYOUT[i]===TileType.FLOOR) BOSS_LAYOUT[i] = TileType.DECORATION; 
for(let y=4; y<11; y++) for(let x=4; x<11; x++) BOSS_LAYOUT[y*MAP_WIDTH+x] = TileType.FLOOR; 
BOSS_LAYOUT[14 * MAP_WIDTH + 7] = TileType.DOOR;

// 10. Ancient Ruins
const RUINS_LAYOUT = fill(TileType.WALL);
// Grid pattern that is walkable
for(let x=2; x<13; x++) {
  pathV(RUINS_LAYOUT, x, TileType.FLOOR, 2, 13);
}
for(let y=2; y<13; y++) {
  pathH(RUINS_LAYOUT, y, TileType.FLOOR, 2, 13);
}
// Add some random walls back, but ensure 0,7 is clear for exit
for(let i=0; i<20; i++) {
   const x = 3 + Math.floor(Math.random() * 9);
   const y = 3 + Math.floor(Math.random() * 9);
   // Don't block center path completely
   if(x !== 7) RUINS_LAYOUT[y*MAP_WIDTH+x] = TileType.WALL;
}
RUINS_LAYOUT[0 * MAP_WIDTH + 7] = TileType.FLOOR; // North Exit
RUINS_LAYOUT[7 * MAP_WIDTH + 14] = TileType.EXIT; // East Exit (Graveyard)

// 11. Graveyard
const GRAVEYARD_LAYOUT = fill(TileType.WALL);
box(GRAVEYARD_LAYOUT, TileType.TREE);
for(let x=1; x<14; x++) for(let y=1; y<14; y++) GRAVEYARD_LAYOUT[y*MAP_WIDTH+x] = TileType.GRASS;
scatter(GRAVEYARD_LAYOUT, TileType.MOUNTAIN, 10, TileType.GRASS); // Tombstones as mountain tile
pathH(GRAVEYARD_LAYOUT, 7, TileType.FLOOR, 0, 8);
GRAVEYARD_LAYOUT[7 * MAP_WIDTH + 0] = TileType.FLOOR; // West Exit (Ruins)

// 12. Secret Garden
const GARDEN_LAYOUT = fill(TileType.TREE);
box(GARDEN_LAYOUT, TileType.TREE);
for(let x=3; x<12; x++) for(let y=3; y<12; y++) GARDEN_LAYOUT[y*MAP_WIDTH+x] = TileType.GRASS;
// Circle of water
for(let x=5; x<10; x++) GARDEN_LAYOUT[5*MAP_WIDTH+x] = TileType.WATER;
GARDEN_LAYOUT[5*MAP_WIDTH+7] = TileType.DECORATION; // Center
GARDEN_LAYOUT[7 * MAP_WIDTH + 14] = TileType.FLOOR; // East Exit (Forest Deep)

// --- SCENES ---

export const SCENES: Record<string, SceneDef> = {
  home: {
    id: 'home', name: '我的家', layout: HOME_LAYOUT,
    initialEntities: [
        { id: 'bed', type: EntityType.SIGN, position: {x:2, y:2}, name:'床', symbol:'🛏️', color:'text-white', description:'温暖的床铺。' },
        { id: 'alchemy_home', type: EntityType.CRAFTING, position: {x:11, y:11}, name:'炼金台', symbol:'⚗️', color:'text-purple-400', description:'可以合成物品。' },
        { id: 'spring_home', type: EntityType.SPRING, position: {x:2, y:11}, name:'生命之泉', symbol:'⛲', color:'text-cyan-400', description:'清澈的泉水，可以花费金币恢复状态。' }
    ],
    exits: { south: 'square' }
  },
  square: {
    id: 'square', name: '村庄广场', layout: SQUARE_LAYOUT,
    initialEntities: [
      { id: 'npc_guide', type: EntityType.NPC, position: {x:5, y:6}, name:'向导', symbol:'👱', color:'text-yellow-400', description:'“杂货铺进了一批新货，听说有能砍断荆棘的刀。”' },
      { id: 'npc_grandma', type: EntityType.NPC, position: {x:12, y:2}, name:'慈祥的奶奶', symbol:'👵', color:'text-gray-300', description:'“哎呀，我的腰好痛，如果有些药草就好了。”' },
      { id: 'sign_square', type: EntityType.SIGN, position: {x:9, y:6}, name:'路牌', symbol:'🪧', color:'text-gray-300', description:'东：杂货铺 | 西：迷雾森林 | 北：家 | 南：农田' },
      { id: 'item_herb_square', type: EntityType.ITEM, position: {x:2, y:2}, name:'药草', symbol:'🌿', color:'text-green-400', description:'一株药草', itemId: 'herb' }
    ],
    exits: { north: 'home', east: 'shop', west: 'forest_ent', south: 'fields' }
  },
  shop: {
    id: 'shop', name: '杂货铺', layout: SHOP_LAYOUT,
    initialEntities: [
      { id: 'npc_merchant', type: EntityType.NPC, position: {x:3, y:2}, name:'老板', symbol:'🧔', color:'text-blue-300', description:'“想去深山探险？你得先买把好刀。”', shop: true },
      { id: 'alchemy_shop', type: EntityType.CRAFTING, position: {x:11, y:4}, name:'炼金台', symbol:'⚗️', color:'text-purple-400', description:'借用一下。' },
      { id: 'shelf', type: EntityType.CHEST, position: {x:10, y:2}, name:'货物', symbol:'📦', color:'text-orange-400', description:'堆满杂物的箱子', drops: ['potion', 'black_powder'] },
    ],
    exits: { west: 'square' }
  },
  fields: {
    id: 'fields', name: '农田', layout: FIELDS_LAYOUT,
    initialEntities: [
      { id: 'npc_farmer', type: EntityType.NPC, position: {x:2, y:5}, name:'老农夫', symbol:'👨‍🌾', color:'text-yellow-600', description:'“史莱姆把我的庄稼都毁了！”' },
      { id: 'scarecrow', type: EntityType.SIGN, position: {x:5, y:7}, name:'稻草人', symbol:'🎃', color:'text-orange-500', description:'它盯着南方，那里是古老的遗迹。' },
      { id: 'slime_1', type: EntityType.ENEMY, position: {x:7, y:9}, name:'史莱姆', symbol:'💧', color:'text-blue-400', description:'弱小的史莱姆。', hp: 15, maxHp: 15, attack: 4, xpReward: 10, drops: ['slime_gel', 'herb'] },
      { id: 'slime_2', type: EntityType.ENEMY, position: {x:3, y:5}, name:'红史莱姆', symbol:'🩸', color:'text-red-400', description:'有点凶。', hp: 20, maxHp: 20, attack: 6, xpReward: 15, drops: ['slime_gel'] },
      { id: 'slime_3', type: EntityType.ENEMY, position: {x:11, y:4}, name:'绿史莱姆', symbol:'🍏', color:'text-green-400', description:'其实是草味的。', hp: 18, maxHp: 18, attack: 5, xpReward: 12, drops: ['herb'] },
      { id: 'item_coin_field', type: EntityType.ITEM, position: {x:4, y:10}, name:'金币', symbol:'💰', color:'text-yellow-400', description:'金币', itemId: 'coin' },
      { id: 'item_sunflower', type: EntityType.ITEM, position: {x:11, y:11}, name:'太阳花', symbol:'🌻', color:'text-yellow-500', description:'朝气蓬勃的花', itemId: 'sunflower' },
      { id: 'rock_obstacle_1', type: EntityType.OBSTACLE, position: {x:7, y:12}, name:'大石头', symbol:'🪨', color:'text-gray-500', description:'挡住了去路。', obstacleType: 'ROCK' }
    ],
    exits: { north: 'square', south: 'ruins' }
  },
  ruins: {
    id: 'ruins', name: '古代遗迹', layout: RUINS_LAYOUT,
    initialEntities: [
      { id: 'alchemy_ruins', type: EntityType.CRAFTING, position: {x:3, y:3}, name:'古代炼金台', symbol:'⚗️', color:'text-gray-400', description:'还能用。' },
      { id: 'ruin_guard_1', type: EntityType.ENEMY, position: {x:7, y:6}, name:'遗迹守卫', symbol:'🤖', color:'text-gray-400', description:'古代机械。', hp: 50, maxHp: 50, attack: 10, xpReward: 50, drops: ['rusty_scrap', 'magic_dust', 'black_powder'] },
      { id: 'ruin_guard_2', type: EntityType.ENEMY, position: {x:10, y:10}, name:'巡逻者', symbol:'🤖', color:'text-gray-400', description:'古代机械。', hp: 45, maxHp: 45, attack: 9, xpReward: 45, drops: ['rusty_scrap'] },
      { id: 'ruin_chest', type: EntityType.CHEST, position: {x:7, y:12}, name:'古代宝箱', symbol:'💎', color:'text-purple-400', description:'发光的宝箱', drops: ['pickaxe', 'mythril_sword'] }
    ],
    exits: { north: 'fields', east: 'graveyard' }
  },
  graveyard: {
    id: 'graveyard', name: '幽灵墓地', layout: GRAVEYARD_LAYOUT,
    initialEntities: [
        { id: 'ghost_1', type: EntityType.ENEMY, position: {x:5, y:5}, name:'冤魂', symbol:'👻', color:'text-cyan-200', description:'充满怨气。', hp: 40, maxHp: 40, attack: 12, xpReward: 35, drops: ['dark_essence', 'magic_dust'] },
        { id: 'ghost_2', type: EntityType.ENEMY, position: {x:9, y:9}, name:'守墓灵', symbol:'💀', color:'text-gray-200', description:'守护者。', hp: 50, maxHp: 50, attack: 15, xpReward: 45, drops: ['dark_essence'] },
        { id: 'tomb_chest', type: EntityType.CHEST, position: {x:12, y:12}, name:'祭品箱', symbol:'⚰️', color:'text-purple-600', description:'阴森的箱子', drops: ['vampire_cape', 'dark_essence'] }
    ],
    exits: { west: 'ruins' }
  },
  forest_ent: {
    id: 'forest_ent', name: '森林入口', layout: FOREST_ENT_LAYOUT,
    initialEntities: [
      { id: 'wolf_1', type: EntityType.ENEMY, position: {x:5, y:7}, name:'野狼', symbol:'🐺', color:'text-gray-400', description:'饥饿的野兽。', hp: 25, maxHp: 25, attack: 6, xpReward: 20, drops: ['wolf_fang'] },
      { id: 'wolf_2', type: EntityType.ENEMY, position: {x:10, y:7}, name:'座狼', symbol:'🐕', color:'text-gray-500', description:'体型更大。', hp: 35, maxHp: 35, attack: 8, xpReward: 30, drops: ['wolf_fang'] },
      { id: 'item_herb_forest', type: EntityType.ITEM, position: {x:3, y:6}, name:'药草', symbol:'🌿', color:'text-green-400', description:'一株药草', itemId: 'herb' },
      { id: 'item_blue_herb', type: EntityType.ITEM, position: {x:11, y:2}, name:'蓝药草', symbol:'❄️', color:'text-blue-400', description:'蓝色的药草', itemId: 'blue_herb' },
      { id: 'forest_sign', type: EntityType.SIGN, position: {x:8, y:9}, name:'路标', symbol:'🪵', color:'text-brown-400', description:'南：农田（捷径） | 西：森林深处 | 东：村庄' }
    ],
    exits: { east: 'square', west: 'forest_deep', south: 'fields' }
  },
  forest_deep: {
    id: 'forest_deep', name: '森林深处', layout: FOREST_DEEP_LAYOUT,
    initialEntities: [
      { id: 'bear_1', type: EntityType.ENEMY, position: {x:7, y:8}, name:'巨熊', symbol:'🐻', color:'text-brown-600', description:'猛兽。', hp: 60, maxHp: 60, attack: 12, xpReward: 60, drops: ['wolf_fang'] },
      { id: 'bear_2', type: EntityType.ENEMY, position: {x:6, y:6}, name:'暴怒巨熊', symbol:'🐻', color:'text-red-800', description:'非常生气。', hp: 70, maxHp: 70, attack: 14, xpReward: 80, drops: ['wolf_fang'] },
      { id: 'wolf_pack_1', type: EntityType.ENEMY, position: {x:8, y:6}, name:'狼群', symbol:'🐺', color:'text-gray-400', description:'一群狼。', hp: 40, maxHp: 40, attack: 10, xpReward: 40, drops: ['wolf_fang'] },
      { id: 'item_chest_forest', type: EntityType.CHEST, position: {x:3, y:3}, name:'树洞', symbol:'🌳', color:'text-green-800', description:'藏着东西的树洞', drops: ['ether', 'magic_dust'] },
      { id: 'item_moon_grass', type: EntityType.ITEM, position: {x:12, y:2}, name:'月光草', symbol:'🌙', color:'text-cyan-200', description:'月光下发光的草', itemId: 'moon_grass' },
      // Obstacles blocking the chest
      { id: 'thicket_1', type: EntityType.OBSTACLE, position: {x:3, y:4}, name:'荆棘丛', symbol:'🌿', color:'text-green-800', description:'密密麻麻的荆棘。', obstacleType: 'THICKET' },
      { id: 'thicket_2', type: EntityType.OBSTACLE, position: {x:4, y:3}, name:'荆棘丛', symbol:'🌿', color:'text-green-800', description:'密密麻麻的荆棘。', obstacleType: 'THICKET' },
    ],
    exits: { east: 'forest_ent', north: 'mountain', west: 'garden' }
  },
  garden: {
    id: 'garden', name: '秘密花园', layout: GARDEN_LAYOUT,
    initialEntities: [
        { id: 'fairy_1', type: EntityType.NPC, position: {x:7, y:5}, name:'花仙子', symbol:'🧚', color:'text-pink-300', description:'“你是怎么找到这里的？”' },
        { id: 'item_sunflower_g', type: EntityType.ITEM, position: {x:4, y:4}, name:'太阳花', symbol:'🌻', color:'text-yellow-500', description:'太阳花', itemId: 'sunflower' },
        { id: 'item_blue_herb_g', type: EntityType.ITEM, position: {x:10, y:10}, name:'蓝药草', symbol:'❄️', color:'text-blue-400', description:'蓝药草', itemId: 'blue_herb' },
        { id: 'item_moon_grass_g', type: EntityType.ITEM, position: {x:5, y:10}, name:'月光草', symbol:'🌙', color:'text-cyan-200', description:'月光草', itemId: 'moon_grass' },
    ],
    exits: { east: 'forest_deep' }
  },
  mountain: {
    id: 'mountain', name: '高山小径', layout: MOUNTAIN_LAYOUT,
    initialEntities: [
      { id: 'eagle_1', type: EntityType.ENEMY, position: {x:7, y:5}, name:'雷鹰', symbol:'🦅', color:'text-yellow-300', description:'浑身带电。', hp: 45, maxHp: 45, attack: 15, xpReward: 50, drops: ['magic_dust'] },
      { id: 'eagle_2', type: EntityType.ENEMY, position: {x:7, y:10}, name:'风暴鹰', symbol:'🦅', color:'text-blue-300', description:'呼唤风暴。', hp: 55, maxHp: 55, attack: 18, xpReward: 60, drops: ['magic_dust'] },
      { id: 'item_plate', type: EntityType.ITEM, position: {x:3, y:3}, name:'旧板甲', symbol:'🛡️', color:'text-gray-300', description:'生锈的板甲', itemId: 'plate_armor' },
      // Rock blocks the armor
      { id: 'rock_obstacle_mountain', type: EntityType.OBSTACLE, position: {x:4, y:3}, name:'落石', symbol:'🪨', color:'text-gray-600', description:'巨大的落石。', obstacleType: 'ROCK' }
    ],
    exits: { south: 'forest_deep', north: 'cave' } // Connect to Cave
  },
  cave: {
    id: 'cave', name: '魔龙洞穴', layout: CAVE_LAYOUT,
    initialEntities: [
      { id: 'dragon_minion_1', type: EntityType.ENEMY, position: {x:7, y:4}, name:'龙人斥候', symbol:'🦎', color:'text-red-500', description:'龙的仆从。', hp: 80, maxHp: 80, attack: 20, xpReward: 100, drops: ['dragon_scale'] },
      { id: 'dragon_minion_2', type: EntityType.ENEMY, position: {x:4, y:6}, name:'岩石巨人', symbol:'🗿', color:'text-stone-400', description:'坚硬无比。', hp: 120, maxHp: 120, attack: 15, xpReward: 120, drops: ['black_powder', 'rusty_scrap'] },
      { id: 'chest_cave', type: EntityType.CHEST, position: {x:11, y:11}, name:'勇者宝箱', symbol:'💎', color:'text-yellow-300', description:'传说中的宝箱', drops: ['ultimate_potion', 'dragon_scale'] }
    ],
    exits: { south: 'mountain', north: 'boss_room' }
  },
  boss_room: {
    id: 'boss_room', name: '魔龙巢穴', layout: BOSS_LAYOUT,
    initialEntities: [
      { id: 'boss_dragon', type: EntityType.ENEMY, position: {x:7, y:5}, name:'魔龙', symbol:'🐲', color:'text-red-600', description:'最终的试炼。', hp: 500, maxHp: 500, attack: 30, xpReward: 1000, drops: ['dragon_scale'] }
    ],
    exits: { south: 'cave' }
  }
};
