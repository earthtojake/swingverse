import './controls.css'
import './pages.css'
import { icon, ring } from './ink.js'
import { fill } from './stub.js'
import { markup as menuCard, key, SETTINGS, spoken, offered } from './menu.js'
import { keeper } from './keep.js'
import { sightX } from '../patrol.js'
import { Vector3 } from 'three'

const touch = (role, label) => `
  <button data-hold="${role}" type="button" aria-label="${label}">
    ${ring}${icon(role)}
  </button>`

function markup(options) {
  return `
    <div class="play">
      <div class="web-aim" aria-hidden="true"></div>
      <div class="incident" aria-hidden="true" hidden>
        <div class="alarm"><b>!</b><span></span></div>
        <svg viewBox="0 0 32 22"><path d="M2 3 16 10 30 3 16 20Z"/></svg>
      </div>
      <div class="patrol" role="status" hidden></div>
      <div class="cue">
        <div class="keys">
          <span>${key('WASD')} Move</span>
          <span>${key('Shift')} Sprint</span>
          <span>${key('E')} Hold to swing</span>
          <span>${key('Space')} Jump</span>
          <span>${key('Q')} Dive</span>
          <span class="roomy race-key">${key('F')} Face checkpoint</span>
          <span class="roam-key">${key('X')} Launch</span>
          <span class="roam-key">${key('G')} Glide</span>
          <span class="roomy roam-key">${key('Y')} Race</span>
          <span class="menu-key">${key('Esc')} Menu</span>
        </div>
        <div class="gamepad">
          <span>${key('A')} Jump</span>
          <span>${key('RT')} Hold to swing</span>
          <span class="menu-key">${key('Menu')} <i>for</i> Restart</span>
        </div>
      </div>
      <div class="pad">
        <div class="stick" aria-hidden="true">${ring}<i></i></div>
        ${touch('jump','Jump')}${touch('dive','Dive')}${touch('grip','Hold and drag to swing')}
      </div>
      <output></output>
    </div>
    <div class="corner" role="group" aria-label="Game">
      <button class="pause" type="button" data-nopad data-do="togglePause" aria-label="Pause" title="Pause (Esc)"
              aria-keyshortcuts="P Escape" aria-haspopup="dialog">${ring}${icon('pause')}</button>
    </div>
    <dialog class="card" aria-labelledby="pause-title">
      <article>${menuCard(options)}
      </article>
      <article class="race" tabindex="-1" hidden></article>
      <article class="panel" tabindex="-1" hidden></article>
      <article class="atlas" tabindex="-1" aria-labelledby="atlas-title" hidden></article>
    </dialog>`
}

