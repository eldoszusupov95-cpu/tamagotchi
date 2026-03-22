import React, { useState, useRef, useEffect } from 'react';

const WORDS = ['КОШКА','СОБАКА','ПИТОМЕЦ','МОНЕТА','ИГРА','ЗАМОК','РАДОСТЬ','ЭВОЛЮЦИЯ','ПОБЕДА','ЗВЕЗДА'];

export default function MiniGame({ pet, onReward, onLog }) {
  const [game, setGame] = useState(null); // null = menu

  function resetGame() { setGame(null); }

  if (!game) return (
    <div className="mg-area">
      <div className="mg-display">
        <div style={{fontSize:'.72rem',fontWeight:700,color:'var(--text2)',marginBottom:'8px'}}>Выбери игру:</div>
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'6px'}}>
          <button className="mg-btn" onClick={()=>setGame({type:'guess'})}>🔢 Угадай</button>
          <button className="mg-btn" onClick={()=>setGame({type:'reaction'})}>⚡ Реакция</button>
          <button className="mg-btn" onClick={()=>setGame({type:'memory'})}>🧠 Память</button>
          <button className="mg-btn" onClick={()=>setGame({type:'type'})}>⌨️ Печатай</button>
          <button className="mg-btn" style={{gridColumn:'1/-1'}} onClick={()=>setGame({type:'fish'})}>🎣 Рыбалка</button>
        </div>
      </div>
    </div>
  );

  if (game.type === 'guess') return <GuessGame onReward={onReward} onLog={onLog} onReset={resetGame} />;
  if (game.type === 'reaction') return <ReactionGame onReward={onReward} onLog={onLog} onReset={resetGame} />;
  if (game.type === 'memory') return <MemoryGame onReward={onReward} onLog={onLog} onReset={resetGame} />;
  if (game.type === 'type') return <TypeGame onReward={onReward} onLog={onLog} onReset={resetGame} />;
  if (game.type === 'fish') return <FishGame onReward={onReward} onLog={onLog} onReset={resetGame} />;
  return null;
}

/* ── GUESS ── */
function GuessGame({ onReward, onLog, onReset }) {
  const [number] = useState(() => Math.floor(Math.random()*10)+1);
  const [tries, setTries] = useState(3);
  const [hint, setHint] = useState('—');
  const [hintColor, setHintColor] = useState('var(--text2)');
  const [done, setDone] = useState(false);
  const [val, setVal] = useState('');

  function check() {
    const v = parseInt(val);
    if (!v || v<1 || v>10) return;
    const newTries = tries - 1;
    setTries(newTries);
    setVal('');
    if (v === number) {
      setHint('✔ ВЕРНО! +15 монет +20 радость'); setHintColor('var(--accentH)');
      onReward({ coins: 15, happy: 20 }); onLog('Мини-игра: угадал! +15 монет', 'good');
      setDone(true); setTimeout(onReset, 2000);
    } else if (newTries <= 0) {
      setHint('✘ Было: ' + number); setHintColor('var(--red)');
      onLog('Мини-игра: проиграл. Было ' + number, 'bad');
      setDone(true); setTimeout(onReset, 2500);
    } else {
      setHint(v < number ? '▲ БОЛЬШЕ' : '▼ МЕНЬШЕ'); setHintColor('var(--yellow)');
    }
  }

  return (
    <div className="mg-area"><div className="mg-display">
      <div style={{fontSize:'.5rem',color:'var(--text3)',marginBottom:'8px',fontFamily:'monospace'}}>УГАДАЙ ЧИСЛО 1–10</div>
      <div style={{fontSize:'.45rem',color:'var(--accentH)'}}>ПОПЫТКИ: {tries}</div>
      <div style={{fontSize:'1rem',color:hintColor,margin:'6px 0'}}>{hint}</div>
      {!done && <div className="mg-input-row">
        <input className="mg-inp" type="number" min="1" max="10" placeholder="?" value={val}
          onChange={e=>setVal(e.target.value)} onKeyDown={e=>e.key==='Enter'&&check()}/>
        <button className="mg-btn" onClick={check}>ОК</button>
      </div>}
    </div></div>
  );
}

