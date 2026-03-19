import { useGameContext } from '../context/GameContext'

export function useGame() {
  const { state, dispatch } = useGameContext()

  return {
    state,
    navigate: (screen) => dispatch({ type: 'NAVIGATE', payload: screen }),
    startGame: (playerNames, config) => dispatch({ type: 'START_GAME', payload: { playerNames, config } }),
    advanceReveal: () => dispatch({ type: 'ADVANCE_REVEAL' }),
    nextTurn: () => dispatch({ type: 'NEXT_TURN' }),
    openVoting: () => dispatch({ type: 'OPEN_VOTING' }),
    castVote: (targetId) => dispatch({ type: 'CAST_VOTE', payload: { targetId } }),
    advanceVotingPlayer: () => dispatch({ type: 'ADVANCE_VOTING_PLAYER' }),
    confirmElimination: () => dispatch({ type: 'CONFIRM_ELIMINATION' }),
    proceedAfterElimination: () => dispatch({ type: 'PROCEED_AFTER_ELIMINATION' }),
    submitMrWhiteGuess: (guess) => dispatch({ type: 'SUBMIT_MR_WHITE_GUESS', payload: { guess } }),
    resetGame: () => dispatch({ type: 'RESET_GAME' }),
  }
}
