
import React, { useState, useEffect, useCallback, useRef } from 'react';
import GameMap from './components/GameMap';
import LogPanel from './components/LogPanel';
import Controls from './components/Controls';
import CombatScreen from './components/CombatScreen';
import InventoryUI from './components/InventoryUI';
import SkillSelection from './components/SkillSelection';
import ShopUI from './components/ShopUI';
import CraftingUI from './components/CraftingUI';
import TeleportUI from './components/TeleportUI';
import { MAP_WIDTH, MAP_HEIGHT, SCENES, ITEMS, SKILLS, SKILL_TREE } from './constants';
import { GameState, TileType, Entity, EntityType, LogEntry, Item, Skill, ItemStack, Recipe } from './types';
import { generateInteraction } from './services/geminiService';
import { Heart, Coins, Crown, Skull, Map as MapIcon, Zap, RotateCcw, Activity } from 'lucide-react';

const INITIAL_SCENE = 'home';
const INITIAL_POS = { x: 7, y: 7 };

const getInitialState = (): GameState => {
  // Initialize scene layouts from constants
  const initialLayouts: Record<string, number[]> = {};
  Object.keys(SCENES).forEach(key => {
    initialLayouts[key] = [...SCENES[key].layout];
  });

  return {
    playerPos: INITIAL_POS,
    playerFacing: { x: 0, y: 1 },
    currentSceneId: INITIAL_SCENE,
    visitedScenes: [INITIAL_SCENE],
    sceneLayouts: initialLayouts,
    entities: JSON.parse(JSON.stringify(SCENES[INITIAL_SCENE].initialEntities)),
    logs: [{ id: 'init', speaker: '系统', text: '欢迎。按 [空格] 键观察四周、捡拾物品或切换场景。', type: 'info' }],
    isThinking: false,
    mode: 'EXPLORE',
    level: 1,
    hp: 50,
    maxHp: 50,
    mp: 20,
    maxMp: 20,
    xp: 0,
    gold: 50,
    baseAttack: 5,
    baseDefense: 0,
    questFlags: {},
    inventory: [ { item: ITEMS.potion, count: 3 }, { item: ITEMS.sword, count: 1 } ],
    equippedWeapon: ITEMS.sword,
    equippedArmor: null,
    skills: [SKILLS.heal], 
    pendingSkill: null,
    combat: { active: false, enemyId: null, turn: 'PLAYER', log: [] }
  };
};

