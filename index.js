<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Impossible Tic-Tac-Toe</title>
    <style>
        /* CSS: Styling the UI */
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            display: flex;
            justify-content: center;
            align-items: center;
            height: 100vh;
            background-color: #121212;
            color: #ffffff;
            margin: 0;
        }

        .container {
            text-align: center;
        }

        h1 {
            margin-bottom: 10px;
            font-weight: 300;
            letter-spacing: 2px;
        }

        #status {
            margin-bottom: 20px;
            height: 24px;
            font-size: 1.2rem;
            color: #00d4ff;
        }

        .board {
            display: grid;
            grid-template-columns: repeat(3, 100px);
            grid-template-rows: repeat(3, 100px);
            gap: 10px;
            margin-bottom: 30px;
        }

        .cell {
            width: 100px;
            height: 100px;
            background: #1e1e1e;
            display: flex;
            justify-content: center;
            align-items: center;
            font-size: 3rem;
            font-weight: bold;
            cursor: pointer;
            border-radius: 12px;
            transition: background 0.2s, transform 0.1s;
            box-shadow: 0 4px 6px rgba(0,0,0,0.3);
        }

        .cell:hover {
            background: #2a2a2a;
        }

        .cell.taken {
            cursor: not-allowed;
        }

        .cell.x-mark { color: #ff4d4d; }
        .cell.o-mark { color: #00d4ff; }

        button {
            padding: 12px 24px;
            font-size: 1rem;
            background: #00d4ff;
            border: none;
            color: #121212;
            border-radius: 30px;
            cursor: pointer;
            font-weight: bold;
            transition: opacity 0.2s;
        }

        button:hover {
            opacity: 0.8;
        }
    </style>
</head>
<body>

    <div class="container">
        <h1>UNBEATABLE</h1>
        <div id="status">Your move, human.</div>
        
        <div class="board" id="board">
            <div class="cell" data-index="0"></div>
            <div class="cell" data-index="1"></div>
            <div class="cell" data-index="2"></div>
            <div class="cell" data-index="3"></div>
            <div class="cell" data-index="4"></div>
            <div class="cell" data-index="5"></div>
            <div class="cell" data-index="6"></div>
            <div class="cell" data-index="7"></div>
            <div class="cell" data-index="8"></div>
        </div>

        <button onclick="resetGame()">Reset Board</button>
    </div>

    <script>
        /* JS: Game Logic & Minimax */
        const statusDisplay = document.getElementById('status');
        const cells = document.querySelectorAll('.cell');
        
        let board = Array(9).fill(null);
        const HUMAN = 'O';
        const AI = 'X';
        let gameActive = true;

        const winConditions = [
            [0, 1, 2], [3, 4, 5], [6, 7, 8],
            [0, 3, 6], [1, 4, 7], [2, 5, 8],
            [0, 4, 8], [2, 4, 6]
        ];

        cells.forEach(cell => cell.addEventListener('click', handleCellClick));

        function handleCellClick(e) {
            const index = e.target.getAttribute('data-index');

            if (board[index] !== null || !gameActive) return;

            // Player move
            updateCell(index, HUMAN);
            
            if (checkWin(board, HUMAN)) {
                endGame("Wait... you won? (This shouldn't happen!)");
            } else if (isTie()) {
                endGame("It's a draw. Typical.");
            } else {
                // AI move
                statusDisplay.innerText = "Thinking...";
                setTimeout(() => {
                    const bestMove = minimax(board, AI).index;
                    updateCell(bestMove, AI);
                    
                    if (checkWin(board, AI)) {
                        endGame("I win. Obviously.");
                    } else if (isTie()) {
                        endGame("A draw. The best you can hope for.");
                    } else {
                        statusDisplay.innerText = "Your turn.";
                    }
                }, 400);
            }
        }

        function updateCell(index, player) {
            board[index] = player;
            cells[index].innerText = player;
            cells[index].classList.add('taken');
            cells[index].classList.add(player === AI ? 'x-mark' : 'o-mark');
        }

        function checkWin(currentBoard, player) {
            return winConditions.some(condition => {
                return condition.every(index => currentBoard[index] === player);
            });
        }

        function isTie() {
            return board.every(cell => cell !== null);
        }

        function endGame(message) {
            statusDisplay.innerText = message;
            gameActive = false;
        }

        function resetGame() {
            board = Array(9).fill(null);
            gameActive = true;
            statusDisplay.innerText = "Your turn, human.";
            cells.forEach(cell => {
                cell.innerText = "";
                cell.classList.remove('taken', 'x-mark', 'o-mark');
            });
        }

        /**
         * MINIMAX ALGORITHM
         * Evaluates all possible outcomes to choose the optimal move.
         */
        function minimax(newBoard, player) {
            const availSpots = newBoard.map((val, idx) => val === null ? idx : null).filter(val => val !== null);

            // Terminal states
            if (checkWin(newBoard, HUMAN)) return { score: -10 };
            if (checkWin(newBoard, AI)) return { score: 10 };
            if (availSpots.length === 0) return { score: 0 };

            const moves = [];

            for (let i = 0; i < availSpots.length; i++) {
                let move = {};
                move.index = availSpots[i];
                newBoard[availSpots[i]] = player;

                if (player === AI) {
                    let result = minimax(newBoard, HUMAN);
                    move.score = result.score;
                } else {
                    let result = minimax(newBoard, AI);
                    move.score = result.score;
                }

                newBoard[availSpots[i]] = null; // Reset board state
                moves.push(move);
            }

            // Find best move
            let bestMove;
            if (player === AI) {
                let bestScore = -Infinity;
                for (let i = 0; i < moves.length; i++) {
                    if (moves[i].score > bestScore) {
                        bestScore = moves[i].score;
                        bestMove = i;
                    }
                }
            } else {
                let bestScore = Infinity;
                for (let i = 0; i < moves.length; i++) {
                    if (moves[i].score < bestScore) {
                        bestScore = moves[i].score;
                        bestMove = i;
                    }
                }
            }
            return moves[bestMove];
        }
    </script>
</body>
</html>
