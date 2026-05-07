const VIP_BADGE    = 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20'
const VIP_COLOR    = 'border-yellow-500/20 bg-yellow-500/5 hover:bg-yellow-500/10'
const GOLD_BADGE   = 'bg-blue-500/10 text-blue-400 border-blue-500/20'
const GOLD_COLOR   = 'border-blue-500/20 bg-blue-500/5 hover:bg-blue-500/10'
const SILVER_BADGE = 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
const SILVER_COLOR = 'border-emerald-500/20 bg-emerald-500/5 hover:bg-emerald-500/10'

const b = (id, rows, cols) => ({ id, rows, cols })

export const venueConfigs = {

  'Philippine Arena, Bulacan': {
    capacity: 55000,
    sections: [
      { key:'vip',    label:'VIP',    badge:VIP_BADGE,    color:VIP_COLOR,
        blocks:  [b('A1',6,8),b('A2',6,8),b('A3',6,8),b('A4',6,8)],
        blocksB: [b('A5',6,8),b('A6',6,8),b('A7',6,8),b('A8',6,8)] },
      { key:'gold',   label:'Lower Box', badge:GOLD_BADGE,  color:GOLD_COLOR,
        blocks:  [b('B1',8,8),b('B2',8,8),b('B3',8,8),b('B4',8,8),b('B5',8,8)],
        blocksB: [b('B6',8,8),b('B7',8,8),b('B8',8,8),b('B9',8,8),b('B10',8,8)] },
      { key:'silver', label:'Gen Ad',   badge:SILVER_BADGE, color:SILVER_COLOR,
        blocks:  [b('C1',10,8),b('C2',10,8),b('C3',10,8),b('C4',10,8),b('C5',10,8),b('C6',10,8)],
        blocksB: [b('C7',10,8),b('C8',10,8),b('C9',10,8),b('C10',10,8),b('C11',10,8),b('C12',10,8)] },
    ],
  },

  'SM Mall of Asia Arena, Pasay': {
    capacity: 20000,
    sections: [
      { key:'vip',    label:'VIP',    badge:VIP_BADGE,    color:VIP_COLOR,
        blocks:  [b('A1',5,6),b('A2',5,6),b('A3',5,6)],
        blocksB: [b('A4',5,6),b('A5',5,6),b('A6',5,6)] },
      { key:'gold',   label:'Lower Box', badge:GOLD_BADGE,  color:GOLD_COLOR,
        blocks:  [b('B1',6,8),b('B2',6,8),b('B3',6,8),b('B4',6,8)],
        blocksB: [b('B5',6,8),b('B6',6,8),b('B7',6,8),b('B8',6,8)] },
      { key:'silver', label:'Gen Ad',   badge:SILVER_BADGE, color:SILVER_COLOR,
        blocks:  [b('C1',7,8),b('C2',7,8),b('C3',7,8),b('C4',7,8),b('C5',7,8)],
        blocksB: [b('C6',7,8),b('C7',7,8),b('C8',7,8),b('C9',7,8),b('C10',7,8)] },
    ],
  },

  'Araneta Coliseum, Quezon City': {
    capacity: 16500,
    sections: [
      { key:'vip',    label:'VIP',    badge:VIP_BADGE,    color:VIP_COLOR,
        blocks:  [b('A1',4,6),b('A2',4,6),b('A3',4,6)],
        blocksB: [b('A4',4,6),b('A5',4,6),b('A6',4,6)] },
      { key:'gold',   label:'Lower Box', badge:GOLD_BADGE,  color:GOLD_COLOR,
        blocks:  [b('B1',5,8),b('B2',5,8),b('B3',5,8),b('B4',5,8)],
        blocksB: [b('B5',5,8),b('B6',5,8),b('B7',5,8),b('B8',5,8)] },
      { key:'silver', label:'Gen Ad',   badge:SILVER_BADGE, color:SILVER_COLOR,
        blocks:  [b('C1',6,8),b('C2',6,8),b('C3',6,8),b('C4',6,8)],
        blocksB: [b('C5',6,8),b('C6',6,8),b('C7',6,8),b('C8',6,8)] },
    ],
  },

  'Rizal Memorial Stadium, Manila': {
    capacity: 12000,
    sections: [
      { key:'vip',    label:'VIP',    badge:VIP_BADGE,    color:VIP_COLOR,
        blocks:  [b('A1',4,6),b('A2',4,6)],
        blocksB: [b('A3',4,6),b('A4',4,6)] },
      { key:'gold',   label:'Lower Box', badge:GOLD_BADGE,  color:GOLD_COLOR,
        blocks:  [b('B1',5,8),b('B2',5,8),b('B3',5,8)],
        blocksB: [b('B4',5,8),b('B5',5,8),b('B6',5,8)] },
      { key:'silver', label:'Gen Ad',   badge:SILVER_BADGE, color:SILVER_COLOR,
        blocks:  [b('C1',6,8),b('C2',6,8),b('C3',6,8),b('C4',6,8)],
        blocksB: [b('C5',6,8),b('C6',6,8),b('C7',6,8),b('C8',6,8)] },
    ],
  },

  'New Frontier Theater, Quezon City': {
    capacity: 2016,
    sections: [
      { key:'vip',    label:'VIP',    badge:VIP_BADGE,    color:VIP_COLOR,
        blocks:  [b('A1',3,5),b('A2',3,5)],
        blocksB: [b('A3',3,5),b('A4',3,5)] },
      { key:'gold',   label:'Lower Box', badge:GOLD_BADGE,  color:GOLD_COLOR,
        blocks:  [b('B1',4,6),b('B2',4,6),b('B3',4,6)],
        blocksB: [b('B4',4,6),b('B5',4,6),b('B6',4,6)] },
      { key:'silver', label:'Gen Ad',   badge:SILVER_BADGE, color:SILVER_COLOR,
        blocks:  [b('C1',5,7),b('C2',5,7),b('C3',5,7)],
        blocksB: [b('C4',5,7),b('C5',5,7),b('C6',5,7)] },
    ],
  },
}

export function getVenueSections(venueName) {
  return (venueConfigs[venueName] || venueConfigs['SM Mall of Asia Arena, Pasay']).sections
}

export function getVenueCapacity(venueName) {
  return (venueConfigs[venueName] || venueConfigs['SM Mall of Asia Arena, Pasay']).capacity
}
