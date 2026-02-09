import { useRef, useEffect, useCallback } from 'react';
import { createGameState, update, render, shoot } from '../game/engine';
import { ROT_SPEED } from '../game/constants';
import { initAudio } from '../game/audio';

export default function GameCanvas({ onStatusChange }) {
  const canvasRef = useRef(null);
  const stateRef = useRef(null);
  const keysRef = useRef({});
  const rafRef = useRef(null);
  const lastTimeRef = useRef(0);

  const startGame = useCallback(() => {
    initAudio();
    stateRef.current = createGameState();
    onStatusChange('playing');
    canvasRef.current?.requestPointerLock();
  }, [onStatusChange]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    // input
    function onKeyDown(e) { keysRef.current[e.code] = true; }
    function onKeyUp(e) { keysRef.current[e.code] = false; }
    function onMouseMove(e) {
      const s = stateRef.current;
      if (!s || s.status !== 'playing') return;
      s.player.angle += e.movementX * ROT_SPEED;
    }
    function onMouseDown(e) {
      const s = stateRef.current;
      if (!s || s.status !== 'playing') return;
      if (e.button === 0) shoot(s);
    }

    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('keyup', onKeyUp);
    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mousedown', onMouseDown);

    // game loop
    function loop(time) {
      const dt = time - lastTimeRef.current;
      lastTimeRef.current = time;
      const s = stateRef.current;

      if (s && s.status === 'playing') {
        update(s, dt, keysRef.current);
        render(ctx, canvas.width, canvas.height, s);

        // HUD is drawn in React layer, but also draw in-canvas HUD
        drawHUD(ctx, canvas.width, canvas.height, s);
      }

      // Notify React of status changes
      if (s && s.status !== 'playing') {
        document.exitPointerLock();
        onStatusChange(s.status, { score: s.score, kills: s.kills });
      }

      rafRef.current = requestAnimationFrame(loop);
    }
    rafRef.current = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener('resize', resize);
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('keyup', onKeyUp);
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mousedown', onMouseDown);
    };
  }, [onStatusChange]);

  // Expose startGame
  useEffect(() => {
    if (canvasRef.current) {
      canvasRef.current._startGame = startGame;
    }
  }, [startGame]);

  return <canvas ref={canvasRef} id="game" />;
}

function drawHUD(ctx, W, H, state) {
  const { player, score, kills } = state;
  const hudH = 60;
  const hudY = H - hudH;

  ctx.fillStyle = 'rgba(0,0,0,0.7)';
  ctx.fillRect(0, hudY, W, hudH);
  ctx.strokeStyle = '#600';
  ctx.lineWidth = 2;
  ctx.strokeRect(0, hudY, W, hudH);

  // Health
  ctx.fillStyle = '#c00';
  ctx.font = 'bold 16px monospace';
  ctx.textAlign = 'left';
  ctx.fillText('HEALTH', 20, hudY + 22);
  const hpBarW = 200;
  ctx.fillStyle = '#300';
  ctx.fillRect(20, hudY + 30, hpBarW, 18);
  const hpPct = player.hp / 100;
  ctx.fillStyle = hpPct > 0.5 ? '#0a0' : hpPct > 0.25 ? '#aa0' : '#a00';
  ctx.fillRect(20, hudY + 30, hpBarW * hpPct, 18);
  ctx.strokeStyle = '#666';
  ctx.strokeRect(20, hudY + 30, hpBarW, 18);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 14px monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`${player.hp}`, 90, hudY + 45);

  // Ammo
  ctx.fillStyle = '#cc0';
  ctx.font = 'bold 16px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('AMMO', W / 2, hudY + 22);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 28px monospace';
  ctx.fillText(`${player.ammo}`, W / 2, hudY + 50);

  // Score & Kills
  ctx.fillStyle = '#aaa';
  ctx.font = 'bold 16px monospace';
  ctx.textAlign = 'right';
  ctx.fillText(`SCORE: ${score}`, W - 20, hudY + 22);
  ctx.fillText(`KILLS: ${kills}/14`, W - 20, hudY + 45);
}
