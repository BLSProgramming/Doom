export default function WinScreen({ score, kills, onRestart }) {
  return (
    <div className="overlay win">
      <h1 className="title win-title">LEVEL COMPLETE</h1>
      <p className="subtitle win-sub">Score: {score} | Kills: {kills}</p>
      <button className="btn btn-green" onClick={onRestart}>
        PLAY AGAIN
      </button>
    </div>
  );
}
