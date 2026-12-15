const icons=[
'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
'M8 3h8M10 3v6L3.5 19q-1 2 1 2h15q2 0 1-2L14 9V3M7 14q3-2 6 0t5 0',
'M4 21h16M6 18h7a6 6 0 0 0 1-12M8 2l6 3-4 8-6-3zM6 12l-1 2M3 16h7',
'M4 5h16v16H4zM8 3v4m8-4v4M4 10h16M9 15l2 2 4-4',
'M21 21l-5-5M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0',
'M4 17h16l-2-4V9a6 6 0 0 0-12 0v4zM10 20q2 3 4 0M12 2v1',
'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
'M12 4v16M4 12h16','M6 6l12 12M6 18 18 6','M9 5l7 7-7 7',
'M12 3a9 9 0 1 0 .01 0M12 7v6l4 2',
'M12 22S4 14 4 10a8 8 0 1 1 16 0c0 4-8 12-8 12M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0']
function ic(n,s=19){return '<svg width="'+s+'" height="'+s+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"><path d="'+icons[n]+'"/></svg>'}
function art(i){
let colors=[['#99deff','#488aff','#1748d8'],['#8cf3e5','#30c8be','#048891'],['#ffdb76','#ffac25','#ed7b07'],['#ffaaa2','#ff6462','#df353e']][i],g='url(#g'+i+')',w='url(#w'+i+')'
return `<svg class="art" viewBox="0 0 120 108"><defs><linearGradient id="g${i}" x2=".85" y2="1">${colors.map((c,k)=>'<stop offset="'+k/2+'" stop-color="'+c+'"/>').join('')}</linearGradient><linearGradient id="w${i}" x2="1" y2=".45"><stop stop-color="${colors[0]}"/><stop offset=".35" stop-color="white"/><stop offset=".85" stop-color="${colors[0]}"/><stop offset="1" stop-color="${colors[1]}"/></linearGradient></defs>
<ellipse cx="64" cy="94" rx="39" ry="5" fill="${colors[1]}" opacity=".18" style="filter:blur(3px)"/><g fill="${g}">${[
`<g transform="rotate(12 60 55)"><path d="M42 14h31v6h-4v24l26 37q5 11-8 13H26Q14 92 20 81l26-37V20h-4Z" fill="${w}" stroke="#9dcaff"/><rect x="39" y="10" width="37" height="10" rx="5" fill="${w}"/><path d="M38 62Q49 57 60 61T79 62L93 83Q96 90 86 91H29Q19 91 24 82Z"/><path d="M52 25v20L29 82" stroke="white" stroke-width="5" opacity=".55" fill="none" stroke-linecap="round"/><path d="M66 36h-7m7 9h-5m10 9h-9m15 14h-9m15 10h-7" stroke="white" stroke-width="2"/><g fill="white" opacity=".7"><circle cx="48" cy="76" r="4"/><circle cx="57" cy="68" r="2"/></g></g><circle cx="94" cy="32" r="5"/><circle cx="99" cy="46" r="2.5"/><circle cx="26" cy="38" r="3" opacity=".6"/>`,
`<path d="M66 30C102 39 96 84 60 84H43" stroke="${g}" stroke-width="15" fill="none"/><g transform="rotate(32 54 36)"><rect x="47" y="4" width="14" height="59" rx="3" fill="#366687"/><rect x="42" y="13" width="24" height="38" rx="5"/><rect x="43" y="47" width="22" height="8" rx="3" fill="${w}"/><rect x="44" y="3" width="20" height="7" rx="3" /></g><circle cx="70" cy="36" r="12" fill="${w}"/><circle cx="70" cy="36" r="7"/><rect x="22" y="63" width="45" height="7" rx="3" fill="#316681"/><rect x="37" y="70" width="16" height="18" rx="3"/><rect x="23" y="84" width="73" height="12" rx="6"/><path d="M29 86h60" stroke="white" opacity=".6"/>`,
`<g transform="rotate(12 60 53)"><rect x="52" y="8" width="16" height="17" rx="4"/><rect x="47" y="5" width="26" height="9" rx="4"/><circle cx="62" cy="58" r="39"/><circle cx="59" cy="56" r="38" stroke="#ffd676" stroke-width="2"/><circle cx="58" cy="56" r="30" fill="#fffaf0"/><path d="M58 36v21l15 8" stroke="#fa9615" stroke-width="5" stroke-linecap="round" fill="none"/><circle cx="58" cy="56" r="4"/></g>`,
`<g transform="rotate(10 60 53)"><rect x="22" y="21" width="78" height="70" rx="12"/><rect x="19" y="19" width="78" height="69" rx="11" fill="#fff6f4" stroke="#ffb3a8"/><path d="M19 42V30q0-11 12-11h54q12 0 12 11v12Z"/><path d="M37 14v14m41-14v14" stroke="#b33744" stroke-width="7" stroke-linecap="round"/><path d="M37 13v13m41-13v13" stroke="#ffd6d1" stroke-width="5" stroke-linecap="round"/><path d="M32 54h48M32 66h30M32 78h22" stroke="#ffbdb5" stroke-width="6" stroke-dasharray="8 6"/></g><circle cx="84" cy="76" r="21"/><path d="M84 65v12m0 8v.1" stroke="white" stroke-linecap="round" stroke-width="5"/>`][i]}</g></svg>`}
function bottle(k){
let c=['#2a69da','#0caba2','#d96c18','#7451ce','#dd4343'][k%5],b=k%3===0?'#844019':'#d8e5f0'
return `<svg width="42" height="46" viewBox="0 0 42 46"><ellipse cx="21" cy="42" rx="13" ry="2" fill="#dce3ec"/><path fill="${b}" d="M14 10h14v3q5 2 5 6v20q0 3-4 3H13q-4 0-4-3V19q0-4 5-6Z"/><rect x="12" y="4" width="18" height="8" rx="2" fill="${c}"/><path d="M29 15v25" stroke="#000" opacity=".1" stroke-width="5"/><path d="M15 6v5m-2 7v21" stroke="white" opacity=".32" stroke-width="3"/><path d="M9 20h23v17H9z" fill="white"/><path d="M9 20h23v4H9zM9 34h23v2H9z" fill="${c}"/><path d="M13 27h13m-13 3h9" stroke="#768291" stroke-width="1.4"/></svg>`}
