const STATUS_CLASS = {
  available: 'bg-white/20 hover:bg-white/40 cursor-pointer hover:scale-110 shadow-[0_0_10px_rgba(255,255,255,0.1)]',
  selected:  'bg-indigo-500 hover:bg-indigo-400 cursor-pointer ring-2 ring-indigo-300 shadow-[0_0_15px_rgba(99,102,241,0.5)] z-10 relative scale-110',
  sold:      'bg-black border border-white/5 cursor-not-allowed opacity-40',
}

export const SECTIONS = [
  {
    key: 'vip', label: 'VIP',
    badge: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/30',
    color: 'border-yellow-700/40',
    blocks:  [{ id:'A1',rows:5,cols:6 },{ id:'A2',rows:5,cols:6 },{ id:'A3',rows:5,cols:6 }],
    blocksB: [{ id:'A4',rows:5,cols:6 },{ id:'A5',rows:5,cols:6 },{ id:'A6',rows:5,cols:6 }],
  },
  {
    key: 'gold', label: 'Lower Box',
    badge: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    color: 'border-blue-700/40',
    blocks:  [{ id:'B1',rows:6,cols:8 },{ id:'B2',rows:6,cols:8 },{ id:'B3',rows:6,cols:8 },{ id:'B4',rows:6,cols:8 }],
    blocksB: [{ id:'B5',rows:6,cols:8 },{ id:'B6',rows:6,cols:8 },{ id:'B7',rows:6,cols:8 },{ id:'B8',rows:6,cols:8 }],
  },
  {
    key: 'silver', label: 'Gen Ad',
    badge: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    color: 'border-emerald-700/40',
    blocks:  [{ id:'C1',rows:7,cols:8 },{ id:'C2',rows:7,cols:8 },{ id:'C3',rows:7,cols:8 },{ id:'C4',rows:7,cols:8 },{ id:'C5',rows:7,cols:8 }],
    blocksB: [{ id:'C6',rows:7,cols:8 },{ id:'C7',rows:7,cols:8 },{ id:'C8',rows:7,cols:8 },{ id:'C9',rows:7,cols:8 },{ id:'C10',rows:7,cols:8 }],
  },
]

export function getSectionSeats(section) {
  const seats = []
  const allBlocks = [...section.blocks, ...(section.blocksB || [])]
  allBlocks.forEach(block => {
    for (let r = 0; r < block.rows; r++)
      for (let c = 0; c < block.cols; c++)
        seats.push(`${section.key}-${block.id}-${r}-${c}`)
  })
  return seats
}

export function getSectionKey(seatId) {
  return seatId.split('-')[0]
}

export function parseSeatId(seatId) {
  const parts = seatId.split('-')
  return {
    secKey:   parts[0],
    blockNum: parts[1],
    block:    `Block ${parts[1]}`,
    row:      Number(parts[2]) + 1,
    seat:     Number(parts[3]) + 1,
  }
}

