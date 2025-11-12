// src/App.js
import { useState } from 'react';
import './App.css';

function Square({ value, onClick, highlight }) {
  const classes = ['square'];
  if (highlight) classes.push('square-highlight');
  return (
    <button type="button" className={classes.join(' ')} onClick={onClick}>
      {value}
    </button>
  );
}

function Board({ squares, onSquareClick, winningLine }) {
  const size = 3;
  const rows = Array.from({ length: size }, (_, row) => {
    const cols = Array.from({ length: size }, (_, col) => {
      const index = row * size + col;
      const isHighlight = winningLine?.includes(index);
      return (
        <Square
          key={index}
          value={squares[index]}
          highlight={isHighlight}
          onClick={() => onSquareClick(index)}
        />
      );
    });
    return (
      <div key={row} className="board-row">
        {cols}
      </div>
    );
  });

  return <div className="board">{rows}</div>;
}

function Game() {
  const [history, setHistory] = useState([
    { squares: Array(9).fill(null), location: null },
  ]);
  const [currentMove, setCurrentMove] = useState(0);
  const [isAscending, setIsAscending] = useState(true);
  const currentSquares = history[currentMove].squares;
  const xIsNext = currentMove % 2 === 0;
  const { winner, line: winningLine } = calculateWinner(currentSquares);

  function handlePlay(nextSquares, squareIndex) {
    const row = Math.floor(squareIndex / 3) + 1;
    const col = (squareIndex % 3) + 1;
    const nextHistory = [
      ...history.slice(0, currentMove + 1),
      { squares: nextSquares, location: `(${row}, ${col})` },
    ];
    setHistory(nextHistory);
    setCurrentMove(nextHistory.length - 1);
  }

  function handleSquareClick(i) {
    const squares = currentSquares.slice();
    if (winner || squares[i]) return;
    squares[i] = xIsNext ? 'X' : 'O';
    handlePlay(squares, i);
  }

  function jumpTo(move) {
    setCurrentMove(move);
  }

  const moves = history.map((step, move) => {
    const location = step.location ?? '';
    const description = move ? `Bạn đang ở nước #${move}` : 'Bắt đầu ván';
    const isCurrent = move === currentMove;

    if (isCurrent) {
      const message = move
        ? `Bạn đang ở nước #${move} ${location}`.trim()
        : 'Bạn đang ở nước #0 (bắt đầu)';
      return (
        <li key={move} className="move move-current">
          <div className="move-pill">
            <span className="move-step">{message}</span>
            <span className="move-badge">hiện tại</span>
          </div>
        </li>
      );
    }

    return (
      <li key={move} className="move">
        <button
          type="button"
          className="move-button"
          onClick={() => jumpTo(move)}
        >
          <span className="move-step">{description}</span>
          {location && <span className="move-location">{location}</span>}
        </button>
      </li>
    );
  });

  const orderedMoves = isAscending ? moves : [...moves].reverse();
  const noMovesLeft = currentSquares.every(Boolean);
  const statusMessage = winner
    ? `Người thắng: ${winner}`
    : noMovesLeft
    ? 'Kết quả: Hòa'
    : `Lượt tiếp: ${xIsNext ? 'X' : 'O'}`;

  const helperText = winner
    ? 'Ba ô liên tiếp! Các ô phát sáng chính là đường chiến thắng.'
    : noMovesLeft
    ? 'Hết nước đi -- bấm "Chơi lại" để bắt đầu ván mới.'
    : `Đến lượt ${xIsNext ? 'X' : 'O'}. Hãy chọn một ô trống để đánh.`;

  const statusClasses = ['status-pill'];
  if (winner) {
    statusClasses.push('status-pill-winner');
  } else if (noMovesLeft) {
    statusClasses.push('status-pill-draw');
  } else {
    statusClasses.push(xIsNext ? 'status-pill-x' : 'status-pill-o');
  }

  const totalMoves = currentSquares.filter(Boolean).length;
  const xCount = currentSquares.filter((value) => value === 'X').length;
  const oCount = currentSquares.filter((value) => value === 'O').length;

  return (
    <div className="app-shell">
      <div className="glass-card">
        <header className="game-header">
          <div>
            <p className="eyebrow">Luyện React</p>
            <h1>Caro Deluxe</h1>
          </div>
          <div className="status-card">
            <span className="status-label">Trạng thái</span>
            <span className={statusClasses.join(' ')}>{statusMessage}</span>
          </div>
        </header>

        <div className="stats-grid">
          <div className="stat-card">
            <span className="stat-label">Số nước đã đánh</span>
            <span className="stat-value">{totalMoves}</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Số ô X</span>
            <span className="stat-value stat-x">{xCount}</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Số ô O</span>
            <span className="stat-value stat-o">{oCount}</span>
          </div>
        </div>

        <div className="game-layout">
          <div className="board-panel">
            <Board
              squares={currentSquares}
              onSquareClick={handleSquareClick}
              winningLine={winningLine}
            />
            <p className="helper-text">{helperText}</p>
          </div>

          <div className="side-panel">
            <div className="panel-actions">
              <button
                type="button"
                className="ghost-btn"
                onClick={() => setIsAscending((prev) => !prev)}
              >
                Sắp xếp nước đi:{' '}
                {isAscending ? 'Cũ -> Mới' : 'Mới -> Cũ'}
              </button>
              <button
                type="button"
                className="ghost-btn"
                onClick={() => jumpTo(0)}
              >
                Chơi lại
              </button>
            </div>
            <ol className="moves-list">{orderedMoves}</ol>
          </div>
        </div>
      </div>
    </div>
  );
}

function calculateWinner(squares) {
  const lines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ];
  for (const [a, b, c] of lines) {
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return { winner: squares[a], line: [a, b, c] };
    }
  }
  return { winner: null, line: null };
}

export default Game;
