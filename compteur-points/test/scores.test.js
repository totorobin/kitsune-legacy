import test from 'node:test'
import assert from 'node:assert/strict'
import { addPlayer, changeScore, readPlayers, STORAGE_KEY } from '../src/scores.js'

test('ajoute un nom nettoyé et ignore les noms vides', () => {
  const players = addPlayer([], '  Camille  ', '1')
  assert.deepEqual(players, [{ id: '1', name: 'Camille', score: 0 }])
  assert.equal(addPlayer(players, '  ', '2'), players)
})

test('modifie uniquement le score demandé, y compris sous zéro', () => {
  const players = [{ id: '1', name: 'Camille', score: 0 }, { id: '2', name: 'Sam', score: 2 }]
  assert.deepEqual(changeScore(players, '1', -1).map(player => player.score), [-1, 2])
  assert.deepEqual(changeScore(players, '2', 1).map(player => player.score), [0, 3])
  assert.deepEqual(changeScore(players, '2', NaN), players)
})

test('restaure les données valides et ignore les données corrompues', () => {
  const storage = { getItem: key => key === STORAGE_KEY ? '[{"id":"1","name":"Sam","score":2},{"name":"invalide"}]' : null }
  assert.deepEqual(readPlayers(storage), [{ id: '1', name: 'Sam', score: 2 }])
  assert.deepEqual(readPlayers({ getItem: () => '{' }), [])
  assert.deepEqual(readPlayers({ getItem: () => { throw new Error('interdit') } }), [])
})