/* ── REACTION ── */
function ReactionGame({ onReward, onLog, onReset }) {
  const [active, setActive] = useState(false);
  const [score, setScore] = useState(0);
  const [msg, setMsg] = useState('ЖДИ...');
  const [round, setRound] = useState(0);
  const timerRef = useRef(null);

  useEffect(() => { scheduleNext(); return () => clearTimeout(timerRef.current); }, []);

  function scheduleNext() {
    setActive(false);
    setMsg('ЖДЁМ...');
    timerRef.current = setTimeout(() => {
      setActive(true);
      setMsg('ЖМИИ!!!');
      timerRef.current = setTimeout(() => {
        setMsg('Слишком медленно!'); setActive(false);
        setTimeout(scheduleNext, 1000);
      }, 1500);
    }, 1000 + Math.random()*2500);
  }

  function handleClick() {
    if (!active) { setMsg('Рано!'); return; }
    clearTimeout(timerRef.current);
    const newScore = score + 1;
    setScore(newScore); setActive(false);
    setMsg(`+1 (счёт: ${newScore})`);
    const newRound = round + 1;
    setRound(newRound);
    if (newRound >= 5) {
      const bonus = newScore * 8;
      onReward({ coins: bonus, happy: 15 });
      onLog(`Реакция: ${newScore}/5 попаданий +${bonus} монет`, 'good');
      setTimeout(onReset, 1500);
    } else {
      setTimeout(scheduleNext, 800);
    }
  }

  return (
    <div className="mg-area"><div className="mg-display">
      <div style={{fontSize:'.45rem',color:'var(--text3)',marginBottom:'8px',fontFamily:'monospace'}}>НАЖМИ КОГДА ЗЕЛЁНЫЙ!</div>
      <div style={{fontSize:'.5rem',color:'var(--accentH)',marginBottom:'10px'}}>СЧЁТ: {score} | РАУНД {round+1}/5</div>
      <div className={`reaction-circle ${active ? 'GO' : ''}`} onClick={handleClick}>
        {active ? '🟢' : '⏳'}
      </div>
      <div style={{fontSize:'1.1rem',color:'var(--text2)',marginTop:'8px'}}>{msg}</div>
    </div></div>
  );
}

/* ── MEMORY ── */
const MEM_EMOJIS = ['🐱','🐶','🐰','🐹','🦊','🐻','🐼','🐨'];
function MemoryGame({ onReward, onLog, onReset }) {
  const [cards] = useState(() => {
    const picked = MEM_EMOJIS.slice(0,4);
    return [...picked,...picked].sort(()=>Math.random()-.5).map((e,i)=>({id:i,emoji:e,revealed:false,matched:false}));
  });
  const [board, setBoard] = useState(cards);
  const [flipped, setFlipped] = useState([]);
  const [checking, setChecking] = useState(false);

  function flip(idx) {
    if (checking || board[idx].matched || board[idx].revealed || flipped.length >= 2) return;
    const newBoard = board.map((c,i) => i===idx ? {...c, revealed:true} : c);
    const newFlipped = [...flipped, idx];
    setBoard(newBoard); setFlipped(newFlipped);
    if (newFlipped.length === 2) {
      setChecking(true);
      setTimeout(() => {
        const [a,b] = newFlipped;
        if (newBoard[a].emoji === newBoard[b].emoji) {
          const matched = newBoard.map((c,i) => newFlipped.includes(i) ? {...c, matched:true} : c);
          setBoard(matched); setFlipped([]); setChecking(false);
          if (matched.every(c => c.matched)) {
            onReward({ coins: 30, happy: 20 });
            onLog('Память: все пары найдены! +30 монет', 'good');
            setTimeout(onReset, 1500);
          }
        } else {
          const hidden = newBoard.map((c,i) => newFlipped.includes(i) ? {...c, revealed:false} : c);
          setBoard(hidden); setFlipped([]); setChecking(false);
        }
      }, 900);
    }
  }

  return (
    <div className="mg-area"><div className="mg-display">
      <div style={{fontSize:'.5rem',color:'var(--text3)',marginBottom:'6px'}}>НАЙДИ ПАРЫ</div>
      <div className="mem-grid">
        {board.map((c,i) => (
          <div key={i} className={`mem-cell ${c.revealed?'revealed':''} ${c.matched?'matched':''}`}
            onClick={()=>flip(i)}>
            {(c.revealed||c.matched) ? c.emoji : '❓'}
          </div>
        ))}
      </div>
    </div></div>
  );
}

