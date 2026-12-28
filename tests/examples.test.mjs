import test from 'node:test'
import assert from 'node:assert/strict'
import {measure, directness} from '../docs/steady.mjs'
import {verify} from '../docs/captions.mjs'
import {products, preview} from '../docs/catalogue.mjs'

const path = Array.from({length: 8}, (_, i) => [i * 10, 0])
const frames = path.map(([x,y], i) => ({
  shoulder: [0,i], elbow: [x,y+i], confidence: 1
}))

test('a moving shoulder cancels out of a straight path', () => {
  assert.equal(measure(frames, 100), 100)
})
test('a bend adds distance', () => {
  assert.ok(directness(path.with(4, [40,90]), 100) < 90)
})
test('gaps, camera cuts and low confidence suppress the result', () => {
  for (const change of [{elbow:null}, {cut:true}, {confidence:0.1}])
    assert.equal(measure(frames.with(3,{...frames[3], ...change}), 100), null)
})
test('short or near-stationary traces have no percentage', () => {
  assert.equal(directness(path.slice(0,4), 100), null)
  assert.equal(directness(path, 500), null)
})

const words = Array.from('光线角度', (text, i) => ({text, start:i, stop:i+0.8}))
test('split cues preserve token timestamps', () => {
  assert.deepEqual(verify('光线，|角度',words).cues, [
    {text:'光线', start:0, stop:1.8}, {text:'角度', start:2, stop:3.8}
  ])
})
test('changed, extra or missing tokens block cue generation', () => {
  for (const script of ['光线|角度啊','光线|角','光线|脚度','光线||角度'])
    assert.equal(verify(script,words).cues.length,0)
})
test('an overlap needs review', () => {
  assert.match(verify('光线角度',words.with(1,{...words[1],start:0.5})).issues[0],/timestamp/)
})
test('languages agree on identifiers and quantities', () => {
  for (const record of products) {
    const en = preview(record,'en'), zh = preview(record,'zh')
    assert.equal(en.id, zh.id)
    assert.deepEqual(en.specs.map(s=>s[1]),zh.specs.map(s=>s[1]))
    assert.notEqual(en.title,zh.title)
  }
})
test('incomplete translations and invalid dimensions fail validation', () => {
  assert.throws(() => preview({...products[0], zh:[]}, 'en'))
  assert.throws(() => preview({...products[0], height:0}, 'zh'))
})
