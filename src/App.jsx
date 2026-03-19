import { AnimatePresence, motion } from 'framer-motion'
import { useGame } from './hooks/useGame'

import HomeScreen from './components/HomeScreen'
import SetupScreen from './components/SetupScreen'
import WordRevealScreen from './components/WordRevealScreen'
import GameBoardScreen from './components/GameBoardScreen'
import VotingScreen from './components/VotingScreen'
import EliminationResultScreen from './components/EliminationResultScreen'
import MrWhiteGuessScreen from './components/MrWhiteGuessScreen'
import GameOverScreen from './components/GameOverScreen'

const SCREENS = {
  home: HomeScreen,
  setup: SetupScreen,
  wordReveal: WordRevealScreen,
  gameBoard: GameBoardScreen,
  voting: VotingScreen,
  eliminationResult: EliminationResultScreen,
  mrWhiteGuess: MrWhiteGuessScreen,
  gameOver: GameOverScreen,
}

export default function App() {
  const { state } = useGame()
  const ActiveScreen = SCREENS[state.screen] ?? HomeScreen

  return (
    <div style={{ minHeight: '100dvh', background: '#080810' }}>
      <AnimatePresence mode="wait">
        <motion.div
          key={state.screen}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -16 }}
          transition={{ duration: 0.25, ease: 'easeInOut' }}
          style={{ minHeight: '100dvh' }}
        >
          <ActiveScreen />
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
