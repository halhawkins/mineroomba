import { useEffect, useState, type FC } from "react";
import bombPng from "../assets/bomb.png";
import flagPng from "../assets/flag.png";
import "./Grid.css";
interface GridProps {
    rows: number;
    columns: number;
    gameOver?: () => void;
}
interface SquareProps {
    col: number;
    row: number;
    bomb: boolean;
    flag: boolean;
    revealed: boolean;
    number: number;
}
const Grid: FC<GridProps> = ({ rows, columns, gameOver}) => {
    const [gameOverState, setGameOverState] = useState(false);
    const gridStyle = {
        display: "grid",
        gridTemplateRows: `repeat(${rows}, 1fr)`,
        gridTemplateColumns: `repeat(${columns}, 1fr)`,
        gap: "0",
    };
    const colors = [
        "transparent",
        "blue", 
        "green", 
        "red", 
        "navyblue", 
        "maroon", 
        "teal", 
        "purple", 
        "darkgray"];

    useEffect(() => {
         initialiseGrid();
    }, []);

    const [squares, setSquares] = useState<SquareProps[]>(Array.from({ length: rows * columns }, (_, index) => ({
        col: index % columns,
        row: Math.floor(index / columns),
        bomb: false,
        flag: false,
        revealed: false,
        number: 0,
    })));

    const initialiseGrid = () => {
        const newSquares = Array.from({ length: rows }, (_, rowIndex) =>
            Array.from({ length: columns }, (_, colIndex) => ({
                col: squares[rowIndex * columns + colIndex].col,
                row: squares[rowIndex * columns + colIndex].row,
                bomb:  squares[rowIndex * columns + colIndex].bomb,
                flag:  squares[rowIndex * columns + colIndex].flag,
                revealed:  squares[rowIndex * columns + colIndex].revealed,
                number: squares[rowIndex * columns + colIndex].number,
            }))
        );
        let bombCount = 0;
        switch (rows) {
            case 9:
                bombCount = 10;
                break;
            case 16:
                bombCount = 40;
                break;
            case 30:
                bombCount = 99;
                break;
            default:
                bombCount = 10;
                break;
        }
        for (let i = 0; i < bombCount; i++) {
            do {
                const randomCol = Math.floor(Math.random() * columns);
                const randomRow = Math.floor(Math.random() * rows);
                if (!newSquares[randomRow][randomCol].bomb) {
                    newSquares[randomRow][randomCol].bomb = true;
                    break;
                }
            } while (true);
        }
        // Calculate the number of bombs around each square
        for (let row = 0; row < rows; row++) {
            for (let col = 0; col < columns; col++) {
                if (!newSquares[row][col].bomb) {
                    let count = 0;
                    for (let i = -1; i <= 1; i++) {
                        for (let j = -1; j <= 1; j++) {
                            const newRow = row + i;
                            const newCol = col + j;
                            if (newRow >= 0 && newRow < rows && newCol >= 0 && newCol < columns) {
                                if (newSquares[newRow][newCol].bomb) {
                                    count++;
                                }
                            }
                        }
                    }
                    newSquares[row][col].number = count;
                }
            }
        }
        const flatSquares = newSquares.flat();
        setSquares(flatSquares);
    }

    useEffect(() => {
        const theSquares = [...squares];
        if (gameOverState) {
            for (let i = 0; i < theSquares.length; i++) {
                if (theSquares[i].bomb) {
                    theSquares[i].revealed = true;
                }
            }
        } 
        if (gameOverState && gameOver) {
            gameOver();
        }
    }, [gameOverState]);

    const handleSquareClick = (e: React.MouseEvent<HTMLDivElement, MouseEvent>,index: number) => {
        const target = e.target as HTMLDivElement;
        if (squares[index].revealed) {
            return;
        }
        const newSquares = [...squares];
        if (newSquares[index].number === 0 && !newSquares[index].bomb) {
            // If the square is empty, reveal it and its empty neighbors
            newSquares[index].revealed = true;
            const queue: number[] = [index];
            // Bredth First Search to reveal all connected empty squares
            while (queue.length > 0) {
                const currentIndex = queue.shift()!;
                const currentSquare = newSquares[currentIndex];
                for (let i = -1; i <= 1; i++) {
                    for (let j = -1; j <= 1; j++) {
                        const newRow = currentSquare.row + i;
                        const newCol = currentSquare.col + j;
                        if (newRow >= 0 && newRow < rows && newCol >= 0 && newCol < columns) {
                            const neighborIndex = newRow * columns + newCol;
                            if (!newSquares[neighborIndex].revealed && !newSquares[neighborIndex].bomb) {
                                newSquares[neighborIndex].revealed = true;
                                if (newSquares[neighborIndex].number === 0) {
                                    queue.push(neighborIndex);
                                }
                            }
                        }
                    }
                }
            }
            setSquares(newSquares);
        } else if (newSquares[index].bomb) {
            target.style.backgroundColor = "red";
            for (let i = 0; i < newSquares.length; i++) {
                newSquares[i].revealed = true;
            }
            setSquares(newSquares);
            setGameOverState(true);
        }
        else {
            newSquares[index].revealed = true;
            setSquares(newSquares);
        }

    };

    const hiddenStyle = {
        border: "3px outset lightgray", 

    }

    return (
        <div style={gridStyle}>
        {Array.from({ length: rows * columns }, (_, index) => (
            <div
                onClick={(e) => handleSquareClick(e,index)}
                onMouseDown={(e) => {
                    e.preventDefault();
                    if (e.button === 2) {
                        const newSquares = [...squares];
                        newSquares[index].flag = !newSquares[index].flag;
                        setSquares(newSquares);
                    }
                }}
                onContextMenu={(e) => e.preventDefault()} // Add this line
                className={`grid-square ${squares[index].revealed ? 'revealed' : ''}`}
                key={index}
                style={squares[index].revealed ? {} : hiddenStyle}
            >
                {
                    squares[index].revealed ? (
                        squares[index].bomb ? 
                            <img src={bombPng} alt="bomb" style={{ width: "12px", height: "12px"}} />: 
                            <span style={{color: colors[squares[index].number] }}>{squares[index].number > 0 ? squares[index].number.toString(10) : ''}</span>
                    ) : squares[index].flag ?
                        <img src={flagPng} alt="flag" style={{ width: "12px", height: "12px"}} /> : <></>
                }
            </div>
        ))}
        </div>
    );
};

export default Grid;