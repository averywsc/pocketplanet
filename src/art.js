// Printed matter and instrument faces are drawn at display resolution.
function landscape(hour = 0) {
  const set = [
    ['#f8c16c', '#fff6d2', '#e6ad74', '#dc8551', '#81a478', '#42746a', '#224b45'],
    ['#ffa776', '#ffebaf', '#e4935e', '#b7593f', '#a59754', '#577451', '#294a38'],
    ['#797694', '#ebcca8', '#525e73', '#865167', '#436274', '#284a54', '#122d37'],
  ][hour]
  const [sky, light, peak, shade, hill, forest, ink] = set
  const pine = (x, y, s, c) =>
    '<path fill="' +
    c +
    '" transform="translate(' +
    x +
    ' ' +
    y +
    ') scale(' +
    s +
    ')" d="M0 0l-1-7h-7l4-6h-3l5-8h-2L0-32l5 12H3l5 8H5l4 6H1v6Z"/>'
  let trees = ''
  for (let i = 0; i < 39; i++) {
    const x = i * 7 - 5
    trees += pine(x, 76 + 7 * sin(i * 0.33), 0.21 + 0.33 * abs(cos(i * 2)), forest)
  }
  return `<svg class="sceneArt" viewBox="0 0 260 90" width="260" height="90" aria-hidden="true" preserveAspectRatio="none">
  <defs><linearGradient id="sky${hour}" x2="0" y2="1"><stop stop-color="${sky}"/><stop offset=".94" stop-color="${light}"/></linearGradient></defs>
  <path d="M0 0H260V90H0z" fill="url(#sky${hour})"/>
  <circle cx="166" cy="35" r="21" fill="${light}"/>
  <g fill="${light}" opacity=".79"><path d="M-2 18h22q3-7 11-5q8-10 17 0q12-2 15 5h26zm187 9h7q6-7 11-4q8-12 18 0q9-3 14 4h28zM99 34h12q2-6 9-4q7-9 16 0q6-2 11 4h8z"/></g>
  <path d="M0 62L46 29L55 37L81 10L117 48L135 31L169 57L209 35L240 60L260 39V90H0Z" fill="${peak}"/>
  <path d="M81 10L78 27L84 32L68 58L110 50L117 48ZM135 31L132 44L151 61L173 61ZM46 29L45 49L56 37Z" fill="${shade}"/>
  <path d="M61 31L81 10L100 30L89 25L86 31L80 22L74 30L73 26ZM126 40L135 31L146 40L136 36L132 41L131 38Z" fill="${light}"/>
  <g fill="none" stroke="${ink}" stroke-width="1.5" stroke-linecap="round"><path d="M113 15l5 2 5-3m4 7 3 1 4-2m4-10 3 2 4-2"/></g>
  <path d="M0 38 Q47 46 91 58T184 63L260 34V90H0Z" fill="${hill}"/>
  ${trees}
  <path d="M0 66Q28 51 56 61Q89 77 132 74Q196 65 260 52V90H0Z" fill="${forest}"/>
  <path d="M0 71Q67 57 132 70Q186 63 260 74V90H0Z" fill="${hill}"/>
  <path d="M87 90Q99 82 130 81Q197 77 154 68Q221 77 150 84L128 90Z" fill="${light}" opacity=".78"/>
  <g transform="translate(138 51)"><path fill="${ink}" d="M-1 20V5L8-1L34 5V19Z"/><path d="M0 19V6L7 0L14 6V19Z" fill="${light}"/><path d="M-3 8L7-2H26L37 8H14L7 1L-1 9Z" fill="#a33f2a"/><path d="M4 19V11H9V19Z" fill="${ink}"/><path fill="#ffc37a" d="M18 10H22V15H18ZM27 10H31V15H27Z"/><path d="M22-1V-8H25V0" fill="#814838"/><path d="M23-10Q18-15 24-16T23-22" fill="none" stroke="${light}" stroke-width="3" opacity=".66"/></g>
  <path fill="${ink}" d="M0 56Q25 68 51 76T97 90H0ZM260 67Q238 62 210 74L166 90H260Z"/>
  ${[
    [9, 73, 1.6],
    [24, 78, 1.18],
    [39, 80, 1.58],
    [58, 85, 0.82],
    [70, 90, 0.65],
    [192, 80, 0.81],
    [204, 78, 1.19],
    [221, 77, 0.92],
    [235, 74, 1.78],
    [254, 79, 1.45],
  ]
    .map((a) => pine(...a, ink))
    .join('')}
  </svg>`
}
function fieldTag() {
  return (
    '<div class="landprint">' +
    landscape(stage === 4 ? (ending === 'inside' ? 2 : 0) : Math.min(stage, 2)) +
    '</div>'
  )
}
function postmark() {
  return `<svg class="postmark" viewBox="0 0 128 68" aria-hidden="true">
 <g transform="rotate(10 92 34)" fill="none" stroke="currentColor" stroke-width="1.4"><circle cx="91" cy="33" r="30"/><circle cx="91" cy="33" r="26"/><circle cx="91" cy="33" r="17"/>
 <path d="M77 41L89 24L99 37L103 32L107 40M85 30L89 31L91 28M1 30q13-8 27 0t27 0l9-4M1 37q13-8 27 0t27 0l9-4M1 44q13-8 27 0t27 0l9-4M1 51q13-8 27 0t27 0l9-4"/>
 <g fill="currentColor" stroke="none">${Array.from({ length: 22 }, (_, i) => '<circle cx="91" cy="11.5" r="1.3" transform="rotate(' + (i * 360) / 22 + ' 91 33)"/>').join('')}</g></g></svg>`
}
function tapeArt(i) {
  const reel = (x) =>
    `<g transform="translate(${x} 34)"><circle r="23" fill="#0d1110"/><circle r="17" stroke="#c5b9a1" stroke-width="6" fill="#272928"/><g class="spin">${Array.from({ length: 6 }, (_, j) => '<path d="M-2-16H2V-10H-2Z" transform="rotate(' + j * 60 + ')" fill="#c5b9a1"/>').join('')}</g></g>`
  return `<svg class="tape" aria-hidden="true" viewBox="0 0 380 68">
 <rect width="380" height="68" rx="4" fill="#c3b69a"/>
 <g fill="#a23727"><path d="M0 12H380V18H0ZM0 21H380V25H0ZM0 28H380V30H0Z"/></g>
 <rect x="79" y="5" width="222" height="58" rx="6" fill="#272927"/>
 <rect x="149" y="16" width="82" height="36" fill="#625647" stroke="#0a0d0b" stroke-width="3"/>
 <path d="M149 17H${195 - i * 12}q6 18 0 34H149ZM231 17H${220 - i * 13}q-6 18 0 34H231Z" fill="#151510"/>
 ${reel(114)}${reel(266)}
 <path d="M163 28V39M176 31V36M190 28V39M204 31V36M217 28V39" stroke="#dcc6a6" stroke-width="2"/>
 <g font-family="barlow-condensed" font-weight="700" font-size="26" fill="#292921"><text x="16" y="56">A</text><text x="316" y="56">C60</text></g>
 </svg>`
}
function receiverArt() {
  const arc = Array.from(
    { length: 31 },
    (_, i) =>
      `<path d="M0 -70V${i % 5 ? -75 : -81}" transform="rotate(${i * 3 - 45})" stroke="${i < 24 ? '#402718' : '#ab2d19'}" stroke-width="${i % 5 ? 1 : 2}"/>`,
  ).join('')
  $('meter').innerHTML =
    `<svg viewBox="0 0 134 65"><g transform="translate(67 91)">${arc}<path d="M-48-49Q0-89 48-49" fill="none" stroke="#67401f" stroke-width="1.2"/><path id="needle" d="M-1 0L0-82L1 0Z" fill="#b5230d"/></g><text x="67" y="53" text-anchor="middle" font-size="12" font-family="barlow-condensed" font-weight="700" letter-spacing="1.4">SIGNAL</text></svg>`
  $('hide').innerHTML = icon(path('M3 9q9 10 18 0M4 15l2-3m5 5v-3m8 1-2-3')) + 'Hold to hide'
  $('listen').innerHTML = icon('<path d="M7 5l12 7-12 7Z" fill="currentColor"/>') + 'Listen'
  $('tuning').innerHTML =
    [88, 92, 96, 100, 104, 108].map((x) => '<span>' + x + '</span>').join('') + '<i></i>'
}
function receiverName() {
  return (
    '<i class="liveDot"></i><div>Wick Mill <b>20:17</b><small id="number">TAPE 0' +
    min(memory + 1, 3) +
    ' / 03</small></div>'
  )
}
