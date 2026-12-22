// Apparent solar ecliptic longitude and corrected obliquity (NOAA / Meeus).
// Declination is asin(sin(obliquity) * sin(apparent longitude)).
function solarDeclination(utc) {
  const t = (Date.parse(utc)/86400000 + 2440587.5 - 2451545)/36525;
  const rad = Math.PI/180, sin = deg => Math.sin(deg*rad);
  const m = 357.52911+t*(35999.05029-.0001537*t);
  const center = sin(m)*(1.914602-t*(.004817+.000014*t))
    + sin(2*m)*(.019993-.000101*t)+sin(3*m)*.000289;
  const omega = 125.04-1934.136*t;
  const longitude = 280.46646+t*(36000.76983+.0003032*t)+center-.00569-.00478*sin(omega);
  const tilt = 23+(26+(21.448-t*(46.815+t*(.00059-.001813*t)))/60)/60+.00256*Math.cos(omega*rad);
  return Math.asin(sin(tilt)*sin(longitude))/rad;
}
const utc = '2001-12-23T22:00:00Z';
const past = {
  date:'2001-12-23', utc, latitude:solarDeclination(utc), longitude:-150,
  // Equirectangular projection. Longitude is selected for the Pacific scene.
  intro:'让我们回到过去', map:'你出生那一天，太阳正好照到这里',
  cake:'人生海海，但对你来说，它只是一块甜甜的蓝莓酱蛋糕呀。',
  image:'../assets/blueberry-cake.jpg', backdrop:'../assets/cake-backdrop.jpg', next:'../winter/index.html',
  ms:{intro:700,read:2000,map:1200,approach:2000,sea:3200,settle:1000,reveal:3400,text:950,exit:900}
};
