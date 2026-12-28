(() => {
  'use strict'
  const root = document.getElementById('rk-page')
  const one = s => root.querySelector(s)
  const all = s => Array.from(root.querySelectorAll(s))
  const toggleLanguage = one('.lang')
  const games = all('[data-select]')
  const gameNames = games.map(button => button.querySelector('.icon+span').firstChild.nodeValue)
  const artwork = one('#art-view')
  const menu = one('.menu')
  const description = document.querySelector('meta[name="description"]')
  const russianDescription = description.content
  const isEnglish = () => new URLSearchParams(location.search).get('lang') === 'en'
  let english = isEnglish()
  let current = 0

  const translations = all('[data-en]')
  translations.forEach(el => el.dataset.ru = el.textContent)
  function updateLanguage() {
    const lang = english ? 'en' : 'ru'
    root.lang = lang
    root.setAttribute('aria-label', english ? 'Ruslan Karimov’s portfolio' : 'Портфолио Руслана Каримова')
    document.documentElement.lang = lang
    document.title = (english ? 'Ruslan Karimov' : 'Руслан Каримов') + ' — Lead Unity Developer'
    description.content = english
      ? 'Ruslan Karimov, Lead Unity Developer. Mobile games for iOS and Android, game systems architecture and team leadership.'
      : russianDescription
    translations.forEach(el => el.textContent = el.dataset[lang])
    toggleLanguage.firstChild.nodeValue = english ? 'EN ' : 'RU '
    toggleLanguage.lastElementChild.textContent = english ? '/ RU' : '/ EN'
    toggleLanguage.setAttribute('aria-label', english ? 'Перейти на русский' : 'Switch to English')
    one('.mast .rkmark').setAttribute('aria-label', english ? 'Ruslan Karimov' : 'Руслан Каримов')
    menu.setAttribute('aria-label', english ? 'Menu' : 'Меню')
    one('.selector').setAttribute('aria-label', english ? 'Games' : 'Игры')
    one('.prev').setAttribute('aria-label', english ? 'Previous game' : 'Предыдущая игра')
    one('.next').setAttribute('aria-label', english ? 'Next game' : 'Следующая игра')
    one('.phones img').alt = english ? 'WordArena battle mockup' : 'Макет игрового поля WordArena'
    all('.scene[data-game]').forEach(el => el.setAttribute('aria-label', (english ? 'Illustration for ' : 'Иллюстрация к ') + gameNames[el.dataset.game]))
    one('.phones img+img').alt = english ? 'WordArena victory screen mockup' : 'Макет экрана победы в WordArena'
    all('.resume').forEach(a => a.href = 'assets/Ruslan_Karimov_Unity_' + lang.toUpperCase() + '.pdf')
  }

  function reveal(button, show) {
    one('#'+button.dataset.reveal).hidden = !show
    button.setAttribute('aria-expanded', String(show))
  }


  function selectGame(index) {
    current = (index + games.length) % games.length
    all('[data-game]').forEach(el => el.toggleAttribute('hidden', Number(el.dataset.game) !== current))
    games.forEach((button,i) => button.setAttribute('aria-pressed', String(i === current)))
    all('.slide .more').forEach(b => reveal(b,false))
    one('.count').textContent = [current + 1, games.length].map(n => String(n).padStart(2,'0')).join(' / ')
  }

  function setMenu(open) {
    one('.mast').classList.toggle('open', open)
    menu.setAttribute('aria-expanded', String(open))
  }

  all('[data-reveal]').forEach(button => button.setAttribute('aria-controls',button.dataset.reveal))
  root.addEventListener('keydown', event => {
    if(event.key === 'Escape' && one('.mast.open')) {
      setMenu(false)
      menu.focus()
    }
  })
  root.addEventListener('click', event => {
    if (event.target === artwork) artwork.close()
    const b = event.target.closest('a,button')
    if (b === menu) {
      const open = !one('.mast.open')
      setMenu(open)
      if (open) one('#mainlinks a').focus({preventScroll: true})
      return
    }
    setMenu(false)
    if (!b) return
    if (b.dataset.art) {
      one('#art-title').textContent = gameNames[current]
      const image = one('#art-view img')
      image.alt = b.textContent.trim() + ' — ' + gameNames[current]
      image.src = 'assets/' + b.dataset.art
      artwork.showModal()
      return
    }
    if (b === toggleLanguage) {
      english = !english
      updateLanguage()
      if (location.protocol.startsWith('http')) {
        const url = new URL(location.href)
        if (english) url.searchParams.set('lang', 'en')
        else url.searchParams.delete('lang')
        history.replaceState(null,'',url)
      }
    }
    if (b.dataset.select !== undefined) selectGame(Number(b.dataset.select))
    if (b.matches('.next,.prev')) selectGame(current + (b.matches('.next') ? 1 : -1))
    if (b.dataset.reveal) reveal(b,b.getAttribute('aria-expanded') !== 'true')
  })

  window.addEventListener('popstate', () => {
    if (english === isEnglish()) return
    english = isEnglish()
    updateLanguage()
  })

  one('.selector').addEventListener('keydown',event => {
    const step = {ArrowLeft:-1, ArrowRight:1, ArrowUp:-3, ArrowDown:3}[event.key]
    if (!step) return
    event.preventDefault()
    selectGame(current + step)
    games[current].focus({preventScroll:true})
  })
  let start
  const deck = one('.showcase')
  deck.addEventListener('touchstart',event => {
    start = event.touches.length === 1 ? event.touches[0] : null
  }, {passive:true})
  deck.addEventListener('touchend',event => {
    if (!start || !event.changedTouches.length) return
    const point = event.changedTouches[0]
    const dx = point.clientX-start.clientX
    const dy = point.clientY-start.clientY
    start = null
    if (Math.abs(dx) > 50 && Math.abs(dx) > 1.6*Math.abs(dy)) selectGame(current + (dx<0 ? 1 : -1))
  },{passive:true})

  updateLanguage()
  selectGame(0)
})()
