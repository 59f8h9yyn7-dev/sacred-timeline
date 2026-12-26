'use strict';
/* Sacred Timeline — l'album delle varianti. Script classico: usa le variabili di index.html, arriva con needApp('album').
   Rifatto il 26/12/2026 su richiesta dell'utente («un album di carte collezionabili figo, bello bello bello»):
   una libreria di raccoglitori, uno per universo, sugli scaffali; dentro, pagine ad anelli con nove tasche trasparenti; ogni titolo comincia con la sua carta-titolo.
   AL.U = universi (con le carte numerate da 1), AL.B = raccoglitori ({U, S: serie, Q: tasche}), AL.b = quello aperto, AL.at = pagina (0 = copertina).
   Toccata, una carta si prende in mano (CV: si inclina, si gira, foglio olografico in WebGL) e da lì si apre il suo fascicolo.
   La foto è quella del fascicolo (doc.cardPhotos), niente dati in più. data/loghi.json (tools/loghi.py) dice dove sta il disegno dentro ogni logo. */
const AL = { on: false, el: null, U: [], B: [], b: null, at: 0, pos: new Map(), wh: new Map(), dirty: true, leaf: null, q: '', ph: new Map(), size: '', N: 9, lg: null, top: 0, fan: null, rt: null };
const ALKEY = 'stl-album-v1', ALPG = 'stl-album-segni-v1';

