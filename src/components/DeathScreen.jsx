export default function DeathScreen({ score, kills, onRestart }) {
  return (
    <div className="overlay death">
      <h1 className="title death-title">YOU DIED</h1>
      <p className="subtitle">Score: {score} | Kills: {kills}</p>
      <button className="btn btn-red" onClick={onRestart}>
        TRY AGAIN
      </button>
    </div>
  );
}
