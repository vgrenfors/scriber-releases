// Never block a download. This measures clicks, not completed installs or unique users.
const database = 'https://scriber-desktop-default-rtdb.europe-west1.firebasedatabase.app'
for (const link of document.querySelectorAll('.downloads a[download]')) {
  link.addEventListener('click', event => {
    if (!event.isTrusted || event.defaultPrevented) return
    const platform = link.pathname.endsWith('.msi') ? 'windows' : 'mac'
    fetch(`${database}/downloads/${platform}.json?print=silent`, {
      method: 'PUT',
      credentials: 'omit',
      keepalive: true,
      referrerPolicy: 'no-referrer',
      body: JSON.stringify({ '.sv': { increment: 1 } })
    }).catch(() => {})
  })
}

// Links to the installation guide should reveal it, including on a fresh page load.
function revealGuide() {
  if (location.hash === '#install') document.getElementById('install').open = true
}
revealGuide()
window.addEventListener('hashchange', revealGuide)

// Keep all section links available if scripts are disabled.
const toggle = document.getElementById('nav-toggle')
const navigation = document.getElementById('main-nav')
const links = [...navigation.querySelectorAll('a')]
const sections = links.map(link => document.getElementById(link.hash.slice(1)))
toggle.hidden = false
function closeNavigation() {
  toggle.setAttribute('aria-expanded', 'false')
}
toggle.addEventListener('click', () => {
  toggle.setAttribute('aria-expanded', String(toggle.getAttribute('aria-expanded') !== 'true'))
})
document.addEventListener('click', event => {
  if (!toggle.contains(event.target)) closeNavigation()
})
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
    closeNavigation()
    toggle.focus()
  }
})
document.addEventListener('focusin', event => {
  if (!navigation.contains(event.target) && event.target !== toggle) closeNavigation()
})
function showCurrentSection() {
  const index = sections.findLastIndex(section => section.getBoundingClientRect().top <= 130)
  const inDownload = document.getElementById('download').getBoundingClientRect().top < innerHeight / 2
  for (const [i, link] of links.entries()) {
    if (i === index && !inDownload) link.setAttribute('aria-current', 'location')
    else link.removeAttribute('aria-current')
  }
}
window.addEventListener('scroll', showCurrentSection, { passive: true })
window.addEventListener('resize', showCurrentSection)
showCurrentSection()
