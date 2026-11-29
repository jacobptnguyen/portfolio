// The shop computer's screen, used by scene 2.
export default function Monitor({ children, className = '' }) {
  return (
    <div className={`relative ${className}`}>
      <div className="rounded-[18px] border border-[#2b3137] bg-[#1d2227] p-[1.6%] shadow-[0_30px_60px_-20px_rgba(14,20,25,0.45)]">
        <div className="relative aspect-[16/9] overflow-hidden rounded-[8px] bg-white">{children}</div>
      </div>
      <div aria-hidden="true" className="mx-auto h-[6%] min-h-3 w-[14%] bg-gradient-to-b from-[#2b3137] to-[#3a4148]" />
      <div aria-hidden="true" className="mx-auto h-2 w-[30%] rounded-full bg-[#3a4148]" />
    </div>
  )
}