document.head.insertAdjacentHTML('beforeend', `<style>
#al{position:absolute;inset:0;z-index:59;display:flex;flex-direction:column;overflow:hidden;color:#f3f1ec;font-family:var(--font-ui);-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;
  --u:#ff8a3c;--ik2:#b9b6b0;--or:#ff8a3c;--type:"Courier Prime","Courier New",Courier,monospace;background:#0c0d10}
#al[hidden]{display:none}#al [hidden]{display:none}
#al.bk{background:radial-gradient(120% 60% at 50% 0,color-mix(in srgb,var(--u) 26%,#17181d),#0a0b0e 72%)}
.al-top{flex:none;display:flex;align-items:center;gap:10px;padding:max(8px,env(safe-area-inset-top,0px)) 12px 6px}
.al-top>div{flex:1;min-width:0}.al-top b{display:block;font:800 22px/1 var(--font-display);letter-spacing:.02em;text-transform:uppercase;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.al-top small{display:block;margin-top:3px;font:600 13px/1.1 var(--font-ui);color:var(--ik2);font-variant-numeric:tabular-nums;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.al-b{height:44px;min-width:44px;padding:0 18px;display:inline-flex;align-items:center;justify-content:center;gap:8px;border-radius:12px;border:1px solid rgba(255,255,255,.2);background:#1c1e24;color:inherit;font:600 15px/1 var(--font-ui);white-space:nowrap}
.al-b.r{flex:none;padding:0;width:44px}.al-b.p{background:var(--or);border-color:var(--or);color:#241002}.al-b:disabled{opacity:.32}
#cv .al-b:not(.r){padding:0 14px}#al:focus,#cv:focus{outline:none}#al :focus-visible{outline:3px solid #ffb469;outline-offset:2px}
.al-lg{position:relative;display:block;overflow:hidden;margin:auto;mix-blend-mode:screen}.al-lg img{position:absolute;max-width:none;height:auto;display:block}
/* ---- la libreria ---- */
.al-li{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;padding-bottom:calc(28px + env(safe-area-inset-bottom,0px))}
.al-he{position:relative;padding:10px 16px 20px;text-align:center;background:radial-gradient(70% 70% at 50% 42%,rgba(255,138,60,.34),transparent)}
.al-fan{position:relative;height:250px;--iw:154px;--ih:215px}
.al-fan .ca{position:absolute;left:calc(50% - var(--iw)/2);top:14px;transform-origin:50% 130%}
.al-fan .ca:nth-child(1){transform:rotate(-14deg)}.al-fan .ca:nth-child(2){transform:rotate(14deg)}.al-fan .ca:nth-child(3){transform:translateY(-6px)}
.al-he p{margin:8px 0 14px;font:600 16px/1.3 var(--font-ui)}
.al-rr{display:flex;justify-content:center;gap:6px;margin:0 0 16px;padding:0}.al-rr li{flex:1;max-width:74px;list-style:none;font:600 13px/1.25 var(--font-ui);color:var(--ik2);font-variant-numeric:tabular-nums}
.al-rr b{display:block;color:var(--rc);font:800 25px/1 var(--font-display)}.al-rr svg{display:block;height:11px;margin:0 auto 5px;fill:var(--rc)}
.al-fi{position:sticky;top:0;z-index:4;padding:10px 14px 8px;background:#0c0d10}
.al-fi input{height:46px;width:100%;padding:0 16px;border-radius:12px;border:1px solid rgba(255,255,255,.22);background:#17181d;color:#f3f1ec;font:500 16px/1 var(--font-ui);-webkit-user-select:text;user-select:text}.al-fi input::placeholder{color:var(--ik2)}
.al-fi div{display:flex;gap:8px;overflow:auto;margin:8px -14px 0;padding:0 14px;scrollbar-width:none}.al-fi div::-webkit-scrollbar{display:none}
.al-fi button{flex:none;height:38px;padding:0 14px;border-radius:10px;border:0;background:#1f2128;color:#f3f1ec;font:600 14px/1 var(--font-ui)}
.al-li h3{margin:22px 16px 14px;font:800 26px/1 var(--font-display);text-transform:uppercase;letter-spacing:.01em}
.al-rw{position:relative;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:0 14px;padding:0 18px;margin-bottom:12px;content-visibility:auto;contain-intrinsic-size:auto 206px}
.al-rw::before{content:"";position:absolute;left:6px;right:6px;bottom:30px;height:12px;border-radius:2px;background:linear-gradient(180deg,#6a6f7c,#2c2f38 30%,#191b21);box-shadow:0 14px 18px -4px #000,0 -1px 0 rgba(255,255,255,.35)}
.al-rw::after{content:"";position:absolute;z-index:-1;left:6px;right:6px;top:-6px;bottom:42px;background:linear-gradient(180deg,transparent,rgba(255,255,255,.07))}
.al-bi{position:relative;display:block;padding:0;border:0;background:none;color:inherit;text-align:center;min-width:0;-webkit-tap-highlight-color:transparent}
.al-bi>em{display:block;position:relative;height:42px;padding-top:19px;font:600 13px/1.2 var(--font-ui);font-style:normal;font-variant-numeric:tabular-nums;color:var(--ik2);white-space:nowrap}
/* copertina: pelle nel colore dell'universo, logo stampato a caldo, angoli di metallo */
.al-co{position:relative;display:flex;flex-direction:column;align-items:center;overflow:hidden;color:#fff;border-radius:.3em 1em 1em .3em;font-size:calc(var(--bw,107px)*.07);
  background:linear-gradient(90deg,rgba(0,0,0,.6) 0,rgba(0,0,0,.1) 5%,rgba(255,255,255,.2) 8%,rgba(0,0,0,.38) 10.5%,rgba(0,0,0,.04) 14%,transparent 60%,rgba(0,0,0,.25)),radial-gradient(90% 60% at 60% 18%,rgba(255,255,255,.2),transparent),repeating-radial-gradient(circle at 20% 30%,rgba(0,0,0,.09) 0 1px,transparent 1px 3px),color-mix(in srgb,var(--u) 42%,#121318);
  box-shadow:inset -2px -2px 3px rgba(0,0,0,.5),inset 0 1px 1px rgba(255,255,255,.35)}
.al-bi .al-co{width:100%;aspect-ratio:.74;box-shadow:inset -2px -2px 3px rgba(0,0,0,.5),inset 0 1px 1px rgba(255,255,255,.35),4px 0 0 -1px #d9d4c8,5px 0 0 -1px #000,0 8px 12px rgba(0,0,0,.6)}
.al-co::before{content:"";position:absolute;inset:.75em .75em .75em 2.1em;border:.1em dashed rgba(255,255,255,.34);border-radius:.4em .7em .7em .4em}
.al-co::after{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(225deg,#f7e8bd 0,#b08a3e 1.7em,transparent 1.75em) top right/2.6em 2.6em no-repeat,linear-gradient(315deg,#8d6a2b 0,#e5c987 1.7em,transparent 1.75em) bottom right/2.6em 2.6em no-repeat}
.al-co .lo{flex:1;min-height:0;width:100%;display:grid;place-items:center;padding:1.7em 1.3em 0 2.6em}
.al-co .no{flex:none;padding:0 .8em 1.35em 2.1em;max-width:100%;font:800 2.9em/.95 var(--font-display);text-shadow:0 .04em 0 rgba(0,0,0,.6),0 -.02em 0 rgba(255,255,255,.4);overflow:hidden;text-overflow:ellipsis;font-size:calc(1em*var(--k,2.9));padding:0 calc(.9em/var(--k,2.9)) calc(1.6em/var(--k,2.9)) calc(2.3em/var(--k,2.9))}
/* ---- il raccoglitore aperto ---- */
.al-rm{flex:1;min-height:0;display:grid;place-items:center;position:relative;z-index:1}
.al-bk{position:relative;width:var(--bw);height:var(--bh);perspective:1700px;touch-action:pan-y}
.al-bd{position:absolute;inset:-7px -5px -7px -3px;border-radius:5px 16px 16px 5px;background:linear-gradient(90deg,rgba(0,0,0,.6),transparent 10%),color-mix(in srgb,var(--u) 46%,#121318);box-shadow:0 18px 40px rgba(0,0,0,.7),inset 0 1px 0 rgba(255,255,255,.28)}
.al-bd::after{content:"";position:absolute;inset:7px 1px 7px auto;width:7px;background:repeating-linear-gradient(90deg,#3b3e47 0 1px,#0d0e12 1px 2px);border-radius:0 6px 6px 0}
.al-rg{position:absolute;z-index:6;left:-9px;top:0;bottom:0;width:36px;pointer-events:none}
.al-rg i{position:absolute;left:0;width:34px;height:11px;margin-top:-5px;border-radius:6px;background:linear-gradient(180deg,#5c6069,#f8f9fb 28%,#a7acb6 48%,#474b54 78%,#8a8f99);box-shadow:0 3px 4px rgba(0,0,0,.65)}
.al-pg{position:absolute;inset:0;transform-origin:0 50%;transform-style:preserve-3d;-webkit-transform-style:preserve-3d}
.al-f{position:absolute;inset:0;overflow:hidden;border-radius:3px 10px 10px 3px;backface-visibility:hidden;-webkit-backface-visibility:hidden;
  background:linear-gradient(90deg,rgba(0,0,0,.6),transparent 34px),repeating-linear-gradient(45deg,rgba(255,255,255,.018) 0 1px,transparent 1px 3px),linear-gradient(160deg,color-mix(in srgb,var(--u) 15%,#24262d),color-mix(in srgb,var(--u) 7%,#121318))}
.al-f>u{position:absolute;left:17px;width:13px;height:13px;margin-top:-6px;border-radius:50%;background:#050608;box-shadow:inset 0 1px 2px #000,0 1px 0 rgba(255,255,255,.25)}
.al-gr{position:absolute;left:30px;right:9px;top:8px;bottom:8px;display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(3,1fr);gap:5px}
/* nelle tasche le carte sono piccole: scritte in proporzione più grandi */
.al-bk .cf .ug{height:2.9em}.al-bk .cf .ug b{font-size:2.2em}.al-bk .cf .nu{font-size:2.6em;top:.5em;right:.6em}.al-bk .cf .pl{gap:.1em;left:1.2em;right:1.2em}.al-bk .cf .pl i{font-size:2.25em}.al-bk .ca.se .pl b{--ns:2.5em}
.al-pk{position:relative;display:grid;place-items:center;border-radius:7px;background:rgba(0,0,0,.24);box-shadow:inset 0 2px 7px rgba(0,0,0,.55),0 0 0 1px rgba(255,255,255,.1)}
.al-pk::after{content:"";position:absolute;inset:0;border-radius:7px;pointer-events:none;background:linear-gradient(180deg,rgba(255,255,255,.3) 0,rgba(255,255,255,.05) 3px,transparent 9px),linear-gradient(118deg,rgba(255,255,255,.17) 0,rgba(255,255,255,.05) 21%,transparent 21.5%,transparent 66%,rgba(255,255,255,.055) 66.5%,rgba(255,255,255,.02) 83%,transparent 83.5%)}
.al-r{position:absolute;inset:0;border-radius:10px 3px 3px 10px;transform:rotateY(180deg);backface-visibility:hidden;-webkit-backface-visibility:hidden;background:linear-gradient(270deg,#000,transparent 40px),color-mix(in srgb,var(--u) 10%,#191b21)}
.al-om{position:absolute;inset:0;background:#000;opacity:0;pointer-events:none;border-radius:3px 10px 10px 3px}
.al-cv{position:absolute;inset:-7px -5px -7px -3px;backface-visibility:hidden;-webkit-backface-visibility:hidden}
.al-cv .st{flex:none;width:100%;padding:0 1.5em 1.6em 2.7em;text-align:center;font:600 max(14px,.62em)/1.35 var(--font-ui);text-shadow:0 1px 3px rgba(0,0,0,.7)}.al-cv .st b{font-weight:700}
.al-cv .st i{display:block;height:6px;margin:8px auto 0;max-width:200px;border-radius:3px;background:rgba(0,0,0,.45);overflow:hidden}.al-cv .st i::before{content:"";display:block;height:100%;width:var(--w);background:#f3dfa6}
.al-cv .no{padding-bottom:.18em!important;text-align:center}
.al-tb{flex:none;display:flex;gap:8px;overflow:auto;padding:10px 12px max(10px,env(safe-area-inset-bottom,0px));scrollbar-width:none;overscroll-behavior:contain}.al-tb::-webkit-scrollbar{display:none}
.al-tb button{position:relative;flex:none;width:92px;height:46px;display:grid;place-items:center;padding:0 7px;border:0;border-radius:9px;background:#1b1d23;color:#f3f1ec;font:700 12px/1.1 var(--font-ui);opacity:.62;overflow:hidden}
.al-tb button.on{opacity:1;background:color-mix(in srgb,var(--u) 34%,#1b1d23);box-shadow:inset 0 0 0 2px var(--u)}
/* ---- la carta: 25em x 35em ---- */
.ca{position:relative;display:block;width:var(--iw);height:var(--ih);padding:0;border:0;border-radius:1.4em;background:none;color:#fff;font-size:calc(var(--iw)*.04);-webkit-tap-highlight-color:transparent}
.ca>span,.cf{position:absolute;inset:0;overflow:hidden;border-radius:inherit}
.t1{--rc:#d6d0c8;--g:url(#alG1)}.t2{--rc:#e4f1fb;--g:url(#alG2)}.t3{--rc:#8ce9ff;--g:url(#alG3)}.t4{--rc:#ef9bff;--g:url(#alG4)}.t5{--rc:#ffdc74;--g:url(#alG5)}
.ca.ok{box-shadow:0 3px 8px rgba(0,0,0,.65);background:linear-gradient(135deg,color-mix(in srgb,var(--u) 75%,#fff),#25262b 42%,var(--u))}
.ca.ok.t2{background:linear-gradient(130deg,#fff,#7f8a94 22%,#e9f0f5 45%,#69747d 70%,#f4f8fb)}
.ca.ok.t3{background:linear-gradient(130deg,#ff9ad0,#ffe58a 20%,#8effc0 40%,#7cc7ff 60%,#c79bff 80%,#ff9ad0)}
.ca.ok.t4{background:conic-gradient(from 40deg,#6b2cff,#21d4ff,#fff,#ff3fb4,#6b2cff 60%,#21d4ff,#ff3fb4,#6b2cff)}
.ca.ok.t5{background:conic-gradient(from 20deg,#8a5a10,#ffe9a0,#c88a1c,#fff6cf,#a86d12,#ffdc7a,#8a5a10,#fff0b8,#8a5a10)}
.ca.ok>.in{inset:.65em;border-radius:.95em;background:#111}
.ca .in img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.ca .in::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.35),transparent 18%,transparent 58%,rgba(0,0,0,.6) 74%)}
.ca .fo{position:absolute;inset:-60%;pointer-events:none;mix-blend-mode:overlay;opacity:.5;animation:alfo 7s ease-in-out infinite alternate}
.ca.t3 .fo{opacity:.7}.ca.t4 .fo{opacity:.85}.ca.t5 .fo{mix-blend-mode:screen;opacity:.4}
.ca.t1 .fo,.ca.t2 .fo{background:linear-gradient(115deg,transparent 44%,rgba(255,255,255,.55) 50%,transparent 56%)}
.ca.t3 .fo{background:repeating-linear-gradient(115deg,rgba(255,60,150,.55) 0,rgba(255,220,80,.5) 7%,rgba(70,255,170,.5) 13%,rgba(60,150,255,.55) 20%,rgba(255,60,150,.55) 27%)}
.ca.t4 .fo{background:radial-gradient(circle at 30% 40%,rgba(80,230,255,.8),transparent 22%),radial-gradient(circle at 62% 62%,rgba(255,70,190,.8),transparent 24%),radial-gradient(circle at 70% 28%,rgba(140,90,255,.8),transparent 20%),repeating-linear-gradient(60deg,transparent 0 4%,rgba(255,255,255,.18) 5%,transparent 6%)}
.ca.t5 .fo{background:repeating-linear-gradient(115deg,transparent 0 9%,rgba(255,200,70,.75) 14%,rgba(255,250,210,.9) 16%,rgba(255,170,40,.6) 19%,transparent 25%)}
@keyframes alfo{from{transform:translate3d(-17%,-6%,0)}to{transform:translate3d(17%,6%,0)}}
/* la stampa sopra la foto, uguale nella tasca e in mano */
.cf{pointer-events:none;text-align:center}.cf>svg{position:absolute;inset:0;width:100%;height:100%}
.cf .ug{position:absolute;left:1.4em;top:1.4em;height:2.35em;min-width:4.6em;max-width:14em;padding:0 1.5em 0 .9em;display:flex;align-items:center;justify-content:center;font:800 1em/1 var(--font-display);color:#0c0d10;background:var(--u);clip-path:polygon(1em 0,100% 0,calc(100% - 1.2em) 100%,0 100%,0 1em);white-space:nowrap;overflow:hidden}
.cf .ug b{font-size:1.75em;line-height:1}
.cf .nu{position:absolute;right:1.25em;top:.85em;font:800 1.95em/1 var(--font-display);text-shadow:0 1px 4px #000,0 0 2px #000}
.cf .pl{position:absolute;left:1.8em;right:1.8em;top:26.5em;height:6.9em;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.35em}
.cf .pl b{max-width:100%;font:800 var(--ns)/.94 var(--font-display);text-transform:uppercase;letter-spacing:.005em;text-wrap:balance}.cf .pl>*{flex:none}
.cf .pl i{max-width:100%;font:600 1.62em/1.15 var(--font-ui);font-style:normal;color:var(--rc);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ca.no{background:radial-gradient(75% 48% at 50% 40%,color-mix(in srgb,var(--u) 26%,#101116),#101116);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--u) 40%,transparent)}
.ca.no .cf>svg{opacity:.55}.cf .vu{position:absolute;inset:0;bottom:24%;display:grid;place-items:center;font:800 9.5em/1 var(--font-display);color:transparent;-webkit-text-stroke:.012em color-mix(in srgb,var(--u) 85%,#fff)}.cf .vu.l{font-size:7.4em}
.ca.no .ug{opacity:.8}
.ca.se{background:radial-gradient(90% 60% at 50% 36%,color-mix(in srgb,var(--u) 62%,#121318),color-mix(in srgb,var(--u) 20%,#0c0d11));box-shadow:0 3px 8px rgba(0,0,0,.65),inset 0 0 0 .5em color-mix(in srgb,var(--u) 70%,#fff)}
.ca.se .lo{position:absolute;inset:4.6em 1.9em 10.2em;display:grid;place-items:center}
.ca.se .pl b{--ns:2em;line-height:1.05;max-height:2.1em;overflow:hidden}.ca.se .pl i{color:#fff}
.ca.new{animation:alstick .55s cubic-bezier(.2,.9,.3,1.2)}@keyframes alstick{from{transform:scale(1.35) rotate(-7deg);opacity:0}}
.ca.hit{outline:3px solid #fff;outline-offset:2px}
.al-vr{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;padding-bottom:calc(28px + env(safe-area-inset-bottom,0px))}
.al-vr h3{margin:22px 16px 12px;font:800 24px/1 var(--font-display);text-transform:uppercase}.al-vr>.al-no{margin:0 16px 14px;padding:0;font-weight:500;color:var(--ik2)}
.al-rg3{display:grid;align-items:start;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px 12px;padding:0 16px;max-width:700px}
.al-rt{padding:0;border:0;background:none;color:inherit;text-align:center;min-width:0;-webkit-tap-highlight-color:transparent}.al-rt canvas{display:block;width:100%;aspect-ratio:5/7;border-radius:5.5%/3.9%;box-shadow:0 4px 10px rgba(0,0,0,.6)}
.al-rt b{display:block;margin-top:8px;font:700 14px/1.2 var(--font-ui)}.al-rt em{display:block;margin-top:2px;font:500 13px/1.2 var(--font-ui);font-style:normal;color:var(--ik2)}
.al-rh{display:grid;place-items:center;padding:14px 0 0}.al-rh canvas{width:min(46vw,210px);aspect-ratio:5/7;border-radius:5.5%/3.9%;box-shadow:0 10px 26px rgba(0,0,0,.7)}
.al-vr .al-l{content-visibility:auto;contain-intrinsic-size:auto 56px}
.al-go{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}
/* ---- ricerca ---- */
.al-re{padding:0 16px}.al-re h4{margin:18px 0 4px;font:700 15px/1.2 var(--font-ui);color:var(--or)}
.al-l{display:flex;align-items:center;gap:12px;width:100%;min-height:52px;padding:6px 0;border:0;border-bottom:1px solid rgba(255,255,255,.1);background:none;color:inherit;text-align:left}
.al-l::before{content:"";flex:none;width:5px;height:34px;border-radius:2px;background:var(--u)}
.al-l span{flex:1;min-width:0;font:600 15px/1.25 var(--font-ui)}.al-l small{display:block;font-weight:500;font-size:13px;color:var(--ik2)}.al-l em{flex:none;font:600 13px/1 var(--font-ui);font-style:normal;font-variant-numeric:tabular-nums;color:var(--ik2)}
.al-no{padding:18px 0;font:600 15px/1.4 var(--font-ui)}
/* la carta in mano */
#cv{position:absolute;inset:0;z-index:5;display:flex;flex-direction:column;align-items:center;justify-content:space-between;touch-action:none;background:radial-gradient(70% 45% at 50% 44%,color-mix(in srgb,var(--u) 62%,#0b0807),#070504 82%);animation:cfade .2s ease-out}
.cv-t{align-self:stretch;display:flex;align-items:center;justify-content:space-between;padding:max(8px,env(safe-area-inset-top,0px)) 12px 0 16px}
.cv-ra svg{height:14px;fill:var(--rc)}
.cv-ra{display:flex;align-items:center;gap:7px;font:700 16px/1 var(--font-ui);color:var(--rc)}.cv-ra span{display:flex;gap:5px;font-size:19px;padding:0 4px}
.cv-s{flex:1;align-self:stretch;min-height:0;display:grid;place-items:center;perspective:1100px;cursor:grab}
.cv-c{position:relative;width:var(--cw);height:calc(var(--cw)*1.4);will-change:transform;font-size:calc(var(--cw)*.05)}
.cv-f{font-size:calc(var(--cw)*.04)}.cv-f .cf{will-change:transform}
/* un lato solo alla volta, scelto da cvDraw: su iPhone backface-visibility lasciava trasparire il davanti a specchio */
.cv-f,.cv-b{position:absolute;inset:0;border-radius:calc(var(--cw)*.055);overflow:hidden;background:#15100d}.cv-b{visibility:hidden}
.cv-f canvas,.cv-f>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
/* il retro è una tela dipinta una volta (tinta, grana da poster, logo della famiglia: foto dell'utente, 26/12/2026) */
.cv-b canvas{position:absolute;inset:0;width:100%;height:100%}
.cv-b .sh{position:absolute;inset:-40%;background:linear-gradient(115deg,transparent 42%,rgba(255,255,255,.34) 50%,transparent 58%);pointer-events:none}
.cv-fl{position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none;border-radius:inherit}
.cv-a{align-self:stretch;display:grid;gap:10px;justify-items:center;padding:0 12px max(14px,env(safe-area-inset-bottom,0px))}
.cv-a p{margin:0;min-height:40px;max-width:36ch;text-align:center;white-space:pre-line;font:500 14px/20px var(--font-ui);color:#d3c1ab}.cv-a>div{display:flex;gap:8px;align-items:center;justify-content:center}
@media (prefers-reduced-motion:reduce){.ca .fo,.ca.new{animation:none}}
</style>`);

