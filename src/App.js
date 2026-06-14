import React, { useState, useEffect } from 'react';

export default function WorkingMemoryApp() {
  const [screen, setScreen] = useState('home');
  const [difficulty, setDifficulty] = useState('normal');
  const [todayCount, setTodayCount] = useState(0);
  const [history, setHistory] = useState([]);
  const [gameState, setGameState] = useState(null);
  const [streak, setStreak] = useState(0);
  const [badges, setBadges] = useState([]);

  const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8', '#F7DC6F', '#BB86FC', '#FF5252'];
  const shapes = ['circle', 'square', 'triangle', 'hexagon', 'star', 'pentagon'];

  const difficultyConfig = {
    easy: { colorCount: 3, shapeCount: 2, numberRange: 20, displayTime: 2000, threshold: 50 },
    normal: { colorCount: 5, shapeCount: 3, numberRange: 100, displayTime: 1500, threshold: 100 },
    hard: { colorCount: 8, shapeCount: 5, numberRange: 999, displayTime: 1000, threshold: 150 }
  };

  const badgesList = [
    { id: 'first10', label: '10 answers', icon: '🎯', unlock: 10 },
    { id: 'streak3', label: '3-day streak', icon: '🔥', unlock: 3 },
    { id: 'century', label: '100 in a day', icon: '💯', unlock: 100 },
    { id: 'master', label: 'Hard master', icon: '👑', unlock: 0 }
  ];

  useEffect(() => {
    const saved = localStorage.getItem('wmMemory');
    const savedBadges = localStorage.getItem('wmBadges');
    if (saved) {
      const data = JSON.parse(saved);
      setHistory(data);
      const today = new Date().toISOString().split('T')[0];
      const todayEntry = data.find(d => d.date === today);
      setTodayCount(todayEntry ? todayEntry.count : 0);
      calculateStreak(data);
    }
    if (savedBadges) {
      setBadges(JSON.parse(savedBadges));
    }
  }, []);

  const calculateStreak = (historyData) => {
    let streakCount = 0;
    const today = new Date();
    let currentDate = new Date(today);
    for (let i = 0; i < 365; i++) {
      const dateStr = currentDate.toISOString().split('T')[0];
      const entry = historyData.find(h => h.date === dateStr);
      if (entry && entry.count >= 100) {
        streakCount++;
        currentDate.setDate(currentDate.getDate() - 1);
      } else {
        break;
      }
    }
    setStreak(streakCount);
  };

  const checkBadges = (newTodayCount) => {
    const newBadges = [...badges];
    if (newTodayCount >= 10 && !badges.find(b => b.id === 'first10')) {
      newBadges.push({ id: 'first10', unlockedAt: new Date().toISOString() });
    }
    if (newTodayCount >= 100 && !badges.find(b => b.id === 'century')) {
      newBadges.push({ id: 'century', unlockedAt: new Date().toISOString() });
    }
    setBadges(newBadges);
    localStorage.setItem('wmBadges', JSON.stringify(newBadges));
  };

  const recordAnswer = () => {
    const today = new Date().toISOString().split('T')[0];
    const newCount = todayCount + 1;
    setTodayCount(newCount);
    checkBadges(newCount);
    const updatedHistory = [...history];
    const todayIndex = updatedHistory.findIndex(d => d.date === today);
    if (todayIndex >= 0) {
      updatedHistory[todayIndex].count = newCount;
    } else {
      updatedHistory.push({ date: today, count: newCount });
    }
    setHistory(updatedHistory);
    localStorage.setItem('wmMemory', JSON.stringify(updatedHistory));
  };

  const startGame = () => {
    const config = difficultyConfig[difficulty];
    const availableColors = colors.slice(0, config.colorCount);
    const availableShapes = shapes.slice(0, config.shapeCount);
    const randomColor = availableColors[Math.floor(Math.random() * availableColors.length)];
    const randomShape = availableShapes[Math.floor(Math.random() * availableShapes.length)];
    const randomNumber = Math.floor(Math.random() * config.numberRange);
    setGameState({
      color: randomColor,
      shape: randomShape,
      number: randomNumber,
      showElement: true,
      answered: false
    });
    setTimeout(() => {
      setGameState(prev => prev ? { ...prev, showElement: false } : null);
    }, config.displayTime);
  };

  const submitAnswer = () => {
    recordAnswer();
    setGameState(prev => prev ? { ...prev, answered: true } : null);
    setTimeout(() => {
      startGame();
    }, 500);
  };

  const renderShape = (shape, color, size = 60) => {
    if (shape === 'circle') {
      return <circle cx={size / 2} cy={size / 2} r={size / 3} fill={color} />;
    } else if (shape === 'square') {
      return <rect x={size / 6} y={size / 6} width={size * 2 / 3} height={size * 2 / 3} fill={color} />;
    } else if (shape === 'triangle') {
      return <polygon points={`${size / 2},${size / 6} ${size * 5 / 6},${size * 2 / 3} ${size / 6},${size * 2 / 3}`} fill={color} />;
    } else if (shape === 'hexagon') {
      const points = [];
      for (let i = 0; i < 6; i++) {
        const angle = (i * 60 - 90) * (Math.PI / 180);
        const x = size / 2 + size / 3 * Math.cos(angle);
        const y = size / 2 + size / 3 * Math.sin(angle);
        points.push(`${x},${y}`);
      }
      return <polygon points={points.join(' ')} fill={color} />;
    } else if (shape === 'star') {
      const points = [];
      for (let i = 0; i < 10; i++) {
        const radius = i % 2 === 0 ? size : size / 2;
        const angle = (i * 36 - 90) * (Math.PI / 180);
        const x = size / 2 + radius * Math.cos(angle);
        const y = size / 2 + radius * Math.sin(angle);
        points.push(`${x},${y}`);
      }
      return <polygon points={points.join(' ')} fill={color} />;
    } else if (shape === 'pentagon') {
      const points = [];
      for (let i = 0; i < 5; i++) {
        const angle = (i * 72 - 90) * (Math.PI / 180);
        const x = size / 2 + size / 3 * Math.cos(angle);
        const y = size / 2 + size / 3 * Math.sin(angle);
        points.push(`${x},${y}`);
      }
      return <polygon points={points.join(' ')} fill={color} />;
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f5f5f5', padding: '20px', fontFamily: 'sans-serif' }}>
      <div style={{ background: '#fff', padding: '20px', borderRadius: '12px', marginBottom: '20px', textAlign: 'center' }}>
        <h1 style={{ margin: '0 0 10px 0', fontSize: '24px' }}>Working Memory Trainer</h1>
        <p style={{ margin: 0, fontSize: '14px', color: '#666' }}>Level up your memory</p>
      </div>

      {screen === 'home' ? (
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '20px' }}>
            <div style={{ background: '#fff', padding: '20px', borderRadius: '12px', textAlign: 'center' }}>
              <p style={{ fontSize: '12px', color: '#999', margin: '0 0 8px', textTransform: 'uppercase' }}>Today</p>
              <p style={{ margin: 0, fontSize: todayCount >= 100 ? '36px' : '32px', fontWeight: todayCount >= 100 ? 700 : 600, color: todayCount >= 100 ? '#FF6B6B' : '#333' }}>
                {todayCount}
              </p>
            </div>
            <div style={{ background: '#fff', padding: '20px', borderRadius: '12px', textAlign: 'center' }}>
              <p style={{ fontSize: '12px', color: '#999', margin: '0 0 8px', textTransform: 'uppercase' }}>🔥 Streak</p>
              <p style={{ margin: 0, fontSize: '32px', fontWeight: 600, color: streak > 0 ? '#FFA07A' : '#999' }}>
                {streak}
              </p>
            </div>
          </div>

          <div style={{ background: '#fff', padding: '20px', borderRadius: '12px', marginBottom: '20px' }}>
            <p style={{ fontSize: '14px', fontWeight: 500, margin: '0 0 12px' }}>Select difficulty</p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', marginBottom: '12px' }}>
              {['easy', 'normal', 'hard'].map(level => (
                <button
                  key={level}
                  onClick={() => setDifficulty(level)}
                  style={{
                    padding: '12px',
                    fontSize: '14px',
                    fontWeight: 500,
                    background: difficulty === level ? '#378ADD' : '#f0f0f0',
                    color: difficulty === level ? '#fff' : '#333',
                    border: difficulty === level ? '2px solid #378ADD' : '0.5px solid #ddd',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    textTransform: 'capitalize'
                  }}
                >
                  {level}
                </button>
              ))}
            </div>
            <div style={{ background: '#f5f5f5', padding: '10px', borderRadius: '8px', fontSize: '12px', color: '#666' }}>
              <p style={{ margin: '0 0 4px' }}>
                {difficulty === 'easy' && '✓ 3 colors, 2 shapes, simple numbers - Goal: 50/day'}
                {difficulty === 'normal' && '✓ 5 colors, 3 shapes, up to 100 - Goal: 100/day'}
                {difficulty === 'hard' && '✓ 8 colors, 5 shapes, up to 999 - Goal: 150/day'}
              </p>
            </div>
          </div>

          <button
            onClick={() => { startGame(); setScreen('game'); }}
            style={{
              width: '100%',
              padding: '16px',
              fontSize: '16px',
              fontWeight: 600,
              color: '#fff',
              background: '#45B7D1',
              border: 'none',
              borderRadius: '12px',
              cursor: 'pointer',
              marginBottom: '20px'
            }}
          >
            Start Training ({difficulty})
          </button>

          <div style={{ background: '#fff', padding: '20px', borderRadius: '12px' }}>
            <p style={{ fontSize: '14px', fontWeight: 500, margin: '0 0 12px' }}>Achievements</p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px' }}>
              {badgesList.map(badge => {
                const unlocked = badges.find(b => b.id === badge.id);
                return (
                  <div
                    key={badge.id}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '12px',
                      background: unlocked ? '#f0f0f0' : '#fafafa',
                      borderRadius: '8px',
                      opacity: unlocked ? 1 : 0.4,
                      textAlign: 'center'
                    }}
                  >
                    <span style={{ fontSize: '24px' }}>{badge.icon}</span>
                    <p style={{ margin: 0, fontSize: '11px', fontWeight: 500 }}>
                      {badge.label}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '80vh', gap: '30px' }}>
          <div style={{ textAlign: 'center', padding: '20px', background: '#fff', borderRadius: '12px', minWidth: '250px' }}>
            <p style={{ fontSize: '12px', color: '#999', margin: '0 0 8px', textTransform: 'uppercase' }}>
              Difficulty: <strong>{difficulty}</strong>
            </p>
            <p style={{
              margin: 0,
              fontSize: todayCount >= difficultyConfig[difficulty].threshold ? '28px' : '24px',
              fontWeight: todayCount >= difficultyConfig[difficulty].threshold ? 700 : 600,
              color: todayCount >= difficultyConfig[difficulty].threshold ? '#FF6B6B' : '#378ADD'
            }}>
              {todayCount} / {difficultyConfig[difficulty].threshold}
            </p>
          </div>

          {gameState && (
            <>
              {gameState.showElement && (
                <div style={{
                  background: '#fff',
                  padding: '40px',
                  borderRadius: '12px',
                  border: '3px solid #45B7D1'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '30px' }}>
                    <svg width="100" height="100" viewBox="0 0 100 100">
                      {renderShape(gameState.shape, gameState.color, 100)}
                    </svg>
                    <div style={{ fontSize: '48px', fontWeight: 700, color: gameState.color }}>
                      {gameState.number}
                    </div>
                  </div>
                </div>
              )}

              {!gameState.showElement && (
                <button
                  onClick={submitAnswer}
                  style={{
                    padding: '16px 32px',
                    fontSize: '16px',
                    fontWeight: 600,
                    color: '#fff',
                    background: '#45B7D1',
                    border: 'none',
                    borderRadius: '12px',
                    cursor: 'pointer'
                  }}
                >
                  ✓ Got it
                </button>
              )}
            </>
          )}

          <button
            onClick={() => setScreen('home')}
            style={{
              position: 'absolute',
              bottom: '20px',
              left: '20px',
              padding: '10px 16px',
              fontSize: '14px',
              background: '#fff',
              border: '0.5px solid #ddd',
              borderRadius: '8px',
              cursor: 'pointer',
              color: '#666'
            }}
          >
            ← Back
          </button>
        </div>
      )}
    </div>
  );
}