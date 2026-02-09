import { useState, useRef, useCallback } from 'react';
import GameCanvas from './components/GameCanvas';
import TitleScreen from './components/TitleScreen';
import DeathScreen from './components/DeathScreen';
import WinScreen from './components/WinScreen';

function App() {
  const [screen, setScreen] = useState('title'); // title | playing | dead | won
  const [endInfo, setEndInfo] = useState({ score: 0, kills: 0 });
  const canvasRef = useRef(null);

  const handleStatusChange = useCallback((status, info) => {
    if (status === 'dead' || status === 'won') {
      setEndInfo(info || { score: 0, kills: 0 });
    }
    setScreen(status);
  }, []);

  const handleStart = useCallback(() => {
    const canvas = document.getElementById('game');
    if (canvas && canvas._startGame) canvas._startGame();
  }, []);

  return (
    <>
      <GameCanvas onStatusChange={handleStatusChange} />
      {screen === 'title' && <TitleScreen onStart={handleStart} />}
      {screen === 'dead' && (
        <DeathScreen
          score={endInfo.score}
          kills={endInfo.kills}
          onRestart={handleStart}
        />
      )}
      {screen === 'won' && (
        <WinScreen
          score={endInfo.score}
          kills={endInfo.kills}
          onRestart={handleStart}
        />
      )}
    </>
  );
}

export default App;
