const icon=(k,size=20)=>`<svg class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${{
  settings:'M3 6h4m4 0h10M3 18h10m4 0h4M3 12h11m4 0h3 M7 4v4h4V4zM14 10v4h4v-4zM13 16v4h4v-4z',
  book:'M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20',
  audio:'M3 9H7L12 5V19L7 15H3ZM16 9Q19 12 16 15M19 6Q25 12 19 18',
  mute:'M3 9H7L12 5V19L7 15H3ZM16 9l6 6m0-6l-6 6',
  history:'M3 5v5h5M3 10a9 9 0 1 1 2 8M12 7v5l3 2',
  bulb:'M9 18Q9 16 7 14A7 7 0 1 1 17 14Q15 16 15 18ZM10 21H14',
  right:'M4 12H20M14 6L20 12L14 18',left:'M20 12H4M10 6L4 12L10 18',
  x:'M6 6L18 18M6 18L18 6',down:'M6 9L12 15L18 9',
  list:'M8 6h12M8 12h12M8 18h12M3 6h1m-1 6h1m-1 6h1',
  trophy:'M7 3h10v7a5 5 0 0 1-10 0zM7 5H3Q3 11 7 11M17 5h4Q21 11 17 11M12 15v5M8 21h8',
  replay:'M4 5v5h5M4 10a8 8 0 1 1 2 8',check:'M4 12l5 5L20 6',
  play:'M7 4l12 8L7 20z',pause:'M8 5v14M16 5v14',save:'M12 3v12M7 10l5 5 5-5M4 16v4h16v-4'
}[k]}"/></svg>`;
const animal=(id,mood="")=>`<svg viewBox="0 0 100 100" class="animal" aria-hidden="true">
<g stroke="#37203b" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
${[
  `<path d="M18 45Q-1 11 8 13Q33 10 39 30L64 30Q72 10 94 15Q99 28 83 46" fill="#ffaaa5"/>
  <path d="M18 40L12 21Q26 20 28 37M82 40L89 22Q78 20 72 36" fill="#f06c7b" stroke="none"/>
  <path d="M50 22C90 22 108 90 50 90S10 22 50 22" fill="#ffaea5"/>
  <path d="M30 34Q39 26 50 27" fill="none" stroke="#ffe1c6" stroke-width="4"/>
  <ellipse cx="50" cy="67" rx="20" ry="13" fill="#f47784"/>
  <path d="M43 65v4M57 65v4" stroke-width="5"/> `,
  `<path fill="#f9834b" d="M15 54Q5 38 10 8Q28 11 38 28Q50 24 62 28Q80 8 91 9Q95 33 85 51L94 64Q76 88 50 93Q20 86 5 64Z"/>
  <path fill="#713647" stroke="none" d="M18 20L21 44L32 33ZM82 20L79 44L68 33Z"/>
  <path fill="#fff1d5" stroke="none" d="M8 64Q30 54 50 72Q70 54 92 64Q76 84 50 92Q21 85 8 64"/>
  <path d="M43 68q7-4 14 0q-7 12-14 0" fill="#37203b"/>
  <path d="M27 43l6-3M73 43l-6-3" stroke="#ffe8b8" stroke-width="5"/>`,
  `<circle cx="20" cy="28" r="16" fill="#302540"/><circle cx="80" cy="28" r="16" fill="#302540"/>
  <path d="M50 19C97 19 111 89 50 89S3 19 50 19" fill="#fff5df"/>
  <g fill="#3c304c"><ellipse cx="29" cy="53" rx="11" ry="15" transform="rotate(32 29 53)"/><ellipse cx="71" cy="53" rx="11" ry="15" transform="rotate(-32 71 53)"/></g>
  <path d="M44 64q6-4 12 0q-6 10-12 0" fill="#37203b"/>`,
  `<path fill="#fff1dd" d="M30 40C-5-3 30-19 44 33H56C69-18 103-2 70 40C100 60 84 92 50 92S-1 59 30 40Z"/>
  <path d="M33 35L22 13M67 35L78 13" stroke="#fba5a1" stroke-width="7"/>
  <path d="M47 67h6l-3 3Z" fill="#e08582" stroke="#c86c73"/>`,
  `<path d="M31 34C-4 26-3 84 28 72M69 34C104 26 103 84 72 72" fill="#cd8547"/><ellipse cx="50" cy="57" rx="31" ry="35" fill="#fff1d5"/>
  <path fill="#fff9ee" d="M21 44Q4 29 21 24Q20 7 36 12Q47-5 60 11Q77 7 78 23Q98 31 79 46Q71 50 65 42Q49 52 41 42Q29 53 21 44"/>
  <path d="M46 67h8l-4 4Z" fill="#37203b"/>`
][id]}
${mood ? reactionFace(id,mood) : `<g transform="translate(0 ${[0,1,1,7,6][id]})">
${[32,68].map(x=>`<ellipse cx="${x}" cy="51" rx="3.4" ry="4.8" fill="#30223c"/><circle cx="${x-1}" cy="49" r="1.7" fill="#fff" stroke="none"/>
<ellipse cx="${x+(x===32?-5:5)}" cy="62" rx="7" ry="3.6" fill="#f65b74" opacity=".48" stroke="none"/>`).join('')}
</g>
${id!==0?'<path d="M44 74q6 6 12 0" fill="none"/>':''}
`}
</g></svg>`;
const bolt='<svg viewBox="0 0 100 100"><path d="M57 6L18 58H45L33 95L82 37H55L66 6Z" stroke="#9f5620" stroke-width="3" fill="#ffbe40"/></svg>';
const cardArt=c=>c===36?animal(0):c===22?animal(4):c===8?bolt:`<em>${Game.pip(c)}</em>`;
function card(c,cls='',attrs=''){
  const [r,p]=[Game.name(c).slice(0,-1),Game.pip(c)];
  return `<button class="card suit${Game.suit(c)} ${cls}" aria-label="${r+p}" ${attrs}><span>${r}<i>${p}</i></span><b>${cardArt(c)}</b><span>${r}<i>${p}</i></span></button>`
}
const scenery=()=>{
  const rnd=Game.random('sky'),cloud=`<path d="M0 50H82C111 50 116 15 91 15C70 15 72 39 88 37C97 36 94 28 90 29M76 19C68 7 51 11 50 26Q28 20 25 38H9M101 18C116 -6 150 -4 160 20Q183 16 188 35H230M109 42H155Q168 40 168 31Q170 22 161 20M176 50H260M40 59H130"/>`;
  return `<svg viewBox="0 0 1400 840" preserveAspectRatio="xMidYMid slice" class="scenery" aria-hidden="true">
  <defs><radialGradient id="glow"><stop stop-color="#f69c73" stop-opacity=".35"/><stop offset="1" stop-color="#e04e58" stop-opacity="0"/></radialGradient>
  <linearGradient id="silk"><stop stop-color="#a42c44"/><stop offset=".48" stop-color="#ff8462"/><stop offset="1" stop-color="#992947"/></linearGradient>
  <g id="lantern">
  <circle r="126" fill="url(#glow)"/><path d="M0 -300V95" stroke="#e3a35d" stroke-width="2"/>
  <ellipse rx="42" ry="48" fill="url(#silk)"/>
  <g stroke="#ffc974" fill="none"><ellipse rx="28" ry="48"/><ellipse rx="11" ry="48"/><path d="M-25 -39Q0 -34 25 -39M-25 39Q0 34 25 39"/></g>
  <path d="M-20 -44h40v-8h-40ZM-20 44h40v8h-40Z" fill="#e8ad59" stroke="#63273b" stroke-width="2"/><path d="M0 60l7 8-7 8-7-8z" fill="#ffbd6c"/>
  <path fill="#d24c4d" d="M-5 82h10l3 37H-8Z"/><path d="M-5 88h10" stroke="#ffc974" stroke-width="3"/></g>
  <g id="mist" fill="none" stroke="#edc792" stroke-width="2" stroke-linecap="round">${cloud}</g>
  <g id="edge"><use href="#lantern" transform="translate(140 166) scale(.86)"/><use href="#lantern" transform="translate(53 87) scale(.49)"/>
  <g opacity=".34"><use href="#mist" transform="translate(-42 232) scale(1.2)"/><use href="#mist" transform="translate(187 76) scale(.75)"/><use href="#mist" transform="translate(304 112) scale(.35)"/></g>
  <path d="M0 505Q58 466 105 541Q178 512 199 609Q289 570 313 673Q390 610 423 690L604 840H0" fill="#222043"/>
  <path d="M0 544Q82 527 120 614Q183 590 220 669Q290 662 303 710L500 840H0" fill="#171832"/>
  <use href="#mist" transform="translate(-99 580) scale(1.9)" opacity=".3"/>
  <use href="#mist" transform="translate(16 673) scale(.83)" opacity=".3"/></g></defs>
  ${Array.from({length:152},()=>{let x=rnd()*1400,y=rnd()*840,r=rnd()*1.7+.4;return rnd()>.83?`<path fill="#ffe3a9" opacity=".65" transform="translate(${x} ${y}) scale(${r*.6})" d="M0 -7Q0 0 5 0Q0 0 0 7Q0 0 -5 0Q0 0 0 -7"/>`:`<circle cx="${x}" cy="${y}" r="${r}" fill="#ffdfae" opacity="${rnd()*.36+.12}"/>`}).join('')}
  <use href="#edge"/><use href="#edge" transform="translate(1400 0) scale(-1 1)"/>
  </svg>`;
};