// ── Section panel: blocks side by side, fully responsive ───────────────────
function SectionPanel({ section, blocks, label, seatState, onSeatClick }) {
  const { key, badge } = section

  const totalSeats = blocks.reduce((s, b) => s + b.rows * b.cols, 0)
  const soldSeats  = blocks.reduce((s, b) => {
    for (let r = 0; r < b.rows; r++)
      for (let c = 0; c < b.cols; c++)
        if (seatState[`${key}-${b.id}-${r}-${c}`] === 'sold') s++
    return s
  }, 0)

  const rows = blocks[0]?.rows ?? 5

  return (
    <div className="w-full mb-2">
      {/* Section header */}
      <div className="flex items-center gap-3 mb-3">
        <span className={`text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full border ${badge}`}>
          {label}
        </span>
        <div className="flex-1 h-px bg-gradient-to-r from-white/10 to-transparent" />
        <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">{(totalSeats - soldSeats).toLocaleString()} available</span>
      </div>

      {/* Block ID labels — equal width columns */}
      <div className="flex w-full mb-2">
        <div className="w-5 shrink-0" />
        {blocks.map((block, bi) => (
          <div key={block.id} className={`flex-1 flex justify-center ${bi < blocks.length - 1 ? 'mr-2' : ''}`}>
            <span className={`text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded border ${badge}`}>
              BLK {block.id}
            </span>
          </div>
        ))}
      </div>

      {/* Seat rows — seats fill available width evenly */}
      <div className="flex flex-col gap-1">
        {Array.from({ length: rows }, (_, r) => (
          <div key={r} className="flex items-center w-full">
            <span className="text-gray-600 text-[8px] font-bold w-5 text-right pr-2 shrink-0 font-mono">R{r + 1}</span>
            {blocks.map((block, bi) => (
              <div key={block.id} className={`flex-1 flex justify-center gap-1 ${bi < blocks.length - 1 ? 'mr-2' : ''}`}>
                {Array.from({ length: block.cols }, (_, c) => {
                  const id     = `${key}-${block.id}-${r}-${c}`
                  const status = seatState[id] || 'available'
                  return (
                    <button
                      key={id}
                      title={`${section.label} · Block ${block.id} · Row ${r + 1} · Seat ${c + 1}`}
                      disabled={status === 'sold'}
                      onClick={() => onSeatClick(id)}
                      className={`flex-1 aspect-square max-w-[24px] min-w-[12px] rounded-md transition-all duration-200 ${STATUS_CLASS[status]}`}
                    />
                  )
                })}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

// ── Stage ────────────────────────────────────────────────────────────────────
function Stage() {
  return (
    <div className="flex flex-col items-center gap-2 my-8 relative">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-12 bg-indigo-500/20 blur-2xl rounded-full" />
      <div className="w-48 h-px bg-gradient-to-r from-transparent via-indigo-500/50 to-transparent" />
      <div className="bg-white/[0.03] backdrop-blur-md text-white text-[10px] font-black tracking-[0.5em] px-16 py-4 rounded-2xl border border-white/10 uppercase shadow-[0_0_30px_rgba(255,255,255,0.05)] relative z-10 flex items-center gap-4">
        <div className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
        MAIN STAGE
        <div className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
      </div>
      <div className="w-48 h-px bg-gradient-to-r from-transparent via-indigo-500/50 to-transparent" />
    </div>
  )
}

// ── Main ─────────────────────────────────────────────────────────────────────
export default function SeatGrid({ seatState, onSeatClick, stand = 'upper', sections = SECTIONS }) {
  const [vip, gold, silver] = sections
  const isUpper = stand === 'upper'
  const getBlocks = s => isUpper ? s.blocks : (s.blocksB || s.blocks)

  return (
    <div className="flex flex-col gap-6 select-none w-full relative z-10">
      {isUpper ? (
        <>
          <SectionPanel section={silver} blocks={getBlocks(silver)} label={`${silver.label} — Upper Tier`} seatState={seatState} onSeatClick={onSeatClick} />
          <SectionPanel section={gold}   blocks={getBlocks(gold)}   label={`${gold.label} — Upper Tier`}   seatState={seatState} onSeatClick={onSeatClick} />
          <SectionPanel section={vip}    blocks={getBlocks(vip)}    label={`${vip.label} — Upper Tier`}    seatState={seatState} onSeatClick={onSeatClick} />
          <Stage />
        </>
      ) : (
        <>
          <Stage />
          <SectionPanel section={vip}    blocks={getBlocks(vip)}    label={`${vip.label} — Floor`}          seatState={seatState} onSeatClick={onSeatClick} />
          <SectionPanel section={gold}   blocks={getBlocks(gold)}   label={`${gold.label} — Lower Tier`}   seatState={seatState} onSeatClick={onSeatClick} />
          <SectionPanel section={silver} blocks={getBlocks(silver)} label={`${silver.label} — Lower Tier`} seatState={seatState} onSeatClick={onSeatClick} />
        </>
      )}
    </div>
  )
}
