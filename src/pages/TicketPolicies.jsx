import { useState } from 'react'
import { Shield, ChevronDown, ChevronUp } from 'lucide-react'

const POLICIES = [
  {
    title: 'Ticket Purchase Policy',
    color: 'indigo',
    items: [
      'All ticket purchases are final. No exchanges or transfers are permitted after checkout.',
      'Each customer account is limited to a maximum of 8 tickets per event to ensure fair access.',
      'Tickets are non-transferable and must be used by the registered account holder.',
      'The Arena reserves the right to cancel orders suspected of bulk purchasing or resale.',
      'Ticket prices are inclusive of all applicable service fees and taxes.',
    ],
  },
  {
    title: 'Refund & Cancellation Policy',
    color: 'emerald',
    items: [
      'Refunds are only issued if an event is officially cancelled or postponed by the organizer.',
      'In the event of a cancellation, refunds will be processed within 7–14 business days.',
      'Voluntary cancellations by the customer are not eligible for a refund.',
      'Rescheduled events: existing tickets remain valid for the new date. Refund requests must be submitted within 48 hours of the announcement.',
      'Partial refunds are not available for multi-ticket bookings.',
    ],
  },
  {
    title: 'Venue & Entry Policy',
    color: 'purple',
    items: [
      'Gates open 2 hours before the scheduled show time. Latecomers may be seated at the next available break.',
      'Valid government-issued ID matching the ticket holder name is required for entry.',
      'Re-entry is not permitted once a ticket has been scanned at the gate.',
      'Prohibited items include outside food and beverages, professional cameras, and recording equipment.',
      'The Arena management reserves the right to refuse entry to any individual who violates venue rules.',
    ],
  },
  {
    title: 'Age & Conduct Policy',
    color: 'amber',
    items: [
      'All ages are welcome unless an event is specifically marked with an age restriction.',
      'Minors under 15 must be accompanied by a parent or legal guardian at all times.',
      'Disruptive, aggressive, or intoxicated behavior will result in immediate removal without refund.',
      'Harassment of any kind toward other attendees or staff will not be tolerated.',
      'The Arena complies with all local government safety and crowd management regulations.',
    ],
  },
  {
    title: 'Digital Ticket & Fraud Policy',
    color: 'pink',
    items: [
      'Each digital ticket contains a unique barcode that is valid for single-use entry only.',
      'Screenshots or photocopies of tickets are not accepted at the gate.',
      'The Arena is not responsible for tickets purchased through unauthorized third-party resellers.',
      'Any attempt to duplicate, forge, or tamper with a ticket will result in permanent account suspension.',
      'Lost or stolen tickets cannot be replaced. Customers are advised to keep their booking reference secure.',
    ],
  },
]

const colorMap = {
  indigo: { border: 'border-indigo-500/20', text: 'text-indigo-400', dot: 'bg-indigo-400', bar: 'bg-indigo-500' },
  emerald: { border: 'border-emerald-500/20', text: 'text-emerald-400', dot: 'bg-emerald-400', bar: 'bg-emerald-500' },
  purple: { border: 'border-purple-500/20', text: 'text-purple-400', dot: 'bg-purple-400', bar: 'bg-purple-500' },
  amber: { border: 'border-amber-500/20', text: 'text-amber-400', dot: 'bg-amber-400', bar: 'bg-amber-500' },
  pink: { border: 'border-pink-500/20', text: 'text-pink-400', dot: 'bg-pink-400', bar: 'bg-pink-500' },
}

function PolicyCard({ title, color, items }) {
  const [open, setOpen] = useState(false)
  const c = colorMap[color]
  return (
    <div className={`bg-white/[0.02] border ${c.border} rounded-2xl overflow-hidden`}>
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between px-6 py-5 hover:bg-white/[0.02] transition-colors text-left"
      >
        <div className="flex items-center gap-3">
          <div className={`w-2 h-2 rounded-full ${c.dot}`} />
          <span className={`font-black text-sm uppercase tracking-wider ${c.text}`}>{title}</span>
        </div>
        {open ? <ChevronUp size={16} className="text-gray-500 shrink-0" /> : <ChevronDown size={16} className="text-gray-500 shrink-0" />}
      </button>
      {open && (
        <ul className="px-6 pb-6 space-y-3 border-t border-white/5">
          {items.map((item, i) => (
            <li key={i} className="flex items-start gap-3 pt-3">
              <span className={`mt-1.5 w-1.5 h-1.5 rounded-full shrink-0 ${c.dot}`} />
              <span className="text-gray-300 text-sm leading-relaxed">{item}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default function TicketPolicies() {
  return (
    <main className="bg-gray-950 min-h-screen pb-20 pt-12">
      <div className="max-w-3xl mx-auto px-6">
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 mb-5">
            <Shield size={26} className="text-indigo-400" />
          </div>
          <h1 className="text-4xl font-black text-white tracking-tight mb-3">Ticket Policies</h1>
          <p className="text-gray-400 font-medium max-w-xl mx-auto">
            Please read our policies carefully before purchasing. By completing a transaction on The Arena, you agree to all terms listed below.
          </p>
        </div>
        <div className="space-y-3">
          {POLICIES.map(p => (
            <PolicyCard key={p.title} title={p.title} color={p.color} items={p.items} />
          ))}
        </div>
        <p className="text-center text-gray-600 text-xs mt-10 font-medium">
          Last updated: January 2025 · The Arena Ticketing Philippines
        </p>
      </div>
    </main>
  )
}
