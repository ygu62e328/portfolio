// Demo tokenizer for Han characters only. The original uses the aligner's tokenizer.
export const tokens = text => Array.from(text.replace(/[，。！？、\s]/gu, ''))

export function verify(script, words) {
  const lines = script.split('|').map(tokens)
  const expected = lines.flat()
  const issues = []
  if (lines.some(line => !line.length || line.length > 20))
    issues.push('Each cue needs 1–20 characters.')
  if (words.length !== expected.length)
    issues.push('Word count differs from the edited script.')
  let end = 0
  for (const [i, {text, start, stop}] of words.entries()) {
    if (text !== expected[i]) issues.push(`Token ${i+1} · expected ${expected[i] ?? 'end'}, received ${text}.`)
    if (!Number.isFinite(start) || !Number.isFinite(stop) || start < end || stop <= start)
      issues.push(`Token ${i+1} · check timestamp order.`)
    end = stop
  }
  if (issues.length) return {issues, cues: []}
  let offset = 0
  const cues = lines.map(line => {
    const start = words[offset].start
    offset += line.length
    return {text: line.join(''), start, stop: words[offset-1].stop}
  })
  return {issues, cues}
}
