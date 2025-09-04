import { useEffect, useRef, useState } from 'react'
import './App.css'
import Grid from './Grid/Grid'
import happy from './assets/happy.png'
import sad from './assets/sad.png'
import SevenSegmentDisplay from './SevenSegment/SevenSegment'

function App() {
  const [count, setCount] = useState(10) // state to track the number of mines
  const [timer, setTimer] = useState(0) // state to track the timer
  /** set size of the game grid */
  const [rows, setRows] = useState(16)
  const [columns, setColumns] = useState(16) 

  const [gameOverState, setGameOverState] = useState(false) // state to track if the game is over
  const interval = useRef<number | null>(null) // useRef to store the interval ID
  const [gameKey, setGameKey] = useState<number>(0) // change key to make a new game.

  useEffect(()=> {
    resetGame()
  }, [])

  const gameOver = () => {
    setGameOverState(true)
    setTimer(0)
    if (interval.current !== null) {
      clearInterval(interval.current)
    }
  }

  const resetGame = () => {
    setGameOverState(false)
    if (interval.current !== null) {
      clearInterval(interval.current)
    }
    interval.current = setInterval(() => {
      setTimer((prev) => prev + 1)
    }, 1000)
    setGameKey(Math.random())
  }

  const handleDifficultyChange = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner':
        setCount(10)
        setRows(9)
        setColumns(9)
        break
      case 'intermediate':
        setCount(40)
        setRows(16)
        setColumns(16)
        break
      case 'expert':
        setCount(99)
        setRows(16)
        setColumns(30)
        break
      default:
        setCount(10)
        setRows(9)
        setColumns(9)
        break
    }
    setGameKey(Math.random())
    resetGame()
  }

  return (
    <>
      <div className='App'><div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div className='difficulty'>
            <button onClick={() => handleDifficultyChange('beginner')}>Beginner</button>
            <button onClick={() => handleDifficultyChange('intermediate')}>Intermediate</button>
            <button onClick={() => handleDifficultyChange('expert')}>Expert</button>
            </div>
        <div className='game-body'>
          <div className='top-bar'>
            <div><SevenSegmentDisplay width={32} height={48} value={count.toString()}></SevenSegmentDisplay></div>
            <div><button onClick={resetGame}><img src={gameOverState ? sad : happy} /></button></div>
            <div><SevenSegmentDisplay width={32} height={48} value={timer.toString()}/></div>
          </div>
          <Grid key={gameKey} rows={rows} columns={columns} gameOver={gameOver} />
        </div>
      </div>
      </div>
    </>
  )
}

export default App
