// The human end. Each scene has a before and an after; the class "ok" on the holder turns it.
const wrap=(id,s)=>`<svg class="sc ${id}" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${s}</svg>`
export const scenes={
weather:wrap('weather',`
<rect width="400" height="300" fill="#f4b63f"/><rect y="246" width="400" height="54" fill="#b5502c"/><rect y="240" width="400" height="7" fill="#fbe2a6"/>
<g><rect x="52" y="44" width="112" height="202" fill="#fbe2a6"/><rect x="60" y="52" width="96" height="194" fill="#8ec9ea"/>
<circle cx="126" cy="92" r="13" fill="#fff6d8"/><path d="M60 196q30-22 56-12t40-6v68H60z" fill="#e9f1ee"/><path d="M60 214q40-14 96 2v30H60z" fill="#7fa06a"/>
<path d="M88 204v-62m0 26l-14-16m14 6l13-15m-13 34l16-13" stroke="#5a3324" stroke-width="4" stroke-linecap="round" fill="none"/></g>
<g class="door"><rect x="60" y="52" width="96" height="194" fill="#2c6f73"/><rect x="74" y="68" width="68" height="62" rx="3" fill="#a9d9ee"/><path d="M108 68v62M74 99h68" stroke="#2c6f73" stroke-width="5"/><rect x="74" y="146" width="68" height="82" rx="3" fill="#25595d"/><circle cx="146" cy="152" r="5" fill="#fbe2a6"/></g>
<path class="ray" d="M60 246h96l70 54H40z" fill="#ffe9a8"/>
<rect x="296" y="86" width="74" height="9" rx="4" fill="#7a3a20"/><path d="M332 95v9" stroke="#7a3a20" stroke-width="5"/>
<path class="hung" d="M332 100c-12 2-20 10-22 22l-8 72q30 12 61 0l-9-72c-2-12-10-20-22-22z" fill="#d8321c"/>
<rect x="288" y="222" width="86" height="24" rx="4" fill="#7a3a20"/>
<g class="who"><path d="M214 176l-5 74h15l9-62 8 62h15l-3-74z" fill="#28324f"/><path d="M200 250h26v-7q-14-3-26 7zM234 250h26l-2-7q-14-3-24 7z" fill="#2a0a08"/>
<path d="M233 98c-20 0-28 14-28 32v52h55v-50c0-20-8-34-27-34z" fill="#f7f3ea"/><path class="arms" d="M210 132q12 18 40 12" stroke="#d99a72" stroke-width="12" stroke-linecap="round" fill="none"/>
<g class="worn"><path d="M233 94c-23 0-33 14-34 34l-6 82q38 13 77 0l-5-82c-2-20-10-34-32-34z" fill="#d8321c"/><path d="M231 98l-3 116" stroke="#a51f10" stroke-width="3"/><path d="M212 122q-10 26-24 42" stroke="#b9240f" stroke-width="17" stroke-linecap="round" fill="none"/><circle cx="184" cy="169" r="7" fill="#d99a72"/><path d="M214 96q18 12 36 0l2 11q-20 11-40 0z" fill="#ffd257"/></g>
<path d="M226 82h14v18h-14z" fill="#c98660"/><circle cx="230" cy="70" r="18" fill="#d99a72"/><path d="M214 64q0-20 21-20 20 1 18 24-2 14-9 17l-3-17q-14 2-27-4z" fill="#3a1a12"/></g>`),
buildings:wrap('buildings',`
<rect width="400" height="300" fill="#8ec9ea"/><circle cx="60" cy="62" r="20" fill="#fff6d8"/><path d="M150 58q8-16 24-10 14-14 26 4 16 0 14 12h-68z" fill="#e9f1ee"/>
<path d="M0 252h400v48H0z" fill="#c9995c"/><path d="M0 252h400v7H0z" fill="#fbe2a6"/>
<path d="M330 112h70v140h-70z" fill="#a51f10"/><path d="M196 112h70v140h-70z" fill="#d8321c"/><path d="M188 112l16-34h70v34zM322 78h78v34h-78z" fill="#28324f"/>
<path d="M262 96h74v156h-74z" fill="#e85a35"/><path d="M256 92h86v8h-86z" fill="#fff1dc"/><path d="M264 92q2-40 35-48 33 8 35 48z" fill="#2f5d62"/><path d="M299 46V24" stroke="#2a0a08" stroke-width="4" stroke-linecap="round"/><circle cx="299" cy="24" r="4" fill="#f4b63f"/>
<path d="M190 176h210M190 112h72M336 112h64" stroke="#fff1dc" stroke-width="5"/>
<g fill="#5a1a12"><rect x="206" y="126" width="17" height="25"/><rect x="206" y="192" width="17" height="25"/><rect x="236" y="126" width="17" height="25"/><rect x="236" y="192" width="17" height="25"/><rect x="352" y="126" width="17" height="25"/><rect x="352" y="192" width="17" height="25"/><rect x="378" y="126" width="17" height="25"/><rect x="378" y="192" width="17" height="25"/><rect x="272" y="118" width="18" height="30"/><rect x="308" y="118" width="18" height="30"/></g><g class="glow" fill="#ffe28a"><rect x="206" y="126" width="17" height="25"/><rect x="206" y="192" width="17" height="25"/><rect x="236" y="126" width="17" height="25"/><rect x="236" y="192" width="17" height="25"/><rect x="352" y="126" width="17" height="25"/><rect x="352" y="192" width="17" height="25"/><rect x="378" y="126" width="17" height="25"/><rect x="378" y="192" width="17" height="25"/><rect x="272" y="118" width="18" height="30"/><rect x="308" y="118" width="18" height="30"/></g>
<path d="M283 252v-44q16-18 32 0v44z" fill="#2a0a08"/>
<g class="pop s3"><rect x="272" y="180" width="54" height="23" rx="3" fill="#fff6d8"/><text x="299" y="197.5" text-anchor="middle" font-family="Tanker,Impact,sans-serif" font-size="19" fill="#2a0a08">1908</text></g>
<g class="who"><path d="M92 190l-6 84h16l8-66 11 66h16l-6-84z" fill="#28324f"/><path d="M83 276h27v-7q-14-3-27 7zM120 276h27l-3-7q-14-3-24 7z" fill="#2a0a08"/>
<path d="M110 114c-20 0-29 14-30 33l-2 52h62l-2-52c-1-20-9-33-28-33z" fill="#ffd257"/><path d="M124 140q14 20 30 0" stroke="#eebb35" stroke-width="15" stroke-linecap="round" fill="none"/><circle cx="156" cy="134" r="7" fill="#925a3f"/><rect x="152" y="112" width="13" height="23" rx="3" fill="#2a0a08" style="transform:rotate(14deg);transform-origin:50% 50%"/>
<path d="M104 98h15v18h-15z" fill="#7c4a33"/><g style="transform:rotate(-20deg);transform-origin:50% 50%"><circle cx="113" cy="86" r="18" fill="#925a3f"/><path d="M96 92q-8-28 17-27 14 0 18 11-14 4-20 6-2 12-6 21-7-3-9-11z" fill="#1d0f0c"/><circle cx="96" cy="68" r="9" fill="#1d0f0c"/></g></g>`),
companies:wrap('companies',`
<rect width="400" height="300" fill="#f4b63f"/><path d="M0 0h400L0 230z" fill="#f7c257"/>
<rect x="286" y="36" width="82" height="94" fill="#fff1dc"/><rect x="293" y="43" width="68" height="80" fill="#8ec9ea"/><path d="M327 43v80M293 82h68" stroke="#fff1dc" stroke-width="5"/>
<path d="M56 226V96" stroke="#7a3a20" stroke-width="5"/><path d="M56 150q-34-8-34-40 32 4 34 40zM56 128q30-6 34-38-32 4-34 38zM56 104q-20-14-14-40 20 14 14 40z" fill="#5f8a48"/><path d="M36 190h40l-5 38H41z" fill="#d8321c"/>
<g class="who"><path d="M186 106c-38 2-56 26-60 64l-6 58h136l-8-60c-5-38-24-62-62-62z" fill="#2f5d62"/><path d="M175 84h22v28q-11 9-22 0z" fill="#a9684a"/>
<path d="M158 70q-10 44 6 58 6-10 8-28h30q2 18 8 28 16-14 6-58z" fill="#2a0a08"/><circle cx="186" cy="68" r="25" fill="#c98660"/><path d="M159 72q-6-38 27-38 34 0 28 38-8-8-12-20-18 12-43 20z" fill="#2a0a08"/>
<path d="M173 73h8m11 0h8" stroke="#2a0a08" stroke-width="3" stroke-linecap="round"/><path class="gone" d="M171 67l10-4m11 0l10 4M180 86q6-4 12 0" stroke="#5a2a1a" stroke-width="2.6" stroke-linecap="round" fill="none"/><path class="glow" d="M177 83q9 8 18 0" stroke="#5a2a1a" stroke-width="2.6" stroke-linecap="round" fill="none"/></g>
<rect y="224" width="400" height="76" fill="#b5502c"/><rect y="224" width="400" height="7" fill="#d98a4c"/>
<path d="M134 158q-20 34 10 48M240 158q20 32-6 48" stroke="#25595d" stroke-width="22" stroke-linecap="round" fill="none"/>
<g style="transform:rotate(-3deg);transform-origin:50% 50%"><path d="M140 142h94v104h-94z" fill="#fff"/><path d="M152 170h38M152 199h68m-68 12h54m-54 12h62" stroke="#9aa5a5" stroke-width="4"/><path d="M151 153h52" stroke="#2a0a08" stroke-width="6"/><g class="glow"><path d="M152 185h50" stroke="#5f8a48" stroke-width="7"/><path d="M210 178l6 7 11-14" stroke="#5f8a48" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g></g>
<circle cx="142" cy="208" r="11" fill="#c98660"/><circle cx="234" cy="204" r="11" fill="#c98660"/>
${[0,1,2].map(i=>`<g class="pop s${i+1}"><path d="M${284+i*33} 268v-54q0-9 7-14v-22h12v22q7 5 7 14v54q-13 5-26 0z" fill="#3f7a3f"/><rect x="${290+i*33}" y="172" width="14" height="8" rx="2" fill="#f4b63f"/><path d="M${284+i*33} 224h26v24h-26z" fill="#fff6d8"/><path d="M${289+i*33} 212v-4" stroke="#8fc58a" stroke-width="3.5" stroke-linecap="round"/></g>`).join('')}`),
land:wrap('land',`
<rect width="400" height="300" fill="#fbe2a6"/><path d="M0 176h400v124H0z" fill="#d9b77d"/><path d="M0 252h400v48H0z" fill="#b98d54"/>
<g class="near2"><path d="M112 74h74v112h-74z" fill="#8ec9ea"/><path d="M106 74l14-26h58l14 26z" fill="#28324f"/><path d="M302 62h98v124h-98z" fill="#86ad62"/><path d="M296 62l14-26h90v26z" fill="#28324f"/><path d="M0 92h106v94H0z" fill="#e8c27a"/><path d="M0 68h100l12 24H0z" fill="#b5502c"/>
<g fill="#28324f" opacity=".55">${[124,154,314,346,378].map(x=>[88,122].map(y=>`<rect x="${x}" y="${y}" width="17" height="22"/>`).join('')).join('')}${[14,46,78].map(x=>`<rect x="${x}" y="110" width="17" height="24"/>`).join('')}</g></g>
<path d="M192 186h110l32 58H168z" fill="#e6c78f"/><path class="glow" d="M192 186h110l32 58H168z" fill="#ffb27a"/>
<path d="M196 52h102v146H196z" fill="#e85a35"/><path d="M190 52l16-30h82l16 30z" fill="#a51f10"/><path d="M190 50h114v7H190z" fill="#fff1dc"/><g fill="#fff6d8">${[208,238,268].map(x=>[70,108].map(y=>`<rect x="${x}" y="${y}" width="18" height="24"/>`).join('')).join('')}<rect x="208" y="150" width="18" height="24"/><rect x="268" y="150" width="18" height="24"/></g><path d="M237 198v-46h20v46z" fill="#2a0a08"/>
<path class="trace" pathLength="1" d="M168 244L192 199M302 199l32 45H168" fill="none" stroke="#d8321c" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>
<g class="pop s4"><path d="M318 244v-46" stroke="#2a0a08" stroke-width="4"/><rect x="292" y="176" width="56" height="26" rx="4" fill="#fff"/><text x="320" y="196" text-anchor="middle" font-family="Tanker,Impact,sans-serif" font-size="21" fill="#2a0a08">1438</text></g>
<g class="who"><path d="M58 194l-7 82h16l10-64 9 64h16l-4-82z" fill="#2f5d62"/><path d="M48 278h27v-6q-14-3-27 6zM84 278h27l-2-6q-14-3-25 6z" fill="#2a0a08"/><path d="M78 116c-20 0-29 14-29 33v52h58v-50c0-21-9-35-29-35z" fill="#d8321c"/><path d="M50 160h57v9H50zM62 120h7v81h-7zM88 120h7v81h-7z" fill="#ffd257"/>
<path d="M71 100h15v18H71z" fill="#c98660"/><circle cx="80" cy="88" r="18" fill="#e0a882"/><path d="M60 84q1-23 21-23t21 21l10 4H62z" fill="#ffd257"/></g>
<path d="M136 170l-20 108M136 170l4 108M136 170l24 104" stroke="#7a3a20" stroke-width="5" stroke-linecap="round"/><rect x="120" y="146" width="34" height="21" rx="4" fill="#28324f"/><circle cx="156" cy="156" r="6" fill="#8ec9ea"/><path d="M94 134q14 26 32 24" stroke="#b9240f" stroke-width="14" stroke-linecap="round" fill="none"/><circle cx="127" cy="158" r="7" fill="#e0a882"/>`),
soil:wrap('soil',`
<rect width="400" height="300" fill="#9fd4ee"/><path d="M262 82h138v114H262z" fill="#e85a35"/><path d="M254 82l18-34h128v34z" fill="#28324f"/><g fill="#fff6d8">${[284,322,360].map(x=>[98,138].map(y=>`<rect x="${x}" y="${y}" width="20" height="26"/>`).join('')).join('')}</g>
<path d="M0 194q80-10 200-4t200-2v26H0z" fill="#86ad62"/><path d="M0 206h400v94H0z" fill="#7a3a20"/><path d="M0 206q50 8 100 0t100 0 100 0 100 0v14H0z" fill="#5a2a1a"/><path d="M0 262q60-12 130-2t140-2 130 4v38H0z" fill="#9b5a2e"/>
<g fill="#c9995c"><ellipse cx="52" cy="244" rx="11" ry="7"/><ellipse cx="286" cy="242" rx="13" ry="8"/><ellipse cx="350" cy="272" rx="10" ry="6"/><ellipse cx="118" cy="280" rx="12" ry="7"/><ellipse cx="226" cy="276" rx="9" ry="6"/></g><path d="M320 236q8-9 15 0t15 0" stroke="#e58d70" stroke-width="6" stroke-linecap="round" fill="none"/>
<g class="who" transform="translate(9 22) scale(.88)"><path d="M92 120v84" stroke="#c9995c" stroke-width="7" stroke-linecap="round"/><path d="M80 116h24" stroke="#2a0a08" stroke-width="8" stroke-linecap="round"/><path d="M78 184h28v26q-3 16-14 22-11-6-14-22z" fill="#9aa5a5"/><path d="M140 134l-5 46h18l8-34 9 34h17l-4-46z" fill="#28324f"/><path d="M132 166h22v30h-28q0-9 6-10zM168 166h22v20q8 2 9 10h-31z" fill="#d8321c"/>
<path d="M162 56c-20 0-29 14-29 33v53h58V91c0-21-9-35-29-35z" fill="#2f5d62"/><path d="M144 58v40h34V58" fill="none" stroke="#f4b63f" stroke-width="6"/><path d="M142 96h40v44h-40z" fill="#f4b63f"/>
<path d="M143 82q-26 8-44 32" stroke="#25595d" stroke-width="14" stroke-linecap="round" fill="none"/><circle cx="97" cy="117" r="8" fill="#d99a72"/>
<path class="gone" d="M182 82q14 20 4 44" stroke="#25595d" stroke-width="14" stroke-linecap="round" fill="none"/><path class="glow" d="M182 82q8 24 32 14" stroke="#25595d" stroke-width="14" stroke-linecap="round" fill="none"/>
<path d="M155 40h15v18h-15z" fill="#b97a55"/><circle cx="163" cy="32" r="18" fill="#d99a72"/><path d="M146 40q0 14 17 14 18-1 18-17-10 4-17 3-10 0-18-9z" fill="#b5502c"/><path d="M141 26q3-20 23-20 19 0 21 18l6 4z" fill="#28324f"/><g class="pop s2"><path d="M208 50h50v66h-50z" fill="#fff"/><path d="M216 63h30m-31 11h34m-35 10h24" stroke="#9aa5a5" stroke-width="3.6"/><circle cx="246" cy="103" r="8" fill="#d8321c"/><path d="M242 109l-3 12 6-3 5 4 0-13z" fill="#a51f10"/><circle cx="213" cy="97" r="8" fill="#d99a72"/></g></g>`),
plans:wrap('plans',`
<rect width="400" height="300" fill="#9fd4ee"/><circle cx="330" cy="58" r="22" fill="#fff6d8"/><path d="M0 214q90-40 200-18t200-10v114H0z" fill="#86ad62"/><path d="M0 246q200-26 400 0v54H0z" fill="#5f8a48"/>
<path d="M150 254l22-16h190l22 16z" fill="#c9995c"/>
<g class="pegs" stroke="#fff" stroke-width="3" fill="none"><path d="M152 252v-16M172 238v-14M362 238v-14M382 252v-16"/><path d="M152 240L172 226H362L382 240" stroke-dasharray="5 5" stroke-width="2"/></g>
<path class="fourth" d="M184 58h166v-14H184zM184 58v48h166V58" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="8 7"/>
${[0,1,2].map(f=>`<g class="f f${f}"><rect x="184" y="${198-46*f}" width="166" height="46" fill="${['#d8321c','#e85a35','#f4b63f'][f]}"/><rect x="180" y="${196-46*f}" width="174" height="6" fill="#fff1dc"/>${[0,1,2,3].map(k=>f===0&&k===1?'<rect x="232" y="211" width="26" height="33" fill="#2a0a08"/>':`<rect x="${196+38*k}" y="${210-46*f}" width="26" height="21" fill="#fff6d8"/>`).join('')}</g>`).join('')}
<g class="roof"><rect x="180" y="100" width="174" height="7" fill="#fff1dc"/></g>
<g class="who"><path d="M72 196l-7 78h16l10-62 9 62h16l-4-78z" fill="#28324f"/><path d="M62 276h27v-6q-14-3-27 6zM98 276h27l-2-6q-14-3-25 6z" fill="#2a0a08"/>
<path d="M92 116c-20 0-29 14-29 33v54h58v-52c0-21-9-35-29-35z" fill="#ffd257"/>
<path class="arm" d="M106 142q18 18 34 10" stroke="#eebb35" stroke-width="15" stroke-linecap="round" fill="none"/><g class="sheet"><rect x="128" y="120" width="42" height="32" rx="2" fill="#fff"/><path d="M135 144v-14h12v14m4-6h12m-12 6h12" stroke="#d8321c" stroke-width="2.4" fill="none"/></g>
<path d="M86 100h14v18H86z" fill="#7c4a33"/><circle cx="95" cy="88" r="18" fill="#925a3f"/><path d="M76 86q-2-22 20-22 17 1 18 15H92q-2 13-8 22-7-4-8-15z" fill="#1d0f0c"/></g>`),
law:wrap('law',`
<rect width="400" height="300" fill="#2f5d62"/><path d="M0 0h400v300z" fill="#28525a"/><path class="lamp" d="M318 74L236 230h176z" fill="#ffe28a"/>
<g fill="#214349"><rect x="26" y="34" width="112" height="8"/><rect x="26" y="96" width="112" height="8"/></g>
<g>${[['#d8321c',30,34,14],['#f4b63f',46,40,12],['#fff1dc',60,30,15],['#e85a35',78,38,11],['#8ec9ea',92,32,14]].map(([c,x,y,w],i)=>`<rect x="${x}" y="${y-(34-34)-30+(i%2)*4}" width="${w}" height="${64-y+0-(i%2)*4}" fill="${c}"/><rect x="${x+12}" y="${y+18}" width="${w}" height="${96-y-18}" fill="${c}"/>`).join('')}</g>
<g class="who"><path d="M186 104c-40 2-58 26-62 66l-6 60h142l-8-62c-5-40-26-64-66-64z" fill="#8ec9ea"/><path d="M174 104l14 20 16-20z" fill="#fff"/><path d="M178 82h22v26q-11 9-22 0z" fill="#c98660"/>
<g class="head"><circle cx="189" cy="66" r="25" fill="#e0a882"/><path d="M163 68q-4-34 27-34 30 2 26 34-6-13-16-17-18 10-37 17z" fill="#b5502c"/><path d="M176 70h9m9 0h9" stroke="#3a1a12" stroke-width="3" stroke-linecap="round"/><path class="mouth" d="M183 81q6 2 12 0" stroke="#8b3b2a" stroke-width="2.6" stroke-linecap="round" fill="none"/></g></g>
<rect y="222" width="400" height="78" fill="#b5502c"/><rect y="222" width="400" height="7" fill="#d98a4c"/>
<path d="M318 226v-120l-14-30" stroke="#2a0a08" stroke-width="6" fill="none"/><path d="M286 84l22-26 30 22z" fill="#f4b63f"/><rect x="298" y="219" width="42" height="7" rx="3" fill="#2a0a08"/>
${[0,1,2,3,4].map(i=>`<g class="slip s${i}"><rect x="${262+(i%2)*9}" y="${229+i*11}" width="92" height="9" rx="2" fill="${i===4?'#ffd257':'#ff8a5c'}"/><path d="M${272+(i%2)*9} ${233.5+i*11}h${[58,44,66,50,38][i]}" stroke="#2a0a08" stroke-width="2"/></g>`).join('')}
<g><path d="M128 230h124l8 62H112z" fill="#fff"/><path d="M144 244h70m-73 11h92m-94 11h96m-98 11h72" stroke="#9aa5a5" stroke-width="3.4"/></g>
<path d="M248 164q22 40-2 74" stroke="#7bb8db" stroke-width="22" stroke-linecap="round" fill="none"/><path d="M130 164q-22 36-2 72" stroke="#7bb8db" stroke-width="22" stroke-linecap="round" fill="none"/><circle cx="130" cy="240" r="11" fill="#e0a882"/>
<g class="hand"><path d="M226 262l24-40" stroke="#2a0a08" stroke-width="6" stroke-linecap="round"/></g><circle cx="243" cy="241" r="11" fill="#e0a882"/>`)
}
