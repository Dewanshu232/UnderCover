import { createContext, useContext, useReducer } from 'react'
import { assignRoles, selectWordPair, buildTurnOrder, checkWinCondition, getTiedPlayers } from '../utils/gameLogic'

const GameContext = createContext(null)

const initialState = {
  screen: 'home',
  config: { numUndercover: 1, hasMrWhite: false, category: 'random' },
  civilianWord: '',
  undercoverWord: '',
  players: [],
  round: 1,
  turnOrder: [],
  turnIndexInRound: 0,
  votes: {},
  tiePlayerIds: [],
  isTieBreaker: false,
  votingPlayerIndex: 0,  // which player is currently casting their vote
  pendingEliminationId: null,
  revealIndex: 0,
  winner: null,
  gameOverReason: '',
}

function gameReducer(state, action) {
  switch (action.type) {

    case 'NAVIGATE': {
      return { ...state, screen: action.payload }
    }

    case 'START_GAME': {
      const { playerNames, config } = action.payload
      const wordPair = selectWordPair(config.category)
      const players = assignRoles(playerNames, config, wordPair)
      const turnOrder = buildTurnOrder(players)
      return {
        ...initialState,
        screen: 'wordReveal',
        config,
        civilianWord: wordPair.civilian,
        undercoverWord: wordPair.undercover,
        players,
        turnOrder,
        round: 1,
        turnIndexInRound: 0,
        revealIndex: 0,
      }
    }

    case 'ADVANCE_REVEAL': {
      const next = state.revealIndex + 1
      if (next >= state.players.length) {
        return { ...state, screen: 'gameBoard', revealIndex: 0 }
      }
      return { ...state, revealIndex: next }
    }

    case 'NEXT_TURN': {
      const nextTurnIndex = state.turnIndexInRound + 1
      if (nextTurnIndex >= state.turnOrder.length) {
        // All players spoke — go to voting
        return { ...state, screen: 'voting', turnIndexInRound: nextTurnIndex, votes: {}, votingPlayerIndex: 0, tiePlayerIds: [], isTieBreaker: false }
      }
      return { ...state, turnIndexInRound: nextTurnIndex }
    }

    case 'OPEN_VOTING': {
      return { ...state, screen: 'voting', votes: {}, votingPlayerIndex: 0, tiePlayerIds: [], isTieBreaker: false }
    }

    case 'CAST_VOTE': {
      const { targetId } = action.payload
      const newVotes = { ...state.votes, [targetId]: (state.votes[targetId] ?? 0) + 1 }
      return { ...state, votes: newVotes }
    }

    case 'ADVANCE_VOTING_PLAYER': {
      return { ...state, votingPlayerIndex: state.votingPlayerIndex + 1 }
    }

    case 'CONFIRM_ELIMINATION': {
      const alive = state.players.filter(p => !p.isEliminated)
      const tiedIds = getTiedPlayers(state.votes, state.players)

      // Tie among more than 1 player — start tie-breaker
      if (tiedIds.length > 1) {
        return {
          ...state,
          tiePlayerIds: tiedIds,
          isTieBreaker: true,
          votes: {},
          votingPlayerIndex: 0,
        }
      }

      const eliminatedId = tiedIds[0] ?? alive[0]?.id
      return { ...state, pendingEliminationId: eliminatedId, screen: 'eliminationResult' }
    }

    case 'PROCEED_AFTER_ELIMINATION': {
      const updatedPlayers = state.players.map(p =>
        p.id === state.pendingEliminationId ? { ...p, isEliminated: true } : p
      )
      const eliminated = updatedPlayers.find(p => p.id === state.pendingEliminationId)

      // Check if eliminated is Mr. White → give them a guess
      if (eliminated?.role === 'mrWhite') {
        return { ...state, players: updatedPlayers, screen: 'mrWhiteGuess' }
      }

      // Check win condition
      const winResult = checkWinCondition(updatedPlayers)
      if (winResult) {
        return {
          ...state,
          players: updatedPlayers,
          winner: winResult.winner,
          gameOverReason: winResult.reason,
          screen: 'gameOver',
        }
      }

      // Continue game — new round
      const newTurnOrder = buildTurnOrder(updatedPlayers)
      return {
        ...state,
        players: updatedPlayers,
        round: state.round + 1,
        turnOrder: newTurnOrder,
        turnIndexInRound: 0,
        votes: {},
        tiePlayerIds: [],
        isTieBreaker: false,
        pendingEliminationId: null,
        screen: 'gameBoard',
      }
    }

    case 'SUBMIT_MR_WHITE_GUESS': {
      const { guess } = action.payload
      const isCorrect = guess.trim().toLowerCase() === state.civilianWord.trim().toLowerCase()
      return {
        ...state,
        winner: isCorrect ? 'mrWhite' : 'civilians',
        gameOverReason: isCorrect
          ? 'Mr. White correctly guessed the civilian word!'
          : 'Mr. White guessed wrong. Civilians win!',
        screen: 'gameOver',
      }
    }

    case 'RESET_GAME': {
      return { ...initialState }
    }

    default:
      return state
  }
}

export function GameProvider({ children }) {
  const [state, dispatch] = useReducer(gameReducer, initialState)
  return (
    <GameContext.Provider value={{ state, dispatch }}>
      {children}
    </GameContext.Provider>
  )
}

export function useGameContext() {
  return useContext(GameContext)
}