/* ---- universi, poi raccoglitori: uno per universo; quelli con quattro carte o meno stanno insieme in uno per scaffale ---- */
const AL_SC = [['film', 'Cinema e serie'], ['wi', 'What If…?'], ['anim', 'Animazione'], ['gioco', 'Videogiochi'], ['oltre', 'Oltre le linee']], AL_MIN = 4;
const AL_NM = { TVA: 'Time Variance Authority', VUOTO: 'Il Vuoto', LOGAN: 'Varianti di Logan', CORPS: 'Deadpool Corps', KANG: 'Consiglio dei Kang', Q: 'Regno Quantico', '∞': 'Multiverso e Quinta parete', '?': 'Origine ignota', '2012': 'Ramo del 2012', '2014': 'Ramo del 2014', '1868': 'Ramo del 1868', 616: 'Sacra Linea Temporale' };
const AL_CD = { VUOTO: 'Vuoto', CORPS: 'Corps', LOGAN: 'Logan', KANG: 'Kang', Q: 'Quantico', REALE: 'Reale', XD: 'P&F' };
const alKind = u => AL_NM[u] && u !== '616' ? 2 : /^\d+$/.test(u) ? 0 : /^TRN\d+$/.test(u) ? 1 : 2;
const alHead = U => U.g === 0 ? 'Terra-' + U.uc : U.g === 1 ? U.uc : U.nm;
const alCd = u => AL_CD[u] || u;
function alBuild(){
  const M = new Map(), D = pi => CARDS.prods[pi][2], num = U => +U.uc.replace(/\D/g, '') || 0;
  CARDS.cards.forEach((c, ci) => {
    if (!c || !c.ap || !c.ap.length) return; let a = null; for (const x of c.ap) if (CARDS.prods[x[0]] && (!a || D(x[0]) < D(a[0]))) a = x; if (!a) return;
    const uc = String(c.uc || '616'); let U = M.get(uc); if (!U) M.set(uc, U = { uc, g: alKind(uc), us: new Map(), T: new Map(), L: [], wi: 0 });
    U.us.set(c.us, (U.us.get(c.us) || 0) + 1); if (c.k === 'wi') U.wi++; let T = U.T.get(a[0]); if (!T) U.T.set(a[0], T = []);
    // gli elenchi sopra il logo hanno i protagonisti in fondo
    const it = byId.get(a[1]), lg = byId.get(CARDS.prods[a[0]][0]), up = it && lg && it.y + it.h / 2 < lg.y;
    T.push({ ci, w: /f/.test(a[3]) ? 0 : /[nc]/.test(a[3]) ? 1 : 2, y: it ? (up ? -it.y : it.y) : 0, r: up ? -a[2] : a[2] });
  });
  AL.U = [...M.values()].sort((a, b) => a.g - b.g || (a.g < 2 ? num(a) - num(b) : alNm(a).localeCompare(alNm(b), 'it'))); AL.pos = new Map(); AL.tier = new Map(); AL.B = []; AL.wh = new Map();
  AL.U.forEach((U, ui) => {
    U.nm = alNm(U); U.T = [...U.T].sort((a, b) => D(a[0]).localeCompare(D(b[0])) || a[0] - b[0]).map(([pi, L]) => { L.sort((a, b) => a.w - b.w || a.y - b.y || a.r - b.r); return { pi, L: L.map(x => { U.L.push(x.ci); AL.pos.set(x.ci, [ui, U.L.length]); return x.ci; }) }; });
    U.col = alCol(CARDS.cards[U.L[0]]); const m = (CARDS.pm && CARDS.pm[U.T[0].pi]) || {}; U.sc = U.g === 2 && AL_NM[U.uc] ? 'oltre' : U.wi > U.L.length / 2 ? 'wi' : m.ty === 'gioco' ? (U.T.some(T => { const q = CARDS.pm[T.pi] || {}; return /^(film|serie)$/.test(q.ty) && q.st !== 'Anim'; }) ? 'film' : 'gioco') : m.ty === 'anim' || m.st === 'Anim' ? 'anim' : 'film';
  });
  for (const [sc] of AL_SC){
    const L = AL.U.filter(U => U.sc === sc), S = L.filter(U => U.L.length <= AL_MIN), big = L.filter(U => U.L.length > AL_MIN || S.length < 2);
    for (const U of big) AL.B.push({ id: U.uc, sc, U: [U], col: U.col, nm: U.nm, hd: alHead(U), cd: alCd(U.uc) });
    if (S.length > 1) AL.B.push({ id: 'mix-' + sc, sc, U: S, col: '#a9adb8', nm: `${S.length} universi con poche carte`, hd: 'Altri universi', cd: 'Altri' });
  }
  AL.B.forEach((B, bi) => {
    B.L = B.U.flatMap(U => U.L); B.S = B.U.flatMap(U => U.T.map(T => ({ U, pi: T.pi, L: T.L }))); let n = -1, best = B.S[0]; if (B.U.length === 1) for (const S of B.S) if (S.L.length > n * 1.6){ n = S.L.length; best = S; } if (B.id === '616') best = B.S.find(S => CARDS.prods[S.pi][1] === 'The Avengers') || best; B.lo = best.pi;
    B.Q = []; for (const S of B.S){ if (B.Q.length % AL.N === AL.N - 1) B.Q.push(null); S.p = 1 + Math.floor(B.Q.length / AL.N); B.Q.push(S); for (const ci of S.L){ AL.wh.set(ci, [bi, 1 + Math.floor(B.Q.length / AL.N)]); B.Q.push(ci); } } B.n = Math.ceil(B.Q.length / AL.N);
  });
  if (AL.b) AL.b = AL.B.find(B => B.id === AL.b.id) || null; AL.dirty = false;
}
function alNm(U){
  if (AL_NM[U.uc]) return AL_NM[U.uc]; const s = [...U.us].sort((a, b) => b[1] - a[1])[0][0] || '', n = s.replace(/^Terra-\S+(?: · )?/, '').replace(new RegExp(' · ' + U.uc + '$'), '');
  if (n) return n; let pi = null; for (const k of U.T instanceof Map ? U.T.keys() : U.T.map(t => t.pi)) if (pi == null || CARDS.prods[k][2] < CARDS.prods[pi][2]) pi = k; return pi == null ? '' : CARDS.prods[pi][1];
}
/* ---- rarità: quante volte lo si vede e quante versioni ne esistono nell'archivio; dipende solo dai fascicoli ---- */
const AL_RA = ['', 'Comune', 'Non comune', 'Rara', 'Epica', 'Leggendaria'], AL_RP = ['', 'Comuni', 'Non comuni', 'Rare', 'Epiche', 'Leggendarie'];
const alScore = c => { let f = 0, n = 0; for (const a of c.ap || []) a[3] === 'f' ? f++ : n++; return Math.min(f, 10) * 2 + Math.min(n, 10) * 0.5 + Math.min((c.ov || []).length, 36) * 0.55 + (c.a ? 2 : 0); };
function alTier(ci){ let t = AL.tier.get(ci); if (!t){ const s = alScore(CARDS.cards[ci]); AL.tier.set(ci, t = s >= 27 ? 5 : s >= 19 ? 4 : s >= 11 ? 3 : s >= 5 ? 2 : 1); } return t; }
function alCol(c){ const U = META.uni && META.uni.get(uniKey(c)); let h = (U && U.color) || '#ff8a3c'; if (!/^#[0-9a-f]{6}$/i.test(h)) h = '#ff8a3c'; const [R, G, B] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), l = R * 0.3 + G * 0.6 + B * 0.1; if (l > 105) return h; const k = (105 - l) / (255 - l); return '#' + [R, G, B].map(v => Math.round(v + (255 - v) * k).toString(16).padStart(2, '0')).join(''); }
const alPh = ci => doc.cardPhotos && doc.cardPhotos[CARDS.cards[ci].id];
const alHas = L => { let n = 0; for (const ci of L) if (alPh(ci)) n++; return n; };
const alGem = t => { let s = ''; for (let i = 0; i < t; i++) s += `<path d="M${6 + i * 12} 0l5.4 6-5.4 6-5.4-6z"/>`; return `<svg viewBox="0 0 ${t * 12} 12" aria-hidden="true">${s}</svg>`; };
// il logo del titolo, senza il suo bordo nero: riempie lo spazio dato (larghezza e altezza massime, qualsiasi misura CSS)
function alLogo(pi, W, H){
  const P = CARDS.prods[pi], it = byId.get(P[0]), f = it && it.f; if (!f) return `<span class="al-tx" style="font:800 1.9em/1 var(--font-display);text-transform:uppercase;overflow-wrap:anywhere">${esc(P[1])}</span>`;
  const b = (AL.lg && AL.lg[f]) || [0, 0, 1, 1, (it.w || 2) / (it.h || 1)]; return `<span class="al-lg" style="width:min(${W},calc(${H}*${b[4]}));aspect-ratio:${b[4]}"><img src="${esc(srcFor(f))}" alt="" loading="lazy" decoding="async" draggable="false" style="width:${(100 / b[2]).toFixed(2)}%;left:${(-100 * b[0] / b[2]).toFixed(2)}%;top:${(-100 * b[1] / b[3]).toFixed(2)}%"></span>`;
}

/* ---- la carta ---- */
const AL_DEF = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${[['#f0ebe4', '#8b8680', '#d8d2ca'], ['#ffffff', '#8fa0ae', '#f2f9ff'], ['#ff9ad0', '#8effc0', '#7cc7ff'], ['#ff6fd0', '#ffffff', '#5fdcff'], ['#fff3c0', '#c98a1e', '#ffe28a']].map((g, i) => `<linearGradient id="alG${i + 1}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="250" y2="350">${[0, 1, 2, 1, 0].map((k, j) => `<stop offset="${j / 4}" stop-color="${g[k]}"/>`).join('')}</linearGradient>`).join('')}</defs></svg>`;
function alInk(t){ // cornice smussata, targa, gemme; più la carta è rara più è lavorata
  const w = t * 13, x0 = 125 - w / 2, l = x0 - 20, r = 250 - l; let g = ''; for (let i = 0; i < t; i++) g += `M${x0 + 6.5 + i * 13} 243l6 7-6 7-6-7z`;
  const ed = 'M14 25L25 14H225L236 25V325L225 336H25L14 325Z', co = t > 2 ? 'M20 292V320L30 330H60M190 330H220L230 320V292' : '', fi = t > 3 ? `M14 243H${l - 16}L${l - 4} 233M236 243H${r + 16}L${r + 4} 233M14 236H${l - 34}M236 236H${r + 34}` : '', fg = t > 4 ? 'M14 229C34 229 38 214 56 212M236 229C216 229 212 214 194 212' : '';
  return `<svg viewBox="0 0 250 350" preserveAspectRatio="none" fill="none" aria-hidden="true"><path d="M14 262H${l}L${l + 12} 250H${r - 12}L${r} 262H236V325L225 336H25L14 325Z" fill="rgba(9,10,13,.78)"/><g stroke="var(--g)" style="stroke:var(--g)"><path d="${ed}" stroke-width="1.3"/><path d="M14 262H${l}L${l + 12} 250M236 262H${r}L${r - 12} 250" stroke-width="2.4"/>${co ? `<path d="${co}" stroke-width="2"/>` : ''}${fi ? `<path d="${fi}" stroke-width="1.5"/>` : ''}${fg ? `<path d="${fg}" stroke-width="1.6"/>` : ''}</g><path d="${g}" style="fill:var(--rc)" stroke="#0b0c0f" stroke-width="1"/></svg>`;
}
const alShort = n => n.replace(/\s*["“][^"”]+["”]\s*/, ' ').trim();
// il corpo del nome si misura col carattere vero: una riga se ci sta grande, altrimenti due
const alW = (() => { const x = document.createElement('canvas').getContext('2d'), f = getComputedStyle(document.documentElement).getPropertyValue('--font-display') || 'sans-serif', M = new Map(); x.font = `800 100px ${f}`; return s => { let w = M.get(s); if (w == null){ w = x.measureText(s.toUpperCase()).width / 100 * 1.02; if (document.fonts.check(`800 20px ${f}`)) M.set(s, w); } return w; }; })();
function alPrint(ci, full){
  const c = CARDS.cards[ci], n = AL.pos.get(ci)[1], nm = full ? c.n : alShort(c.n), one = Math.min(3.7, 20.4 / alW(nm)), wd = Math.max(...nm.split(/\s+/).map(alW)), two = Math.min(c.a ? 2.35 : 2.9, 20.4 / wd, 38 / alW(nm)), l2 = one < 2.3 && two > one && / /.test(nm), ns = l2 ? two : one;
  return `<span class="cf">${alInk(alTier(ci))}${alPh(ci) ? '' : `<span class="vu${n > 99 ? ' l' : ''}">${n}</span>`}<span class="ug"><b>${esc(alCd(AL.U[AL.pos.get(ci)[0]].uc))}</b></span>${alPh(ci) ? `<span class="nu">${n}</span>` : ''}<span class="pl"><b style="--ns:${ns.toFixed(2)}em${l2 ? '' : ';white-space:nowrap'}">${esc(nm)}</b>${c.a ? `<i>${esc(c.a)}</i>` : ''}</span></span>`;
}
/* ---- il retro: di chi è la famiglia (regole in data/retri.json, scritte in tools/retri.py) ---- */
function alFamW(ci){ // [famiglia o null, perché: 1 nome o alias, 2 squadra, 3 titolo del debutto]
  const R = AL.re, c = CARDS.cards[ci]; if (!R) return [null, 3]; if (!R.rx){ R.rx = {}; for (const k of ['nome', 'aff', 'tit']) R.rx[k] = R[k].map(([f, r]) => [f, new RegExp(r)]); }
  const N = s => norm(s || '').trim().replace(/^mecha-/, ''), hit = (L, s) => { const x = s && L.find(([, r]) => r.test(s)); return x ? x[0] || '' : null; }, me = N(c.n), own = hit(R.rx.nome.filter(([f]) => f === 'miles' || f === 'gwen'), me); if (own) return [own, 1];
  for (const s of [...(c.a || '').split('/'), c.n]){ const f = hit(R.rx.nome, N(s)); if (f != null) return [f || null, f ? 1 : 3]; } const af = hit(R.rx.aff, N(c.f)); if (af != null) return [af || null, af ? 2 : 3]; const S = alSerie(ci);
  return [S ? hit(R.rx.tit, N(CARDS.prods[S.pi][1])) || null : null, 3];
}
const alSerie = ci => { const w = AL.wh.get(ci); return w && AL.B[w[0]].S.find(S => S.L.includes(ci)); }, alFam = ci => alFamW(ci)[0];
/* ---- tutti i retro in un elenco: si tocca un retro e si vede chi lo usa, uno per uno (richiesta dell'utente, 26/12/2026) ---- */
const AL_FN = [['Iron Man e Captain America', { iron: 'Iron Man', arco: 'Reattore Arc', war: 'War Machine', cap: 'Captain America', inverno: 'Soldato d\'Inverno', falcon: 'Falcon' }], ['Thor, Hulk e Avengers', { thor: 'Thor', loki: 'Loki', hulk: 'Hulk', gamma: 'Raggi gamma', widow: 'Vedova Nera', hawk: 'Occhio di Falco', ave: 'Avengers', shield: 'S.H.I.E.L.D.', fury: 'Nick Fury', hydra: 'Hydra' }], ['Altri eroi degli Avengers', { ant: 'Ant-Man', wasp: 'Wasp', panther: 'Black Panther', vision: 'Visione', witch: 'Scarlet Witch', quick: 'Quicksilver', strange: 'Doctor Strange', cm: 'Captain Marvel', msm: 'Ms. Marvel', anelli: 'Dieci Anelli' }], ['Mondo di Spider-Man', { spider: 'Spider-Man', ragno: 'Mondo di Spider-Man', miles: 'Miles Morales', gwen: 'Ghost-Spider', venom: 'Venom', carnage: 'Carnage' }], ['Spazio e Fantastici Quattro', { guard: 'Guardiani', lord: 'Star-Lord', gamora: 'Gamora', drax: 'Drax', groot: 'Groot', rocket: 'Rocket', ravager: 'Ravagers', nova: 'Nova Corps', ff: 'Fantastici Quattro' }], ['X-Men e Deadpool', { xmen: 'X-Men', wolv: 'Wolverine', fenice: 'Fenice', dead: 'Deadpool' }], ['Eroi di strada e della notte', { dd: 'Daredevil', pun: 'Punisher', luke: 'Luke Cage', jess: 'Jessica Jones', elek: 'Elektra', fist: 'Iron Fist', moon: 'Moon Knight', ghost: 'Ghost Rider' }]];
function alGroups(){ // chiave → {nome, numero, carte: [[ci, perché]]}; chi non ha famiglia sta sotto il suo titolo (chiave t + indice)
  const G = new Map(); let n = 0; for (const [, F] of AL_FN) for (const k in F) G.set(k, { k, nm: F[k], no: ++n, L: [] });
  for (const ci of AL.pos.keys()){ const [f, w] = alFamW(ci); let k = f; if (!k){ const S = alSerie(ci); k = 't' + S.pi; if (!G.has(k)) G.set(k, { k, nm: CARDS.prods[S.pi][1], L: [] }); } if (!G.has(k)) G.set(k, { k, nm: k, L: [] }); G.get(k).L.push([ci, w]); }
  for (const g of G.values()) if (g.no == null) g.no = ++n; for (const g of G.values()) g.top = g.L.length ? g.L.reduce((a, b) => alScore(CARDS.cards[b[0]]) > alScore(CARDS.cards[a[0]]) ? b : a)[0] : -1; return G;
}
const alVoce = g => `<button type="button" class="al-rt" data-al="rt" data-k="${g.k}" aria-label="Retro ${g.no}, ${esc(g.nm)}: ${g.L.length} carte"><canvas width="${AL.rw}" height="${Math.round(AL.rw * 1.4)}" data-top="${g.top}"></canvas><b>${g.no}. ${esc(g.nm)}</b><em>${g.L.length} ${g.L.length === 1 ? 'carta' : 'carte'}</em></button>`;
function alRetro(k, keep){ // k vuoto = tutti i retro, altrimenti l'elenco di uno
  const el = AL.el, v = $('.al-vr', el), y = keep ? v.scrollTop : k ? 0 : AL.rtY || 0; if (AL.rt === '' && k) AL.rtY = v.scrollTop; AL.rt = k || ''; const G = AL.gr2 = alGroups(), g = k && G.get(k); AL.rw = Math.round(Math.min(230, (Math.min(innerWidth, 700) - 56) / 3 * Math.min(devicePixelRatio || 1, 2)));
  $('.al-li', el).hidden = true; v.hidden = false; $('[data-al=li]', el).hidden = false; $('.al-tt', el).textContent = g ? `${g.no}. ${g.nm}` : 'Retro delle carte'; $('.al-ts', el).textContent = g ? `${g.L.length} ${g.L.length === 1 ? 'carta' : 'carte'} con questo retro` : `${[...G.values()].filter(x => x.L.length).length} retro, ${AL.pos.size.toLocaleString('it-IT')} carte`;
  if (!g) v.innerHTML = AL_FN.map(([t, F]) => `<h3>${esc(t)}</h3><div class="al-rg3">${Object.keys(F).map(f => alVoce(G.get(f))).join('')}</div>`).join('') + `<h3>Col logo del titolo</h3><p class="al-no">Chi non ha un logo di famiglia mostra quello del titolo in cui debutta.</p><div class="al-rg3">${[...G.values()].filter(x => x.k[0] === 't' && /^t\d/.test(x.k)).sort((a, b) => a.no - b.no).map(alVoce).join('')}</div>`;
  else { const nm = ci => { const c = CARDS.cards[ci]; return c.n + (c.a ? ' / ' + c.a : ''); }, row = ([ci]) => { const U = AL.U[AL.pos.get(ci)[0]], S = alSerie(ci); return `<button type="button" class="al-l" style="--u:${U.col}" data-al="cc" data-i="${ci}"><span>${esc(nm(ci))}<small>${esc(alHead(U))}, ${esc(CARDS.prods[S.pi][1])}</small></span></button>`; };
    const T = /^t\d/.test(g.k) ? { 3: 'Tutte le carte' } : { 1: 'Per nome o alias', 2: 'Per squadra', 3: 'Per il titolo in cui debuttano' }; v.innerHTML = `<div class="al-rh"><canvas width="460" height="644" data-top="${g.top}"></canvas></div>` + [1, 2, 3].map(w => { const L = g.L.filter(x => x[1] === w).sort((a, b) => nm(a[0]).localeCompare(nm(b[0]), 'it') || AL.pos.get(a[0])[0] - AL.pos.get(b[0])[0]); return L.length ? `<h3>${T[w]} (${L.length})</h3><div class="al-re">${L.map(row).join('')}</div>` : ''; }).join(''); }
  for (const c of v.querySelectorAll('canvas')) if (+c.dataset.top >= 0) alBack(+c.dataset.top, c); v.scrollTop = y;
}
const AL_WEB = (() => { let s = ''; for (let i = 0; i < 16; i++){ const a = i * Math.PI / 8; s += `M125 175L${(125 + 230 * Math.cos(a)).toFixed(1)} ${(175 + 230 * Math.sin(a)).toFixed(1)}`; } for (let r = 34; r < 230; r += 24) for (let i = 0; i < 16; i++){ const a = i * Math.PI / 8, b = a + Math.PI / 8, m = a + Math.PI / 16, q = r * 0.86; s += `M${(125 + r * Math.cos(a)).toFixed(1)} ${(175 + r * Math.sin(a)).toFixed(1)}Q${(125 + q * Math.cos(m)).toFixed(1)} ${(175 + q * Math.sin(m)).toFixed(1)} ${(125 + r * Math.cos(b)).toFixed(1)} ${(175 + r * Math.sin(b)).toFixed(1)}`; } return s; })();
const alImg = u => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = u; });
async function alBack(ci, cv){ // prima la tinta, subito; poi, quando le immagini ci sono, tutto in un colpo
  const f = alFam(ci), F = f && AL.re.f[f], w = AL.wh.get(ci), S = w && AL.B[w[0]].S.find(S => S.L.includes(ci)), W = cv.width, H = cv.height, x = cv.getContext('2d'), rc = ['#d6d0c8', '#e4f1fb', '#8ce9ff', '#ef9bff', '#ffdc74'][alTier(ci) - 1];
  const hx = alCol(CARDS.cards[ci]), mix = [1, 3, 5].map((i, k) => Math.round(parseInt(hx.slice(i, i + 2), 16) * 0.4 + [16, 17, 22][k] * 0.6)), bg = F ? '#' + F[0] : `rgb(${mix})`; cv.dataset.ci = ci;
  const rr = (d, r) => { x.beginPath(); x.roundRect ? x.roundRect(d, d, W - 2 * d, H - 2 * d, r) : x.rect(d, d, W - 2 * d, H - 2 * d); }, edge = () => { x.lineWidth = W * 0.052; x.strokeStyle = rc; rr(0, W * 0.055); x.stroke(); x.lineWidth = W * 0.005; x.strokeStyle = 'rgba(0,0,0,.55)'; rr(W * 0.0285, W * 0.03); x.stroke(); };
  x.globalCompositeOperation = 'source-over'; x.fillStyle = bg; x.fillRect(0, 0, W, H); edge();
  const lg = !F && S ? byId.get(CARDS.prods[S.pi][0]) : null, [gr, em] = await Promise.all([AL.gr || (AL.gr = alImg(`retro/grana-v${AL.re ? AL.re.v : 2}.webp`)), F ? alImg(`retro/${f}-v${AL.re.v}.webp`) : lg && lg.f ? alImg(srcFor(lg.f)) : null]); if (+cv.dataset.ci !== ci || cv.width !== W) return;
  x.fillStyle = bg; x.fillRect(0, 0, W, H); if (gr){ x.globalCompositeOperation = 'overlay'; x.globalAlpha = 0.85; x.drawImage(gr, 0, 0, W, H); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; } else AL.gr = null;
  if (/^(spider|ragno|miles|gwen|venom|carnage)$/.test(f || '')){ x.save(); x.scale(W / 250, H / 350); x.lineWidth = 1.1; x.strokeStyle = 'rgba(0,0,0,.3)'; x.stroke(new Path2D(AL_WEB)); x.restore(); }
  let g = x.createRadialGradient(W / 2, H * 0.45, 0, W / 2, H * 0.45, W * 0.66); g.addColorStop(0, 'rgba(255,255,255,.17)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H); g = x.createRadialGradient(W / 2, H * 0.48, W * 0.5, W / 2, H * 0.48, W * 1.02); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.5)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.lineWidth = W * 0.0045; x.strokeStyle = 'rgba(255,255,255,.4)'; rr(W * 0.064, W * 0.025); x.stroke(); x.imageSmoothingQuality = 'high';
  if (F && em){ const d = W * Math.min(0.7, 0.84 * F[1]), h = d / F[1]; x.save(); x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = W * 0.022; x.shadowOffsetY = W * 0.014; x.drawImage(em, (W - d) / 2, (H - h) / 2, d, h); x.restore(); }
  else if (em){ const b = (AL.lg && AL.lg[lg.f]) || [0, 0, 1, 1, em.naturalWidth / em.naturalHeight], d = Math.min(W * 0.72, W * 0.6 * b[4]), h = d / b[4], nw = em.naturalWidth, nh = em.naturalHeight; x.globalCompositeOperation = 'screen'; x.drawImage(em, b[0] * nw, b[1] * nh, b[2] * nw, b[3] * nh, (W - d) / 2, (H - h) / 2, d, h); x.globalCompositeOperation = 'source-over'; }
  else if (S){ const t = CARDS.prods[S.pi][1].toUpperCase(), k = Math.min(W * 0.16, W * 0.78 / Math.max(0.1, alW(t))); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `800 ${k}px ${getComputedStyle(document.documentElement).getPropertyValue('--font-display') || 'sans-serif'}`; x.fillText(t, W / 2, H / 2); }
  edge();
}
function alSt(ci){
  const c = CARDS.cards[ci], ph = alPh(ci), n = AL.pos.get(ci)[1], t = alTier(ci), was = AL.ph.get(ci), nw = AL.ph.has(ci) && ph && was !== ph; AL.ph.set(ci, ph);
  return `<button type="button" class="ca t${t} ${ph ? 'ok' : 'no'}${nw ? ' new' : ''}" style="--u:${alCol(c)}" data-al="card" data-i="${ci}" aria-label="Carta ${n}, ${esc(c.n)}${c.a ? ', ' + esc(c.a) : ''}, ${AL_RA[t].toLowerCase()}${ph ? '' : ', senza foto'}">${ph ? `<span class="in"><img src="${esc(srcFor(ph))}" alt="" draggable="false" decoding="async" style="${cropCss(ph)}"></span><span><span class="fo"></span></span>` : ''}${alPrint(ci)}</button>`;
}
const alSet = S => { const P = CARDS.prods[S.pi]; return `<button type="button" class="ca se t1" style="--u:${S.U.col}" data-al="set" data-p="${S.pi}" aria-label="${esc(P[1])}: apri la scheda del titolo"><span class="lo">${alLogo(S.pi, 'calc(var(--iw)*.84)', 'calc(var(--ih)*.44)')}</span><span class="cf"><svg viewBox="0 0 250 350" fill="none" aria-hidden="true"><path d="M14 25L25 14H225L236 25V325L225 336H25L14 325Z M14 258H236" stroke="#fff" stroke-opacity=".6" stroke-width="1.4"/></svg><span class="ug"><b>${esc(alCd(S.U.uc))}</b></span><span class="pl"><b>${esc(P[1])}</b><i>${P[2].slice(0, 4)}, ${alHas(S.L)} su ${S.L.length}</i></span></span></button>`; };

/* ---- la libreria ---- */
const alK = s => s.length <= 3 ? 3.6 : s.length <= 5 ? 2.9 : s.length <= 7 ? 2.2 : 1.75;
const alCover = (B, big) => `<span class="lo">${B.U.length > 1 ? `<span style="font:800 1.8em/1.05 var(--font-display);text-align:center">${B.U.slice(0, big ? 24 : 6).map(U => esc(alCd(U.uc))).join(' ')}</span>` : alLogo(B.lo, 'calc(var(--bw,107px)*.72)', 'calc(var(--bw,107px)*.62)')}</span><span class="no" style="--k:${alK(B.cd)}">${esc(B.cd)}</span>`;
const alBi = (B, i) => `<button type="button" class="al-bi" style="--u:${B.col}" data-al="bk" data-b="${i}" aria-label="Raccoglitore ${esc(B.hd)}, ${esc(B.nm)}: ${alHas(B.L)} carte su ${B.L.length}"><span class="al-co">${alCover(B)}</span><em>${alHas(B.L)} / ${B.L.length}</em></button>`;
function alHero(){
  const all = [...AL.pos.keys()], got = all.filter(alPh), N = x => x.toLocaleString('it-IT'), seen = new Set(), top = got.map(ci => [ci, alScore(CARDS.cards[ci])]).sort((a, b) => b[1] - a[1]).filter(([ci]) => { const n = CARDS.cards[ci].n; return !seen.has(n) && seen.add(n); }).slice(0, 12).map(x => x[0]);
  if (!AL.fan || AL.fan.some(ci => !CARDS.cards[ci] || !alPh(ci))) AL.fan = top.sort(() => Math.random() - 0.5).slice(0, 3); const s = store.get(ALKEY), ci = s ? CARDS.cards.findIndex(c => c.id === s) : -1, w = AL.wh.get(ci);
  return `<div class="al-he"><div class="al-fan">${AL.fan.map(alSt).join('')}</div><p>${N(got.length)} carte su ${N(all.length)}, in ${AL.U.length} universi</p><ul class="al-rr">${[1, 2, 3, 4, 5].map(t => { const L = all.filter(ci => alTier(ci) === t); return `<li class="t${t}" aria-label="${AL_RP[t]}: ${alHas(L)} su ${L.length}">${alGem(t)}<b>${alHas(L)}</b>su ${N(L.length)}</li>`; }).join('')}</ul><div class="al-go">${w ? `<button class="al-b p" data-al="go" data-i="${ci}">Riprendi da ${esc(AL.B[w[0]].hd)}</button>` : ''}<button class="al-b" data-al="rt" data-k="">Retro delle carte</button></div></div>`;
}
function alShelves(){
  return AL_SC.map(([sc, t]) => { const L = AL.B.map((B, i) => [B, i]).filter(([B]) => B.sc === sc), R = []; for (let i = 0; i < L.length; i += 3) R.push(L.slice(i, i + 3)); return R.length ? `<h3 data-sc="${sc}">${t}</h3>${R.map(r => `<div class="al-rw">${r.map(([B, i]) => alBi(B, i)).join('')}</div>`).join('')}` : ''; }).join('');
}
function alLib(){ // riscrive la libreria e torna dov'era
  const el = $('.al-li', AL.el); el.innerHTML = `${alHero()}<div class="al-fi"><input type="search" placeholder="Cerca un nome, un universo, un titolo" aria-label="Cerca nella collezione" autocomplete="off" autocorrect="off" spellcheck="false" value="${esc(AL.q)}"><div>${AL_SC.map(([k, t]) => `<button type="button" data-al="sc" data-k="${k}">${t}</button>`).join('')}</div></div><div class="al-ri">${AL.q ? alFind() : alShelves()}</div>`; el.style.setProperty('--bw', ((el.clientWidth - 64) / 3) + 'px'); el.scrollTop = AL.top;
}
const alL = (u, at, t, s, e) => `<button type="button" class="al-l" style="--u:${u}" data-al="go" ${at}><span>${esc(t)}${s ? `<small>${esc(s)}</small>` : ''}</span><em>${e}</em></button>`;
function alFind(){
  const s = norm(AL.q).trim(), W = s.split(/\s+/), hit = x => { const n = norm(x); return W.every(w => n.includes(w)); }, bi = U => AL.B.findIndex(B => B.U.includes(U)), t = [], c = [], nx = U => alHead(U) + (U.nm !== alHead(U) ? ', ' + U.nm : '');
  const u = AL.U.filter(U => hit(alHead(U) + ' ' + U.nm)); AL.B.forEach((B, i) => { for (const S of B.S) if (hit(CARDS.prods[S.pi][1])) t.push([i, S]); });
  for (const [ci, [ui, n]] of AL.pos){ const x = CARDS.cards[ci]; if (hit(x.n + ' ' + (x.a || ''))) c.push([ci, ui, n, norm(x.n).startsWith(s) || norm(x.a || '').startsWith(s) ? 0 : 1]); }
  c.sort((a, b) => a[3] - b[3] || (AL.U[b[1]].uc === '616') - (AL.U[a[1]].uc === '616') || a[1] - b[1] || a[2] - b[2]);
  const o = (u.length ? `<h4>Universi</h4>${u.slice(0, 8).map(U => alL(U.col, `data-b="${bi(U)}" data-p="${AL.B[bi(U)].S.find(S => S.U === U).p}"`, alHead(U), U.nm !== alHead(U) ? U.nm : '', `${alHas(U.L)} / ${U.L.length}`)).join('')}` : '') + (t.length ? `<h4>Titoli</h4>${t.slice(0, 5).map(([i, S]) => alL(S.U.col, `data-b="${i}" data-p="${S.p}"`, CARDS.prods[S.pi][1], nx(S.U), `${alHas(S.L)} / ${S.L.length}`)).join('')}` : '') + (c.length ? `<h4>Carte (${c.length})</h4>${c.slice(0, 80).map(([ci, ui, n]) => { const x = CARDS.cards[ci]; return alL(AL.U[ui].col, `data-i="${ci}"`, x.n + (x.a ? ' / ' + x.a : ''), nx(AL.U[ui]), 'n. ' + n); }).join('')}${c.length > 80 ? '<p class="al-no">Ce ne sono altre: aggiungi una parola per restringere.</p>' : ''}` : '');
  return `<div class="al-re">${o || `<p class="al-no">Nessuna carta per «${esc(AL.q)}».</p>`}</div>`;
}

/* ---- il raccoglitore: misure, pagine, foglio che gira ---- */
function alSize(){ // il libro prende la misura delle carte, così le tasche sono sempre giuste
  const r = $('.al-rm', AL.el), W = Math.min(r.clientWidth - 16, 640), H = r.clientHeight - 20; if (!W || H < 100) return; const X = 30 + 9 + 10 + 18, Y = 16 + 10 + 18, iw = Math.floor(Math.min((W - X) / 3, (H - Y) / 3 / 1.4)), ih = Math.floor(iw * 1.4);
  for (const [k, v] of [['iw', iw], ['ih', ih], ['bw', iw * 3 + X], ['bh', ih * 3 + Y]]) r.style.setProperty('--' + k, v + 'px');
}
const AL_HO = [17, 50, 83];
function alFace(k){
  const B = AL.b; if (!k){ const n = alHas(B.L); return `<div class="al-co al-cv">${alCover(B, 1)}<span class="st">${B.hd !== B.cd || B.nm !== B.cd ? `<b>${esc(B.nm)}</b><br>` : ''}${n} carte su ${B.L.length}<i style="--w:${n ? Math.max(3, n / B.L.length * 100) : 0}%"></i></span></div>`; }
  return `<div class="al-f">${AL_HO.map(y => `<u style="top:${y}%"></u>`).join('')}<div class="al-gr">${Array.from({ length: AL.N }, (_, i) => { const x = B.Q[(k - 1) * AL.N + i]; return `<div class="al-pk">${x == null ? '' : typeof x === 'number' ? alSt(x) : alSet(x)}</div>`; }).join('')}</div></div>`;
}
const alPg = k => { const d = document.createElement('div'); d.className = 'al-pg'; d.innerHTML = alFace(k) + '<div class="al-om"></div>'; return d; };
const alLeaves = (...n) => { const bk = $('.al-bk', AL.el); for (const x of [...bk.querySelectorAll('.al-pg')]) if (!n.includes(x)) x.remove(); const rg = $('.al-rg', bk); for (const x of n) bk.insertBefore(x, rg); };
function alShow(k, hit){ alStop(); AL.at = clamp(k, 0, AL.b.n); alLeaves(alPg(AL.at)); alUi(hit); }
const alSec = () => { let s = null; for (const S of AL.b.S) if (S.p <= Math.max(1, AL.at)) s = S; return s; };
function alUi(hit){
  const B = AL.b, first = AL.at ? B.Q.slice((AL.at - 1) * AL.N, AL.at * AL.N).find(x => typeof x === 'number') : null; $('.al-tt', AL.el).textContent = B.hd; $('.al-ts', AL.el).textContent = AL.at ? `Pagina ${AL.at} di ${B.n}` : `${B.n} ${B.n === 1 ? 'pagina' : 'pagine'}`; $('.al-rg', AL.el).style.opacity = AL.at ? 1 : 0;
  const c = hit != null ? hit : first; if (c != null){ store.set(ALKEY, CARDS.cards[c].id); let m = {}; try { m = JSON.parse(store.get(ALPG)) || {}; } catch {} m[B.id] = CARDS.cards[c].id; store.set(ALPG, JSON.stringify(m)); }
  const S = alSec(), i = B.S.indexOf(S), tb = $('.al-tb', AL.el), b = tb.children[i]; for (const x of tb.children) if (x !== b) x.classList.remove('on'); if (b && !b.classList.contains('on')){ b.classList.add('on'); tb.scrollTo({ left: b.offsetLeft - tb.clientWidth / 2 + b.offsetWidth / 2, behavior: cvCalm() ? 'auto' : 'smooth' }); }
  if (hit != null){ const h = $(`.al-bk .ca[data-i="${hit}"]`, AL.el); if (h){ h.classList.add('hit'); setTimeout(() => h.classList.remove('hit'), 2200); } }
}
function alStop(){ const L = AL.leaf; if (!L) return; cancelAnimationFrame(L.raf); AL.leaf = null; }
function alLift(to){ // to = pagina d'arrivo; x va da 0 (ferma) a 1 (girata)
  alStop(); if (to < 0 || to > AL.b.n || to === AL.at) return null; const cur = $('.al-bk .al-pg', AL.el) || alPg(AL.at), oth = alPg(to), fw = to > AL.at, top = fw ? cur : oth, bot = fw ? oth : cur; for (const x of top.querySelectorAll('.al-r')) x.remove(); top.insertAdjacentHTML('beforeend', '<div class="al-r"></div>'); alLeaves(bot, top);
  const L = AL.leaf = { to, fw, top, bot, x: 0, raf: 0 }; if (!AL.at || !to) $('.al-rg', AL.el).style.opacity = 0; alTurn(L, 0); return L;
}
function alTurn(L, x){ L.x = x; const a = L.fw ? x : 1 - x, bk = a > Math.atan2(1700, L.top.clientWidth / 2) / Math.PI; if (L.bk !== bk){ L.bk = bk; L.top.firstElementChild.style.visibility = bk ? 'hidden' : ''; $('.al-r', L.top).style.visibility = bk ? '' : 'hidden'; } L.top.style.transform = `rotateY(${(-180 * a).toFixed(2)}deg)`; $('.al-om', L.bot).style.opacity = (0.55 * (1 - a)).toFixed(3); $('.al-om', L.top).style.opacity = (0.3 * Math.sin(Math.PI * Math.min(1, a * 1.2))).toFixed(3); }
function alEnd(L, go, hit){
  const x0 = L.x, x1 = go ? 1 : 0, ms = 180 + 380 * Math.abs(x1 - x0), t0 = performance.now();
  const fin = () => { if (AL.leaf !== L) return; const keep = go === L.fw ? L.bot : L.top; if (go) AL.at = L.to; AL.leaf = null; keep.style.transform = ''; keep.firstElementChild.style.visibility = ''; const r = $('.al-r', keep); if (r) r.remove(); $('.al-om', keep).style.opacity = 0; alLeaves(keep); alUi(go ? hit : null); };
  const f = n => { const u = clamp((n - t0) / ms, 0, 1), e = 1 - Math.pow(1 - u, 3); alTurn(L, x0 + (x1 - x0) * e); if (u < 1) L.raf = requestAnimationFrame(f); else fin(); }; L.raf = requestAnimationFrame(f);
}
function alGo(to, hit){
  if (AL.leaf){ const L = AL.leaf; alStop(); AL.at = L.to; alLeaves(alPg(AL.at)); }
  to = clamp(to, 0, AL.b.n); if (cvCalm() || to === AL.at){ alShow(to, hit); return; } const L = alLift(to); if (L) alEnd(L, true, hit);
}
// dallo scaffale alle mani: la copertina arriva, si ferma un attimo e si apre dove eri rimasto
function alBook(bi, page, hit, from){
  const el = AL.el, li = $('.al-li', el), B = AL.b = AL.B[bi]; AL.top = li.scrollTop; const a = from && from.getBoundingClientRect(); if (page == null){ let m = {}; try { m = JSON.parse(store.get(ALPG)) || {}; } catch {} const ci = m[B.id] ? CARDS.cards.findIndex(c => c.id === m[B.id]) : -1, w = AL.wh.get(ci); page = w && w[0] === bi ? w[1] : 1; }
  li.hidden = true; $('.al-rm', el).hidden = $('.al-tb', el).hidden = $('[data-al=li]', el).hidden = false; el.classList.add('bk'); el.style.setProperty('--u', B.col);
  $('.al-tb', el).innerHTML = B.S.map(S => `<button type="button" data-al="tb" data-p="${S.p}" aria-label="${esc(CARDS.prods[S.pi][1])}">${alLogo(S.pi, '78px', '34px').replace('class="al-tx" style="', 'style="font-size:12px;" data-x="')}</button>`).join(''); alSize();
  if (!a || cvCalm()){ alShow(page, hit); return; } alShow(0); const bk = $('.al-bk', el), b = bk.getBoundingClientRect(), t = 'transform .42s cubic-bezier(.22,.8,.25,1)';
  bk.style.transformOrigin = '0 0'; bk.style.transform = `translate(${a.left - b.left}px,${a.top - b.top}px) scale(${a.width / b.width})`; void bk.offsetWidth; bk.style.transition = t; bk.style.transform = 'none'; clearTimeout(alBook.t); alBook.t = setTimeout(() => { bk.style.transition = bk.style.transform = ''; if (AL.on && AL.b === B && !AL.at && !AL.leaf) alGo(page, hit); }, 520);
}
function alShelf(){ clearTimeout(alBook.t); alStop(); AL.rt = null; $('.al-vr', AL.el).hidden = true; $('.al-vr', AL.el).replaceChildren(); const el = AL.el, bk = $('.al-bk', el); bk.style.transition = bk.style.transform = ''; AL.b = null; alLeaves(); el.classList.remove('bk'); el.style.removeProperty('--u'); $('.al-rm', el).hidden = $('.al-tb', el).hidden = $('[data-al=li]', el).hidden = true; $('.al-li', el).hidden = false; $('.al-tt', el).textContent = 'Archivio delle varianti'; $('.al-ts', el).textContent = ''; alLib(); }

function alUp(){ if (AL.rt) alRetro(''); else alShelf(); } // un passo indietro
function alDom(){
  const el = AL.el = document.createElement('section'); el.id = 'al'; el.tabIndex = -1; el.hidden = true; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Archivio delle varianti');
  el.innerHTML = `${AL_DEF}<div class="al-top"><button class="al-b r" data-al="li" aria-label="Torna alla libreria" hidden><svg class="i"><use href="#i-back"/></svg></button><div><b class="al-tt"></b><small class="al-ts" aria-live="polite"></small></div><button class="al-b r" data-al="x" aria-label="Chiudi l'album"><svg class="i"><use href="#i-close"/></svg></button></div><div class="al-li"></div><div class="al-vr" hidden></div><div class="al-rm" hidden><div class="al-bk"><div class="al-bd"></div><div class="al-rg">${AL_HO.map(y => `<i style="top:${y}%"></i>`).join('')}</div></div></div><nav class="al-tb" aria-label="Titoli del raccoglitore" hidden></nav>`;
  $('#app').insertBefore(el, $('#cardWrap'));
  let D = null, mute = 0;
  el.addEventListener('click', e => {
    if (performance.now() < mute){ e.preventDefault(); e.stopPropagation(); return; } const b = e.target.closest('[data-al]'); if (!b) return; const a = b.dataset.al;
    if (a === 'x') alClose(); else if (a === 'li') alUp(); else if (a === 'rt'){ if (AL.rt == null) AL.top = $('.al-li', el).scrollTop; alRetro(b.dataset.k); } else if (a === 'cc') cvOpen(+b.dataset.i); else if (a === 'tb') alGo(+b.dataset.p); else if (a === 'bk') alBook(+b.dataset.b, null, null, $('.al-co', b));
    else if (a === 'go'){ if (document.activeElement) document.activeElement.blur(); if (b.dataset.i != null){ const i = +b.dataset.i, w = AL.wh.get(i); if (w) alBook(w[0], w[1], i); } else alBook(+b.dataset.b, +b.dataset.p); }
    else if (a === 'sc'){ const li = $('.al-li', el), i = $('.al-fi input', el); if (AL.q){ AL.q = i.value = ''; $('.al-ri', el).innerHTML = alShelves(); } const h = $(`h3[data-sc="${b.dataset.k}"]`, el); if (h) li.scrollTo({ top: h.offsetTop - li.offsetTop - $('.al-fi', el).offsetHeight - 14, behavior: 'auto' }); }
    else if (a === 'set') openTitle(+b.dataset.p, true); else if (a === 'card') cvOpen(+b.dataset.i, b);
  });
  el.addEventListener('input', e => { if (e.target.type !== 'search') return; AL.q = e.target.value; $('.al-ri', el).innerHTML = AL.q.trim() ? alFind() : alShelves(); const li = $('.al-li', el), y = $('.al-fi', el).previousElementSibling.offsetHeight; if (li.scrollTop < y) li.scrollTop = y; });
  const bk = $('.al-bk', el), rm = $('.al-rm', el);
  rm.addEventListener('pointerdown', e => { if (!e.isPrimary || e.button || AL.leaf) return; D = { x: e.clientX, y: e.clientY, id: e.pointerId, t: performance.now(), L: null }; });
  rm.addEventListener('pointermove', e => {
    if (!D || e.pointerId !== D.id) return; const dx = e.clientX - D.x, dy = e.clientY - D.y;
    if (!D.L){ if (Math.abs(dx) < 9 && Math.abs(dy) < 9) return; if (Math.abs(dx) < Math.abs(dy) * 1.2){ D = null; return; } clearTimeout(alBook.t); bk.style.transition = bk.style.transform = ''; D.L = alLift(AL.at + (dx < 0 ? 1 : -1)); if (!D.L){ D = null; return; } try { rm.setPointerCapture(e.pointerId); } catch {} }
    alTurn(D.L, clamp((D.L.fw ? -dx : dx) / (bk.clientWidth * 1.05), 0, 1)); D.v = dx;
  });
  const up = e => { if (!D || e.pointerId !== D.id) return; const d = D; D = null; if (!d.L || AL.leaf !== d.L) return; mute = performance.now() + 350; const fast = performance.now() - d.t < 320 && Math.abs(d.v || 0) > 36; alEnd(d.L, e.type === 'pointerup' && (d.L.x > 0.28 || (fast && d.L.x > 0.05))); };
  rm.addEventListener('pointerup', up); rm.addEventListener('pointercancel', up);
  addEventListener('resize', () => { const t = document.activeElement; if (AL.on && !(t && t.type === 'search')){ alFit(); if (CV.on) cvFit(); } });
}
// ridisegna quello che si vede (foto nuova, archivio cambiato, schermo girato), restando sulla stessa carta
function alFit(ci){
  if (!AL.on) return; const id = ci != null && CARDS.cards[ci] ? CARDS.cards[ci].id : null; if (AL.dirty) alBuild(); if (AL.rt != null){ alRetro(AL.rt, true); return; } if (!AL.b){ if ($('.al-li', AL.el).hidden) alShelf(); else { AL.top = $('.al-li', AL.el).scrollTop; alLib(); } return; }
  alSize(); let to = AL.at; if (id){ const w = AL.wh.get(CARDS.cards.findIndex(c => c.id === id)); if (w && AL.B[w[0]] === AL.b) to = w[1]; } alShow(to);
}
async function alOpen(){
  if (!CARDS) await loadCards(); if (!CARDS || !doc){ toast('L\'archivio non è ancora pronto: riprova tra un attimo'); return; } if (!AL.lg || !AL.re) [AL.lg, AL.re] = await Promise.all(['data/loghi.json', 'data/retri.json'].map(f => fetchJson(f).catch(() => null)));
  if (!AL.el) alDom(); AL.ph.clear(); AL.el.hidden = false; AL.on = true; AL.q = ''; AL.top = 0; BB('album'); if (AL.dirty) alBuild(); alShelf(); AL.el.focus({ preventScroll: true });
}
function alClose(){ if (!AL.on) return; cvClose(true); clearTimeout(alBook.t); alStop(); AL.on = false; AL.el.hidden = true; AL.b = null; AL.rt = null; alLeaves(); $('.al-li', AL.el).replaceChildren(); $('.al-vr', AL.el).replaceChildren(); schedule(); }

/* ---- la carta in mano: il davanti è dipinto da uno shader che sa quanto è inclinata, il dietro c'è il logo della sua famiglia ---- */
const CV = { on: false, ci: -1, el: null, gl: null, raf: 0, rx: 0, ry: 0, vx: 0, vy: 0, to: 0, sc: 1, ox: 0, oy: 0, bo: 1, t: 0, D: null, tex: null, has: 0, uv: [1, 1, 0, 0], fl: 0, src: null };
const CV_VS = 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
const CV_FS = `precision highp float;varying vec2 v;uniform sampler2D P;uniform vec4 K;uniform vec2 L,R;uniform float T,H,Q,F;uniform vec3 C;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec2 h2(vec2 p){float n=h1(p);return vec2(n,h1(p+n+7.3));}
vec3 sp(float t){return .5+.5*cos(6.2832*(t+vec3(0.,.33,.67)));}
vec3 ph(vec2 u){return texture2D(P,clamp(u*K.xy+K.zw,.002,.998)).rgb;}
float lu(vec3 c){return dot(c,vec3(.3,.59,.11));}
float box(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
// brillantini: ogni granello guarda da una parte sua e si accende solo a una certa inclinazione
float gl(vec2 p,float n,float s){vec2 g=floor(p*n),f=fract(p*n)-.5,o=h2(g)-.5;float r=length(f-o*.6),a=h1(g+3.1)*6.2832;vec2 d=vec2(cos(a),sin(a))*(.15+.85*h1(g+9.7));return smoothstep(.3,.0,r)*pow(max(0.,1.-length(d-L*1.5)*.9),s);}
// i rami della linea temporale incisi nel foglio
float br(vec2 p){float s=0.;for(int i=0;i<7;i++){float k=float(i)-3.,x=max(0.,p.x+.42+.07*abs(k)),y=k*.17*smoothstep(0.,.75,x)+.018*sin(p.x*9.+k*2.1);s+=smoothstep(.008,.0015,abs(p.y-.02-y));}return min(s,1.);}
void main(){
  vec2 u=v,p=(v-.5)*vec2(1.,1.4);float d=box(p,vec2(.5,.7),.055),W=.026;
  vec2 au=(u-.5)*.955+.5-L*.017;vec3 a;float lm;vec2 n=vec2(0.);
  if(H>.5){a=ph(au);lm=lu(a);float e=.006;n=vec2(lu(ph(au+vec2(e,0.)))-lu(ph(au-vec2(e,0.))),lu(ph(au+vec2(0.,e)))-lu(ph(au-vec2(0.,e))));}
  else{float y=length((u-vec2(.5,.44))*vec2(1.,1.1));a=mix(C*.42,vec3(.035,.026,.022),smoothstep(.0,.62,y));a+=C*br(p*1.02+vec2(0.,.08))*.3;lm=.32;}
  vec2 ls=vec2(.5,.42)+L*vec2(-.9,-.8);float sun=exp(-dot((u-ls)*vec2(1.,1.4),(u-ls)*vec2(1.,1.4))*5.5);
  float dg=(u.x*.75+u.y)*1.0,ang=L.x*1.5+L.y*1.1;vec3 f=vec3(0.);float ce=smoothstep(.12,.52,length((u-vec2(.5,.4))*vec2(1.25,1.))),k=(.35+.75*lm)*(H>.5?mix(.42,1.15,ce):1.);
  if(Q<1.5){f=vec3(.16)*sun;}
  else if(Q<2.5){float b=pow(.5+.5*sin((dg+ang*.8)*7.),10.);f=vec3(.85,.95,1.05)*(b*.3+sun*.2)*(.7+.3*h1(vec2(floor(u.y*420.),2.)));}
  else if(Q<3.5){float b=.5+.5*sin((dg*8.+ang*7.)+n.x*9.);float st=smoothstep(.25,.95,b);f=sp(dg*1.3+ang*.9+n.y*1.5)*(st*.5+.1)*(.55+.9*sun)*k*1.25;f+=gl(p,70.,9.)*.6;}
  else if(Q<4.5){vec2 q=p*8.5;vec2 g=floor(q),fr=fract(q);float m=9.,id=0.;vec2 mc=vec2(0.);for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 o=vec2(float(i),float(j)),c=o+h2(g+o)-fr;float r=dot(c,c);if(r<m){m=r;mc=c;id=h1(g+o+1.7);}}
    float fa=pow(max(0.,1.-abs(fract(id*3.+ang*.55+dot(mc,vec2(.35,.22))+.5)-.5)*2.2),1.8);f=sp(id+ang*.8+dg*.4)*(fa*.55+.1)*(.6+.8*sun)*k*1.35;f+=vec3(.9,.95,1.)*(gl(p,46.,7.)+gl(p+.37,90.,10.)*.8);}
  else{float b=pow(.5+.5*sin(dg*5.+ang*6.+n.x*7.),4.);vec3 go=mix(vec3(1.,.62,.16),vec3(1.,.95,.7),b);float ln=br(p*1.02+vec2(0.,.08)),gu=smoothstep(.75,1.,.5+.5*sin(length(p-vec2(0.,.05)+.012*sin(p.yx*24.))*150.));
    f=go*(b*.36+.06)*(.6+.8*sun)*k*1.2+go*ln*(.18+.8*pow(max(0.,1.-abs(p.x+L.x*1.3)*1.9),2.))+go*gu*.16*(.3+sun);f+=sp(dg+ang)*.09*sun+vec3(1.,.93,.7)*(gl(p,52.,7.)+gl(p+.21,100.,9.)*.8);}
  if(H<.5)f*=Q>2.5?.4:.6;
  float te=smoothstep(.56,.96,u.y);a*=1.-.9*te;a*=1.-.42*smoothstep(.2,.0,u.y);f*=1.-.72*te;
  vec3 o=1.-(1.-clamp(a,0.,1.))*(1.-clamp(f,0.,1.));o+=sun*.07;
  // il bordo di metallo
  float an=atan(p.y,p.x),me=.5+.5*sin(an*2.+ang*5.+dg*3.),hi=pow(.5+.5*sin(an*3.-ang*7.+dg*5.),12.);vec3 m;
  if(Q<1.5)m=mix(C*.35,C*.95,me)+hi*.35;else if(Q<2.5)m=mix(vec3(.36,.41,.46),vec3(.88,.94,1.),me)+hi*.5;else if(Q<3.5)m=mix(sp(an*.32+ang*.8),vec3(1.),.32)*(.55+.5*me)+hi*.5;else if(Q<4.5)m=mix(vec3(.24,.06,.6),mix(vec3(.1,.85,1.),vec3(1.,.25,.75),.5+.5*sin(an*2.+ang*4.)),me)+hi*.8;else m=mix(vec3(.5,.29,.05),vec3(1.,.87,.46),me)+hi*vec3(.6,.55,.4);
  if(H<.5)m*=.55;
  float w=1.5/R.x,e=smoothstep(-W-w,-W+w,d);float sh=smoothstep(W+.022,W,-d)*(1.-e);o*=1.-.55*sh;o=mix(o,m,e);
  // la foto appena messa: una lama di luce la scopre
  if(F>0.){float x=dg/1.75-(1.25-F*1.4);o+=vec3(1.,.8,.5)*exp(-x*x*130.)*1.6;}
  gl_FragColor=vec4(o,1.);
}`;
function cvGl(){
  if (CV.gl !== null) return CV.gl; CV.gl = false; const c = CV.cv = document.createElement('canvas'), g = c.getContext('webgl', { alpha: false, antialias: false, premultipliedAlpha: false, powerPreference: 'low-power' }); if (!g) return false;
  const sh = (t, s) => { const x = g.createShader(t); g.shaderSource(x, s); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(x)); return x; };
  try {
    const pr = g.createProgram(); g.attachShader(pr, sh(g.VERTEX_SHADER, CV_VS)); g.attachShader(pr, sh(g.FRAGMENT_SHADER, CV_FS)); g.linkProgram(pr); if (!g.getProgramParameter(pr, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(pr)); g.useProgram(pr);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); const l = g.getAttribLocation(pr, 'p'); g.enableVertexAttribArray(l); g.vertexAttribPointer(l, 2, g.FLOAT, false, 0, 0);
    CV.u = {}; for (const k of 'PKLRTHQFC') CV.u[k] = g.getUniformLocation(pr, k); CV.tex = g.createTexture(); g.bindTexture(g.TEXTURE_2D, CV.tex); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, 1, 1, 0, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array([20, 14, 10, 255]));
    for (const [a, b] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, a, b);
    c.addEventListener('webglcontextlost', () => { c.remove(); CV.gl = null; }); CV.gl = g;
  } catch (e){ console.error(e); }
  return CV.gl;
}
const cvCalm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function cvDom(){
  const el = CV.el = document.createElement('div'); el.id = 'cv'; el.tabIndex = -1; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Carta');
  el.innerHTML = `<div class="cv-t"><div class="cv-ra"></div><button class="al-b r" data-cv="x" aria-label="Torna alla pagina"><svg class="i"><use href="#i-close"/></svg></button></div><div class="cv-s"><div class="cv-c"><div class="cv-f"></div><div class="cv-b"></div></div></div><div class="cv-a"><p>Trascinala per inclinarla, toccala per girarla</p><div><button class="al-b r" data-cv="pv" aria-label="Carta precedente"><svg class="i"><use href="#i-back"/></svg></button><button class="al-b" data-cv="ph"><svg class="i"><use href="#i-camera"/></svg>Aggiungi foto</button><button class="al-b" data-cv="fa">Fascicolo</button><button class="al-b r" data-cv="nx" aria-label="Carta successiva"><svg class="i"><use href="#i-next"/></svg></button></div></div><input type="file" accept="image/*" hidden>`;
  el.addEventListener('click', e => { e.stopPropagation(); const b = e.target.closest('[data-cv]'); if (!b) return; const a = b.dataset.cv; if (a === 'x') cvClose(); else if (a === 'pv') cvStep(-1); else if (a === 'nx') cvStep(1); else if (a === 'fa') openCard(CV.ci, true, { alb: 1 }); else if (a === 'ph') $('input', el).click(); });
  $('input', el).addEventListener('change', async e => {
    const f = e.target.files && e.target.files[0], ci = CV.ci, id = CARDS.cards[ci].id; e.target.value = ''; if (!f) return; const name = await ingestPortrait(f); if (!name){ cvSay('Questa foto non si apre: provane un\'altra'); return; }
    doc.cardPhotos = doc.cardPhotos || {}; doc.cardPhotos[id] = name; markDirty(); maybeExplainSaving(); alFit(ci); if (CV.on && CV.ci === ci){ cvSet(ci); if (!cvCalm()){ CV.ry = -540; CV.vy = 0; CV.fl = 1; } if (navigator.vibrate) navigator.vibrate(20); cvSay(`Carta ottenuta: ${AL_RA[alTier(ci)].toLowerCase()}`); }
  });
  const s = $('.cv-s', el);
  s.addEventListener('pointerdown', e => { if (!e.isPrimary || e.button) return; try { s.setPointerCapture(e.pointerId); } catch {} CV.D = { id: e.pointerId, x: e.clientX, y: e.clientY, mv: 0, on: !!e.target.closest('.cv-c') }; });
  s.addEventListener('pointermove', e => { const D = CV.D; if (!D || D.id !== e.pointerId) return; const dx = e.clientX - D.x, dy = e.clientY - D.y; D.x = e.clientX; D.y = e.clientY; D.mv += Math.hypot(dx, dy); if (D.mv < 6) return; CV.ry += dx * 0.42; CV.rx = clamp(CV.rx - dy * 0.32, -38, 38); CV.vy = CV.vy * 0.6 + dx * 0.42 * 0.4 * 60; });
  const up = e => { const D = CV.D; if (!D || D.id !== e.pointerId) return; CV.D = null; if (e.type === 'pointerup' && D.mv < 6){ if (D.on) CV.to += 180; else cvClose(); return; } CV.to = Math.round((CV.ry + CV.vy * 0.16) / 180) * 180; };
  s.addEventListener('pointerup', up); s.addEventListener('pointercancel', up);
}
let cvSayT = 0;
function cvSay(t){ const p = $('.cv-a p', CV.el); p.textContent = t; clearTimeout(cvSayT); cvSayT = setTimeout(() => { p.textContent = CV.info; }, 3800); }
function cvFit(){ const s = $('.cv-s', CV.el), w = Math.floor(Math.min(s.clientWidth * 0.87, (s.clientHeight - 36) / 1.4, 430)); CV.el.style.setProperty('--cw', w + 'px'); if (CV.cv){ const d = Math.min(devicePixelRatio || 1, COARSE ? 2.2 : 2); CV.cv.width = Math.round(w * d); CV.cv.height = Math.round(w * 1.4 * d); }
  if (CV.bk){ const d = Math.min(devicePixelRatio || 1, 3), W = Math.round(w * d), k = CV.ci + '|' + W; if (CV.bkK !== k){ CV.bkK = k; CV.bk.width = W; CV.bk.height = Math.round(W * 1.4); alBack(CV.ci, CV.bk); } } }
function cvSet(ci){
  const c = CARDS.cards[ci], ph = alPh(ci), t = alTier(ci), [ui, n] = AL.pos.get(ci), U = AL.U[ui], h = alHead(U), bl = AL.B[AL.wh.get(ci)[0]].L, el = CV.el; CV.ci = ci; CV.tier = t; const hx = alCol(c); CV.rgb = [1, 3, 5].map(i => parseInt(hx.slice(i, i + 2), 16) / 255);
  el.className = 't' + t; el.style.setProperty('--u', hx); $('.cv-ra', el).innerHTML = `${alGem(t)}${AL_RA[t]}`;
  const ap = c.ap || [], deb = ap.reduce((a, x) => !a || CARDS.prods[x[0]][2] < CARDS.prods[a[0]][2] ? x : a, null), P = deb && CARDS.prods[deb[0]];
  const f = $('.cv-f', el); f.innerHTML = `${ph ? `<img src="${esc(srcFor(ph))}" alt="" draggable="false" style="${cropCss(ph)}">` : ''}${alPrint(ci, true)}<div class="cv-fl"></div>`;
  if (!CV.bk){ CV.bk = document.createElement('canvas'); $('.cv-b', el).append(CV.bk); $('.cv-b', el).insertAdjacentHTML('beforeend', '<div class="sh"></div>'); } CV.info = [P ? `${P[1]}, ${P[2].slice(0, 4)}` : ''][0] + (c.i ? '\n' + (c.i.length > 44 ? c.i.slice(0, 42).replace(/[\s,;(]+\S*$/, '') + '…' : c.i) : ''); clearTimeout(cvSayT); $('.cv-a p', el).textContent = CV.info;
  $('[data-cv=pv]', el).disabled = bl[0] === ci; $('[data-cv=nx]', el).disabled = bl[bl.length - 1] === ci; const pb = $('[data-cv=ph]', el), fb = $('[data-cv=fa]', el); pb.hidden = !!ph || readOnly; pb.style.display = pb.hidden ? 'none' : ''; pb.className = 'al-b p'; fb.className = 'al-b' + (pb.hidden ? ' p' : '');
  // la foto diventa materia per lo shader; finché non arriva (o senza WebGL) resta l'immagine normale
  CV.has = 0; const g = cvGl(), im = $('img', f); if (g){ f.insertBefore(CV.cv, f.children[ph ? 1 : 0]); CV.cv.style.opacity = ph ? 0 : 1; }
  if (g && im){ let src = im; const go = () => { if (CV.ci !== ci || !im.naturalWidth || !im.isConnected) return; if (src === im && /^https?:/.test(im.src) && !im.src.startsWith(location.origin)){ src = new Image(); src.crossOrigin = 'anonymous'; src.onload = go; src.src = im.src + '?c'; return; } try {
    const k = Math.min(1, 1400 / Math.max(src.naturalWidth, src.naturalHeight)), w = Math.max(1, Math.round(src.naturalWidth * k)), hh = Math.max(1, Math.round(src.naturalHeight * k)), q = document.createElement('canvas'); q.width = w; q.height = hh; q.getContext('2d').drawImage(src, 0, 0, w, hh);
    g.bindTexture(g.TEXTURE_2D, CV.tex); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, q);
    // stessa inquadratura del fascicolo: object-fit cover, posizione e ingrandimento
    const [px, py, z] = (doc.photoCrop && doc.photoCrop[ph]) || [50, 50, 1], ra = w / hh / (1 / 1.4), sx = (ra > 1 ? 1 / ra : 1) / z, sy = (ra > 1 ? 1 : ra) / z; CV.uv = [sx, sy, (1 - sx) * px / 100, (1 - sy) * py / 100]; CV.has = 1; CV.cv.style.opacity = 1;
  } catch (e){ console.error(e); CV.cv.style.opacity = 0; } }; if (im.complete && im.naturalWidth) go(); else im.addEventListener('load', go); }
  cvFit();
}
function cvDraw(){
  const S = CV, still = cvCalm() || S.D || Math.round(S.to / 180) % 2 !== 0; S.bo += ((still ? 0 : 1) - S.bo) * 0.08; /* il davanti ondeggia appena per far vivere il foglio, il retro sta fermo */
  const ry = S.ry + S.bo * Math.sin(S.t * 0.9) * 5, rx = S.rx + S.bo * Math.sin(S.t * 0.7 + 1) * 3, a0 = ((ry % 360) + 540) % 360 - 180, bk = Math.abs(a0) > 90; if (S.sd !== bk){ S.sd = bk; $('.cv-f', S.el).style.visibility = bk ? 'hidden' : 'visible'; $('.cv-b', S.el).style.visibility = bk ? 'visible' : 'hidden'; }
  $('.cv-c', S.el).style.transform = `translate3d(${S.ox.toFixed(1)}px,${S.oy.toFixed(1)}px,0) scale(${S.sc.toFixed(4)}) rotateX(${rx.toFixed(2)}deg) rotateY(${(bk ? ry + 180 : ry).toFixed(2)}deg)`;
  let a = bk ? 0 : a0; const lx = clamp(a / 32, -1.6, 1.6), ly = clamp(-rx / 28, -1.6, 1.6), nm = $('.cv-f .pl', S.el); if (nm) nm.style.transform = `translate3d(${(lx * 4).toFixed(1)}px,${(ly * 3).toFixed(1)}px,0)`;
  { const sh = $('.cv-b .sh', S.el), b = ((ry + 90) % 180 + 180) % 180 - 90; if (sh) sh.style.transform = `translate3d(${(b * 1.5).toFixed(1)}%,${(rx * 1.2).toFixed(1)}%,0)`; }
  $('.cv-fl', S.el).style.opacity = (Math.max(0, S.fl - 0.55) * 1.6).toFixed(3); const g = S.gl; if (!g || bk || !S.cv.isConnected || g.isContextLost()) return; const u = S.u;
  g.viewport(0, 0, S.cv.width, S.cv.height); g.uniform4fv(u.K, S.uv); g.uniform2f(u.L, lx, ly); g.uniform2f(u.R, S.cv.width, S.cv.height); g.uniform1f(u.T, S.t); g.uniform1f(u.H, S.has); g.uniform1f(u.Q, S.tier); g.uniform1f(u.F, S.fl > 0 ? 1 - S.fl : 0); g.uniform3fv(u.C, S.rgb); g.drawArrays(g.TRIANGLES, 0, 3);
}
function cvTick(n){
  const S = CV; if (!S.on) return; S.raf = requestAnimationFrame(cvTick); const dt = clamp((n - S.last) / 1000, 0.001, 0.04); S.last = n; if (document.hidden || !$('#cardWrap').hidden) return; S.t += dt;
  if (!S.D){ S.vy += ((S.to - S.ry) * 70 - S.vy * 11) * dt; S.ry += S.vy * dt; S.vx += (-S.rx * 90 - S.vx * 13) * dt; S.rx += S.vx * dt; } else S.vy *= 0.9;
  const e = 1 - Math.exp(-dt * 11); S.sc += (1 - S.sc) * e; S.ox -= S.ox * e; S.oy -= S.oy * e; if (S.fl > 0) S.fl = Math.max(0, S.fl - dt / 1.5); cvDraw();
}
function cvOpen(ci, from){
  if (!CV.el) cvDom(); const S = CV; $('#al').append(S.el); S.on = true; cvSet(ci); S.rx = S.vx = S.vy = S.fl = 0; S.t = 0; S.to = 0; S.ry = cvCalm() ? 0 : -150; S.sc = 1; S.ox = S.oy = 0;
  if (from && !cvCalm()){ const a = from.getBoundingClientRect(), b = $('.cv-s', S.el).getBoundingClientRect(); S.sc = a.width / $('.cv-c', S.el).offsetWidth; S.ox = a.left + a.width / 2 - b.left - b.width / 2; S.oy = a.top + a.height / 2 - b.top - b.height / 2; S.ry = 0; S.vy = 420; }
  S.last = performance.now(); cancelAnimationFrame(S.raf); cvDraw(); S.raf = requestAnimationFrame(cvTick); S.el.focus({ preventScroll: true }); BB('carta'); if (!store.get('stl-carte-gira-v1')){ store.set('stl-carte-gira-v1', '1'); cvSay('Trascinala per inclinarla, toccala per girarla'); }
}
function cvStep(d){ const L = AL.B[AL.wh.get(CV.ci)[0]].L, ci = L[L.indexOf(CV.ci) + d]; if (ci == null) return; cvSet(ci); CV.to = 0; CV.ry = cvCalm() ? 0 : d * 75; CV.vy = 0; CV.rx = CV.fl = 0; CV.ox = cvCalm() ? 0 : d * 140; }
function cvClose(quick){ const S = CV; if (!S.on) return; S.on = false; cancelAnimationFrame(S.raf); S.el.remove(); S.D = null; if (!quick) { const w = AL.wh.get(S.ci); if (AL.b && w && AL.B[w[0]] === AL.b) alShow(w[1], S.ci); } }
window.__cv = CV;

/* ---- il fascicolo aperto dall'album: avanti e indietro seguono le figurine, chiudendolo si torna alla pagina giusta ---- */
{
  const sib0 = siblings, step0 = stepCard; let last = -1;
  siblings = function(){
    if (!cardCtx || !cardCtx.alb) return sib0(); if (!CARDS || !cardView || cardView.t !== 'card') return null;
    if (AL.dirty) alBuild(); const q = AL.pos.get(cardView.ci); if (!q) return null; const L = AL.U[q[0]].L; return L.length < 2 ? null : { list: L, pos: q[1] - 1, row: null };
  };
  stepCard = function(d){ if (!cardCtx || !cardCtx.alb) return step0(d); const s = siblings(); if (!s) return; const n = s.list[s.pos + d]; if (n != null) showCard(n, d > 0 ? 'nx' : 'pv'); };
  HOOK.card.push(v => { if (AL.on && v.t === 'card' && cardCtx && cardCtx.alb) last = v.ci; });
  HOOK.cards.push(() => { AL.dirty = true; });
  new MutationObserver(() => { if (AL.on && $('#cardWrap').hidden){ const c = last; last = -1; alFit(c >= 0 && AL.pos.has(c) ? c : null); if (CV.on){ const k = c >= 0 && CARDS.cards[c] ? c : CV.ci; if (AL.pos.has(k)) cvSet(k); else cvClose(true); } } }).observe($('#cardWrap'), { attributes: true, attributeFilter: ['hidden'] });
  // «mostra sulla mappa» e simili: l'album si fa da parte
  const fly0 = flyTo; flyTo = function(){ alClose(); return fly0.apply(this, arguments); };
  document.addEventListener('click', e => { if (!AL.on || !e.target.closest('#card')) return; const b = e.target.closest('button'); if (b && b.dataset.c !== 'close' && $('#cardWrap').hidden) alClose(); });
}
addEventListener('keydown', e => {
  if (!AL.on || !$('#cardWrap').hidden || !$('#lbx').hidden) return; const typ = e.target.type === 'search'; if (CV.on){ if (e.key === 'Escape') cvClose(); else if (e.key === 'ArrowRight') cvStep(1); else if (e.key === 'ArrowLeft') cvStep(-1); else { e.stopImmediatePropagation(); return; } e.preventDefault(); e.stopImmediatePropagation(); return; }
  if (e.key === 'Escape') AL.b || AL.rt != null ? alUp() : alClose(); else if (AL.b && e.key === 'ArrowRight') alGo(AL.at + 1); else if (AL.b && e.key === 'ArrowLeft') alGo(AL.at - 1); else if (e.key !== 'Tab' && !typ && e.key !== 'Enter' && e.key !== ' '){ e.stopImmediatePropagation(); return; } else { e.stopImmediatePropagation(); return; }
  e.preventDefault(); e.stopImmediatePropagation();
}, true);
window.__al = AL;
