const menu = document.getElementById('contents')
const nav = document.getElementById('topics')
const links = [...nav.querySelectorAll('a')]
const sections = links.map(link => document.getElementById(link.hash.slice(1)))

menu.hidden = false
menu.addEventListener('click', () => {
  menu.setAttribute('aria-expanded', String(menu.getAttribute('aria-expanded') !== 'true'))
})
nav.addEventListener('click', event => {
  if (event.target.closest('a')) menu.setAttribute('aria-expanded', 'false')
})
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    menu.setAttribute('aria-expanded', 'false')
    menu.focus()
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
