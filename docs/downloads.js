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