/* ── TYPE ── */
function TypeGame({ onReward, onLog, onReset }) {
  const [word] = useState(() => WORDS[Math.floor(Math.random()*WORDS.length)]);
  const [val, setVal] = useState('');
  const [timeLeft, setTimeLeft] = useState(15);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (done) return;
    const iv = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) { clearInterval(iv); onLog('Печать: время вышло', 'bad'); setTimeout(onReset, 1500); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(iv);
  }, [done]);

  function handleChange(e) {
    const v = e.target.value.toUpperCase();
    setVal(v);
    if (v === word) {
      const bonus = timeLeft * 3 + 20;
      onReward({ coins: bonus, happy: 20 });
      onLog('Печать: слово набрано! +' + bonus + ' монет', 'good');
      setDone(true); setTimeout(onReset, 1500);
    }
  }

  return (
    <div className="mg-area"><div className="mg-display">
      <div style={{fontSize:'.5rem',color:'var(--text3)',marginBottom:'6px'}}>НАПЕЧАТАЙ СЛОВО</div>
      <div style={{fontSize:'.8rem',fontWeight:900,color:'var(--yellow)',letterSpacing:'4px',marginBottom:'8px'}}>
        {word.split('').map((ch,i) => (
          <span key={i} style={{color: i < val.length ? (val[i]===ch ? 'var(--green)':'var(--red)') : 'var(--text)'}}>{ch}</span>
        ))}
      </div>
      <div style={{fontSize:'.7rem',color:'var(--text3)'}}>⏱ {timeLeft}с</div>
      {!done && <input className="mg-inp" style={{width:'120px',marginTop:'8px'}}
        value={val} onChange={handleChange} autoFocus placeholder="Печатай..." />}
    </div></div>
  );
}

/* ── FISH ── */
function FishGame({ onReward, onLog, onReset }) {
  const [fishes, setFishes] = useState(() =>
    Array.from({length:5}, (_,i) => ({
      id:i, x: 10+Math.random()*70, y: 20+Math.random()*60,
      emoji: ['🐟','🐠','🐡','🦈','🦑'][i], caught:false,
      speed: 0.5+Math.random()*1.5, dir: Math.random()<.5?1:-1
    }))
  );
  const [caught, setCaught] = useState(0);
  const [timeLeft, setTimeLeft] = useState(20);
  const animRef = useRef(null);

  useEffect(() => {
    const iv = setInterval(() => {
      setFishes(prev => prev.map(f => {
        if (f.caught) return f;
        let nx = f.x + f.speed * f.dir;
        let nd = f.dir;
        if (nx < 5 || nx > 88) { nd = -f.dir; nx = f.x + f.speed * nd; }
        return {...f, x:nx, dir:nd};
      }));
    }, 80);
    const tv = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) {
          clearInterval(iv); clearInterval(tv);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => { clearInterval(iv); clearInterval(tv); };
  }, []);

  useEffect(() => {
    if (timeLeft === 0) {
      const bonus = caught * 10;
      onReward({ coins: bonus, happy: caught * 5 });
      onLog(`Рыбалка: поймал ${caught} рыб! +${bonus} монет`, caught>0?'good':'');
      setTimeout(onReset, 1500);
    }
  }, [timeLeft]);

  function catchFish(id) {
    setFishes(prev => prev.map(f => f.id===id ? {...f,caught:true} : f));
    setCaught(c => c+1);
  }

  return (
    <div className="mg-area"><div className="mg-display" style={{padding:'4px 0'}}>
      <div style={{display:'flex',justifyContent:'space-between',width:'100%',fontSize:'.6rem',color:'var(--text2)',marginBottom:'4px',padding:'0 4px'}}>
        <span>🐟 Поймано: {caught}</span><span>⏱ {timeLeft}с</span>
      </div>
      <div className="fish-area">
        {fishes.filter(f=>!f.caught).map(f => (
          <div key={f.id} className="fish-emoji"
            style={{left:f.x+'%',top:f.y+'%',transform:`scaleX(${f.dir})`}}
            onClick={()=>catchFish(f.id)}>
            {f.emoji}
          </div>
        ))}
      </div>
      <div style={{fontSize:'.6rem',color:'var(--text3)',marginTop:'4px'}}>Нажимай на рыбок!</div>
    </div></div>
  );
}
