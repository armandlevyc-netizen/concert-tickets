const STATUS_CLASS = {
  available: 'bg-green-500 hover:bg-green-400 cursor-pointer hover:scale-110',
  selected:  'bg-yellow-400 hover:bg-yellow-300 cursor-pointer ring-1 ring-yellow-200',
  sold:      'bg-gray-700 cursor-not-allowed opacity-40',
}

export const SECTIONS = [
  {
    key: 'vip', label: 'VIP',
    badge: 'bg-yellow-500/20 text-yellow-300 border-yellow-600/40',
    color: 'border-yellow-700/40',
    blocks:  [{ id:'A1',rows:5,cols:6 },{ id:'A2',rows:5,cols:6 },{ id:'A3',rows:5,cols:6 }],
    blocksB: [{ id:'A4',rows:5,cols:6 },{ id:'A5',rows:5,cols:6 },{ id:'A6',rows:5,cols:6 }],
  },
  {
    key: 'gold', label: 'Gold',
    badge: 'bg-amber-500/20 text-amber-300 border-amber-600/40',
    color: 'border-amber-700/40',
    blocks:  [{ id:'B1',rows:6,cols:8 },{ id:'B2',rows:6,cols:8 },{ id:'B3',rows:6,cols:8 },{ id:'B4',rows:6,cols:8 }],
    blocksB: [{ id:'B5',rows:6,cols:8 },{ id:'B6',rows:6,cols:8 },{ id:'B7',rows:6,cols:8 },{ id:'B8',rows:6,cols:8 }],
  },
  {
    key: 'silver', label: 'Silver',
    badge: 'bg-slate-500/20 text-slate-300 border-slate-500/40',
    color: 'border-slate-600/40',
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
    <div className="w-full">
      {/* Section header */}
      <div className="flex items-center gap-3 mb-2">
        <span className={`text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full border ${badge}`}>
          {label}
        </span>
        <div className="flex-1 h-px bg-gray-800" />
        <span className="text-[10px] text-gray-600">{(totalSeats - soldSeats).toLocaleString()} available</span>
      </div>

      {/* Block ID labels — equal width columns */}
      <div className="flex w-full mb-1">
        <div className="w-5 shrink-0" />
        {blocks.map((block, bi) => (
          <div key={block.id} className={`flex-1 flex justify-center ${bi < blocks.length - 1 ? 'mr-2' : ''}`}>
            <span className={`text-[9px] font-extrabold uppercase tracking-widest px-1.5 py-0.5 rounded border ${badge}`}>
              {block.id}
            </span>
          </div>
        ))}
      </div>

      {/* Seat rows — seats fill available width evenly */}
      <div className="flex flex-col gap-0.5">
        {Array.from({ length: rows }, (_, r) => (
          <div key={r} className="flex items-center w-full">
            <span className="text-gray-700 text-[8px] w-5 text-right shrink-0 font-mono">{r + 1}</span>
            {blocks.map((block, bi) => (
              <div key={block.id} className={`flex-1 flex justify-center gap-px ${bi < blocks.length - 1 ? 'mr-2' : ''}`}>
                {Array.from({ length: block.cols }, (_, c) => {
                  const id     = `${key}-${block.id}-${r}-${c}`
                  const status = seatState[id] || 'available'
                  return (
                    <button
                      key={id}
                      title={`${section.label} · Block ${block.id} · Row ${r + 1} · Seat ${c + 1}`}
                      disabled={status === 'sold'}
                      onClick={() => onSeatClick(id)}
                      className={`flex-1 aspect-square max-w-[20px] min-w-[10px] rounded-sm transition-colors duration-100 ${STATUS_CLASS[status]}`}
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
    <div className="flex flex-col items-center gap-1 my-2">
      <div className="w-40 h-1 bg-purple-500/20 rounded-full blur-sm" />
      <div className="bg-gradient-to-r from-purple-950 via-purple-700 to-purple-950 text-white text-xs font-extrabold tracking-[0.35em] px-16 py-3 rounded-xl shadow-lg shadow-purple-900/50 border border-purple-600/40">
        ★ &nbsp;STAGE&nbsp; ★
      </div>
      <div className="w-40 h-1 bg-purple-500/20 rounded-full blur-sm" />
    </div>
  )
}

// ── Main ─────────────────────────────────────────────────────────────────────
export default function SeatGrid({ seatState, onSeatClick, stand = 'upper', sections = SECTIONS }) {
  const [vip, gold, silver] = sections
  const isUpper = stand === 'upper'
  const getBlocks = s => isUpper ? s.blocks : (s.blocksB || s.blocks)

  return (
    <div className="flex flex-col gap-7 select-none w-full">
      {isUpper ? (
        <>
          <SectionPanel section={silver} blocks={getBlocks(silver)} label="Silver — Upper Stand" seatState={seatState} onSeatClick={onSeatClick} />
          <SectionPanel section={gold}   blocks={getBlocks(gold)}   label="Gold — Upper Stand"   seatState={seatState} onSeatClick={onSeatClick} />
          <SectionPanel section={vip}    blocks={getBlocks(vip)}    label="VIP — Upper Stand"    seatState={seatState} onSeatClick={onSeatClick} />
          <Stage />
        </>
      ) : (
        <>
          <Stage />
          <SectionPanel section={vip}    blocks={getBlocks(vip)}    label="VIP — Floor"          seatState={seatState} onSeatClick={onSeatClick} />
          <SectionPanel section={gold}   blocks={getBlocks(gold)}   label="Gold — Lower Stand"   seatState={seatState} onSeatClick={onSeatClick} />
          <SectionPanel section={silver} blocks={getBlocks(silver)} label="Silver — Lower Stand" seatState={seatState} onSeatClick={onSeatClick} />
        </>
      )}

      {/* Legend */}
      <div className="flex justify-center gap-6 pt-3 border-t border-gray-800">
        {[['bg-green-500','Available'],['bg-yellow-400','Selected'],['bg-gray-700','Sold Out']].map(([cls, lbl]) => (
          <span key={lbl} className="flex items-center gap-1.5 text-xs text-gray-400">
            <span className={`w-3 h-3 rounded-sm inline-block ${cls}`} />{lbl}
          </span>
        ))}
      </div>
    </div>
  )
}
