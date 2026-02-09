export default function TitleScreen({ onStart }) {
  return (
    <div className="overlay">
      <h1 className="title">DOOM</h1>
      <p className="subtitle">WASD - Move &nbsp;|&nbsp; Mouse - Look &nbsp;|&nbsp; Click - Shoot</p>
      <p className="subtitle">Kill all demons to win</p>
      <button className="btn btn-red" onClick={onStart}>
        CLICK TO PLAY
      </button>
    </div>
  );
}
