import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowRight, ArrowUpRight, GithubLogo } from '@phosphor-icons/react'
import { rich } from './ui'

/**
 * A project card with two faces. At rest the cover screenshot fills the card, with the
 * name and audience at the top left, the link as a frosted pill at the top right, and the
 * stat along the bottom. Hover, focus, or tap it and the same card turns light: the
 * screenshot insets into a rounded frame that becomes a carousel, the name moves under it,
 * the pill drops to a solid button, and the stack line settles in last.
 *
 * Both faces are laid out for real as hidden ghost layouts, measured, and every live layer
 * is driven between its two boxes from one spring value. Text carries two inks with the
 * same geometry, light and dark, clipped at the frame's bottom edge, so nothing loses
 * contrast mid-flight. Under prefers-reduced-motion the card switches faces at once.
 */

const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x)
const lerp = (a, b, t) => a + (b - a) * t
// Progress of x through [a, b], eased in and out.
function seg(x, a, b) {
  const t = clamp01((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}
// One exact step of a critically damped spring: no overshoot, reversible mid-flight.
function springStep(x, v, target, omega, dt) {
  const d = x - target
  const c = v + omega * d
  const e = Math.exp(-omega * dt)
  return [target + (d + c * dt) * e, (c - omega * (d + c * dt)) * e]
}
// Offset, in slide widths, of slide j from carousel position s on a ring of n slides.
function ringOffset(j, s, n) {
  return j + n * Math.round((s - j) / n) - s
}
// Leading curve: reaches its end before p does.
const lead = (p, k) => 1 - Math.pow(1 - clamp01(p), k)
// Clip insets for a box split at the frame's bottom edge fb: [light ink bottom inset, dark ink top inset].
function inkCut(y, h, fb) {
  const cut = Math.min(Math.max(fb - y, 0), h)
  return [h - cut, cut]
}

const R_OUT = 22
const R_IN = R_OUT - 7
const OMEGA = 6

const css =
  ".rmc-card{position:relative;flex:none;max-width:100%;overflow:hidden;border-radius:22px;contain:layout paint;isolation:isolate;background:#fff;font-family:inherit;-webkit-tap-highlight-color:transparent;outline:none;box-shadow:0 28px 60px -24px rgba(0,0,0,.45),0 0 0 1px rgba(0,0,0,.06)}" +
  '.rmc-card *,.rmc-card *::before,.rmc-card *::after{box-sizing:border-box}' +
  '.rmc-card img{max-width:none}' +
  '.rmc-card:focus-visible{box-shadow:0 28px 60px -24px rgba(0,0,0,.45),0 0 0 2px var(--accent)}' +
  '.rmc-ghost{position:absolute;inset:0;visibility:hidden;pointer-events:none;display:flex;flex-direction:column}' +
  '.rmc-ghost-a{padding:22px 24px 22px;container-type:inline-size}' +
  '.rmc-ghost-a .rmc-head{display:flex;align-items:center;gap:14px}' +
  '.rmc-ghost-a .rmc-headtxt{flex:1;min-width:0}' +
  '.rmc-ghost-a .rmc-gstats{margin-top:auto;display:flex}' +
  '.rmc-ghost-b{padding:7px;container-type:inline-size}' +
  '.rmc-ghost-b .rmc-gframe{flex:1 1 auto;min-height:96px}' +
  '.rmc-ghost-b .rmc-body{flex:none;padding:16px 12px 10px 12px}' +
  '.rmc-ghost-b .rmc-foot{display:flex;flex-wrap:wrap;align-items:center;gap:10px 16px;margin-top:16px}' +
  '.rmc-ghost-b .rmc-gstats{display:flex;gap:17px}' +
  '.rmc-ghost-b .rmc-acts{margin-left:auto;display:flex;gap:8px}' +
  '.rmc-x{display:flex;gap:8px}' +
  '.rmc-lbl{display:inline-flex;align-items:center;gap:6px}' +
  '.rmc-xl{flex:none;height:44px;padding:0 18px;border-radius:999px;border:1px solid #d4d4d8;background:#fff;color:#141416;font-size:14px;font-weight:500;line-height:1;display:inline-flex;align-items:center;white-space:nowrap;text-decoration:none;transition:border-color .2s}' +
  '.rmc-xl.rmc-icon{width:44px;padding:0;justify-content:center}' +
  '.rmc-xl:hover{border-color:#8a8a90}' +
  '.rmc-xl:focus-visible{outline:2px solid var(--accent);outline-offset:2px}' +
  '.rmc-t{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:500;letter-spacing:-.02em;line-height:1.18}' +
  '.rmc-a{display:block;font-size:14px;line-height:1.3;margin-top:3px}' +
  '.rmc-ghost-b .rmc-a{margin-top:4px}' +
  '.rmc-syn{margin:14px 0 0;padding:0;list-style:none;font-size:13.5px;line-height:1.55;color:#45454a;font-weight:400}' +
  '.rmc-syn li{position:relative;padding-left:14px}' +
  '.rmc-syn li+li{margin-top:8px}' +
  ".rmc-syn li::before{content:'';position:absolute;left:0;top:.66em;width:4px;height:4px;border-radius:999px;background:#8a8a90}" +
  '.rmc-syn strong{font-weight:600;color:#141416}' +
  '.rmc-gs{display:inline-block;vertical-align:top}' +
  '.rmc-sv{display:block;font-size:20px;font-weight:600;line-height:1.2;letter-spacing:-.01em;white-space:nowrap}' +
  '.rmc-sl{display:block;font-size:13px;line-height:1.3;margin-top:3px;white-space:nowrap}' +
  '.rmc-gbtn{flex:none;display:inline-flex;align-items:center;justify-content:center;border-radius:999px;font-size:14px;font-weight:500;line-height:1;white-space:nowrap}' +
  '.rmc-ghost-a .rmc-gbtn{height:38px;padding:0 20px}' +
  '.rmc-ghost-b .rmc-gbtn{height:44px;padding:0 22px}' +
  '.rmc-live{position:absolute;left:0;top:0;margin:0;will-change:transform}' +
  '.rmc-ink>span{display:block}' +
  '.rmc-ink>.rmc-inkd{position:absolute;left:0;top:0;width:100%}' +
  '.rmc-inkl .rmc-t,.rmc-inkl .rmc-sv{color:#fff}.rmc-inkd .rmc-t,.rmc-inkd .rmc-sv{color:#141416}' +
  '.rmc-inkl .rmc-a,.rmc-inkl .rmc-sl{color:rgba(255,255,255,.9)}.rmc-inkd .rmc-a{color:#2a2a2d}.rmc-inkd .rmc-sl{color:#5f5f64}' +
  '.rmc-frame{position:absolute;left:0;top:0;overflow:hidden;background:#1a1c1f;z-index:0}' +
  '.rmc-slide{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 0;display:block;user-select:none;-webkit-user-drag:none}' +
  // Shade only the top and bottom bands where the text sits, and leave the photo clear in between.
  '.rmc-scrim{position:absolute;inset:0;pointer-events:none;background:linear-gradient(180deg,rgba(10,12,14,.62) 0%,rgba(10,12,14,.4) 16%,rgba(10,12,14,0) 32%,rgba(10,12,14,0) 58%,rgba(8,10,12,.8) 100%)}' +
  '.rmc-ctl{position:absolute;inset:0;pointer-events:none}' +
  '.rmc-arrow{position:absolute;top:50%;width:36px;height:36px;margin-top:-18px;border-radius:999px;border:1px solid rgba(255,255,255,.5);background:rgba(20,20,24,.55);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);color:#fff;display:grid;place-items:center;cursor:pointer;padding:0;transition:background-color .2s}' +
  '.rmc-arrow:hover{background:rgba(20,20,24,.75)}' +
  '.rmc-arrow svg{width:14px;height:14px;display:block}' +
  '.rmc-dots{position:absolute;left:50%;bottom:8px;transform:translateX(-50%);display:flex;gap:2px;padding:0 4px;border-radius:999px;background:rgba(20,20,24,.45)}' +
  '.rmc-dot{width:20px;height:20px;padding:0;border:0;background:none;cursor:pointer;display:grid;place-items:center}' +
  ".rmc-dot::before{content:'';width:6px;height:6px;border-radius:999px;background:rgba(255,255,255,.55);transition:background-color .3s}" +
  '.rmc-dot[aria-current=true]::before{background:#fff}' +
  '.rmc-btn{position:absolute;left:0;top:0;border:0;padding:0;border-radius:999px;cursor:pointer;font:inherit;font-size:14px;font-weight:500;line-height:1;white-space:nowrap;display:grid;place-items:center;overflow:hidden;background:none;z-index:3;text-decoration:none}' +
  '.rmc-btn>.rmc-glass{position:absolute;inset:0;border-radius:inherit;background:rgba(16,16,20,.38);box-shadow:inset 0 0 0 1px rgba(255,255,255,.42),inset 0 1px 0 rgba(255,255,255,.3);-webkit-backdrop-filter:blur(12px) saturate(1.2);backdrop-filter:blur(12px) saturate(1.2)}' +
  '.rmc-btn>.rmc-solid{position:absolute;inset:0;border-radius:inherit;background:var(--accent)}' +
  '.rmc-btn>.rmc-bl{position:absolute;inset:0;display:grid;place-items:center}.rmc-btn>.rmc-bl-l{color:#fff}.rmc-btn>.rmc-bl-d{color:var(--on-accent)}' +
  '.rmc-btn:focus-visible,.rmc-arrow:focus-visible,.rmc-dot:focus-visible{outline:2px solid var(--accent);outline-offset:2px}' +
  '.rmc-btnshadow{position:absolute;left:0;top:0;border-radius:999px;pointer-events:none;box-shadow:0 10px 22px -8px rgba(0,0,0,.35);z-index:2}' +
  // On a narrow card the main button fills what is left of the row, or takes a row of its own.
  '@container (max-width:380px){.rmc-ghost-b .rmc-acts{flex:1 1 100%;margin-left:0;flex-wrap:wrap}.rmc-ghost-b .rmc-gbtn{flex:1 1 auto}}'

const at = (p, k) => ({
  x: lerp(p[0].x, p[1].x, k),
  y: lerp(p[0].y, p[1].y, k),
  w: lerp(p[0].w, p[1].w, k),
  h: lerp(p[0].h, p[1].h, k),
})
const place = (el, b) => {
  el.style.transform = `translate3d(${b.x}px,${b.y}px,0)`
}
function ink(el, b, fb) {
  const c = inkCut(b.y, b.h, fb)
  const [l, d] = el.children
  if (l) l.style.clipPath = `inset(0 -40px ${c[0]}px -40px)`
  if (d) d.style.clipPath = `inset(${c[1]}px -40px 0 -40px)`
}

function List({ bullets, innerRef, ...rest }) {
  return (
    <ul ref={innerRef} {...rest}>
      {bullets.map((b) => (
        <li key={b}>{rich(b)}</li>
      ))}
    </ul>
  )
}

// The same arrows the deck's buttons use.
function Label({ text }) {
  const Arrow = text === 'How it works' ? ArrowRight : ArrowUpRight
  return (
    <span className="rmc-lbl">
      {text}
      <Arrow aria-hidden="true" weight="bold" size={16} />
    </span>
  )
}

// GitHub shows as its logo alone, the way it reads everywhere.
function LinkFace({ text }) {
  return text === 'GitHub' ? <GithubLogo aria-hidden="true" weight="fill" size={20} /> : <Label text={text} />
}

function Stat({ s }) {
  return (
    <>
      <span className="rmc-sv">{s.value}</span>
      <span className="rmc-sl">{s.label}</span>
    </>
  )
}

export default function MorphCard({ title, subtitle, bullets, stat, scenes, link, links = [], width = '460px', height = '544px' }) {
  const cardRef = useRef(null)
  const ghostA = useRef(null)
  const ghostB = useRef(null)
  const live = useRef({ slides: [] })
  const geo = useRef(null)
  const anim = useRef({ m: 0, mv: 0, s: 0, sv: 0, raf: 0, last: 0, reduced: false })
  const target = useRef({ m: 0, s: 0 })

  const [hovered, setHovered] = useState(false)
  const [focusOpen, setFocusOpen] = useState(false)
  const [tapped, setTapped] = useState(false)
  const [index, setIndex] = useState(0)
  const isOpen = hovered || focusOpen || tapped
  const n = Math.max(scenes.length, 1)

  // Draw one frame from the current spring values.
  const draw = useCallback(() => {
    const g = geo.current
    const L = live.current
    const card = cardRef.current
    if (!g || !card) return
    const { s } = anim.current
    // At rest the screenshot covers the whole card, so the card itself goes dark to match
    // what sits behind the light text. It turns white the moment the frame starts to inset.
    card.style.background = anim.current.m > 0 ? '#fff' : '#141416'
    // The frame leads a little, text more and the button most, so everything is clear
    // of the frame's edge before the stack line and controls arrive.
    const m = seg(anim.current.m, 0, 1)
    const mf = lead(m, 1.5)
    const mt = lead(m, 2.4)
    const mb = lead(m, 3)

    const f = at(g.frame, mf)
    const fb = f.y + f.h
    if (L.frame) {
      place(L.frame, f)
      L.frame.style.width = f.w + 'px'
      L.frame.style.height = f.h + 'px'
      L.frame.style.borderRadius = lerp(R_OUT + 1, R_IN, mf) + 'px'
    }
    if (L.scrim) L.scrim.style.opacity = String(1 - seg(m, 0, 0.5))
    const ctl = seg(m, 0.9, 1)
    if (L.ctl) {
      L.ctl.style.opacity = String(ctl)
      L.ctl.style.pointerEvents = ctl > 0.6 ? 'auto' : 'none'
      L.ctl.style.visibility = ctl > 0 ? 'visible' : 'hidden'
    }
    L.slides.forEach((img, j) => {
      if (!img) return
      const o = ringOffset(j, s, n)
      const near = Math.abs(o) < 0.999
      img.style.transform = `translate3d(${near ? o * f.w : 2 * f.w}px,0,0)`
      img.style.visibility = near ? 'visible' : 'hidden'
    })

    const t = at(g.title, mt)
    if (L.title) {
      place(L.title, t)
      L.title.style.width = t.w + 1 + 'px'
      L.title.style.fontSize = lerp(25, 29, mt) + 'px'
      ink(L.title, t, fb)
    }
    const a = at(g.subtitle, mt)
    if (L.subtitle) {
      place(L.subtitle, a)
      L.subtitle.style.width = a.w + 1 + 'px'
      ink(L.subtitle, a, fb)
    }
    const b = at(g.btn, mb)
    const cut = inkCut(b.y, b.h, fb)
    for (const el of [L.btn, L.btnShadow]) {
      if (!el) continue
      place(el, b)
      el.style.width = b.w + 'px'
      el.style.height = b.h + 'px'
    }
    if (L.btnShadow) L.btnShadow.style.opacity = String(cut[1] / Math.max(b.h, 1))
    const top = `inset(0 0 ${cut[0]}px 0)`
    const bottom = `inset(${cut[1]}px 0 0 0)`
    if (L.glass) L.glass.style.clipPath = top
    if (L.labelL) L.labelL.style.clipPath = top
    if (L.solid) L.solid.style.clipPath = bottom
    if (L.labelD) L.labelD.style.clipPath = bottom

    const r = at(g.stat, m)
    if (L.stat) {
      place(L.stat, r)
      ink(L.stat, r, fb)
    }
    const syn = seg(m, 0.84, 1)
    if (L.syn) {
      L.syn.style.transform = `translate3d(${g.bullets.x}px,${g.bullets.y + (1 - syn) * 8}px,0)`
      L.syn.style.width = g.bullets.w + 'px'
      L.syn.style.opacity = String(syn)
      L.syn.style.visibility = syn > 0 ? 'visible' : 'hidden'
    }
    if (L.extra) {
      place(L.extra, g.extra)
      L.extra.style.opacity = String(syn)
      L.extra.style.visibility = syn > 0 ? 'visible' : 'hidden'
    }
  }, [n])

  // Measure both ghost faces.
  const measure = useCallback(() => {
    const card = cardRef.current
    const A = ghostA.current
    const B = ghostB.current
    if (!card || !A || !B) return
    const cr = card.getBoundingClientRect()
    const r = (el) => {
      if (!el) return { x: 0, y: 0, w: 0, h: 0 }
      const q = el.getBoundingClientRect()
      return { x: q.left - cr.left, y: q.top - cr.top, w: q.width, h: q.height }
    }
    const pair = (sel) => [r(A.querySelector(sel)), r(B.querySelector(sel))]
    geo.current = {
      // At rest the frame overhangs the card by 1px, so no card color shows at its rounded edge.
      frame: [{ x: -1, y: -1, w: cr.width + 2, h: cr.height + 2 }, r(B.querySelector('.rmc-gframe'))],
      title: pair('.rmc-t'),
      subtitle: pair('.rmc-a'),
      btn: pair('.rmc-gbtn'),
      stat: pair('.rmc-gs'),
      bullets: r(B.querySelector('.rmc-syn')),
      extra: r(B.querySelector('.rmc-gx')),
    }
    draw()
  }, [draw])

  // Spring loop.
  const kick = useCallback(() => {
    const st = anim.current
    if (st.raf) return
    st.last = 0
    const step = (now) => {
      const dt = st.last ? Math.min((now - st.last) / 1000, 1 / 30) : 1 / 60
      st.last = now
      const tg = target.current
      if (st.reduced) {
        st.m = tg.m
        st.mv = 0
        st.s = tg.s
        st.sv = 0
      } else {
        ;[st.m, st.mv] = springStep(st.m, st.mv, tg.m, OMEGA, dt)
        ;[st.s, st.sv] = springStep(st.s, st.sv, tg.s, 7.5, dt)
      }
      const settled =
        Math.abs(st.m - tg.m) < 5e-4 && Math.abs(st.mv) < 5e-3 && Math.abs(st.s - tg.s) < 5e-4 && Math.abs(st.sv) < 5e-3
      if (settled) {
        st.m = tg.m
        st.mv = 0
        st.s = tg.s
        st.sv = 0
      }
      draw()
      st.raf = settled ? 0 : requestAnimationFrame(step)
    }
    st.raf = requestAnimationFrame(step)
  }, [draw])

  useEffect(() => {
    target.current.m = isOpen ? 1 : 0
    kick()
  }, [isOpen, kick])

  useEffect(() => {
    target.current.s = index
    kick()
  }, [index, kick])

  useLayoutEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onMq = () => {
      anim.current.reduced = mq.matches
    }
    onMq()
    mq.addEventListener('change', onMq)
    measure()
    // Re-measure whenever the card or any ghost box changes size: a resize, or the webfont arriving.
    const ro = new ResizeObserver(() => measure())
    if (cardRef.current) ro.observe(cardRef.current)
    for (const gh of [ghostA.current, ghostB.current]) {
      gh?.querySelectorAll('.rmc-t,.rmc-a,.rmc-gbtn,.rmc-gs,.rmc-syn,.rmc-gframe,.rmc-gx').forEach((el) => ro.observe(el))
    }
    let alive = true
    const onFonts = () => alive && measure()
    document.fonts?.ready.then(onFonts)
    document.fonts?.addEventListener('loadingdone', onFonts)
    const st = anim.current
    return () => {
      alive = false
      ro.disconnect()
      document.fonts?.removeEventListener('loadingdone', onFonts)
      mq.removeEventListener('change', onMq)
      if (st.raf) cancelAnimationFrame(st.raf)
      st.raf = 0
    }
  }, [measure])

  // A tap outside closes a tapped-open card.
  useEffect(() => {
    if (!tapped) return
    const onDown = (e) => {
      if (cardRef.current && !cardRef.current.contains(e.target)) setTapped(false)
    }
    document.addEventListener('pointerdown', onDown)
    return () => document.removeEventListener('pointerdown', onDown)
  }, [tapped])

  const go = (d) => setIndex((i) => i + d)
  const goTo = (j) =>
    setIndex((i) => {
      const cur = ((i % n) + n) % n
      let d = j - cur
      if (d > n / 2) d -= n
      if (d < -n / 2) d += n
      return i + d
    })
  const current = ((index % n) + n) % n
  const stop = (e) => e.stopPropagation()
  const L = live.current

  return (
    <div
      ref={cardRef}
      className="rmc-card"
      style={{ width, height }}
      tabIndex={0}
      role="group"
      aria-roledescription="project card"
      aria-label={`${title}, ${subtitle}`}
      data-open={isOpen ? 'true' : 'false'}
      onPointerEnter={(e) => e.pointerType === 'mouse' && setHovered(true)}
      onPointerLeave={(e) => e.pointerType === 'mouse' && setHovered(false)}
      onPointerUp={(e) => {
        if (e.pointerType === 'mouse' || e.target.closest('a,button')) return
        setTapped((v) => !v)
      }}
      onFocus={(e) => {
        let visible = false
        try {
          visible = e.target.matches(':focus-visible')
        } catch {
          visible = true
        }
        if (visible) setFocusOpen(true)
      }}
      onBlur={(e) => {
        if (!cardRef.current?.contains(e.relatedTarget)) setFocusOpen(false)
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          setFocusOpen(false)
          setTapped(false)
          return
        }
        if (!isOpen) return
        if (e.key === 'ArrowRight') {
          e.preventDefault()
          go(1)
        }
        if (e.key === 'ArrowLeft') {
          e.preventDefault()
          go(-1)
        }
      }}
    >
      <style>{css}</style>

      {/* Ghost faces: laid out for real, never shown, measured for the morph. */}
      <div ref={ghostA} className="rmc-ghost rmc-ghost-a" aria-hidden="true">
        <div className="rmc-head">
          <div className="rmc-headtxt">
            <span className="rmc-t" style={{ fontSize: 25 }}>{title}</span>
            <span className="rmc-a">{subtitle}</span>
          </div>
          <span className="rmc-gbtn"><Label text={link.label} /></span>
        </div>
        <div className="rmc-gstats">
          <span className="rmc-gs"><Stat s={stat} /></span>
        </div>
      </div>
      <div ref={ghostB} className="rmc-ghost rmc-ghost-b" aria-hidden="true">
        <div className="rmc-gframe" />
        <div className="rmc-body">
          <span className="rmc-t" style={{ fontSize: 29 }}>{title}</span>
          <span className="rmc-a">{subtitle}</span>
          <List className="rmc-syn" bullets={bullets} />
          <div className="rmc-foot">
            <div className="rmc-gstats">
              <span className="rmc-gs"><Stat s={stat} /></span>
            </div>
            <div className="rmc-acts">
              {links.length > 0 && (
                <span className="rmc-x rmc-gx">
                  {links.map((l) => (
                    <span key={l.href} className={l.label === 'GitHub' ? 'rmc-xl rmc-icon' : 'rmc-xl'}>
                      <LinkFace text={l.label} />
                    </span>
                  ))}
                </span>
              )}
              <span className="rmc-gbtn"><Label text={link.label} /></span>
            </div>
          </div>
        </div>
      </div>

      {/* Live layers. */}
      <div className="rmc-frame" ref={(el) => (L.frame = el)}>
        {scenes.map((sc, j) => (
          <img
            key={sc.src}
            ref={(el) => (L.slides[j] = el)}
            className="rmc-slide"
            src={sc.src}
            alt={j === current ? sc.alt : ''}
            aria-hidden={j === current ? undefined : true}
            decoding="async"
            draggable={false}
            style={{ maxWidth: 'none', width: '100%', height: '100%', objectPosition: sc.position }}
          />
        ))}
        <div className="rmc-scrim" ref={(el) => (L.scrim = el)} />
        <div className="rmc-ctl" ref={(el) => (L.ctl = el)} style={{ opacity: 0, visibility: 'hidden' }}>
          <button type="button" className="rmc-arrow" style={{ left: 10 }} aria-label="Previous picture" onClick={() => go(-1)} onPointerUp={stop}>
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M10 3.5 5.5 8l4.5 4.5" />
            </svg>
          </button>
          <button type="button" className="rmc-arrow" style={{ right: 10 }} aria-label="Next picture" onClick={() => go(1)} onPointerUp={stop}>
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M6 3.5 10.5 8 6 12.5" />
            </svg>
          </button>
          <div className="rmc-dots">
            {scenes.map((sc, j) => (
              <button
                key={sc.src}
                type="button"
                className="rmc-dot"
                aria-label={`Show picture ${j + 1} of ${n}`}
                aria-current={j === current ? 'true' : 'false'}
                onClick={() => goTo(j)}
                onPointerUp={stop}
              />
            ))}
          </div>
        </div>
      </div>

      <h4 className="rmc-live rmc-ink" ref={(el) => (L.title = el)} style={{ zIndex: 2 }}>
        <span className="rmc-inkl"><span className="rmc-t" style={{ fontSize: 'inherit' }}>{title}</span></span>
        <span className="rmc-inkd" aria-hidden="true"><span className="rmc-t" style={{ fontSize: 'inherit' }}>{title}</span></span>
      </h4>
      <div className="rmc-live rmc-ink" ref={(el) => (L.subtitle = el)} style={{ zIndex: 2 }}>
        <span className="rmc-inkl"><span className="rmc-a" style={{ marginTop: 0 }}>{subtitle}</span></span>
        <span className="rmc-inkd" aria-hidden="true"><span className="rmc-a" style={{ marginTop: 0 }}>{subtitle}</span></span>
      </div>
      <List
        className="rmc-live rmc-syn"
        bullets={bullets}
        innerRef={(el) => (L.syn = el)}
        style={{ margin: 0, opacity: 0, visibility: 'hidden', zIndex: 1 }}
      />
      <div className="rmc-live rmc-ink" ref={(el) => (L.stat = el)} style={{ zIndex: 2 }}>
        <span className="rmc-inkl"><Stat s={stat} /></span>
        <span className="rmc-inkd" aria-hidden="true"><Stat s={stat} /></span>
      </div>
      {/* Extra links sit left of the main button and only show on the opened face. */}
      {links.length > 0 && (
        <div className="rmc-live rmc-x" ref={(el) => (L.extra = el)} style={{ opacity: 0, visibility: 'hidden', zIndex: 3 }}>
          {links.map((l) => (
            <a
              key={l.href}
              className={l.label === 'GitHub' ? 'rmc-xl rmc-icon' : 'rmc-xl'}
              href={l.href}
              aria-label={l.label === 'GitHub' ? `${title} on GitHub` : undefined}
              onPointerUp={stop}
            >
              <LinkFace text={l.label} />
            </a>
          ))}
        </div>
      )}
      <div className="rmc-btnshadow" ref={(el) => (L.btnShadow = el)} aria-hidden="true" />
      <a className="rmc-btn" href={link.href} ref={(el) => (L.btn = el)} onPointerUp={stop}>
        <span className="rmc-glass" ref={(el) => (L.glass = el)} />
        <span className="rmc-solid" ref={(el) => (L.solid = el)} />
        <span className="rmc-bl rmc-bl-l" ref={(el) => (L.labelL = el)}><Label text={link.label} /></span>
        <span className="rmc-bl rmc-bl-d" ref={(el) => (L.labelD = el)} aria-hidden="true"><Label text={link.label} /></span>
      </a>
    </div>
  )
}
