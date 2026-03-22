import React, { useState, useCallback } from 'react';
import Lobby from './components/Lobby';
import SelectScreen from './components/SelectScreen';
import GameScreen from './components/GameScreen';
import { useSound } from './hooks/useSound';

export default function App() {
  const [screen, setScreen] = useState('lobby'); // lobby | select | game | gameover
  const [gameData, setGameData] = useState(null);
  const [gameOverData, setGameOverData] = useState(null);
  const [achievements, setAchievements] = useState({});
  const [notif, setNotif] = useState({ msg: '', type: '', show: false });
  const [achPop, setAchPop] = useState({ show: false, ico: '', name: '' });

  const { sounds, soundOn, toggleSound } = useSound();

  const notifTimer = React.useRef(null);
  const showNotif = useCallback((msg, type = '') => {
    setNotif({ msg, type, show: true });
    clearTimeout(notifTimer.current);
    notifTimer.current = setTimeout(() => setNotif(n => ({ ...n, show: false })), 3000);
  }, []);

  function handleBegin(data) {
    setGameData(data);
    setScreen('game');
  }

  function handleGameOver(reason, pet) {
    setGameOverData({ reason, pet });
    sounds.death();
    setScreen('gameover');
  }

  function handleRestart() {
    setGameData(null);
    setGameOverData(null);
    setScreen('lobby');
  }

  return (
    <>
      <div className="bg-glow" />
      <div className="tod-overlay" />
      <div className="dots-bg" />

      {/* NOTIF */}
      <div className={`notif ${notif.type} ${notif.show ? 'show' : ''}`}>{notif.msg}</div>

      {/* ACH POP */}
      <div className={`ach-pop ${achPop.show ? 'show' : ''}`}>
        <div className="ach-pop-ico">{achPop.ico}</div>
        <div>
          <div className="ach-pop-title">Достижение!</div>
          <div className="ach-pop-name">{achPop.name}</div>
        </div>
      </div>

      {screen === 'lobby' && (
        <Lobby onStart={() => setScreen('select')} achievements={achievements} />
      )}

      {screen === 'select' && (
        <SelectScreen onBegin={handleBegin} />
      )}

      {screen === 'game' && gameData && (
        <GameScreen
          initData={gameData}
          sounds={sounds}
          onGameOver={handleGameOver}
          onRestart={handleRestart}
        />
      )}

      {screen === 'gameover' && gameOverData && (
        <div style={{
          position:'fixed',inset:0,zIndex:300,background:'rgba(7,8,15,.99)',
          display:'flex',alignItems:'center',justifyContent:'center',flexDirection:'column',
          gap:'18px',textAlign:'center',padding:'24px'
        }}>
          <div style={{fontSize:'4rem'}}>💔</div>
          <div style={{fontFamily:"'Space Grotesk',sans-serif",fontSize:'clamp(1.5rem,5vw,2.8rem)',fontWeight:700,color:'var(--pink)',textShadow:'0 0 30px rgba(240,98,146,.5)'}}>
            Питомец погиб...
          </div>
          <div style={{fontSize:'.95rem',color:'var(--text2)',lineHeight:1.9,maxWidth:'340px'}}>
            {gameOverData.pet.name} прожил <b style={{color:'var(--accentH)'}}>{gameOverData.pet.age}</b> дней<br/>
            Причина: {gameOverData.reason}<br/>
            Монет собрано: {gameOverData.pet.coins}
          </div>
          <button onClick={handleRestart} style={{
            fontFamily:"'Nunito',sans-serif",fontSize:'.9rem',fontWeight:800,padding:'14px 32px',
            border:'none',borderRadius:'50px',background:'linear-gradient(135deg,var(--accent),#5a4de8)',
            color:'#fff',cursor:'pointer',boxShadow:'0 8px 25px rgba(124,109,250,.4)'
          }}>
            Играть снова
          </button>
        </div>
      )}

      {/* SOUND BTN */}
      <button className="sound-btn" onClick={toggleSound} title="Звук">
        {soundOn ? '🔊' : '🔇'}
      </button>
    </>
  );
}