// Keep the portrait's own ears, nose and markings during a reaction.
function reactionFace(id,mood){
  const happy=mood==='laugh', ink=id===2?'#fff4d6':'#37203b';
  const eyes=[32,68].map(x=>`
    <g transform="translate(${x} ${id===3?57:52})">
      <ellipse cy="11" rx="9" ry="5" stroke="none" fill="#ff7483" opacity=".72"/>
      ${happy?'':`<path class="tear" d="M0 2C-2 7-11 17 0 19C11 17 2 7 0 2Z" fill="#58cbff" stroke="#d8fcff" stroke-width="2"/>`}
      <path d="${happy?'M-7 3Q0-10 7 3':'M-7 -2Q0 6 7 -2'}" stroke="${ink}" stroke-width="5" fill="none"/>
    </g>`).join('');
  const mouth=happy?
    '<path d="M39 73Q50 76 61 73Q51 96 39 73" fill="#581831"/><path d="M46 80Q50 77 54 80Q50 86 46 80" stroke="none" fill="#ff8490"/>':
    '<path d="M41 81Q50 69 59 81" fill="none" stroke-width="4"/>';
  const glints=happy?`<g class="glints" fill="#fff4a1" stroke="#ffbd37">
    <path d="M9 34l4 10 8 3-8 3-4 10-3-10-8-3 8-3Z"/>
    <path d="M91 27l4 10 8 3-8 3-4 10-3-10-8-3 8-3Z"/></g>`:'';
  return eyes+mouth+glints;
}
