import React, { useState, useEffect, useRef, useCallback } from 'react';
import { ANIMALS, SHOP_ITEMS, SKINS, LOOTBOXES, PERSONALITIES, ACHIEV_LIST, DANGERS, IDLE_ACTIONS, DIARY_EVENTS } from '../data/gameData';
import MiniGame from './MiniGame';
import './GameScreen.css';

const cl = (v) => Math.max(0, Math.min(100, v));

function xpNeeded(lv) { return lv * 100; }

export default function GameScreen({ initData, sounds, onGameOver, onRestart }) {
  const { animalIdx, name, personality: personalityIdx } = initData;
  const animal = ANIMALS[animalIdx];
  const personality = PERSONALITIES[personalityIdx];

  const [pet, setPet] = useState({
    name, animal, animalIdx, personality: personalityIdx,
    hunger: 80, happy: 80, energy: 80, clean: 80, health: 90,
    coins: 10, age: 5, evoStage: 1, sick: false, sickTurns: 0,
    xp: 0, level: 1, dangersBeaten: 0, _nightBonus: false,
  });
  const [inventory, setInventory] = useState([]);
  const [equippedSkin, setEquippedSkin] = useState(null);
  const [sleeping, setSleeping] = useState(false);
  const [sleepProgress, setSleepProgress] = useState(0);
  const [activeTab, setActiveTab] = useState('minigame');
  const [notif, setNotif] = useState({ msg: '', type: '', show: false });
  const [achPop, setAchPop] = useState({ show: false, ico: '', name: '' });
  const [achievements, setAchievements] = useState({});
  const [diaryEntries, setDiaryEntries] = useState([]);
  const [logEntries, setLogEntries] = useState([]);
  const [fxList, setFxList] = useState([]);
  const [bubble, setBubble] = useState({ show: false, emoji: '', text: '' });
  const [idleState, setIdleState] = useState('state-idle');
  const [petAnim, setPetAnim] = useState('');
  const [evoFlash, setEvoFlash] = useState(null);
  const [danger, setDanger] = useState(null);
  const [dangerTimeLeft, setDangerTimeLeft] = useState(0);
  const [lootboxOverlay, setLootboxOverlay] = useState(null);
  const [clockStr, setClockStr] = useState('00:00:00');
  const [tod, setTod] = useState({ icon: '☀️', tint: 'rgba(0,0,0,0)', nightMode: false });
  const [weather, setWeather] = useState([]);

  const startTime = useRef(Date.now());
  const petRef = useRef(pet);
  const sleepingRef = useRef(false);
  const achRef = useRef(achievements);
  const dangerRef = useRef(danger);
  const inventoryRef = useRef(inventory);
  const equippedRef = useRef(equippedSkin);

  // Keep refs in sync
  useEffect(() => { petRef.current = pet; }, [pet]);
  useEffect(() => { sleepingRef.current = sleeping; }, [sleeping]);
  useEffect(() => { achRef.current = achievements; }, [achievements]);
  useEffect(() => { dangerRef.current = danger; }, [danger]);
  useEffect(() => { inventoryRef.current = inventory; }, [inventory]);
  useEffect(() => { equippedRef.current = equippedSkin; }, [equippedSkin]);

  const notifTimer = useRef(null);
  const showNotif = useCallback((msg, type = '') => {
    setNotif({ msg, type, show: true });
    clearTimeout(notifTimer.current);
    notifTimer.current = setTimeout(() => setNotif(n => ({ ...n, show: false })), 3000);
  }, []);

  const addLog = useCallback((msg, cls = '') => {
    setLogEntries(prev => [{ msg, cls, id: Date.now() + Math.random() }, ...prev].slice(0, 30));
  }, []);

  const addFx = useCallback((emoji) => {
    const id = Date.now() + Math.random();
    setFxList(prev => [...prev, { id, emoji, x: 48, y: 40 }]);
    setTimeout(() => setFxList(prev => prev.filter(f => f.id !== id)), 1200);
  }, []);

  const showBubble = useCallback((emoji, text) => {
    setBubble({ show: true, emoji, text });
    setTimeout(() => setBubble(b => ({ ...b, show: false })), 4000);
  }, []);

  // check achievements
  const checkAchievements = useCallback((p, inv, equipped) => {
    const conds = {
      first_feed: p.hunger >= 50,
      rich: p.coins >= 200,
      healthy: p.health >= 100,
      evolved: p.evoStage >= 2,
      max_evolved: p.evoStage >= 3,
      level10: p.level >= 10,
      skinned: !!equipped,
      survivor: (p.dangersBeaten || 0) >= 3,
    };
    setAchievements(prev => {
      const next = { ...prev };
      let changed = false;
      ACHIEV_LIST.forEach(a => {
        if (!next[a.id] && conds[a.id]) {
          next[a.id] = { ...a, earned: true };
          changed = true;
          setAchPop({ show: true, ico: a.ico, name: a.name });
          setTimeout(() => setAchPop(x => ({ ...x, show: false })), 3500);
          addLog('🏆 Достижение: ' + a.name, 'good');
        }
      });
      return changed ? next : prev;
    });
  }, [addLog]);

  const addXP = useCallback((amount) => {
    setPet(prev => {
      let p = { ...prev, xp: (prev.xp || 0) + amount };
      const needed = xpNeeded(p.level || 1);
      if (p.xp >= needed) {
        p.xp -= needed;
        p.level = (p.level || 1) + 1;
        p.coins += p.level * 10;
        showNotif('⬆️ Уровень ' + p.level + '! +' + (p.level * 10) + ' монет');
        addLog('Новый уровень: ' + p.level, 'good');
        addFx('⬆️');
      }
      return p;
    });
  }, [showNotif, addLog, addFx]);

  const addDiaryEntry = useCallback((key, ...args) => {
    const fn = DIARY_EVENTS[key];
    if (!fn) return;
    const text = fn(...args);
    const entry = { day: petRef.current.age, text, mood: '😊', time: new Date().toLocaleTimeString('ru', { hour: '2-digit', minute: '2-digit' }) };
    setDiaryEntries(prev => [entry, ...prev]);
  }, []);

  // Time of day
  useEffect(() => {
    function update() {
      const h = new Date().getHours();
      let icon, tint, nightMode = false;
      if (h >= 6 && h < 10)       { icon = '🌅'; tint = 'rgba(255,180,80,.04)'; }
      else if (h >= 10 && h < 17) { icon = '☀️'; tint = 'rgba(255,255,100,.02)'; }
      else if (h >= 17 && h < 20) { icon = '🌆'; tint = 'rgba(255,120,40,.05)'; }
      else if (h >= 20 && h < 23) { icon = '🌃'; tint = 'rgba(40,50,120,.08)'; }
      else                         { icon = '🌙'; tint = 'rgba(20,30,100,.12)'; nightMode = true; }
      setTod({ icon, tint, nightMode });
      if (h < 6 || h >= 23) setPet(p => ({ ...p, _nightBonus: true }));
      else setPet(p => ({ ...p, _nightBonus: false }));
    }
    update();
    const iv = setInterval(update, 60000);
    return () => clearInterval(iv);
  }, []);

  // Clock
  useEffect(() => {
    const iv = setInterval(() => {
      const s = Math.floor((Date.now() - startTime.current) / 1000);
      const hh = String(Math.floor(s / 3600)).padStart(2, '0');
      const mm = String(Math.floor((s % 3600) / 60)).padStart(2, '0');
      const ss = String(s % 60).padStart(2, '0');
      setClockStr(hh + ':' + mm + ':' + ss);
    }, 1000);
    return () => clearInterval(iv);
  }, []);

  // Idle animation loop
  useEffect(() => {
    const STATES = ['state-idle','state-walk','state-scratch','state-spin','state-sit','state-sneeze','state-blink'];
    const iv = setInterval(() => {
      if (sleepingRef.current) return;
      const pick = Math.random();
      let s = 'state-idle';
      if (pick < 0.4) s = 'state-idle';
      else if (pick < 0.6) s = 'state-walk';
      else if (pick < 0.72) s = 'state-scratch';
      else if (pick < 0.82) s = 'state-spin';
      else if (pick < 0.9) s = 'state-sit';
      else if (pick < 0.95) s = 'state-sneeze';
      else s = 'state-blink';
      setIdleState(s);
    }, 4000);
    return () => clearInterval(iv);
  }, []);

  // Idle actions loop
  useEffect(() => {
    const iv = setInterval(() => {
      const p = petRef.current;
      if (!p || sleepingRef.current || p.energy < 10 || p.health < 10) return;
      const total = IDLE_ACTIONS.reduce((s, a) => s + a.weight, 0);
      let r = Math.random() * total, action = IDLE_ACTIONS[0];
      for (const a of IDLE_ACTIONS) { r -= a.weight; if (r <= 0) { action = a; break; } }
      if (action.coins) { setPet(prev => ({ ...prev, coins: prev.coins + action.coins })); sounds.coin(); }
      if (action.hunger) { setPet(prev => ({ ...prev, hunger: Math.min(100, prev.hunger + action.hunger) })); }
      showBubble(action.bubble, action.text);
      if (action.sound === 'play') sounds.play();
      else if (action.sound === 'pat') sounds.pat();
      else if (action.sound === 'feed') sounds.feed();
      else if (action.sound === 'sleep') sounds.sleep();
      else if (action.sound === 'coin') sounds.coin();
      addLog(p.name + ' ' + action.text, 'good');
      setPetAnim('pet-happy');
      setTimeout(() => setPetAnim(''), 1500);
    }, 7000);
    return () => clearInterval(iv);
  }, [sounds, showBubble, addLog]);

  // Weather
  useEffect(() => {
    const WEATHERS = [
      [],
      ['💧','💧','🌧️'],
      ['❄️','❄️','🌨️'],
      ['⭐','✨','🌟'],
    ];
    const iv = setInterval(() => {
      const w = Math.floor(Math.random() * WEATHERS.length);
      if (w === 0) { setWeather([]); return; }
      const particles = Array.from({ length: 6 }, (_, i) => ({
        id: i, emoji: WEATHERS[w][Math.floor(Math.random() * WEATHERS[w].length)],
        left: Math.random() * 90, dur: 1 + Math.random() * 2, delay: Math.random() * 2
      }));
      setWeather(particles);
      setTimeout(() => setWeather([]), 20000);
    }, 45000);
    return () => clearInterval(iv);
  }, []);

  // Main game tick
  useEffect(() => {
    const iv = setInterval(() => {
      setPet(prev => {
        if (sleepingRef.current) return prev;
        let p = { ...prev };
        p.hunger = cl(p.hunger - 3);
        p.happy  = cl(p.happy  - 2);
        p.energy = cl(p.energy - 1.5);
        p.clean  = cl(p.clean  - 1);
        p.age++;
        if (p.sick) { p.health = cl(p.health - 4); p.sickTurns++; }
        if (p.hunger < 15 || p.energy < 8) p.health = cl(p.health - 3);
        if (p.clean < 15) p.health = cl(p.health - 1.5);
        if (p.health <= 0 || (p.sick && p.sickTurns > 8)) {
          setTimeout(() => onGameOver(p.sick ? 'болезнь' : 'истощение', p), 100);
          return p;
        }
        // XP & coins
        p.xp = (p.xp || 0) + 5 + (p.level || 1);
        const needed = xpNeeded(p.level || 1);
        if (p.xp >= needed) { p.xp -= needed; p.level = (p.level||1)+1; p.coins += p.level*10; }
        if (p.age % 5 === 0) { p.coins += 3; addLog('+3 монеты за выживание!', 'good'); }
        // alerts
        if (p.sick) { showNotif('🤒 ' + p.name + ' болен! Лечи!', 'bad'); sounds.alert(); }
        else if (p.hunger < 20) showNotif('🍖 ' + p.name + ' умирает с голода!', 'bad');
        else if (p.health < 25) showNotif('❤️ Критическое здоровье!', 'bad');
        else if (p.energy < 15) showNotif('😴 ' + p.name + ' валится с ног!', 'warn');
        else if (p.happy < 20)  showNotif('😢 ' + p.name + ' очень грустит!', 'warn');
        else if (p.clean < 20)  showNotif('🛁 ' + p.name + ' грязный!', 'warn');
        // evolution check
        const stages = p.animal.stages;
        let newStage = 0;
        stages.forEach((s, i) => { if (p.age >= s.min) newStage = i; });
        if (newStage > p.evoStage) {
          p.evoStage = newStage;
          sounds.evo();
          setEvoFlash(stages[newStage]);
          addLog('✦ ЭВОЛЮЦИЯ! Теперь ' + stages[newStage].label, 'good');
          setTimeout(() => setEvoFlash(null), 3000);
          setTimeout(() => addDiaryEntry(['','','evo2','evo3','evo4'][newStage]||'evo2', p.name, stages[newStage]), 800);
        }
        checkAchievements(p, inventoryRef.current, equippedRef.current);
        return p;
      });
    }, 4000);
    return () => clearInterval(iv);
  }, [sounds, addLog, showNotif, checkAchievements, addDiaryEntry, onGameOver]);

  // Disease check
  useEffect(() => {
    const iv = setInterval(() => {
      const p = petRef.current;
      if (!p || sleepingRef.current || p.sick) return;
      const chance = p.clean < 30 ? 0.35 : p.health < 50 ? 0.2 : 0.08;
      if (Math.random() < chance) {
        setPet(prev => ({ ...prev, sick: true, sickTurns: 0 }));
        showNotif('🤒 ' + p.name + ' заболел!', 'bad');
        addLog(p.name + ' заболел! Используй лечение.', 'bad');
        setTimeout(() => addDiaryEntry('sick', p.name), 300);
      }
    }, 30000);
    return () => clearInterval(iv);
  }, [showNotif, addLog, addDiaryEntry]);

  // Danger loop
  useEffect(() => {
    function scheduleDanger() {
      const delay = 45000 + Math.random() * 45000;
      return setTimeout(() => {
        if (!sleepingRef.current && !dangerRef.current && Math.random() < 0.6) {
          const d = DANGERS[Math.floor(Math.random() * DANGERS.length)];
          triggerDanger(d);
        }
        timerRef.current = scheduleDanger();
      }, delay);
    }
    const timerRef = { current: scheduleDanger() };
    return () => clearTimeout(timerRef.current);
  }, []);

  function triggerDanger(d) {
    setPet(prev => d.effect(prev));
    setDanger(d);
    setDangerTimeLeft(d.timeLimit);
    sounds.danger();
    addLog('⚠️ ' + d.title, 'bad');
  }

  // Danger countdown
  useEffect(() => {
    if (!danger) return;
    const iv = setInterval(() => {
      setDangerTimeLeft(t => {
        if (t <= 1) {
          clearInterval(iv);
          setPet(prev => danger.penalty(prev));
          showNotif('💀 Слишком поздно! Питомец пострадал!', 'bad');
          addLog('💀 ' + danger.title + ' — не успел!', 'bad');
          sounds.death();
          setDanger(null);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(iv);
  }, [danger]);

  // First diary entry
  useEffect(() => {
    setTimeout(() => addDiaryEntry('day1', name, personality), 500);
  }, []);

  function resolveDanger(act) {
    if (!danger) return;
    if (act.cost > 0 && pet.coins < act.cost) { showNotif('🪙 Нужно ' + act.cost + ' монет!', 'warn'); return; }
    if (act.cost > 0) setPet(prev => ({ ...prev, coins: prev.coins - act.cost }));
    setPet(prev => act.resolve(prev));
    setPet(prev => ({ ...prev, dangersBeaten: (prev.dangersBeaten || 0) + 1 }));
    addXP(30);
    showNotif('✅ ' + danger.title.replace('!', '') + ' — спасён!');
    addLog('✅ Опасность устранена!', 'good');
    sounds.heal();
    setTimeout(() => addDiaryEntry('danger', pet.name, danger.title), 400);
    setDanger(null);
  }

  function doAction(type) {
    if (sleeping) return;
    const p = pet;
    const pBonus = PERSONALITIES[p.personality || 0].moodBonus;

    if (type === 'feed') {
      if (p.hunger >= 95) { showNotif('😋 Уже сыт!'); return; }
      setPet(prev => ({ ...prev, hunger: Math.min(100, prev.hunger + 25), coins: Math.max(0, prev.coins - 2) }));
      sounds.feed(); addFx('🍖'); addLog('Покормил ' + p.name, 'good');
      checkAchievements({ ...p, hunger: p.hunger + 25 }, inventory, equippedSkin);
    } else if (type === 'play') {
      if (p.energy < 15) { showNotif('😴 Нет сил!', 'warn'); return; }
      setPet(prev => ({ ...prev, happy: Math.min(100, prev.happy + 20 + (pBonus.play||0)), energy: cl(prev.energy - 15), hunger: cl(prev.hunger - 8), coins: prev.coins + 5 }));
      addXP(15); sounds.play(); addFx('🎮'); addLog('Поиграл с ' + p.name + ' +5 монет', 'good');
    } else if (type === 'sleep') {
      sounds.sleep(); doSleep();
    } else if (type === 'heal') {
      if (!p.sick && p.health >= 90) { showNotif('💊 Питомец здоров!'); return; }
      if (p.coins < 15) { showNotif('🪙 Нужно 15 монет!', 'warn'); return; }
      const wasSick = p.sick;
      setPet(prev => ({ ...prev, sick: false, sickTurns: 0, health: Math.min(100, prev.health + 30), coins: prev.coins - 15 }));
      addXP(20); sounds.heal(); addFx('💊'); addLog(p.name + ' вылечен!', 'good');
      if (wasSick) setTimeout(() => addDiaryEntry('healed', p.name), 300);
    } else if (type === 'bath') {
      if (p.clean >= 95) { showNotif('🛁 Уже чистый!'); return; }
      setPet(prev => ({ ...prev, clean: Math.min(100, prev.clean + 45), happy: Math.min(100, prev.happy + 5) }));
      sounds.bath(); addFx('🛁'); addLog('Искупал ' + p.name, 'good');
    } else if (type === 'walk') {
      if (p.energy < 20) { showNotif('😴 Слишком устал!', 'warn'); return; }
      setPet(prev => ({ ...prev, happy: Math.min(100, prev.happy + 15 + (pBonus.walk||0)), health: Math.min(100, prev.health + 5), energy: cl(prev.energy - 20), hunger: cl(prev.hunger - 10), coins: prev.coins + 8 }));
      addXP(10); sounds.walk(); addFx('🦮'); addLog('Прогулка! +8 монет', 'good');
    }
    setPetAnim('pet-happy');
    setTimeout(() => setPetAnim(''), 2000);
  }

  function doSleep() {
    setSleeping(true); setSleepProgress(0);
    let t = 0;
    const iv = setInterval(() => {
      t++;
      setSleepProgress(t / 5 * 100);
      setPet(prev => ({ ...prev, energy: Math.min(100, prev.energy + 12), health: Math.min(100, prev.health + 3), happy: Math.min(100, prev.happy + 4) }));
      if (t >= 5) {
        clearInterval(iv); setSleeping(false);
        showNotif('☀️ ' + pet.name + ' проснулся!');
        addLog(pet.name + ' выспался', 'good');
      }
    }, 1000);
  }

  function petPat() {
    if (!pet) return;
    const pBonus = PERSONALITIES[pet.personality || 0].moodBonus;
    setPet(prev => ({ ...prev, happy: Math.min(100, prev.happy + 4 + (pBonus.pat || 0)) }));
    sounds.pat(); addFx(['💕','✨','💖','🌟','⭐'][Math.floor(Math.random()*5)]); addXP(3);
    if (Math.random() < 0.35) {
      const p = PERSONALITIES[pet.personality || 0];
      showBubble('💬', p.phrases[Math.floor(Math.random() * p.phrases.length)]);
    }
  }

  function buyShopItem(item) {
    if (pet.coins < item.price) { showNotif('🪙 Недостаточно монет!', 'warn'); return; }
    const owned = inventory.includes(item.id) && item.type === 'trophy';
    if (owned) return;
    setPet(prev => {
      let p = { ...prev, coins: prev.coins - item.price };
      if (item.id === 'food_boost') { p.hunger = Math.min(100, p.hunger + 40); addFx('🍗'); }
      if (item.id === 'toy')        { p.happy  = Math.min(100, p.happy  + 30); addFx('🪀'); }
      if (item.id === 'vitamin')    { p.health = Math.min(100, p.health + 30); p.sick = false; addFx('💉'); }
      if (item.id === 'shampoo')    { p.clean  = Math.min(100, p.clean  + 50); addFx('🧴'); }
      if (item.id === 'medal')      addFx('🏅');
      if (item.id === 'crown')      addFx('👑');
      return p;
    });
    setInventory(prev => [...prev, item.id]);
    addLog('Куплено: ' + item.name, 'good');
  }

  function buySkin(skin) {
    if (pet.coins < skin.price) { showNotif('🪙 Нужно ' + skin.price + ' монет!', 'warn'); return; }
    setPet(prev => ({ ...prev, coins: prev.coins - skin.price }));
    setInventory(prev => [...prev, skin.id]);
    setEquippedSkin(skin.id);
    addLog('Куплен скин: ' + skin.name, 'good'); addFx(skin.ico);
    checkAchievements(pet, [...inventory, skin.id], skin.id);
    showNotif('✨ Надет скин: ' + skin.name);
  }

  function toggleSkin(skin) {
    if (equippedSkin === skin.id) {
      setEquippedSkin(null); showNotif('👗 Скин снят'); addLog('Скин снят', 'good');
    } else {
      setEquippedSkin(skin.id); showNotif('✨ Надет скин: ' + skin.name); addLog('Надет скин: ' + skin.name, 'good');
      checkAchievements(pet, inventory, skin.id);
    }
  }

  function openLootbox(lb) {
    if (pet.coins < lb.price) { showNotif('🪙 Нужно ' + lb.price + ' монет!', 'warn'); return; }
    setPet(prev => ({ ...prev, coins: prev.coins - lb.price }));
    const skinId = lb.pool[Math.floor(Math.random() * lb.pool.length)];
    const skin = SKINS.find(s => s.id === skinId);
    const isDup = inventory.includes(skinId);
    if (!isDup) {
      setInventory(prev => [...prev, skinId]);
      setTimeout(() => { setEquippedSkin(skinId); checkAchievements(pet, [...inventory, skinId], skinId); }, 1600);
    } else {
      setPet(prev => ({ ...prev, coins: prev.coins + 10 }));
    }
    sounds.lootbox();
    setLootboxOverlay({ skin, rarity: lb.rarity, isDup, lbIco: lb.ico });
    addLog('Лутбокс ' + lb.name + ': выпало ' + skin.name + (isDup ? ' (дубль)' : ''), isDup ? 'warn' : 'good');
  }

  // Derived values
  const stage = pet.animal.stages[pet.evoStage];
  const avg = (pet.hunger + pet.happy + pet.energy + pet.health) / 4;
  const moodEmoji = pet.sick ? '🤒' : avg > 70 ? '😄' : avg > 45 ? '😊' : avg > 25 ? '😕' : '😢';
  const moodBig = pet.sick ? '🤒' : avg > 80 ? '🤩' : avg > 65 ? '😄' : avg > 50 ? '😊' : avg > 35 ? '😐' : avg > 20 ? '😕' : '😢';
  const moodTxt = pet.sick ? 'Болеет' : avg > 80 ? 'В восторге!' : avg > 65 ? 'Счастлив' : avg > 50 ? 'Доволен' : avg > 35 ? 'Так себе' : avg > 20 ? 'Грустит' : 'Очень плохо';
  const petClass = [idleState, petAnim, sleeping ? 'pet-sleep' : '', pet.sick ? 'pet-sick' : '', avg < 30 && !pet.sick ? 'pet-sad' : ''].filter(Boolean).join(' ');
  const auraClass = pet.sick ? 'sick' : avg > 65 ? 'happy' : avg < 30 ? 'sad' : '';
  const xpPct = Math.min(100, ((pet.xp || 0) / xpNeeded(pet.level || 1)) * 100);

  return (
    <div className="screen active" id="game-screen">
      {/* TOP BAR */}
      <div className="top-bar">
        <div className="top-left">
          <span className="top-pet-name">{pet.name}</span>
          <span className="top-stage">{stage.label}</span>
          <span className="top-trait" style={{ color: personality.color, borderColor: personality.color }}>{personality.icon} {personality.name}</span>
          <span className="top-level">Ур. {pet.level}</span>
        </div>
        <div className="top-right">
          <span className="top-time"><span>{tod.icon}</span> {clockStr}</span>
          <span className="top-coins">🪙 {pet.coins}</span>
          <span className="top-mood">{moodEmoji}</span>
        </div>
      </div>

      <div className="game-wrap">
        {/* LEFT */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <div className="g-panel">
            <div className="g-panel-title">Статистика</div>
            <div className="stats-list">
              {[
                { ico: '🍖', lbl: 'Голод',   key: 'hunger', cls: 'sf-h' },
                { ico: '😄', lbl: 'Радость',  key: 'happy',  cls: 'sf-p' },
                { ico: '⚡', lbl: 'Энергия',  key: 'energy', cls: 'sf-e' },
                { ico: '🛁', lbl: 'Чистота',  key: 'clean',  cls: 'sf-c' },
                { ico: '❤️', lbl: 'Здоровье', key: 'health', cls: 'sf-hp' },
              ].map(s => (
                <div className="stat-row" key={s.key}>
                  <span className="s-ico">{s.ico}</span>
                  <span className="s-lbl">{s.lbl}</span>
                  <div className="s-track"><div className={`s-fill ${s.cls}`} style={{ width: pet[s.key] + '%' }}></div></div>
                  <span className="s-num">{Math.round(pet[s.key])}</span>
                </div>
              ))}
            </div>
            <div className="xp-section">
              <div className="xp-label-row">
                <span className="xp-lv-txt">Ур. {pet.level}</span>
                <span className="xp-num-txt">{pet.xp || 0} / {xpNeeded(pet.level || 1)} XP</span>
              </div>
              <div className="s-track"><div className="s-fill sf-xp" style={{ width: xpPct + '%' }}></div></div>
            </div>
          </div>

          <div className="g-panel" style={{ padding: '14px' }}>
            <div className="g-panel-title">Настроение</div>
            <div className="mood-card">
              <div className="mood-big">{moodBig}</div>
              <div className="mood-txt">{moodTxt}</div>
              <div className="mood-personality">{personality.icon} {personality.name}</div>
            </div>
          </div>

          <div className="g-panel">
            <div className="g-panel-title">Действия</div>
            <div className="act-grid">
              <button className="ab feed-b"  onClick={() => doAction('feed')}><span className="aico">🍖</span>Кормить</button>
              <button className="ab play-b"  onClick={() => doAction('play')}><span className="aico">🎮</span>Играть</button>
              <button className="ab sleep-b" onClick={() => doAction('sleep')} disabled={sleeping}><span className="aico">😴</span>Спать</button>
              <button className="ab heal-b"  onClick={() => doAction('heal')}><span className="aico">💊</span>Лечить<span className="acost">15🪙</span></button>
              <button className="ab bath-b"  onClick={() => doAction('bath')}><span className="aico">🛁</span>Купать</button>
              <button className="ab walk-b"  onClick={() => doAction('walk')}><span className="aico">🦮</span>Гулять</button>
            </div>
          </div>
        </div>

        {/* CENTER */}
        <div className="center-col">
          <div className={`pet-window ${tod.nightMode ? 'night-mode' : ''}`}>
            <div className={`pet-bg-aura ${auraClass}`}></div>
            {weather.length > 0 && (
              <div className="weather-layer on">
                {weather.map(p => (
                  <div key={p.id} className="w-particle"
                    style={{ left: p.left + '%', animationDuration: p.dur + 's', animationDelay: p.delay + 's' }}>
                    {p.emoji}
                  </div>
                ))}
              </div>
            )}
            {equippedSkin && (
              <div className="pet-skin-layer">{SKINS.find(s => s.id === equippedSkin)?.ico}</div>
            )}
            <div className={`pet-activity-bubble ${bubble.show ? 'show' : ''}`}>{bubble.emoji}</div>
            <div className={`pet-big ${petClass}`} onClick={petPat}>{stage.evo}</div>
            <div className={`pet-activity-text ${bubble.show ? 'show' : ''}`}>{bubble.text}</div>
          </div>

          <div className="pet-status-row">
            {pet.sick && <span className="s-tag tag-sick">БОЛЕН</span>}
            {pet.hunger < 25 && <span className="s-tag tag-hungry">ГОЛОДЕН</span>}
            {pet.energy < 25 && <span className="s-tag tag-tired">УСТАЛ</span>}
            {pet.clean < 25 && <span className="s-tag tag-dirty">ГРЯЗНЫЙ</span>}
            {pet.happy > 70 && !pet.sick && <span className="s-tag tag-happy">СЧАСТЛИВ</span>}
            {pet.level >= 5 && <span className="s-tag tag-max">ВЕТ.</span>}
          </div>

          <div className="ach-strip">
            {ACHIEV_LIST.map(a => (
              <div key={a.id} className={`ach-badge ${achievements[a.id] ? 'earned' : ''}`} title={a.name + ': ' + a.desc}>{a.ico}</div>
            ))}
          </div>
          <div style={{ fontSize: '.7rem', color: 'var(--text3)', fontWeight: 600 }}>Нажми на питомца 🤍</div>
        </div>

        {/* RIGHT */}
        <div className="right-col">
          <div className="g-panel" style={{ paddingBottom: '12px' }}>
            <div className="tabs">
              {[['minigame','Игры'],['shop','Магазин'],['skins','Скины'],['diary','Дневник'],['log','Лог']].map(([id, label]) => (
                <button key={id} className={`tab-btn ${activeTab === id ? 'active' : ''}`} onClick={() => setActiveTab(id)}>{label}</button>
              ))}
            </div>

            {activeTab === 'minigame' && (
              <div id="tab-minigame">
                <div className="g-panel-title">Мини-игры</div>
                <MiniGame pet={pet}
                  onReward={({ coins, happy }) => setPet(prev => ({ ...prev, coins: prev.coins + (coins||0), happy: Math.min(100, prev.happy + (happy||0)) }))}
                  onLog={addLog}
                />
              </div>
            )}

            {activeTab === 'shop' && (
              <div id="tab-shop">
                <div className="g-panel-title">Магазин</div>
                <div className="shop-items">
                  {SHOP_ITEMS.map(item => {
                    const owned = inventory.includes(item.id) && item.type === 'trophy';
                    return (
                      <div key={item.id} className={`shop-item ${owned ? 'owned' : ''}`} onClick={() => !owned && buyShopItem(item)}>
                        <span className="si-ico">{item.ico}</span>
                        <span className="si-name">{item.name}</span>
                        <span className="si-desc">{item.desc}</span>
                        <span className="si-price">🪙 {item.price}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {activeTab === 'skins' && (
              <div id="tab-skins">
                <div className="g-panel-title">Лутбоксы</div>
                <div className="lootbox-row">
                  {LOOTBOXES.map(lb => (
                    <div key={lb.id} className={`lootbox ${lb.rarity}`} onClick={() => openLootbox(lb)}>
                      <span className="lb-badge">{lb.rarity.toUpperCase()}</span>
                      <span className="lb-ico">{lb.ico}</span>
                      <span className="lb-name">{lb.name}</span>
                      <span className="lb-price">🪙 {lb.price}</span>
                    </div>
                  ))}
                </div>
                <div className="lb-divider">── Коллекция ──</div>
                <div className="skins-grid">
                  {SKINS.map(skin => {
                    const owned = inventory.includes(skin.id);
                    const isEq = equippedSkin === skin.id;
                    return (
                      <div key={skin.id} className={`skin-card ${owned ? 'owned' : ''} ${isEq ? 'equipped' : ''}`}
                        onClick={() => owned ? toggleSkin(skin) : buySkin(skin)}>
                        <span className="sk-ico">{skin.ico}</span>
                        <span className="sk-name">{skin.name}</span>
                        {owned ? <span className="sk-eq">{isEq ? '▼ СНЯТЬ' : '▶ НАДЕТЬ'}</span>
                               : <span className="sk-price">🪙 {skin.price}</span>}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {activeTab === 'diary' && (
              <div id="tab-diary">
                <div className="g-panel-title">Дневник питомца</div>
                <div className="diary-list">
                  {diaryEntries.length === 0
                    ? <div style={{ fontSize: '.75rem', color: 'var(--text3)', textAlign: 'center', padding: '16px' }}>Записи появятся по мере взросления...</div>
                    : diaryEntries.map((e, i) => (
                      <div className="diary-entry" key={i}>
                        <div className="diary-day">День {e.day} · {e.time}</div>
                        <div className="diary-text">{e.text}</div>
                        <div className="diary-mood">{e.mood}</div>
                      </div>
                    ))
                  }
                </div>
              </div>
            )}

            {activeTab === 'log' && (
              <div id="tab-log">
                <div className="g-panel-title">Журнал событий</div>
                <div className="log-list">
                  {logEntries.map(e => (
                    <div className={`log-entry ${e.cls}`} key={e.id}>{e.msg}</div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* SLEEP OVERLAY */}
      {sleeping && (
        <div className="sleep-ov on">
          <div className="sleep-big">{stage.evo}</div>
          <div className="sleep-txt">Питомец спит...</div>
          <div className="sleep-bar-wrap"><div className="sleep-bar" style={{ width: sleepProgress + '%' }}></div></div>
        </div>
      )}

      {/* LOOTBOX OVERLAY */}
      {lootboxOverlay && (
        <div className="lb-overlay on">
          <div className={`lb-win-ico`} style={{ fontSize: '5rem' }}>{lootboxOverlay.skin.ico}</div>
          <div className={`lb-win-name ${lootboxOverlay.rarity}`}>{lootboxOverlay.skin.name}</div>
          <div className="lb-win-desc">{lootboxOverlay.isDup ? 'УЖЕ ЕСТЬ В КОЛЛЕКЦИИ' : 'НОВЫЙ ПРЕДМЕТ!'}</div>
          {lootboxOverlay.isDup && <div className="lb-dup-note">+10 монет компенсация</div>}
          <button className="lb-close-btn" onClick={() => setLootboxOverlay(null)}>Забрать!</button>
        </div>
      )}

      {/* DANGER OVERLAY */}
      {danger && (
        <div className="danger-ov on">
          <div className="danger-icon">{danger.icon}</div>
          <div className="danger-title">{danger.title}</div>
          <div className="danger-desc">{danger.desc}</div>
          <div className="danger-timer-wrap">
            <div className="danger-timer-label">ВРЕМЕНИ ОСТАЛОСЬ</div>
            <div className="danger-timer-bar-bg">
              <div className="danger-timer-bar" style={{ width: (dangerTimeLeft / danger.timeLimit * 100) + '%',
                background: dangerTimeLeft / danger.timeLimit > 0.5 ? 'linear-gradient(90deg,#ff3333,#ff8800)' : '#cc0000' }}>
              </div>
            </div>
            <div className="danger-timer-num">{dangerTimeLeft}</div>
          </div>
          <div className="danger-actions">
            {danger.actions.map(act => (
              <button key={act.key} className="danger-btn primary" onClick={() => resolveDanger(act)}>
                {act.label}{act.cost > 0 && <><br /><span style={{ fontSize: '.35rem' }}>🪙 {act.cost}</span></>}
              </button>
            ))}
            <button className="danger-btn secondary" onClick={() => { setPet(prev => danger.penalty(prev)); setDanger(null); addLog('Опасность проигнорирована.','bad'); }}>❌ ИГНОРИРОВАТЬ</button>
          </div>
        </div>
      )}

      {/* EVO FLASH */}
      {evoFlash && (
        <div className="evo-flash on">
          <div className="evo-txt">✦ Эволюция! ✦</div>
          <div className="evo-pet">{evoFlash.evo}</div>
          <div className="evo-txt">{evoFlash.label}</div>
        </div>
      )}

      {/* FX */}
      {fxList.map(f => (
        <div key={f.id} className="fx" style={{ left: '50%', top: '40%' }}>{f.emoji}</div>
      ))}
    </div>
  );
}
