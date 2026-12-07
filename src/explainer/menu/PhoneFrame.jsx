// The phone body from Phone Scroll Hero (see THIRD_PARTY_NOTICES.md), with its theme
// tokens swapped for this page's colors. Every scene from the QR code on draws the menu
// inside this same frame. Pass width in px, the screen keeps a phone's proportions.
export default function PhoneFrame({ children, width = 272, className = '', screenRef }) {
  return (
    <div className={`relative mx-auto ${className}`} style={{ width }}>
      {/* side buttons */}
      <span aria-hidden="true" className="absolute -left-[2px] top-[16%] h-7 w-[3px] rounded-l-sm bg-[#9aa7b1]" />
      <span aria-hidden="true" className="absolute -left-[2px] top-[24%] h-11 w-[3px] rounded-l-sm bg-[#9aa7b1]" />
      <span aria-hidden="true" className="absolute -right-[2px] top-[22%] h-14 w-[3px] rounded-r-sm bg-[#9aa7b1]" />
      <div className="aspect-[9/19.5] rounded-[2.5rem] border border-hair bg-chip p-[0.35rem] shadow-[0_10px_20px_rgba(0,0,0,0.18),0_40px_60px_-20px_rgba(0,0,0,0.35)]">
        <div ref={screenRef} className="relative h-full w-full overflow-hidden rounded-[2.2rem] bg-[#fbf9f7] ring-1 ring-inset ring-hair">
          {/* Camera island. A hole in the glass, so it stays black. */}
          <div aria-hidden="true" className="absolute left-1/2 top-2 z-20 h-[1.1rem] w-[4.25rem] -translate-x-1/2 rounded-full bg-black" />
          {children}
        </div>
      </div>
    </div>
  )
}