export function overlay(on, state, invoke, canPulse=false) {
  const root = document.createElement('div')
  root.className = 'ink-controls'
  // What the settings show: the game's state, and whether the page is
  // fullscreen. What this device can do decides which are offered at all.
  const fullActive = () => !!(document.fullscreenElement || document.webkitFullscreenElement)
  const looks = () => ({...state, fullscreen:fullActive()})
  // `rumble`: whether the gamepad in use can rumble, asked of the pad (controls.js).
  let rumbles = () => false
  const device = {pulse:canPulse, fullscreen:!!(document.fullscreenEnabled || document.webkitFullscreenEnabled),
    get rumble(){ return !!rumbles() }}
  const initial = matchMedia('(pointer: coarse)').matches ? 'touch' : 'keys'
  root.innerHTML = markup({signup:__SIGNUP__, state:looks(), device, mode:initial})
  const get = query => root.querySelector(query)
  const menu = get('dialog'), pad = get('.pad'), cue = get('.cue')
  // What the dialog holds over its backdrop while it is open, the radio's
  // tuner (keep.js). The rest of the HUD steps back while paused: every
  // page of the menu has the way to what it offered (controls.css).
  const kept = keeper(menu, document.body), {keep, place} = kept
  const corner = get('.corner')
  // The top-right row: Multiplayer and the course (live.js), each the way
  // straight to its page of the menu, docked before Pause in that order.
  function dock(node) {
    corner.insertBefore(node, corner.querySelector('.pause'))
  }
  const output = get('output'), base = get('.stick'), knob = get('.stick i')
  const target = get('.web-aim'), score = get('.patrol')
  target.style.left=(1+sightX)*50+'%'
  let lastAim, lastNote
  const marker=get('.incident'),second=marker.cloneNode(true)
  marker.after(second)
  const markers=[marker,second].map(node=>({node,label:node.querySelector('span'),arrow:node.querySelector('svg')}))
  const projected=new Vector3()
  function pointTo({node,label,arrow},camera,position,title,arrival){
    const metres=Math.round(camera.position.distanceTo(position))
    projected.copy(position).applyMatrix4(camera.matrixWorldInverse)
    projected.y+=1.1
    // A target behind the camera goes to the edge you can turn towards.
    if (projected.z>=0) {
      projected.x=Math.sign(projected.x||1)*2
      projected.y=0
    } else projected.applyMatrix4(camera.projectionMatrix)
    const scale=Math.max(1,Math.abs(projected.x)/.79,Math.abs(projected.y)/.68)
    const x=projected.x/scale,y=-projected.y/scale
    const angle=scale>1 ? Math.atan2(-x*camera.aspect,y) : 0
    node.hidden=false
    node.classList.toggle('new',arrival)
    node.classList.toggle('near',!arrival && scale===1 && metres<34)
    node.style.transform='translate('+50*(1+x)+'vw,'+50*(1+y)+'vh)'
    arrow.style.transform='rotate('+angle+'rad)'
    const text=title ? title+' · '+metres+' m' : ''
    if (text!==label.textContent) label.textContent=text
    return metres
  }
  function incident(street,camera){
    if (!street?.target || street.result) {
      if (!marker.hidden) marker.hidden=true
      if (!second.hidden) second.hidden=true
      return street?.message || ''
    }
    const car=street.kind==='car',pair=street.runners.length===2
    const other=pair && street.runners.find(r=>r!==street.target && !r.secured)
    const title=car?'Getaway':other?'2 robbers':pair?'1 left':'Robbery'
    const metres=pointTo(markers[0],camera,street.target.p,title,street.arriving)
    if (other) pointTo(markers[1],camera,other.p,'',false)
    else if (!second.hidden) second.hidden=true
    if (car) {
      if (street.car.hits>=2) return 'Braking…'
      if (metres>105) return 'Getaway · Close in to shoot'
      if (street.car.hits===1) return 'Web again to stop the car'
      return mode==='controller' ? 'D-pad right · Tap to brake · Hold to tow' :
        'Getaway · Tap to brake · Hold to tow'
    }
    if (street.target.snared || other?.snared) return 'Tangled · Web again or strike'
    if (pair) return other?'Stop both robbers · Web or strike':'One caught · Stop the other robber'
    if (metres>105) return 'Robbery · Get within web range'
    return mode==='controller' ? 'Robbery · D-pad right to web · L3 to strike' :
      'Robbery · Click or Z to web · F to strike'
  }
  function combat(run,camera) {
    const {drone,shot,street}=run
    const aim = shot.state==='caught' || shot.state==='stuck' || shot.state==='snared' ? 'latched' :
      drone.active && drone.phase==='warn' ? 'danger' : ''
    if (aim!==lastAim) target.dataset.aim=lastAim=aim
    const notice=incident(street,camera)
    const note = notice || run.message || (run.active ?
      `Drones ${run.score}/3  ·  Hits taken ${run.hits}/3  ·  `+
        (aim==='danger' ? 'Dodge!' : drone.pinned>0 ? 'Webbed · Pull or strike' : 'Web ×3 or strike') : '')
    if (note!==lastNote) {
      score.textContent=lastNote=note
      score.hidden=!note
    }
  }
  const swing = get('[data-hold="grip"] svg:last-child')
  const settings = get('.settings'), full = get('.settings [data-do="fullscreen"]')
  const switches = SETTINGS.map(entry=>[entry,get('.settings [data-do="'+entry.do+'"]')])
  let mode = initial
  let lastSound = state.sound, lastMusic = state.music, hidden = state.hide, fade, summit = false, shown = false
  const notice = () => {
    output.textContent = state.crossing ? (mode==='controller'?'D-pad left · Cross city':'B · Cross city') :
      state.boundary ? 'City limit · Turn back' : ''
  }
  root.classList.add(mode)
  document.body.append(root)

  // Each switch shows its state: the word under its name, its mark, and
  // for one that is on or off, its pressed state (menu.js).
  function paint() {
    const now = looks()
    for (const [entry,button] of switches) {
      const look = entry.show(now)
      if ('on' in look) button.setAttribute('aria-pressed',String(look.on))
      button.setAttribute('aria-label',spoken(entry,look))
      const word = button.querySelector('b')
      if (word.textContent !== look.value) word.textContent = look.value
      if (button.dataset.icon !== look.icon) {
        button.querySelector('svg').outerHTML = icon(look.icon)
        button.dataset.icon = look.icon
      }
    }
  }
  const showFull = paint
  const actions = get('.actions'), leaders = get('.actions [data-do="board"]')
  const pauseCard = get('article'), raceCard = get('article.race'), atlasCard = get('article.atlas')
  // The pages of the menu, each behind a tile of the main page: Account
  // ('entry'), Multiplayer ('crowd'), Map ('map') and Controls ('controls').
  // offer({label, open(panel, back, from, close), swatch?(), navigate?(step)},
  // at) shows the tile; a tap empties the panel and calls open(), and the
  // page takes the main page's place until back() (its Back) returns there.
  // `swatch()` gives the CSS background of the tile's round mark (Account's
  // portrait). openPanel(from, at) opens a page from elsewhere: 'race',
  // from the results card, where Back returns; 'play', straight from the
  // game (the top row's Multiplayer and course): there Back still goes to
  // the main page, and Escape, B, a click outside and the page's X,
  // close(), return to play. A page with a navigate(step) of its own is
  // given the gamepad while it is open, for the steps it takes.
  const tiles = Object.fromEntries([...root.querySelectorAll('.actions [data-panel]')].map(b=>[b.dataset.panel,b]))
  const entry = tiles.entry, panel = get('article.panel')
  const extras = {}
  // `had`: what had the focus as the page came up.
  let origin = 'menu', showing = 'entry', had = null
  function swatch() {
    if (extras.entry) entry.querySelector('.swatch').style.background = extras.entry.swatch?.() || ''
  }
  function offer(item, at = 'entry') {
    extras[at] = item || null
    if (!tiles[at]) return
    tiles[at].hidden = !item
    if (item && at === 'entry') swatch()
    arrange()
  }
  function openPanel(from = 'menu', at = 'entry') {
    if (!extras[at]) return
    origin = from
    showing = at
    if (__JELLY__) had = document.activeElement
    panel.replaceChildren()
    panel.dataset.page = at
    view('panel')
    extras[at].open(panel, home, from, () => invoke('togglePause'))
    if (!panel.contains(document.activeElement)) panel.focus({preventScroll:true})
  }
  // A page's Back: to the results it came from, else the main page, with
  // the focus on the page's tile, or, for a page with none (jelly/), on what
  // had it before.
  function home() {
    if (!menu.open || panel.hidden) return false
    if (origin === 'race') view('race')
    else view('menu', __JELLY__ && !tiles[showing] ? had : tiles[showing] || leaders)
    origin = 'menu'
    swatch()
    return true
  }
  // Escape, B and a click outside the card come here first, and close what
  // a kept piece has open before anything else; then from a page one step
  // back, the way it came: to the main page, the results, or (straight from
  // play) nowhere, so the game goes on. Says whether it went back.
  function back() {
    if (!menu.open) return false
    if (kept.back()) return true
    if (panel.hidden || origin === 'play') return false
    return home()
  }
  // Get Updates, in the card's stub, in a build that has it. Once the
  // address is on the list it says so instead.
  const signup = __SIGNUP__ ? fill(get('article .stub'), 'menu') : null
  let raceKeys = null
  // The Leaderboard is a tile when there is one. A setting shows only to
  // the players it is for (a touch screen's own while touch is in use) and
  // where the device can do it. They share one row, or two when there are
  // too many for one: the count sets the columns (controls.css).
  function arrange() {
    leaders.hidden = !state.board
    actions.dataset.n = [...actions.children].filter(b=>!b.hidden).length
    for (const [entry,button] of switches) button.hidden = !offered(entry,mode,device)
    const shown = switches.filter(([,button])=>!button.hidden).length
    settings.dataset.n = shown
    settings.style.setProperty('--n',shown)
  }
  arrange()
  // The dialog shows the pause card, the race's results and leaderboard,
  // the offered panel or the big map. Back on the card, the focus goes to `to`.
  function view(name, to=leaders) {
    menu.classList.toggle('card', name === 'menu')
    menu.dataset.page = name
    raceCard.hidden = name !== 'race'
    panel.hidden = name !== 'panel'
    atlasCard.hidden = name !== 'atlas'
    pauseCard.hidden = name !== 'menu'
    if (name === 'menu' && menu.open) to.focus()
  }
  on(document,'fullscreenchange',showFull)
  on(document,'webkitfullscreenchange',showFull)
  showFull()

  async function fullscreen() {
    if (full.hidden) return
    const doc = document, page = doc.documentElement
    try {
      if (doc.fullscreenElement || doc.webkitFullscreenElement) {
        await (doc.exitFullscreen || doc.webkitExitFullscreen).call(doc)
      } else {
        await (page.requestFullscreen || page.webkitRequestFullscreen).call(page)
      }
    } catch { showFull() }
  }
  on(root,'click',e=>{
    if (e.target === menu) invoke('togglePause')
    else {
      const tile = e.target.closest('.actions [data-panel]')
      if (tile) return openPanel('menu', tile.dataset.panel)
      const hit = e.target.closest('[data-do]'), action = hit?.dataset.do
      if (action) invoke(action,e)
    }
  })
  on(menu,'cancel',e=>{
    e.preventDefault()
    invoke('togglePause',e)
  })
  function update() {
    root.classList.toggle('roaming',state.roaming)
    get('.play').hidden = state.hide || state.paused
    corner.hidden = state.hide
    if (summit !== state.summit) {
      summit = state.summit
      if (summit && !shown && !state.hide && !state.paused) {
        cue.hidden = false
        cue.classList.remove('done')
        shown = true
      }
    }
    if (state.hide || state.paused) cue.hidden = true
    else if (hidden) {
      cue.hidden = false
      cue.classList.remove('done')
    }
    hidden = state.hide
    if (menu.open !== state.paused) {
      if (state.paused) {
        arrange()
        swatch()
        menu.showModal()
        place()
      }
      else {
        menu.close()
        if (root.contains(document.activeElement)) document.activeElement.blur()
        view('menu')
        place()
      }
    }
    if (leaders.hidden === state.board) arrange()
    if (state.paused) signup?.paint()
    const {sound} = state, score = lastMusic
    lastMusic = state.music
    paint()
    if (fade && (state.boundary || state.crossing || state.paused || state.hide)) {
      clearTimeout(fade)
      fade = null
    }
    if (!fade) notice()
    if (lastSound !== sound || score !== lastMusic) {
      const said = lastSound !== sound ? 'Sound '+(sound ? 'on' : 'off') : 'Music '+(lastMusic ? 'on' : 'off')
      lastSound = sound
      say(said)
    }
  }
  // A short note at the foot of the screen, in place of the controls strip,
  // such as Sound on. Never over the menu or the city limit. It returns a
  // function that takes this note back early, if it still shows.
  function say(text, time=1300) {
    if (state.paused || state.hide || state.boundary || state.crossing) return () => {}
    cue.hidden = true
    output.textContent = text
    clearTimeout(fade)
    const own = fade = setTimeout(()=>{ fade=null; notice() },time)
    return () => {
      if (fade !== own) return
      clearTimeout(fade)
      fade = null
      notice()
    }
  }
  function activity(device) {
    if (mode !== device) {
      if (mode === 'touch' && pad.querySelector('.down,.moving')) return
      root.classList.replace(mode,device)
      mode = device
      arrange()
      if (mode === 'controller' && !state.paused && !state.hide) {
        cue.hidden = false
        cue.classList.remove('done')
      }
    }
    if (mode !== 'controller') cue.classList.add('done')
  }
  function unplug() {
    if (mode === 'controller') activity(initial)
  }
  function navigate(step) {
    if (!raceCard.hidden) return raceKeys?.(step)
    // A panel's own steps first, where it has them; a step it leaves
    // (false) is the walk's below.
    const own = !panel.hidden && extras[showing]?.navigate
    if (own && own(step) !== false) return
    // The buttons on show, in reading order, on the card or the offered
    // panel: none that is hidden or meant for another kind of player, and
    // a link marked for the pad (renderboy.js).
    const card = panel.hidden ? pauseCard : panel
    const buttons = [...card.querySelectorAll('button,a[data-pad]')].filter(b=>b.getClientRects().length && getComputedStyle(b).visibility === 'visible')
    if (!buttons.length) return
    const i = Math.max(0,buttons.indexOf(document.activeElement))
    if (!step) return buttons[i].click()
    if (Math.abs(step) === 1) {
      buttons[(i+step+buttons.length)%buttons.length].focus()
      return
    }
    // Up and down: the nearest row of buttons that way, and in it the one
    // nearest across. Past the last row, round to the first. Rows are read
    // from where the buttons sit, so a card in two columns works too.
    const centre = b => {
      const r = b.getBoundingClientRect()
      return {b, x:r.left+r.width/2, y:r.top+r.height/2}
    }
    const here = centre(buttons[i]), sign = Math.sign(step)
    const others = buttons.filter(b=>b !== buttons[i]).map(centre)
    if (!others.length) return
    const ahead = others.filter(o=>(o.y-here.y)*sign > 8)
    const pool = ahead.length ? ahead : others
    const ys = pool.map(o=>o.y)
    const line = sign > 0 ? Math.min(...ys) : Math.max(...ys)
    const row = pool.filter(o=>Math.abs(o.y-line) <= 12)
    row.sort((m,n)=>Math.abs(m.x-here.x)-Math.abs(n.x-here.x))
    row[0].b.focus()
  }
  function stick(x,y,dx,dy,run) {
    if (x === undefined) {
      base.classList.remove('moving','run')
      base.style.transform = knob.style.transform = ''
      return
    }
    base.classList.add('moving')
    base.classList.toggle('run',run)
    base.style.transform = 'translate('+x+'px,'+y+'px)'
    knob.style.transform = 'translate('+dx+'px,'+dy+'px)'
  }
  function aim(x,y) {
    swing.style.transform = 'translate('+x*16+'px,'+y*16+'px)'
  }
  function press(role, pressed) {
    get('[data-hold="'+role+'"]').classList.toggle('down',pressed)
  }
  function dispose() {
    clearTimeout(fade)
    if (menu.open) menu.close()
    root.remove()
  }
  update()
  // A setting's short name, as the game finds out what it is.
  function rename(action, name) {
    const word = get('.settings [data-do="'+action+'"] span')
    if (word) word.textContent = name
    const entry = SETTINGS.find(e=>e.do === action)
    if (entry) entry.name = entry.label = name
    paint()
  }
  return {pad, update, combat, say, rename, fullscreen, activity, stick, aim, press, navigate, unplug, dispose, view, offer, openPanel, back, home, keep, dock,
    // Whether the pause card itself is up: not the results, a board or a panel.
    get card(){return menu.open && !pauseCard.hidden},
    raceCard, atlasCard, set raceKeys(fn){raceKeys=fn}, set rumbles(fn){rumbles=fn; arrange()},
    // Which page of the menu is open, if one is: 'entry', 'crowd', 'map' or 'controls'.
    get page(){return menu.open && !panel.hidden ? showing : null},
    // Which the dialog shows while it is open: 'menu', 'race', 'panel' or 'atlas'.
    get viewing(){return !menu.open ? null : !pauseCard.hidden ? 'menu' : !raceCard.hidden ? 'race' : !panel.hidden ? 'panel' : 'atlas'},
    get device(){return mode==='controller'?'gamepad':mode==='touch'?'touch':'keyboard'}}
}