const App: React.FC = () => {
  const worldStateRef = useRef<Record<string, Entity[]>>({});

  // Initialize world state ONCE
  const initWorld = useCallback(() => {
    const world: Record<string, Entity[]> = {};
    Object.keys(SCENES).forEach(key => {
      world[key] = JSON.parse(JSON.stringify(SCENES[key].initialEntities));
    });
    worldStateRef.current = world;
  }, []);

  useEffect(() => {
    if (Object.keys(worldStateRef.current).length === 0) {
      initWorld();
    }
  }, [initWorld]);

  const [gameState, setGameState] = useState<GameState>(getInitialState());

  const [showInventory, setShowInventory] = useState(false);
  const [showTeleport, setShowTeleport] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  
  // Use dynamic layout
  const currentSceneLayout = gameState.sceneLayouts[gameState.currentSceneId] || SCENES[gameState.currentSceneId].layout;

  // Helper: Find a safe random tile (FLOOR or GRASS) that isn't occupied and has >3 walkable neighbors (Open Area)
  const findSafeTile = (layout: number[], entities: Entity[]): {x: number, y: number} | null => {
    const candidates: {x:number, y:number}[] = [];
    for(let i=0; i<layout.length; i++) {
       const type = layout[i];
       if(type === TileType.FLOOR || type === TileType.GRASS) {
          const x = i % MAP_WIDTH;
          const y = Math.floor(i / MAP_WIDTH);
          // Check if occupied by player or other entity
          if((x === gameState.playerPos.x && y === gameState.playerPos.y)) continue;
          if(entities.some(e => e.position.x === x && e.position.y === y)) continue;

          // Check neighbors to ensure it's not a choke point
          let walkableNeighbors = 0;
          if (x > 0 && [TileType.FLOOR, TileType.GRASS].includes(layout[y*MAP_WIDTH + (x-1)])) walkableNeighbors++;
          if (x < MAP_WIDTH-1 && [TileType.FLOOR, TileType.GRASS].includes(layout[y*MAP_WIDTH + (x+1)])) walkableNeighbors++;
          if (y > 0 && [TileType.FLOOR, TileType.GRASS].includes(layout[(y-1)*MAP_WIDTH + x])) walkableNeighbors++;
          if (y < MAP_HEIGHT-1 && [TileType.FLOOR, TileType.GRASS].includes(layout[(y+1)*MAP_WIDTH + x])) walkableNeighbors++;
          
          // Require at least 3 walkable neighbors implies it's not in a tight tunnel or corner
          if (walkableNeighbors >= 3) {
             candidates.push({x, y});
          }
       }
    }
    if(candidates.length === 0) return null;
    return candidates[Math.floor(Math.random() * candidates.length)];
  };

  // Helper: Add Item (Stacking)
  const addItem = (currentInv: ItemStack[], item: Item, qty: number = 1): ItemStack[] => {
    const newInv = [...currentInv];
    const existing = newInv.find(s => s.item.id === item.id);
    if (existing) {
      existing.count += qty;
    } else {
      newInv.push({ item, count: qty });
    }
    return newInv;
  };

  // Helper: Remove Item (Stacking)
  const removeItem = (currentInv: ItemStack[], itemId: string, qty: number = 1): ItemStack[] => {
    return currentInv.map(s => {
      if (s.item.id === itemId) return { ...s, count: s.count - qty };
      return s;
    }).filter(s => s.count > 0);
  };

  // Sync back to Ref
  useEffect(() => {
    if (gameState.mode === 'EXPLORE') {
      worldStateRef.current[gameState.currentSceneId] = gameState.entities;
    }
  }, [gameState.entities, gameState.currentSceneId, gameState.mode]);

  const addLog = (speaker: string, text: string, type: LogEntry['type'] = 'info') => {
    setGameState(prev => ({
      ...prev,
      logs: [...prev.logs, { id: Date.now().toString() + Math.random(), speaker, text, type }]
    }));
  };

  // --- SCENE SWITCHING LOGIC ---
  const performSceneSwitch = (targetSceneId: string, entryDirection: 'north' | 'south' | 'east' | 'west' | 'teleport') => {
    if (!targetSceneId) return;

    let startX = 7, startY = 7; // Default center
    if (entryDirection === 'north') { startX = gameState.playerPos.x; startY = MAP_HEIGHT - 2; }
    if (entryDirection === 'south') { startX = gameState.playerPos.x; startY = 1; }
    if (entryDirection === 'east') { startX = 1; startY = gameState.playerPos.y; }
    if (entryDirection === 'west') { startX = MAP_WIDTH - 2; startY = gameState.playerPos.y; }
    
    // Clamp
    startX = Math.max(0, Math.min(MAP_WIDTH-1, startX));
    startY = Math.max(0, Math.min(MAP_HEIGHT-1, startY));

    // Ensure landing spot is safe for teleport
    if (entryDirection === 'teleport') {
       const layout = SCENES[targetSceneId].layout;
       // Find first floor/grass tile
       const idx = layout.findIndex(t => t === TileType.FLOOR || t === TileType.GRASS);
       if(idx !== -1) {
          startX = idx % MAP_WIDTH;
          startY = Math.floor(idx / MAP_WIDTH);
       }
    }

    // Get persisted entities for this scene
    let currentStoredEntities = worldStateRef.current[targetSceneId] || [];

    // MONSTER RESPAWN LOGIC
    const safeScenes = ['home', 'square', 'shop'];
    
    if (!safeScenes.includes(targetSceneId)) {
       // 1. Keep persistent entities
       const persistentEntities = currentStoredEntities.filter(e => 
          e.type === EntityType.CHEST || 
          e.type === EntityType.OBSTACLE || 
          e.type === EntityType.SIGN || 
          e.type === EntityType.CRAFTING ||
          e.type === EntityType.SPRING
       );

       // 2. Generate FRESH enemies/items from Initial Config
       const initialSceneDef = SCENES[targetSceneId];
       const freshEnemiesAndItems = initialSceneDef.initialEntities.filter(e => 
          e.type === EntityType.ENEMY || 
          e.type === EntityType.ITEM ||
          e.type === EntityType.NPC 
       );
       
       currentStoredEntities = [...persistentEntities, ...JSON.parse(JSON.stringify(freshEnemiesAndItems))];
    }

    // Random Merchant Spawn Logic
    // Remove old roaming merchants first
    currentStoredEntities = currentStoredEntities.filter(e => e.id !== 'roaming_merchant');
    
    // 15% Chance to spawn a merchant (Reduced from 30%)
    if (targetSceneId !== 'boss_room' && Math.random() < 0.15) {
      const safePos = findSafeTile(SCENES[targetSceneId].layout, currentStoredEntities);
      if(safePos) {
        currentStoredEntities.push({ 
          id: 'roaming_merchant', 
          type: EntityType.NPC, 
          position: safePos,
          name: '旅行商人', 
          symbol: '🐪', 
          color: 'text-yellow-600', 
          description: '“我有你需要的东西。”',
          shop: true 
        });
        addLog('系统', '一位旅行商人正好路过这里。', 'info');
      }
    }

    setGameState(prev => ({
      ...prev,
      currentSceneId: targetSceneId,
      visitedScenes: prev.visitedScenes.includes(targetSceneId) ? prev.visitedScenes : [...prev.visitedScenes, targetSceneId],
      entities: currentStoredEntities,
      playerPos: { x: startX, y: startY }
    }));
    addLog('系统', `抵达: ${SCENES[targetSceneId].name}`, 'info');
  };

  const handleTeleport = (targetId: string) => {
    setShowTeleport(false);
    performSceneSwitch(targetId, 'teleport');
  };

  // --- NPC INTERACTION & QUESTS ---
  const handleNPCInteraction = (npc: Entity) => {
     // Grandma Quest: Needs 3 Herbs
     if (npc.id === 'npc_grandma') {
        const flag = gameState.questFlags['grandma'] || 0;
        if (flag === 0) {
           addLog(npc.name, '“年轻人，我的腰好痛...如果你在森林里看到【药草】，能帮我带 3 株回来吗？”', 'dialog');
           setGameState(prev => ({ ...prev, questFlags: { ...prev.questFlags, 'grandma': 1 } }));
        } else if (flag === 1) {
           const herbs = gameState.inventory.find(s => s.item.id === 'herb');
           if (herbs && herbs.count >= 3) {
              setGameState(prev => ({
                 ...prev,
                 questFlags: { ...prev.questFlags, 'grandma': 2 },
                 inventory: addItem(removeItem(prev.inventory, 'herb', 3), ITEMS.cookie, 3),
                 gold: prev.gold + 100
              }));
              addLog(npc.name, '“哎呀，太感谢你了！这些是我刚烤的饼干，请收下。”', 'dialog');
              addLog('系统', '任务完成！获得 100 金币，3x 奶奶的饼干。', 'info');
           } else {
              addLog(npc.name, '“森林里应该有很多【药草】，请帮帮我。”', 'dialog');
           }
        } else {
           addLog(npc.name, '“多吃点饼干，身体才会壮实。”', 'dialog');
        }
        return;
     }

     // Farmer Quest: Needs 3 Slime Gels
     if (npc.id === 'npc_farmer') {
        const flag = gameState.questFlags['farmer'] || 0;
        if (flag === 0) {
           addLog(npc.name, '“那些史莱姆太烦人了！如果你能帮我教训它们，带回 3 个【史莱姆凝胶】作为证明，我就给你报酬。”', 'dialog');
           setGameState(prev => ({ ...prev, questFlags: { ...prev.questFlags, 'farmer': 1 } }));
        } else if (flag === 1) {
           const gels = gameState.inventory.find(s => s.item.id === 'slime_gel');
           if (gels && gels.count >= 3) {
              setGameState(prev => ({
                 ...prev,
                 questFlags: { ...prev.questFlags, 'farmer': 2 },
                 inventory: removeItem(prev.inventory, 'slime_gel', 3),
                 gold: prev.gold + 200
              }));
              addLog(npc.name, '“干得好！这是给你的辛苦费。”', 'dialog');
              addLog('系统', '任务完成！获得 200 金币。', 'info');
           } else {
              addLog(npc.name, '“没有凝胶吗？去农田里找找史莱姆吧。”', 'dialog');
           }
        } else {
           addLog(npc.name, '“今年的庄稼终于有救了。”', 'dialog');
        }
        return;
     }

     // Default NPC behavior (Fallback to AI or generic)
     // AI Generation is called in `observe` if no specific handler, but here we can add generic shop/talk
     if (npc.shop) {
        setGameState(prev => ({ ...prev, mode: 'SHOP' }));
     } else {
        // Fallback handled by caller usually, but if we are here, just let AI handle it or generic message
        addLog(npc.name, npc.description, 'dialog');
     }
  };


  // --- LEVEL UP LOGIC ---
  const checkLevelUp = (currentLevel: number, currentXp: number, currentSkills: Skill[]): Partial<GameState> | null => {
    const nextLevelXp = currentLevel * 20; 
    if (currentXp >= nextLevelXp) {
      const newLevel = currentLevel + 1;
      const newMaxHp = 50 + (newLevel - 1) * 10;
      const newMaxMp = 20 + (newLevel - 1) * 5;
      
      let pendingSkill: Skill | null = null;
      let newSkills = [...currentSkills];
      
      // Check for new skill
      const skillId = SKILL_TREE[newLevel];
      if (skillId && SKILLS[skillId]) {
        const skill = SKILLS[skillId];
        const alreadyHas = currentSkills.find(s => s.id === skill.id);
        if (!alreadyHas) {
          if (currentSkills.length < 4) {
             newSkills.push(skill);
          } else {
             pendingSkill = skill;
          }
        }
      }

      return {
        level: newLevel,
        xp: currentXp - nextLevelXp,
        maxHp: newMaxHp,
        hp: newMaxHp, // Full heal
        maxMp: newMaxMp,
        mp: newMaxMp,
        skills: newSkills,
        pendingSkill: pendingSkill
      };
    }
    return null;
  };

  // --- COMBAT LOGIC ---

  const startCombat = (enemy: Entity) => {
    setGameState(prev => ({
      ...prev,
      mode: 'COMBAT',
      combat: { active: true, enemyId: enemy.id, turn: 'PLAYER', log: [`遭遇了 ${enemy.name}!`] }
    }));
  };

  const endCombat = (win: boolean, enemyId: string) => {
    setGameState(prev => {
      let newEntities = prev.entities;
      let newXp = prev.xp;
      let newGold = prev.gold;
      let newLogs = [...prev.logs];
      let newInv = [...prev.inventory];
      let updates: Partial<GameState> = {};

      const enemy = prev.entities.find(e => e.id === enemyId);

      if (win && enemy) {
         newEntities = prev.entities.filter(e => e.id !== enemyId);
         newXp += (enemy.xpReward || 10);
         newGold += Math.floor(Math.random() * 20) + 10;
         newLogs.push({ id: 'win', speaker: '系统', text: `胜利！获得 ${enemy.xpReward} XP, ${newGold - prev.gold} 金币。`, type: 'info' });
         
         // Drops
         if (enemy.drops) {
           enemy.drops.forEach(dropId => {
             const item = ITEMS[dropId];
             if(item) {
               newInv = addItem(newInv, item, 1);
               newLogs.push({ id: 'drop', speaker: '系统', text: `获得战利品: ${item.name}`, type: 'narrative' });
             }
           });
         }

         // Level Up Check
         const lvlUp = checkLevelUp(prev.level, newXp, prev.skills);
         if (lvlUp) {
            newLogs.push({ id: 'lvlup', speaker: '系统', text: `升级了！目前等级: ${lvlUp.level}。`, type: 'info' });
            updates = { ...lvlUp };
            if (lvlUp.skills && lvlUp.skills.length > prev.skills.length) {
                const newS = lvlUp.skills[lvlUp.skills.length - 1];
                newLogs.push({ id: 'skill', speaker: '系统', text: `学会了新技能: ${newS.name}`, type: 'info' });
            }
         } else {
             updates = { xp: newXp };
         }
      }

      return {
        ...prev,
        ...updates,
        mode: 'EXPLORE',
        inventory: newInv,
        entities: newEntities,
        gold: newGold,
        logs: newLogs,
        combat: { active: false, enemyId: null, turn: 'PLAYER', log: [] }
      };
    });
  };

  const handleCombatAction = (actionType: 'ATTACK' | 'SKILL' | 'ITEM' | 'FLEE', data?: any) => {
    const enemy = gameState.entities.find(e => e.id === gameState.combat.enemyId);
    if (!enemy) return;

    // --- PLAYER TURN ---
    let damage = 0;
    let text = '';
    let heal = 0;
    
    if (actionType === 'ATTACK') {
      const weaponDmg = gameState.equippedWeapon?.value || 0;
      // Strength Charm check
      const hasStrCharm = gameState.inventory.some(s => s.item.id === 'str_charm');
      const charmBonus = hasStrCharm ? 3 : 0;

      // Damage = (Level * 2) + BaseStat + Weapon + Charm + Random
      const baseDmg = (gameState.level * 2) + gameState.baseAttack;
      const variance = Math.floor(Math.random() * 5) - 2; 
      damage = Math.max(1, baseDmg + weaponDmg + charmBonus + variance);
      text = `你攻击了 ${enemy.name}，造成 ${damage} 点伤害！`;
    } else if (actionType === 'SKILL') {
      const skill = data as Skill;
      if (gameState.mp < skill.mpCost) {
         return; // Not enough MP
      }
      setGameState(prev => ({...prev, mp: prev.mp - skill.mpCost}));
      
      if (skill.damage) {
        damage = skill.damage + Math.floor(gameState.level * 2) + Math.floor(gameState.baseAttack / 2);
        text = `你咏唱 ${skill.name} 击中 ${enemy.name}，造成 ${damage} 点魔法伤害！`;
      }
      if (skill.heal) {
        heal = skill.heal + Math.floor(gameState.level * 2);
        text = `你使用了 ${skill.name}，恢复了 ${heal} HP。`;
      }
    } else if (actionType === 'ITEM') {
        const item = data as Item;
        if (item.type === 'CONSUMABLE') {
           if (item.id === 'potion') heal = item.value;
           if (item.id === 'max_potion') heal = item.value;
           if (item.id === 'cookie') heal = item.value;
           if (item.id === 'ether') setGameState(prev => ({...prev, mp: Math.min(prev.maxMp, prev.mp + item.value)}));
           if (item.id === 'herbal_tea') setGameState(prev => ({...prev, mp: Math.min(prev.maxMp, prev.mp + item.value)}));
           if (item.id === 'bomb') { damage = item.value; text = `你投掷了 ${item.name}，造成 ${damage} 点爆炸伤害！`; }
           
           // Remove item from stack
           setGameState(prev => ({...prev, inventory: removeItem(prev.inventory, item.id)}));
           if (item.id !== 'bomb') text = `你使用了 ${item.name}。`;
        }
    } else if (actionType === 'FLEE') {
      if (Math.random() > 0.4) {
        addLog('战斗', '你成功逃跑了！', 'combat');
        setGameState(prev => ({ ...prev, mode: 'EXPLORE', combat: { ...prev.combat, active: false } }));
        return;
      } else {
        text = "逃跑失败！被敌人拦住了去路。";
      }
    }

    // Apply Player Effects
    const newEnemyHp = (enemy.hp || 10) - damage;
    const playerHealedHp = Math.min(gameState.maxHp, gameState.hp + heal);

    setGameState(prev => {
      const updatedEntities = prev.entities.map(e => e.id === enemy.id ? { ...e, hp: newEnemyHp } : e);
      return {
        ...prev,
        hp: playerHealedHp,
        entities: updatedEntities,
        combat: { ...prev.combat, log: [...prev.combat.log, text] }
      };
    });

    if (newEnemyHp <= 0) {
      setTimeout(() => endCombat(true, enemy.id), 500);
      return;
    }

    // --- ENEMY TURN (Delay) ---
    setTimeout(() => {
      if(gameOver) return;
      
      const enemyBaseAtk = enemy.attack || 5;
      const armor = (gameState.equippedArmor?.value || 0) + gameState.baseDefense;
      const enemyDmg = Math.max(1, enemyBaseAtk - armor + Math.floor(Math.random() * 3) - 1);
      
      const enemyText = `${enemy.name} 攻击了你，造成 ${enemyDmg} 点伤害！`;
      
      setGameState(prev => {
        const nextHp = prev.hp - enemyDmg;
        if (nextHp <= 0) setGameOver(true);
        return {
          ...prev,
          hp: Math.max(0, nextHp),
          combat: { ...prev.combat, log: [...prev.combat.log, enemyText] }
        };
      });
    }, 800);
  };

  // --- SKILL / INVENTORY / SHOP / CRAFT HANDLERS ---
  const handleReplaceSkill = (oldSkill: Skill | null) => {
    if (!gameState.pendingSkill) return;
    const newSkills = [...gameState.skills];
    if (oldSkill) {
      const idx = newSkills.findIndex(s => s.id === oldSkill.id);
      if (idx !== -1) newSkills[idx] = gameState.pendingSkill;
    }
    setGameState(prev => ({ ...prev, skills: newSkills, pendingSkill: null }));
    addLog('系统', `你学会了 ${gameState.pendingSkill.name}！`, 'info');
  };

  const handleDiscardSkill = () => {
     setGameState(prev => ({ ...prev, pendingSkill: null }));
     addLog('系统', `你放弃了学习新技能。`, 'info');
  };

  const handleUseItem = (item: Item) => {
    if (item.type === 'CONSUMABLE') {
      let msg = '';
      if (item.id === 'bomb') {
          // BOMB LOGIC FOR DESTRUCTIBLE TERRAIN (3x3)
          const { x, y } = gameState.playerPos;
          const { x: dx, y: dy } = gameState.playerFacing;
          const targetCenterX = x + dx;
          const targetCenterY = y + dy;

          // Check if valid center
          if (targetCenterX < 0 || targetCenterX >= MAP_WIDTH || targetCenterY < 0 || targetCenterY >= MAP_HEIGHT) {
              addLog('系统', '无法向那里投掷炸弹。', 'info');
              return;
          }

          const newLayouts = { ...gameState.sceneLayouts };
          const newCurrentLayout = [...currentSceneLayout];
          let destroyedCount = 0;
          let hitObstacle = false;

          // Iterate 3x3 grid around target
          for (let i = -1; i <= 1; i++) {
             for (let j = -1; j <= 1; j++) {
                const bX = targetCenterX + i;
                const bY = targetCenterY + j;

                if (bX >= 0 && bX < MAP_WIDTH && bY >= 0 && bY < MAP_HEIGHT) {
                   const idx = bY * MAP_WIDTH + bX;
                   const tileType = newCurrentLayout[idx];
                   
                   const obstacle = gameState.entities.find(e => e.position.x === bX && e.position.y === bY && e.type === EntityType.OBSTACLE);
                   if (obstacle) {
                      if(obstacle.obstacleType === 'CRACKED_WALL') {
                           handleObstacleInteraction(obstacle);
                           hitObstacle = true;
                      }
                   }

                   // Destroy regular terrain
                   if ([TileType.WALL, TileType.TREE, TileType.MOUNTAIN, TileType.DECORATION].includes(tileType)) {
                       newCurrentLayout[idx] = TileType.FLOOR;
                       destroyedCount++;
                   }
                }
             }
          }

          if (destroyedCount > 0 || hitObstacle) {
              newLayouts[gameState.currentSceneId] = newCurrentLayout;
              setGameState(prev => ({
                  ...prev,
                  sceneLayouts: newLayouts,
                  inventory: removeItem(prev.inventory, item.id)
              }));
              addLog('系统', '轰隆！炸弹炸开了一片区域！', 'info');
          } else {
             addLog('系统', '这里不需要使用炸弹。', 'info');
          }
          return;

      } else if (item.id === 'potion' || item.id === 'cookie') {
        setGameState(prev => ({...prev, hp: Math.min(prev.maxHp, prev.hp + item.value)}));
        msg = `恢复了 ${item.value} 生命。`;
      } else if (item.id === 'max_potion') {
        setGameState(prev => ({...prev, hp: prev.maxHp}));
        msg = `生命值完全恢复！`;
      } else if (item.id === 'ether') {
        setGameState(prev => ({...prev, mp: Math.min(prev.maxMp, prev.mp + item.value)}));
        msg = `恢复了 ${item.value} 魔法。`;
      } else if (item.id === 'herbal_tea') {
        setGameState(prev => ({...prev, mp: Math.min(prev.maxMp, prev.mp + item.value)}));
        msg = `精神焕发！恢复了 ${item.value} 魔法。`;
      } else if (item.id === 'teleport_scroll') {
        performSceneSwitch('home', 'teleport');
        msg = `被传送回了家中！`;
      } else if (item.stat) {
        // Permanent Elixirs
        if (item.stat === 'atk') {
             setGameState(prev => ({...prev, baseAttack: prev.baseAttack + item.value}));
             msg = `基础攻击力增加了 ${item.value}！`;
        }
        if (item.stat === 'def') {
             setGameState(prev => ({...prev, baseDefense: prev.baseDefense + item.value}));
             msg = `基础防御力增加了 ${item.value}！`;
        }
        if (item.stat === 'hp') {
             setGameState(prev => ({...prev, maxHp: prev.maxHp + item.value, hp: prev.hp + item.value}));
             msg = `最大生命值增加了 ${item.value}！`;
        }
      }
      
      setGameState(prev => ({ ...prev, inventory: removeItem(prev.inventory, item.id) }));
      addLog('系统', `使用了 ${item.name}。${msg}`, 'info');

    } else if (item.type === 'WEAPON') {
      setGameState(prev => ({ ...prev, equippedWeapon: item }));
      addLog('系统', `装备了 ${item.name}。`, 'info');
    } else if (item.type === 'ARMOR') {
      setGameState(prev => ({ ...prev, equippedArmor: item }));
      addLog('系统', `装备了 ${item.name}。`, 'info');
    }
  };

  const handleBuyItem = (item: Item) => {
    if (gameState.gold >= item.price) {
      setGameState(prev => ({
        ...prev,
        gold: prev.gold - item.price,
        inventory: addItem(prev.inventory, item, 1)
      }));
      addLog('商人', `谢谢惠顾！购买了 ${item.name}。`, 'dialog');
    }
  };

  const handleCraftItem = (recipe: Recipe) => {
    // consume materials
    let newInv = [...gameState.inventory];
    for (const mat of recipe.materials) {
      newInv = removeItem(newInv, mat.itemId, mat.count);
    }
    // add result
    const resultItem = ITEMS[recipe.resultId];
    newInv = addItem(newInv, resultItem, 1);
    
    setGameState(prev => ({ ...prev, inventory: newInv }));
    addLog('炼金', `合成成功！获得了 ${resultItem.name}。`, 'info');
  };

  const handleObstacleInteraction = (obstacle: Entity) => {
    let requiredToolId = '';
    let toolName = '';
    let removeConsumable = false;

    if (obstacle.obstacleType === 'ROCK') { requiredToolId = 'pickaxe'; toolName = '矿工镐'; }
    else if (obstacle.obstacleType === 'THICKET') { requiredToolId = 'machete'; toolName = '猎人砍刀'; }
    else if (obstacle.obstacleType === 'CRACKED_WALL') { requiredToolId = 'bomb'; toolName = '炼金炸弹'; removeConsumable = true; }

    const hasTool = gameState.inventory.some(s => s.item.id === requiredToolId && s.count > 0);

    if (hasTool) {
      // Remove obstacle
      setGameState(prev => ({
        ...prev,
        entities: prev.entities.filter(e => e.id !== obstacle.id),
        inventory: removeConsumable ? removeItem(prev.inventory, requiredToolId) : prev.inventory
      }));
      addLog('系统', `你使用 ${toolName} 清除了 ${obstacle.name}！`, 'info');
    } else {
      addLog('系统', `你需要【${toolName}】才能清除这个障碍。`, 'info');
    }
  };

  // --- INTERACTION LOGIC ---

  const handleGather = () => {
    if (gameState.isThinking || gameState.mode !== 'EXPLORE') return;
    
    // Gather tile under player
    const { x, y } = gameState.playerPos;
    const tileIdx = y * MAP_WIDTH + x;
    const terrainType = currentSceneLayout[tileIdx];

    if (terrainType === TileType.DECORATION) {
       // Gather
       const gatheredItem = Math.random() > 0.7 ? ITEMS.fiber : (Math.random() > 0.5 ? ITEMS.herb : null);
             
       // Update Map
       const newLayouts = { ...gameState.sceneLayouts };
       const newCurrentLayout = [...currentSceneLayout];
       newCurrentLayout[tileIdx] = Math.random() > 0.5 ? TileType.GRASS : TileType.FLOOR; // Clear it
       newLayouts[gameState.currentSceneId] = newCurrentLayout;
       
       let logMsg = '你清理了这些植物。';
       let newInv = gameState.inventory;
       
       if (gatheredItem) {
          newInv = addItem(newInv, gatheredItem, 1);
          logMsg = `采集成功！获得了 ${gatheredItem.name}。`;
       } else {
          logMsg = `什么也没找到。`;
       }

       setGameState(prev => ({
           ...prev,
           sceneLayouts: newLayouts,
           inventory: newInv
       }));
       addLog('系统', logMsg, 'info');
    } else {
       addLog('系统', '这里没有可以采集的植物。(请站在花草上按 B)', 'info');
    }
  };

  const observe = async () => {
    if (gameState.isThinking || gameState.mode !== 'EXPLORE') return;

    const { x, y } = gameState.playerPos;
    const { x: dx, y: dy } = gameState.playerFacing;
    const exits = SCENES[gameState.currentSceneId].exits;
    const currentTileType = currentSceneLayout[y * MAP_WIDTH + x];

    // Check boundary exits
    if (dy === -1 && y === 0 && exits.north) { performSceneSwitch(exits.north, 'north'); return; }
    if (dy === 1 && y === MAP_HEIGHT - 1 && exits.south) { performSceneSwitch(exits.south, 'south'); return; }
    if (dx === 1 && x === MAP_WIDTH - 1 && exits.east) { performSceneSwitch(exits.east, 'east'); return; }
    if (dx === -1 && x === 0 && exits.west) { performSceneSwitch(exits.west, 'west'); return; }

    // Check Door or Exit Tile interaction
    if (currentTileType === TileType.DOOR || currentTileType === TileType.EXIT) {
        const validExit = exits.north || exits.south || exits.east || exits.west;
        const dir = exits.north ? 'north' : exits.south ? 'south' : exits.east ? 'east' : 'west';
        if (validExit) { performSceneSwitch(validExit, dir as any); return; }
    }

    // Determine target coordinate (either facing, or current if standing on something interesting)
    const targetX = x + dx;
    const targetY = y + dy;
    
    // Check Entity Interaction first
    const entity = gameState.entities.find(e => e.position.x === targetX && e.position.y === targetY);
    
    // Pick up items logic
    if (entity && entity.type === EntityType.ITEM && entity.itemId) {
      const item = ITEMS[entity.itemId];
      if (item) {
        setGameState(prev => ({
          ...prev,
          inventory: addItem(prev.inventory, item, 1),
          entities: prev.entities.filter(e => e.id !== entity.id)
        }));
        if (item.id === 'coin') {
           const amt = 10 + Math.floor(Math.random() * 20);
           setGameState(prev => ({ ...prev, gold: prev.gold + amt }));
           addLog('系统', `捡到了 ${amt} 金币。`, 'info');
        } else {
           addLog('系统', `捡到了: ${item.name}`, 'info');
        }
        return;
      }
    }

    if (entity) {
      setGameState(prev => ({ ...prev, isThinking: true }));
      
      // -- SPRING INTERACTION --
      if (entity.type === EntityType.SPRING) {
        const cost = 50;
        if (gameState.gold >= cost) {
           setGameState(prev => ({ 
             ...prev, 
             gold: prev.gold - cost, 
             hp: prev.maxHp, 
             mp: prev.maxMp,
             isThinking: false
           }));
           addLog('系统', '花费 50 金币，精神焕发！', 'info');
        } else {
           addLog('系统', '金币不足 (需要 50 G)。', 'info');
           setGameState(prev => ({ ...prev, isThinking: false }));
        }
        return;
      }

      if (entity.type === EntityType.OBSTACLE) {
        handleObstacleInteraction(entity);
        setGameState(prev => ({ ...prev, isThinking: false }));
      } else if (entity.type === EntityType.ENEMY) {
        addLog('系统', `请直接撞击敌人开始战斗。`, 'info');
        setGameState(prev => ({ ...prev, isThinking: false }));
      } else if (entity.shop) {
         setGameState(prev => ({ ...prev, mode: 'SHOP', isThinking: false }));
      } else if (entity.type === EntityType.CRAFTING) {
         setGameState(prev => ({ ...prev, mode: 'CRAFT', isThinking: false }));
      } else if (entity.type === EntityType.NPC) {
         // NPC & Quest Handler
         setGameState(prev => ({ ...prev, isThinking: false }));
         handleNPCInteraction(entity);
      } else if (entity.type === EntityType.CHEST) {
        const drops = entity.drops || ['potion'];
        let newInv = [...gameState.inventory];
        drops.forEach(d => {
           const itm = ITEMS[d];
           if (itm) newInv = addItem(newInv, itm, 1);
        });
        
        const aiRes = await generateInteraction(entity, gameState, SCENES[gameState.currentSceneId].name);
        
        setGameState(prev => ({
          ...prev,
          inventory: newInv,
          entities: prev.entities.filter(e => e.id !== entity.id),
          isThinking: false
        }));
        addLog('Narrator', aiRes, 'narrative');
        addLog('系统', `你获得了: ${drops.map(d => ITEMS[d]?.name).join(', ')}`, 'info');
      } else {
        const aiRes = await generateInteraction(entity, gameState, SCENES[gameState.currentSceneId].name);
        addLog(entity.name, aiRes, 'dialog');
        setGameState(prev => ({ ...prev, isThinking: false }));
      }
      return;
    } 
    
    // Tile interaction logic (Observation only, gathering moved to B key or direct tile step)
    if (targetX >= 0 && targetX < MAP_WIDTH && targetY >= 0 && targetY < MAP_HEIGHT) {
        const tileIdx = targetY * MAP_WIDTH + targetX;
        const terrainType = currentSceneLayout[tileIdx];

        setGameState(prev => ({ ...prev, isThinking: true }));
        let tName = '空地';
        if (terrainType === TileType.TREE) tName = '古树';
        if (terrainType === TileType.WALL) tName = '墙壁';
        if (terrainType === TileType.EXIT) tName = '出口';
        if (terrainType === TileType.DECORATION) tName = '植物';
        
        const aiRes = await generateInteraction(tName, gameState, SCENES[gameState.currentSceneId].name);
        addLog('观察', aiRes, 'narrative');
        setGameState(prev => ({ ...prev, isThinking: false }));
    } else {
        addLog('系统', '那边什么也没有。', 'info');
    }
  };

  const movePlayer = useCallback((dx: number, dy: number) => {
    if (gameState.isThinking || gameOver || gameState.mode !== 'EXPLORE') return;

    setGameState(prev => {
      const newFacing = { x: dx, y: dy };
      const newX = prev.playerPos.x + dx;
      const newY = prev.playerPos.y + dy;

      if (newX < 0 || newX >= MAP_WIDTH || newY < 0 || newY >= MAP_HEIGHT) {
        return { ...prev, playerFacing: newFacing };
      }

      const tileIndex = newY * MAP_WIDTH + newX;
      // USE DYNAMIC LAYOUT
      const currentLayout = prev.sceneLayouts[prev.currentSceneId] || SCENES[prev.currentSceneId].layout;
      const tileType = currentLayout[tileIndex];
      
      // Added DECORATION to walkable list
      const isWalkable = tileType === TileType.FLOOR || tileType === TileType.GRASS || tileType === TileType.DOOR || tileType === TileType.EXIT || tileType === TileType.DECORATION;

      if (!isWalkable) {
         return { ...prev, playerFacing: newFacing };
      }

      const entity = prev.entities.find(e => e.position.x === newX && e.position.y === newY);
      if (entity) {
        if (entity.type === EntityType.ENEMY) {
          return {
            ...prev,
            playerFacing: newFacing,
            mode: 'COMBAT',
            combat: { active: true, enemyId: entity.id, turn: 'PLAYER', log: [`遭遇了 ${entity.name}!`] }
          };
        } else if (entity.type === EntityType.OBSTACLE || entity.type === EntityType.SPRING || entity.type === EntityType.NPC || entity.type === EntityType.CHEST || entity.type === EntityType.CRAFTING) {
           return { ...prev, playerFacing: newFacing }; // Block movement but allow facing for interaction
        }
      }

      return { ...prev, playerPos: { x: newX, y: newY }, playerFacing: newFacing };
    });
  }, [gameState.isThinking, gameOver, gameState.mode, gameState.currentSceneId, gameState.sceneLayouts]);


  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Combat Shortcuts
      if (gameState.mode === 'COMBAT') {
         if (e.key === '1' && gameState.skills[0]) handleCombatAction('SKILL', gameState.skills[0]);
         if (e.key === '2' && gameState.skills[1]) handleCombatAction('SKILL', gameState.skills[1]);
         if (e.key === '3' && gameState.skills[2]) handleCombatAction('SKILL', gameState.skills[2]);
         if (e.key === '4' && gameState.skills[3]) handleCombatAction('SKILL', gameState.skills[3]);
      }

      // Movement
      if (['ArrowUp', 'w', 'W'].includes(e.key)) movePlayer(0, -1);
      if (['ArrowDown', 's', 'S'].includes(e.key)) movePlayer(0, 1);
      if (['ArrowLeft', 'a', 'A'].includes(e.key)) movePlayer(-1, 0);
      if (['ArrowRight', 'd', 'D'].includes(e.key)) movePlayer(1, 0);
      if (e.key === ' ' || e.key === 'Enter') observe();
      if (e.key === 'b' || e.key === 'B') handleGather();
      if (e.key === 'c' || e.key === 'C') setShowInventory(prev => !prev);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [movePlayer, observe, gameState.mode, gameState.skills]);

  const restartGame = () => {
    // Soft reset
    initWorld();
    setGameState(getInitialState());
    setGameOver(false);
  };

  const respawnPlayer = () => {
    // Teleport to Home, recover 50% HP
    setGameState(prev => ({
        ...prev,
        currentSceneId: 'home',
        playerPos: { x: 7, y: 7 }, // Assuming center of home
        hp: Math.floor(prev.maxHp / 2),
        gold: Math.max(0, prev.gold - 20), // Small penalty
        mode: 'EXPLORE',
        combat: { ...prev.combat, active: false }
    }));
    setGameOver(false);
    addLog('系统', '你被神秘的力量复活了，但是身体还很虚弱...', 'info');
  };

  return (
    <div className="min-h-screen bg-[#111] text-gray-200 flex flex-col items-center justify-center p-2 font-pixel overflow-hidden">
      
      {/* Header Stats */}
      <div className="w-full max-w-2xl flex justify-between items-center bg-gray-900 border-4 border-gray-700 p-2 md:p-4 mb-2 pixel-border rounded-lg shadow-2xl z-10">
        <div className="flex gap-4">
          <div className="flex items-center gap-1 text-red-500">
            <Heart className="w-4 h-4 fill-current" />
            <span className="text-lg">{gameState.hp}/{gameState.maxHp}</span>
          </div>
          <div className="flex items-center gap-1 text-blue-500">
            <Zap className="w-4 h-4 fill-current" />
            <span className="text-lg">{gameState.mp}/{gameState.maxMp}</span>
          </div>
          <div className="flex items-center gap-1 text-yellow-500 hidden md:flex">
            <Coins className="w-4 h-4 fill-current" />
            <span>{gameState.gold}</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
           <button 
             onClick={() => setShowTeleport(true)}
             className="flex items-center gap-1 text-cyan-400 hover:text-cyan-300 border border-cyan-800 bg-gray-800 px-2 py-1 rounded"
           >
              <MapIcon className="w-4 h-4" />
              <span className="text-sm">{SCENES[gameState.currentSceneId].name}</span>
           </button>
        </div>
        
        <div className="flex items-center gap-2 text-purple-400">
          <Crown className="w-4 h-4" />
          <span className="text-sm">LV {gameState.level}</span>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-4 items-start max-w-5xl w-full relative">
        
        <div className="flex flex-col items-center w-full md:w-auto relative">
          
          {gameState.mode === 'COMBAT' && gameState.combat.enemyId && (
            <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/90">
               <CombatScreen 
                 enemy={gameState.entities.find(e => e.id === gameState.combat.enemyId)!}
                 playerState={gameState}
                 onAttack={() => handleCombatAction('ATTACK')}
                 onSkill={(skill) => handleCombatAction('SKILL', skill)}
                 onItem={(item) => handleCombatAction('ITEM', item)}
                 onFlee={() => handleCombatAction('FLEE')}
               />
            </div>
          )}

          <div className="relative group">
             <GameMap 
               playerPos={gameState.playerPos} 
               playerFacing={gameState.playerFacing}
               entities={gameState.entities}
               layout={currentSceneLayout}
             />
             
             {gameOver && (
               <div className="absolute inset-0 bg-black/90 flex flex-col items-center justify-center z-50 animate-fade-in p-6 text-center">
                 <Skull className="w-16 h-16 text-red-600 mb-4 animate-bounce" />
                 <h2 className="text-3xl text-red-500 mb-2 font-bold tracking-widest">胜败乃兵家常事</h2>
                 <div className="flex flex-col gap-3 mt-4 w-full max-w-xs">
                   <button onClick={respawnPlayer} className="px-4 py-3 bg-blue-800 text-white border-2 border-blue-500 hover:bg-blue-700 flex items-center justify-center gap-2">
                     <Activity size={16} /> 复活 (回家 / 保留物品)
                   </button>
                   <button onClick={restartGame} className="px-4 py-3 bg-red-800 text-white border-2 border-red-500 hover:bg-red-700 flex items-center justify-center gap-2">
                     <RotateCcw size={16} /> 彻底重新开始
                   </button>
                 </div>
               </div>
             )}
          </div>

          <Controls 
            onMove={movePlayer} 
            onInteract={observe} 
            onGather={handleGather}
            onOpenInventory={() => setShowInventory(true)}
          />
        </div>

        <div className="flex-1 w-full md:w-auto flex flex-col gap-2 h-96">
          <LogPanel logs={gameState.logs} isThinking={gameState.isThinking} />
          
          <div className="bg-gray-800 p-2 border-4 border-gray-600 pixel-border text-xs text-gray-400">
             <h4 className="text-white font-bold mb-1">提示:</h4>
             <p>[空格] 交互 | [B] 采集脚下植物</p>
             <p>[1-4] 战斗技能 | [C] 物品栏</p>
             <p>[炸弹] 可炸开 3x3 地形</p>
          </div>
        </div>
      </div>

      {showInventory && (
        <InventoryUI 
          state={gameState} 
          onClose={() => setShowInventory(false)} 
          onUseItem={handleUseItem}
        />
      )}

      {showTeleport && (
        <TeleportUI 
          visitedScenes={gameState.visitedScenes}
          currentSceneId={gameState.currentSceneId}
          onTeleport={handleTeleport}
          onClose={() => setShowTeleport(false)}
        />
      )}

      {gameState.mode === 'SHOP' && (
        <ShopUI 
          state={gameState}
          onClose={() => setGameState(prev => ({...prev, mode: 'EXPLORE'}))}
          onBuy={handleBuyItem}
        />
      )}

      {gameState.mode === 'CRAFT' && (
        <CraftingUI
          state={gameState}
          onClose={() => setGameState(prev => ({...prev, mode: 'EXPLORE'}))}
          onCraft={handleCraftItem}
        />
      )}

      {gameState.pendingSkill && (
        <SkillSelection
          state={gameState}
          onReplace={handleReplaceSkill}
          onDiscard={handleDiscardSkill}
        />
      )}

    </div>
  );
};

export default App;
