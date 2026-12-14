// Applies the saved (or system) theme before first paint to avoid a flash.
(function () {
  try {
    var t = localStorage.getItem('tws-theme')
    if (t !== 'light' && t !== 'dark') t = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
    document.documentElement.classList.toggle('dark', t === 'dark')
    document.documentElement.dataset.theme = t
  } catch { /* storage unavailable */ }
})()
