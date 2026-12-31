export const STORAGE_KEY = 'compteur-points-players-v1'

export function readPlayers(storage) {
  try {
    const data = JSON.parse(storage.getItem(STORAGE_KEY) || '[]')
    if (!Array.isArray(data)) return []
    return data.filter(player => player && typeof player.id === 'string' && typeof player.name === 'string' && Number.isSafeInteger(player.score))
  } catch {
    return []
  }
}

export function addPlayer(players, name, id) {
  const trimmed = name.trim()
  if (!trimmed) return players
  return [...players, { id, name: trimmed, score: 0 }]
}

export function changeScore(players, id, amount) {
  return players.map(player => {
    if (player.id !== id || !Number.isSafeInteger(amount) || !Number.isSafeInteger(player.score + amount)) return player
    return { ...player, score: player.score + amount }
  })
}