import { WORD_PAIRS } from '../data/wordPairs'

function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export function selectWordPair(category) {
  const pool = category === 'random'
    ? WORD_PAIRS
    : WORD_PAIRS.filter(p => p.category === category)
  return pool[Math.floor(Math.random() * pool.length)]
}

export function assignRoles(playerNames, config, wordPair) {
  const { numUndercover, hasMrWhite } = config
  const shuffledNames = shuffle(playerNames)

  const roles = []
  if (hasMrWhite) roles.push({ role: 'mrWhite', word: '' })
  for (let i = 0; i < numUndercover; i++) roles.push({ role: 'undercover', word: wordPair.undercover })
  while (roles.length < shuffledNames.length) roles.push({ role: 'civilian', word: wordPair.civilian })
  const shuffledRoles = shuffle(roles)

  return shuffledNames.map((name, i) => ({
    id: i,
    name,
    role: shuffledRoles[i].role,
    word: shuffledRoles[i].word,
    isEliminated: false,
    hasSeenWord: false,
  }))
}

export function buildTurnOrder(players) {
  const alive = players.filter(p => !p.isEliminated).map(p => p.id)
  return shuffle(alive)
}

export function checkWinCondition(players) {
  const alive = players.filter(p => !p.isEliminated)
  const aliveUndercover = alive.filter(p => p.role === 'undercover')
  const aliveCivilian = alive.filter(p => p.role === 'civilian')
  const aliveMrWhite = alive.filter(p => p.role === 'mrWhite')

  // All undercover eliminated → civilians win
  if (aliveUndercover.length === 0) {
    return { winner: 'civilians', reason: 'All undercover agents have been found!' }
  }

  // Undercover agents equal or outnumber civilians → undercover wins
  const aliveNonUndercover = aliveCivilian.length + aliveMrWhite.length
  if (aliveUndercover.length >= aliveNonUndercover) {
    return { winner: 'undercover', reason: 'The undercover agents took control!' }
  }

  return null
}

export function getTiedPlayers(votes, players) {
  const alive = players.filter(p => !p.isEliminated)
  let maxVotes = 0
  for (const id of alive.map(p => p.id)) {
    const v = votes[id] ?? 0
    if (v > maxVotes) maxVotes = v
  }
  if (maxVotes === 0) return []
  return alive.filter(p => (votes[p.id] ?? 0) === maxVotes).map(p => p.id)
}
