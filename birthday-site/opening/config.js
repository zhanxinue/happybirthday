// Paths are relative to dove-opening.html. Transparent replacement images work best.
const opening = {
  doveImage: '', envelopeImage: '',
  coverHoldMs: 1150, dissolveMs: 1500, pullbackMs: 2500, flightMs: 2750, settleMs: 680, letteringMs: 760,
  wingMs: 940, unfoldMs: 1000, burnMs: 4500,
  flight: [
    {x:280,y:-175,scale:.23,angle:-14,opacity:0},
    {x:145,y:-125,scale:.58,angle:-8,opacity:.68,offset:.39},
    {x:18,y:-44,scale:.96,angle:4,opacity:1,offset:.79},
    {x:0,y:0,scale:1,angle:0,opacity:1}
  ]
};
