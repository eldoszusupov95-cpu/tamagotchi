import React, { useState } from 'react';
import { ANIMALS } from '../data/gameData';
import './Lobby.css';

export default function Lobby({ onStart, achievements }) {
  const [lobbyIdx, setLobbyIdx] = useState(0);
  const earned = Object.values(achievements).filter(Boolean);

  return (
    <div className="screen active" id="lobby">
      <div className="lobby-badge">✦ Virtual Pet Game ✦</div>
      <div className="lobby-title">Тамагочи</div>
      <div className="lobby-sub">Вырасти своего питомца</div>

      <div className="lobby-showcase">
        <div className="showcase-ring">
          <div className="showcase-inner">
            <div className="showcase-pet">{ANIMALS[lobbyIdx].stages[1].evo}</div>
          </div>
        </div>
      </div>

      <div className="pet-selector">
        {ANIMALS.map((a, i) => (
          <button
            key={i}
            className={`pet-sel-btn ${lobbyIdx === i ? 'active' : ''}`}
            onClick={() => setLobbyIdx(i)}
          >
            {a.stages[1].evo}
          </button>
        ))}
      </div>

      <button className="lobby-cta" onClick={onStart}>
        Начать игру <span className="arr">→</span>
      </button>

      <div className="lobby-stats-row">
        {earned.length === 0 ? (
          <div className="lobby-stat-chip">🎮 Начни игру!</div>
        ) : (
          earned.map((a, i) => (
            <div className="lobby-stat-chip" key={i}>{a.ico} {a.name}</div>
          ))
        )}
      </div>
    </div>
  );
}
