import { useRef, useState, useCallback } from 'react';

export function useSound() {
  const audioCtxRef = useRef(null);
  const [soundOn, setSoundOn] = useState(true);

  const getAudio = useCallback(() => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)();
    }
    return audioCtxRef.current;
  }, []);

  const playTone = useCallback((freq, type, duration, vol = 0.18, delay = 0) => {
    if (!soundOn) return;
    try {
      const ctx = getAudio();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain); gain.connect(ctx.destination);
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime + delay);
      gain.gain.setValueAtTime(0, ctx.currentTime + delay);
      gain.gain.linearRampToValueAtTime(vol, ctx.currentTime + delay + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + duration);
      osc.start(ctx.currentTime + delay);
      osc.stop(ctx.currentTime + delay + duration + 0.05);
    } catch (e) {}
  }, [soundOn, getAudio]);

  const playJingle = useCallback((notes) => {
    notes.forEach(n => playTone(n.f, n.t || 'square', n.d || 0.1, n.v || 0.15, n.delay || 0));
  }, [playTone]);

  const sounds = {
    feed:    () => playJingle([{f:440,delay:0,d:.12},{f:554,delay:.13,d:.12},{f:659,delay:.26,d:.18}]),
    play:    () => playJingle([{f:523,delay:0,d:.08,t:'triangle'},{f:659,delay:.09,d:.08,t:'triangle'},{f:784,delay:.18,d:.08,t:'triangle'},{f:1047,delay:.27,d:.15,t:'triangle'}]),
    sleep:   () => playJingle([{f:330,delay:0,d:.2,t:'sine'},{f:294,delay:.22,d:.2,t:'sine'},{f:262,delay:.44,d:.3,t:'sine'}]),
    heal:    () => playJingle([{f:523,delay:0,d:.1,t:'sine'},{f:784,delay:.12,d:.1,t:'sine'},{f:1047,delay:.24,d:.15,t:'sine'}]),
    bath:    () => playJingle([{f:800,delay:0,d:.05,t:'triangle'},{f:900,delay:.06,d:.05,t:'triangle'},{f:1000,delay:.12,d:.08,t:'triangle'}]),
    walk:    () => playJingle([{f:392,delay:0,d:.1},{f:440,delay:.11,d:.1},{f:392,delay:.22,d:.1},{f:523,delay:.33,d:.15}]),
    pat:     () => playTone(660, 'sine', 0.08, 0.12),
    alert:   () => playJingle([{f:220,delay:0,d:.15,t:'sawtooth'},{f:180,delay:.18,d:.2,t:'sawtooth'}]),
    evo:     () => playJingle([{f:523,delay:0,d:.1,t:'square'},{f:659,delay:.12,d:.1,t:'square'},{f:784,delay:.24,d:.1,t:'square'},{f:1047,delay:.36,d:.2,t:'square'},{f:1319,delay:.58,d:.3,t:'sine'}]),
    lootbox: () => playJingle([{f:440,delay:0,d:.08,t:'square'},{f:554,delay:.09,d:.08,t:'square'},{f:659,delay:.18,d:.08,t:'square'},{f:880,delay:.27,d:.08,t:'square'},{f:1108,delay:.36,d:.15,t:'sine'}]),
    coin:    () => playJingle([{f:880,delay:0,d:.08,t:'sine'},{f:1108,delay:.1,d:.1,t:'sine'}]),
    death:   () => playJingle([{f:294,delay:0,d:.3,t:'sawtooth'},{f:220,delay:.35,d:.3,t:'sawtooth'},{f:175,delay:.7,d:.5,t:'sawtooth'}]),
    danger:  () => playJingle([{f:150,delay:0,d:.2,t:'sawtooth'},{f:120,delay:.25,d:.2,t:'sawtooth'},{f:150,delay:.5,d:.4,t:'sawtooth'}]),
  };

  const toggleSound = useCallback(() => setSoundOn(v => !v), []);

  return { sounds, soundOn, toggleSound };
}
