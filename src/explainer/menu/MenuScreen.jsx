import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import { TransformComponent, TransformWrapper } from 'react-zoom-pan-pinch'
import { collections } from './content'

// A working copy of the menu's one screen (App, Gallery, CollectionCard and
// CollectionImage in the menu's repo), drawn at the menu's own 390px phone width and
// sized to fit whatever phone frame holds it. Same markup, colors, fonts and zoom
// library, so the parts scene can point at the real pieces.
//
// stage: 'photos' (normal), 'boxes' (cards drawn, photos not loaded yet) or 'blank'
// (the page has arrived but the code has not run yet).
// interactive: whether the rotate and zoom controls work. false while a scene is
// driving the screen.
// scrollable: whether the list scrolls inside the phone (defaults to interactive). Keep it
// false inside a pinned scene, so the page's own scroll never gets caught in the phone.
// onCardState(index, { rotation, zoomed }) reports each card's own state as it changes.

const FONT_HREF = 'https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700&display=swap'
const WIDTH = 390
const display = { fontFamily: "'Playfair Display', Georgia, serif" }

function useFont() {
  useEffect(() => {
    if (document.querySelector(`link[href="${FONT_HREF}"]`)) return
    document.head.appendChild(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: FONT_HREF }))
  }, [])
}

function CollectionImage({ image, swatch, alt, stage, style }) {
  const [failed, setFailed] = useState(false)
  if (stage !== 'photos' || failed) {
    // Before photos load this is an empty box. After a failed load it is the swatch color.
    return <div role="img" aria-label={alt} className="h-full w-full" style={{ backgroundColor: failed ? swatch : '#efebe7', ...style }} />
  }
  return <img src={image} alt={alt} className="h-full w-full object-contain" style={style} onError={() => setFailed(true)} loading="lazy" />
}

function CollectionCard({ collection, index, stage, interactive, scrollable, onCardState }) {
  const reduce = useReducedMotion()
  const [rotation, setRotation] = useState(0)
  const [isZoomed, setIsZoomed] = useState(false)
  const transformRef = useRef(null)
  const animTime = reduce ? 0 : 200

  useEffect(() => {
    onCardState?.(index, { rotation, zoomed: isZoomed })
  }, [index, rotation, isZoomed, onCardState])

  const handleRotate = () => {
    // Unbounded on purpose, so every press turns forward 90 degrees.
    setRotation((r) => r + 90)
    transformRef.current?.resetTransform(animTime)
  }

  const handleTap = () => {
    const scale = transformRef.current?.state?.scale ?? 1
    if (scale > 1.01) transformRef.current.resetTransform(animTime)
    else transformRef.current.zoomIn(0.8, animTime)
  }

  const tab = interactive ? 0 : -1

  return (
    <div data-part={index === 0 ? 'card' : undefined} className="rounded-[18px] bg-white p-5 shadow-[0_4px_16px_rgba(46,42,40,0.08)]">
      <div data-part={index === 0 ? 'caption' : undefined} className="mb-4 flex items-center justify-between gap-3">
        <div className="min-w-0">
          {collection.brand && (
            <p className="text-xl font-bold uppercase tracking-wide text-black" style={display}>
              {collection.brand}
            </p>
          )}
          <h3 className="text-2xl font-bold text-black" style={display}>
            {collection.name}
          </h3>
        </div>
        <button
          type="button"
          tabIndex={tab}
          onClick={handleRotate}
          aria-label={`Rotate ${collection.name} photo`}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/90 text-black shadow-[0_4px_16px_rgba(46,42,40,0.08)]"
        >
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
            <path d="M14.5 9a5.5 5.5 0 1 1-1.85-4.12M14.5 2.5v3.5h-3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>

      <div data-part={index === 0 ? 'zoom' : undefined} className="relative aspect-square w-full overflow-hidden rounded-[14px] bg-white">
        <TransformWrapper
          ref={transformRef}
          initialScale={1}
          minScale={1}
          maxScale={4}
          centerOnInit
          disabled={!interactive}
          doubleClick={{ disabled: true }}
          // Dragging a zoomed photo only where the list itself scrolls. In a pinned scene a
          // swipe on the photo must still scroll the page.
          panning={{ disabled: !isZoomed || !scrollable }}
          wheel={{ disabled: true }}
          onTransform={(_ref, state) => setIsZoomed(state.scale > 1.01)}
        >
          <TransformComponent wrapperStyle={{ width: '100%', height: '100%' }} contentStyle={{ width: '100%', height: '100%' }}>
            <button
              type="button"
              tabIndex={tab}
              onClick={handleTap}
              aria-label={`Zoom ${collection.name} photo`}
              data-part={index === 0 ? 'image' : undefined}
              className="flex h-full w-full items-center justify-center"
              style={{ cursor: interactive ? 'zoom-in' : 'default' }}
            >
              <CollectionImage
                image={collection.image}
                swatch={collection.swatch}
                alt={collection.name}
                stage={stage}
                style={{ transform: `rotate(${rotation}deg)`, transition: reduce ? 'none' : 'transform 0.25s ease-out' }}
              />
            </button>
          </TransformComponent>
        </TransformWrapper>
      </div>
    </div>
  )
}

export default function MenuScreen({ stage = 'photos', interactive = false, scrollable = interactive, onCardState, scrollRef, label = 'A working copy of the menu' }) {
  useFont()
  const boxRef = useRef(null)
  const [zoom, setZoom] = useState(0.67)

  // Draw at the menu's own width, then scale the whole layout to the frame. CSS zoom
  // (not a transform) so taps and pinches land where the finger is.
  useEffect(() => {
    const el = boxRef.current
    const ro = new ResizeObserver(([e]) => setZoom(e.contentRect.width / WIDTH))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  return (
    <div
      ref={(el) => {
        boxRef.current = el
        if (scrollRef) scrollRef.current = el
      }}
      role="region"
      aria-label={label}
      data-part="app"
      // pt-8 clears the camera, the way the browser's top bar does on a real phone.
      className={`h-full w-full overscroll-contain pt-8 ${scrollable ? 'overflow-y-auto' : 'overflow-hidden'} ${interactive ? '' : 'pointer-events-none'}`}
      style={{ background: '#fdfbf9', color: '#2e2a28' }}
    >
      {stage === 'blank' ? null : (
        <div data-part="gallery" style={{ width: WIDTH, zoom }} className="mx-auto min-h-full px-10 pb-16 pt-10">
          <h2 className="text-center text-[30px] font-semibold leading-tight text-black" style={display}>
            LA Salon &amp; Spa
          </h2>
          <div className="mt-10 space-y-12">
            {collections.map((c, i) => (
              <CollectionCard key={c.id} collection={c} index={i} stage={stage} interactive={interactive} scrollable={scrollable} onCardState={onCardState} />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
