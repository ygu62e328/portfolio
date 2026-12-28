import {measure} from './steady.mjs'
import {verify, tokens} from './captions.mjs'
import {products, preview} from './catalogue.mjs'

const $ = id => document.getElementById(id)
const projects = {
  steady: {
    tag: 'Computer vision / Python + ONNX', title: 'Steady',
    summary: 'When I review archery footage, I want to know whether I can trust the trace. Steady follows the elbow relative to the shoulder and checks for gaps before measuring the path.',
    choices: ['Direct', 'Curved', 'Tracking gap'],
    hint: 'Compare the traces. A higher percentage means a straighter path in the camera view. It says nothing about shot quality.',
    label: 'Elbow path · 1.2 seconds', render: motion
  },
  captions: {
    tag: 'Speech recognition / Python + MLX', title: 'Mandarin captions',
    summary: 'An editor corrects a transcript, but the timestamps can still belong to the old cut. I check the returned words against the edited script before building subtitle cues.',
    choices: ['Aligned', 'Wrong word', 'Overlap'],
    hint: 'The script reads “First, look at the light. Then, choose the angle.” Introduce a mismatch to see which cue needs review.',
    label: 'Script and alignment', render: speech
  },
  catalogue: {
    tag: 'AI-assisted development / Web', title: 'One catalogue, two languages',
    summary: 'I rebuilt a bilingual front end around a shared set of product facts. A reviewer can switch languages and check that the same specifications appear in both.',
    choices: ['Desk', 'Table', 'Floor'],
    hint: 'Choose a lamp, then switch languages. This public version uses fictional lighting products and original diagrams.',
    label: 'Product preview', render: catalogue
  }
}

function result(detail, value, warn = false) {
  const b = document.createElement('b')
  b.textContent = value
  if (warn) b.className = 'warn'
  $('status').replaceChildren(detail, b)
}

function motion(mode) {
  const frames = Array.from({length: 37}, (_, i) => {
    const t = i / 36
    const x = 50 + t * 392
    const y = 175 - t * 96 - Math.sin(t * Math.PI * 2) * (mode === 0 ? 8 : 64)
    return {elbow: [x,y], shoulder: [0,0], confidence: mode === 2 && i >= 16 && i <= 20 ? 0 : 1}
  })
  const value = measure(frames, 400)
  let path = ''
  let marks = ''
  frames.forEach(({elbow:[x,y], confidence}, i) => {
    if (!confidence) return
    path += (frames[i-1]?.confidence ? 'L' : 'M') + x + ' ' + y
    if (i % 3 === 0) marks += `<circle cx="${x}" cy="${y}" r="${i % 36 ? 3 : 7}" fill="#132b2b" stroke="#baff80" stroke-width="2"/>`
  })
  $('display').innerHTML = `<svg viewBox="0 0 492 238" role="img" aria-label="${projects.steady.choices[mode]} elbow trace compared with a straight dashed line">
    <defs><pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#36534f"/></pattern></defs>
    <rect width="492" height="238" fill="url(#grid)"/>
    <path d="M50 175L442 79" stroke="#a4beba" stroke-dasharray="5 5" stroke-width="2"/>
    <path d="${path}" stroke="#baff80" stroke-width="3" fill="none"/>${marks}
    <g fill="#fff" font-size="13" font-family="monospace"><text x="35" y="205">0.0s</text><text x="421" y="55">1.2s</text></g>
    ${mode === 2 ? '<rect x="216" y="20" width="60" height="190" fill="#ffbf92" opacity=".15"/><text x="246" y="38" fill="#ffbf92" text-anchor="middle" font-size="13">GAP</text>' : ''}
  </svg>`
  result(value === null ? '5 missing samples' : 'Path directness · 37 samples', value === null ? 'Withheld' : value.toFixed(1) + '%', value === null)
}

function speech(mode) {
  const script = '先看光线|再选角度'
  const words = tokens(script.replace('|','')).map((text, i) => ({
    text, start: i * 0.32, stop: i * 0.32 + 0.24
  }))
  if (mode === 1) words[5].text = '旋'
  if (mode === 2) words[5].start = 1.48
  const {issues,cues} = verify(script, words)
  const lines = script.split('|').map((line, i) => {
    const cue = cues[i]
    return `<p><span lang="zh">${line}</span><time>${cue ? cue.start.toFixed(2) + ' – ' + cue.stop.toFixed(2) + ' s' : 'Pending'}</time></p>`
  })
  $('display').innerHTML = `<div class="transcript">${lines.join('')}<small>Aligned tokens</small>
    <div class="tokens" lang="zh">${words.map((w,i) => `<span class="${mode && i === 5 ? 'bad' : ''}">${w.text}</span>`).join('')}</div></div>`
  result(issues[0] || 'All 8 tokens match the script', issues.length ? 'Review' : '2 cues', !!issues.length)
}

let language = 'en'
function catalogue(mode) {
  const record = preview(products[mode], language)
  const lamp = [
    'M45 183H115M80 183L50 105L114 55M90 88L140 43L148 88Z',
    'M54 183H126M90 183V115M42 115H138L115 60H65Z',
    'M60 183H120M90 183V44M54 22L65 44H115L126 22Z'
  ][mode]
  $('display').innerHTML = `<div class="product" lang="${language}">
    <svg viewBox="0 0 180 210" aria-hidden="true"><circle cx="90" cy="106" r="84" fill="#25423c"/><path d="${lamp}" fill="#baff80" stroke="#baff80" stroke-width="4" stroke-linejoin="round"/></svg>
    <div><small>${record.id}</small><br><strong>${record.title}</strong><p>${record.description}</p>
    <dl>${record.specs.map(([k,v])=>`<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl></div></div>`
  result('Shared specifications',language === 'en' ? 'English' : '中文')
}

function show() {
  const key = Object.hasOwn(projects, location.hash.slice(1)) ? location.hash.slice(1) : 'steady'
  const project = projects[key]
  document.querySelectorAll('nav a').forEach(a => {
    if (a.hash === '#' + key) a.setAttribute('aria-current','page')
    else a.removeAttribute('aria-current')
  })
  for (const id of ['title','tag','summary','hint','label']) $(id).textContent = project[id]
  $('read').href = 'https://github.com/ygu62e328/ai-portfolio/tree/main/' + key
  $('controls').replaceChildren()
  let selected = 0
  const buttons = project.choices.map((text,i) => {
    const button = document.createElement('button')
    button.textContent = text
    button.onclick = () => {
      selected = i
      buttons.forEach((b,j) => b.setAttribute('aria-pressed', i === j))
      project.render(i)
    }
    $('controls').append(button)
    return button
  })
  if (key === 'catalogue') {
    const toggle = document.createElement('button')
    toggle.textContent = 'EN ⇄ 中文'
    toggle.onclick = () => {
      language = language === 'en' ? 'zh' : 'en'
      catalogue(selected)
    }
    $('controls').append(toggle)
  }
  buttons[0].click()
}
window.addEventListener('hashchange',show)
show()
