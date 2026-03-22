import React, { useState } from 'react';
import { ANIMALS, PERSONALITIES } from '../data/gameData';
import './SelectScreen.css';

export default function SelectScreen({ onBegin }) {
  const [chosen, setChosen] = useState(null);
  const [name, setName] = useState('');
  const [personality, setPersonality] = useState(0);

  const canBegin = chosen !== null && name.trim().length > 0;

  return (
    <div className="screen active" id="select-screen">
      <div className="sel-header">
        <div className="sel-title">Выбери питомца</div>
        <div className="sel-sub">Каждый со своим характером</div>
      </div>

      <div className="animal-grid">
        {ANIMALS.map((a, i) => (
          <div
            key={i}
            className={`a-card ${chosen === i ? 'selected' : ''}`}
            onClick={() => setChosen(i)}
          >
            <span className="a-emo">{a.stages[1].evo}</span>
            <div className="a-nm">{a.name}</div>
            <div className="a-type">{a.type}</div>
          </div>
        ))}
      </div>

      <div style={{textAlign:'center'}}>
        <div className="name-lbl" style={{marginBottom:'8px'}}>Характер питомца</div>
        <div className="personality-row">
          {PERSONALITIES.map((p, i) => (
            <button
              key={i}
              className={`p-chip ${personality === i ? 'sel' : ''}`}
              style={{color: p.color.replace('var(--','').replace(')','') === 'yellow' ? '#ffca28' :
                p.color.replace('var(--','').replace(')','') === 'blue' ? '#42a5f5' :
                p.color.replace('var(--','').replace(')','') === 'pink' ? '#f06292' : '#26d97f',
                borderColor: p.color.replace('var(--','').replace(')','') === 'yellow' ? '#ffca28' :
                p.color.replace('var(--','').replace(')','') === 'blue' ? '#42a5f5' :
                p.color.replace('var(--','').replace(')','') === 'pink' ? '#f06292' : '#26d97f'
              }}
              onClick={() => setPersonality(i)}
            >
              {p.icon} {p.name}
            </button>
          ))}
        </div>
      </div>

      <div className="name-section">
        <span className="name-lbl">Придумай кличку</span>
        <input
          className="name-field"
          type="text"
          placeholder="Имя питомца..."
          maxLength={12}
          value={name}
          onChange={e => setName(e.target.value)}
        />
      </div>

      <button
        className={`begin-btn ${canBegin ? 'on' : ''}`}
        disabled={!canBegin}
        onClick={() => onBegin({ animalIdx: chosen, name: name.trim(), personality })}
      >
        Начать приключение →
      </button>
    </div>
  );
}
