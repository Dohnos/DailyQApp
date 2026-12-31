// Klávesnice na telefonu. iPhone při psaní posune celou stránku a až pak zmenší její výšku, takže obsah ujede mimo obrazovku.
// Stránka hry se proto nikdy neposouvá, posune se jen karta nebo stránka s políčkem, a to do místa nad klávesnicí.
const TYPED = 'input:not([type=range], [type=checkbox], [type=radio])'

export function watchKeyboard() {
  const root = document.documentElement, view = window.visualViewport
  let left = 0
  const settle = () => {
    const el = document.activeElement, typing = el instanceof HTMLElement && el.matches(TYPED)
    // po opuštění políčka chvíli nic nehýbat, jinak by tlačítko uteklo prstu a klepnutí by nedopadlo
    if (!typing && performance.now() - left < 300) return
    root.classList.toggle('typing', typing)
    // výška klávesnice, když ji prohlížeč neodečetl sám
    const under = typing && view ? Math.max(0, root.clientHeight - view.height) : 0
    root.style.setProperty('--kb', `${under > 60 ? Math.round(under) : 0}px`)
    root.style.setProperty('--seen', `${Math.round(view?.height ?? innerHeight)}px`)
    if (window.scrollY || root.scrollTop || document.body.scrollTop) window.scrollTo(0, 0)
    const box = typing && el.closest<HTMLElement>('.page, .sheet, dialog')
    if (!box) return
    const b = box.getBoundingClientRect(), r = el.getBoundingClientRect()
    if (r.top < b.top + 32 || r.bottom > b.bottom - 74) box.scrollTop += r.top - b.top - 40
  }
  // klávesnice vyjíždí postupně, polohu je potřeba srovnat i po ní
  const soon = () => { settle(); for (const ms of [60, 180, 360, 650]) setTimeout(settle, ms) }
  addEventListener('focusin', soon); addEventListener('focusout', () => { left = performance.now(); soon() })
  view?.addEventListener('resize', settle); view?.addEventListener('scroll', settle)
  addEventListener('scroll', () => { if (window.scrollY) settle() })
}
