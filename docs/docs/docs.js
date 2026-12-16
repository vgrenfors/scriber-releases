const menu = document.getElementById('contents')
const nav = document.getElementById('topics')
const topicList = document.getElementById('topic-list')
const links = [...topicList.querySelectorAll('a')]
const sections = links.map(link => document.getElementById(link.hash.slice(1)))
const search = document.getElementById('docs-search')
const clear = nav.querySelector('.guide-search button')
const status = document.getElementById('search-status')
const results = document.getElementById('topic-results')

// Use the guide itself as the index. Include collapsed answers, before adding Copy buttons.
function normalize(text) {
  return text.toLowerCase().replace(/[’']/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
}

const index = []
for (const [i, section] of sections.entries()) {
  const topic = links[i].textContent
  let entry = { id: section.id, title: topic, text: '' }
  index.push(entry)
  for (const child of section.children) {
    if (child.matches('h3[id], details[id]')) {
      const title = child.querySelector('summary')?.textContent ?? child.textContent
      entry = { id: child.id, title, topic, text: '' }
      index.push(entry)
    }
    entry.text += ' ' + child.textContent
  }
}

function filterTopics() {
  const query = normalize(search.value)
  const terms = query.split(' ')
  clear.hidden = !search.value
  topicList.hidden = Boolean(query)
  results.hidden = !query
  results.replaceChildren()
  status.textContent = ''
  if (!query) return

  const matches = []
  for (const entry of index) {
    const title = normalize(entry.title)
    const text = normalize([entry.id, entry.title, entry.text].join(' '))
    if (!terms.every(term => text.includes(term))) continue
    const score = title === query || entry.id === query ? 3 : title.includes(query) ? 2 : text.includes(query) ? 1 : 0
    matches.push({ entry, score })
  }
  for (const { entry } of matches.sort((a, b) => b.score - a.score)) {
    const link = document.createElement('a')
    link.href = '#' + entry.id
    link.textContent = entry.title
    if (entry.topic) {
      const topic = document.createElement('small')
      topic.textContent = entry.topic
      link.append(topic)
    }
    results.append(link)
  }
  status.textContent = matches.length === 0 ? 'No results. Try another word.'
    : matches.length === 1 ? '1 result' : matches.length + ' results'
}

function clearSearch() {
  search.value = ''
  filterTopics()
  search.focus()
}

nav.querySelector('.guide-search').hidden = false
search.addEventListener('input', filterTopics)
clear.addEventListener('click', clearSearch)
nav.addEventListener('keydown', event => {
  if (event.isComposing || event.altKey || event.ctrlKey || event.metaKey) return
  const choices = [...(results.hidden ? topicList : results).querySelectorAll('a')]
  const i = choices.indexOf(event.target)
  if (i < 0 && event.target !== search) return
  if (event.key === 'Enter' && event.target === search) {
    event.preventDefault()
    choices[0]?.click()
  } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault()
    if (event.key === 'ArrowDown') choices[i + 1]?.focus()
    else (choices[i - 1] ?? search).focus()
  }
})

menu.hidden = false
menu.addEventListener('click', () => {
  menu.setAttribute('aria-expanded', String(menu.getAttribute('aria-expanded') !== 'true'))
})
nav.addEventListener('click', event => {
  const link = event.target.closest('a')
  if (!link) return
  menu.setAttribute('aria-expanded', 'false')
  const target = document.getElementById(link.hash.slice(1))
  if (target instanceof HTMLDetailsElement) target.open = true
  // Move keyboard focus out of the collapsed mobile menu, even for the current hash.
  const heading = target.querySelector('summary, h1, h2') ?? target
  if (!heading.matches('summary')) heading.tabIndex = -1
  heading.focus({ preventScroll: true })
})
document.addEventListener('keydown', event => {
  if (event.isComposing || event.altKey || event.ctrlKey || event.metaKey) return
  if (event.key === '/' && !event.target.matches('input, textarea, [contenteditable]')) {
    event.preventDefault()
    if (menu.offsetWidth) menu.setAttribute('aria-expanded', 'true')
    search.focus()
    search.select()
    return
  }
  if (event.key !== 'Escape') return
  if (nav.contains(event.target) && search.value) {
    event.preventDefault()
    clearSearch()
  } else if (menu.getAttribute('aria-expanded') === 'true') {
    menu.setAttribute('aria-expanded', 'false')
    menu.focus()
  } else if (event.target === search) {
    search.blur()
  }
})

// Allow a link from another page to open a collapsed answer directly.
function revealTopic() {
  const target = document.getElementById(location.hash.slice(1))
  if (target instanceof HTMLDetailsElement) target.open = true
}
revealTopic()
window.addEventListener('hashchange', revealTopic)

let current = 0
function markReadingPosition() {
  const nearEnd = Math.ceil(scrollY + innerHeight) >= document.documentElement.scrollHeight - 2
  const next = nearEnd ? links.length - 1
    : Math.max(0, sections.findLastIndex(section => section.getBoundingClientRect().top <= 145))
  if (next === current) return
  links[current].removeAttribute('aria-current')
  links[next].setAttribute('aria-current', 'location')
  current = next
}
markReadingPosition()
window.addEventListener('scroll', markReadingPosition, { passive: true })
window.addEventListener('resize', markReadingPosition)

if (navigator.clipboard?.writeText) {
  for (const prompt of document.querySelectorAll('.prompt')) {
    const button = document.createElement('button')
    button.type = 'button'
    button.textContent = 'Copy'
    button.setAttribute('aria-live', 'polite')
    let reset
    button.addEventListener('click', async () => {
      clearTimeout(reset)
      try {
        await navigator.clipboard.writeText(prompt.querySelector('p').textContent)
        button.textContent = 'Copied'
      } catch {
        button.textContent = 'Copy failed'
      }
      reset = setTimeout(() => { button.textContent = 'Copy' }, 1800)
    })
    prompt.append(button)
  }
}
