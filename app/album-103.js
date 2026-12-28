'use strict';
/* Sacred Timeline — l'album delle varianti. Script classico: usa le variabili di index.html, arriva con needApp('album').
   Rifatto il 26/12/2026 su richiesta dell'utente («un album di carte collezionabili figo, bello bello bello»):
   una libreria di raccoglitori, uno per universo, sugli scaffali; dentro, pagine ad anelli con nove tasche trasparenti; ogni titolo comincia con la sua carta-titolo.
   AL.U = universi (con le carte numerate da 1), AL.B = raccoglitori ({U, S: serie, Q: tasche}), AL.b = quello aperto, AL.at = pagina (0 = copertina).
   Toccata, una carta si prende in mano (CV: si inclina, si gira, foglio olografico in WebGL) e da lì si apre il suo fascicolo.
   La foto è quella del fascicolo (doc.cardPhotos), niente dati in più. data/loghi.json (tools/loghi.py) dice dove sta il disegno dentro ogni logo. */
const AL = { on: false, el: null, U: [], B: [], b: null, at: 0, pos: new Map(), wh: new Map(), dirty: true, leaf: null, q: '', ph: new Map(), size: '', N: 9, pre: new Map(), F: { st: '', t: 0, k: '', f: '' }, lg: null, top: 0, fan: null };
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
/* tipologie, mondi, sagome (26/12/2026) */
.cf .wd{position:absolute;inset:.6em;border-radius:.9em;display:none}.cf.w-anim .wd{display:block;background:radial-gradient(circle,rgba(0,0,0,.9) 34%,transparent 38%) 0 0/.95em .95em,radial-gradient(circle,var(--u) 26%,transparent 30%) .48em .48em/.95em .95em;-webkit-mask:radial-gradient(74% 56% at 50% 38%,transparent 62%,#000);mask:radial-gradient(74% 56% at 50% 38%,transparent 62%,#000);box-shadow:inset 0 0 0 .32em #08090b}
.cf.w-gioco .wd{display:block;background:repeating-linear-gradient(0deg,rgba(0,0,0,.42) 0 .14em,transparent .14em .55em),repeating-linear-gradient(90deg,rgba(0,0,0,.3) 0 .1em,transparent .1em .55em);-webkit-mask:radial-gradient(74% 56% at 50% 38%,transparent 50%,#000);mask:radial-gradient(74% 56% at 50% 38%,transparent 50%,#000)}
.al-bk .cf.w-anim .wd{background-size:1.5em 1.5em;background-position:0 0,.75em .75em}
.si{position:absolute;inset:0;overflow:hidden;border-radius:inherit;pointer-events:none}.si img{position:absolute;left:19%;top:15%;width:62%;height:auto;opacity:.5}.si svg{position:absolute;inset:0;width:100%;height:100%}.si path{fill:color-mix(in srgb,var(--u) 16%,#08090c);stroke:color-mix(in srgb,var(--u) 80%,#fff);stroke-width:1.6;stroke-opacity:.75}
.ca.no .cf>svg{opacity:.8}.ca.no .nu{opacity:.75}
/* titolo completo: il sigillo di ceralacca d'oro */
.ca.se.fu{background:radial-gradient(90% 60% at 50% 36%,color-mix(in srgb,var(--u) 50%,#4a3510),#1a1206);box-shadow:0 3px 8px rgba(0,0,0,.65),inset 0 0 0 .5em #e9c25c,inset 0 0 0 .8em #6d4b10}.ca.se.fu .pl i{color:#ffe08a}
.al-se{position:absolute;right:.7em;top:.7em;width:8em;height:8em;z-index:2;filter:drop-shadow(0 .2em .3em rgba(0,0,0,.6))}.al-se.st{animation:alseal .75s cubic-bezier(.2,.9,.3,1.1) .25s both}@keyframes alseal{0%{transform:scale(3.4) rotate(-38deg);opacity:0}60%{transform:scale(.88) rotate(4deg);opacity:1}100%{transform:none}}
/* ---- la libreria: cosa manca, cosa è quasi finito ---- */
.al-h2{display:flex;align-items:baseline;justify-content:space-between;gap:12px;margin:26px 16px 12px}.al-h2 b{font:800 26px/1 var(--font-display);text-transform:uppercase}.al-h2 span{font:600 14px/1.2 var(--font-ui);color:var(--ik2)}
.al-nx{display:flex;gap:12px;overflow:auto;padding:2px 16px 10px;scrollbar-width:none;--iw:128px;--ih:179px}.al-nx::-webkit-scrollbar{display:none}.al-nx>div{flex:none;width:var(--iw)}.al-nx .al-b{width:100%;height:44px;margin-top:9px;padding:0 6px;font-size:14px}
.al-qs{display:grid;gap:10px;padding:0 16px}.al-q{display:grid;grid-template-columns:92px 1fr;align-items:center;gap:14px;min-height:68px;padding:8px 14px 8px 10px;border:0;border-radius:14px;background:linear-gradient(90deg,color-mix(in srgb,var(--u) 38%,#17181d),#17181d 70%);color:inherit;text-align:left}
.al-q b{display:block;font:700 15px/1.2 var(--font-ui)}.al-q small{display:block;margin-top:3px;font:600 13px/1.2 var(--font-ui);color:var(--ik2)}.al-q i,.al-hd i{display:block;height:5px;margin-top:8px;border-radius:3px;background:rgba(255,255,255,.14);overflow:hidden}.al-q i::before,.al-hd i::before{content:"";display:block;height:100%;width:var(--w);border-radius:3px;background:linear-gradient(90deg,#c98a1e,#ffe28a)}
.al-two{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}
.al-rr button{display:block;width:100%;min-height:58px;padding:4px 0;border:0;border-radius:10px;background:none;color:inherit;font:inherit}
.al-fi label{display:flex;gap:8px;margin:0}.al-fi label input{flex:1;min-width:0}.al-fi label .al-b{flex:none;height:46px}
.al-fi label+div button{height:44px}
.al-bi.z .al-co{filter:saturate(.35) brightness(.62)}.al-bi.z>em{opacity:.75}
.al-bi.fu .al-co{background:linear-gradient(90deg,rgba(0,0,0,.6) 0,rgba(0,0,0,.1) 5%,rgba(255,255,255,.35) 8%,rgba(0,0,0,.38) 10.5%,transparent 14%,transparent 60%,rgba(0,0,0,.25)),linear-gradient(130deg,#8a5a10,#ffe9a0 28%,#b87d1c 48%,#ffe08a 66%,#8a5a10)}.al-bi.fu .no{color:#2b1a02;text-shadow:0 1px 0 rgba(255,255,255,.5)}.al-bi.fu .al-lg{mix-blend-mode:normal;background:#1a1003;border-radius:4px}.al-bi.fu>em{color:#ffdc74}
/* ---- il raccoglitore: titolo sopra, azioni sotto ---- */
.al-rm{grid-template-rows:auto auto auto;align-content:center;justify-items:center;gap:14px;place-items:center}
.al-hd,.al-ft{width:var(--bw);display:flex;align-items:center;gap:14px;min-height:52px}.al-hd[hidden],.al-ft[hidden]{display:none}
.al-hd{border:0;padding:0;background:none;color:inherit;text-align:left}.al-hd>div{flex:1;min-width:0}.al-hd b{display:block;font:700 16px/1.2 var(--font-ui);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.al-hd small{font:600 14px/1.3 var(--font-ui);color:var(--ik2)}.al-hd i{margin-top:6px}.al-hd .lo{flex:none;width:104px;height:54px;display:grid;place-items:center;border-radius:10px;background:color-mix(in srgb,var(--u) 26%,#1b1d23)}.al-hd .al-se{position:static;flex:none;width:46px;height:46px}
.al-ft{justify-content:center;gap:8px}
/* il foglio che si piega: strisce affiancate, ognuna girata per conto suo (niente preserve-3d né backface-visibility: sull'iPhone tradivano) */
.al-cu{position:absolute;inset:0;perspective:1700px;perspective-origin:50% 50%;pointer-events:none;z-index:3}
.al-st{position:absolute;top:0;bottom:0;left:0;overflow:hidden;transform-origin:0 50%;will-change:transform}.al-st.w{overflow:visible}
.al-st>div{position:absolute;top:0;bottom:0}.al-st .bf{visibility:hidden}.al-st.k .ff{visibility:hidden}.al-st.k .bf{visibility:visible}
.al-st>b{position:absolute;inset:0;opacity:0;will-change:opacity;background:linear-gradient(90deg,#000,transparent)}.al-st>b+b{background:linear-gradient(270deg,#000,transparent)}
.al-st .fo{animation:none}.al-bf .al-pk{overflow:hidden}.al-bc{position:absolute;inset:0;margin:auto;width:var(--iw);height:var(--ih);border-radius:6px;display:grid;place-items:center;background:radial-gradient(70% 55% at 50% 45%,rgba(255,255,255,.2),transparent),linear-gradient(rgba(0,0,0,.05),rgba(0,0,0,.4)),var(--b);box-shadow:inset 0 0 0 .2em rgba(255,255,255,.5)}.al-bc img{width:70%;transform:scaleX(-1)}
.al-ds{position:absolute;z-index:2;top:0;bottom:0;left:0;width:46%;opacity:0;pointer-events:none;background:linear-gradient(90deg,rgba(0,0,0,.85),rgba(0,0,0,.35) 40%,transparent);will-change:transform,opacity}
.al-bk{transition:none}.al-bk.rb{transition:transform .35s cubic-bezier(.2,.9,.3,1.3)}
/* ---- pannelli: filtri, foto in serie, titolo completato ---- */
.al-ov{position:absolute;inset:0;z-index:7;display:flex;flex-direction:column;background:#0c0d10;animation:cfade .2s ease-out}
.al-ov>header{flex:none;display:flex;align-items:center;gap:10px;padding:max(8px,env(safe-area-inset-top,0px)) 12px 8px 16px}.al-ov>header b{flex:1;font:800 24px/1 var(--font-display);text-transform:uppercase}
.al-ov>main{flex:1;min-height:0;overflow:auto;padding:0 16px 20px;overscroll-behavior:contain}.al-ov>footer{flex:none;display:flex;gap:8px;padding:10px 16px max(14px,env(safe-area-inset-bottom,0px));background:#0c0d10}.al-ov>footer .al-b{flex:1;padding:0 10px}
.al-ov h4{margin:20px 0 10px;font:700 15px/1.2 var(--font-ui)}.al-ch{display:flex;flex-wrap:wrap;gap:8px}.al-ch button{min-height:44px;padding:0 14px;border-radius:12px;border:0;background:#1f2128;color:#f3f1ec;font:600 15px/1 var(--font-ui)}.al-ch button.on{background:#f3f1ec;color:#111}
.al-ch.lg{display:grid;grid-template-columns:repeat(auto-fill,minmax(54px,1fr))}.al-ch.lg button{padding:0;height:60px;display:grid;place-items:center;background:none}.al-ch.lg img{width:50px;max-height:50px;object-fit:contain}.al-ch.lg button.on{background:#f3f1ec}
.ab-p{display:grid;grid-template-columns:112px 1fr;gap:14px;align-items:center;margin:4px 0 14px}.ab-p>div:first-child{width:112px;height:157px;border-radius:9px;overflow:hidden;background:#1c1e24}.ab-p img{width:100%;height:100%;object-fit:cover}.ab-p b{display:block;font:700 18px/1.25 var(--font-ui)}.ab-p p{margin:6px 0 0;font:500 15px/1.35 var(--font-ui);color:var(--ik2)}
.al-ov input[type=search]{height:46px;width:100%;padding:0 16px;border-radius:12px;border:1px solid rgba(255,255,255,.22);background:#17181d;color:#f3f1ec;font:500 16px/1 var(--font-ui);-webkit-user-select:text;user-select:text}
.ab-l .al-l em{color:#ffdc74}
.al-pt{align-items:center;justify-content:center;gap:22px;text-align:center;overflow:hidden;background:radial-gradient(70% 50% at 50% 42%,color-mix(in srgb,var(--u) 50%,#2a1c05),#070504 80%)}.al-pt .ca{--iw:min(62vw,260px);--ih:calc(var(--iw)*1.4);animation:alpt .7s cubic-bezier(.2,.9,.3,1.15) both}@keyframes alpt{from{transform:translateY(60px) scale(.6) rotate(-8deg);opacity:0}}
.al-pt h2{margin:0;font:800 34px/1 var(--font-display);text-transform:uppercase}.al-pt p{margin:-12px 0 0;font:600 16px/1.3 var(--font-ui);color:#ffe28a}.al-pt u{position:absolute;left:50%;top:40%;width:7px;height:11px;border-radius:2px;background:linear-gradient(#fff3c0,#c98a1e);animation:alpz 1.9s cubic-bezier(.12,.7,.4,1) .75s both}@keyframes alpz{0%{transform:translate(0,0);opacity:0}8%{opacity:1}100%{transform:translate(var(--x),var(--y)) rotate(var(--r));opacity:0}}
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
@media (prefers-reduced-motion:reduce){.ca .fo,.ca.new,.al-se.st,.al-pt .ca,.al-ov{animation:none}.al-pt u{display:none}}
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
  AL.U = [...M.values()].sort((a, b) => a.g - b.g || (a.g < 2 ? num(a) - num(b) : alNm(a).localeCompare(alNm(b), 'it'))); AL.pos = new Map(); AL.tier = new Map(); AL.kd = new Map(); AL.wd = new Map(); AL.fm = new Map(); AL.pre.clear(); AL.B = []; AL.wh = new Map();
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
    B.Q = []; for (const S of B.S){ if (B.Q.length % AL.N === AL.N - 1) B.Q.push(null); S.p = 1 + Math.floor(B.Q.length / AL.N); B.Q.push(S); for (const ci of S.L){ AL.wh.set(ci, [bi, 1 + Math.floor(B.Q.length / AL.N)]); B.Q.push(ci); const m = CARDS.pm[S.pi] || {}; AL.wd.set(ci, CARDS.cards[ci].k === 'wi' ? 'wi' : m.ty === 'gioco' ? 'gioco' : m.ty === 'anim' || m.st === 'Anim' ? 'anim' : 'cine'); } } B.n = Math.ceil(B.Q.length / AL.N);
  });
  if (AL.b) AL.b = AL.b.v ? AL.b.mk() : AL.B.find(B => B.id === AL.b.id) || null; AL.dirty = false;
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
/* tipologie (26/12/2026): ogni carta ha la cornice del suo mestiere, la rarità ne cambia il metallo e gli ornamenti */
const AL_KD = { eroe: ['Eroe', 'Eroi'], nemico: ['Nemico', 'Nemici'], squadra: ['Agente', 'Agenti e soldati'], civile: ['Civile', 'Civili'], cosmo: ['Entità cosmica', 'Entità cosmiche'] };
const AL_WD = { cine: 'cinema e serie', wi: 'What If…?', anim: 'animazione', gioco: 'videogiochi' };
const KD_CO = /\b(celestial\w*|galactus|uatu|osservator\w*|watcher\w*|l.eminenza|l.esecutore|l.incarnato|eternita|eternity|tribunale vivente|living tribunal|dormammu|shuma-gorath|surtur|knull|ego|khonshu|ammit|bast|zeus|tiamut|arishem|gran maestro|grandmaster|collezionista|the collector|collector|oblio|entropy|fenice oscura|ghost of galactus|hala|mephisto|mefisto|chthon|cyttorak|onslaught|il distruttore di mondi)\b/;
const KD_HE = /^(iron man|ironheart|rescue|iron lad|war machine|iron patriot|captain america|capitan america|captain carter|u\.?s\.? agent|falcon|winter soldier|soldato d.inverno|white wolf|thor|mighty thor|party thor|valchiria|valkyrie|heimdall|lady sif|sif|beta ray bill|korg|miek|smart hulk|hulk|she-hulk|a-bomb|skaar|doc samson|black widow|vedova nera|red guardian|hawkeye|occhio di falco|ronin|mockingbird|ant-man|giant-man|wasp|stature|stinger|cassie lang|black panther|shuri|okoye|m.baku|nakia|ayo|vision|visione|white vision|scarlet witch|wiccan|speed|quicksilver|doctor strange|dottor strange|strange|wong|clea|l.antico|the ancient one|america chavez|miss america|brother voodoo|ms\.? marvel|captain marvel|capitan marvel|photon|binary|star-lord|starlord|gamora|drax.*|groot|king groot|baby groot|rocket.*|mantis|nebula|adam warlock|cosmo|yondu.*|kraglin.*|nova|kid nova|howard the duck|howard il papero|spider-.*|.*spider-man.*|scarlet spider|iron spider|kid arachnid|ghost-spider|silk|agent venom|anti-venom|black cat|gatta nera|deadpool|.*pool|wolverine|arma x|x-23|laura.*|logan|daken|professor x|professore x|gambit|rogue|storm|tempesta|cyclops|ciclope|beast|la bestia|bestia|iceman|uomo ghiaccio|nightcrawler|colossus|colosso|jubilee|psylocke|bishop|cable|domino|shadowcat|havok|polaris|angel|angelo|archangel|forge|sunfire|dazzler|wolfsbane|cannonball|multiple man|banshee|longshot|sunspot|magma|magik|morph|phoenix|fenice|marvel girl|negasonic.*|firestar|mister fantastic|mr\.? fantastic|invisible woman|donna invisibile|human torch|torcia umana|the thing|la cosa|h\.?e\.?r\.?b\.?i\.?e\.?|silver surfer|daredevil|punisher|the punisher|luke cage|power man|misty knight|jessica jones|jewel|hellcat|iron fist|colleen wing|white tiger|echo|elektra|moon knight|mr\. knight|scarlet scarab|ghost rider|shang-chi|xialing|katy|blade|quake|slingshot|cloak|dagger|medusa|black bolt|freccia nera|karnak|gorgon|crystal|namor|sentry|songbird|werewolf by night|man-thing|elsa bloodstone|squirrel girl|nico minoru|sister grimm|karolina dean|chase stein|molly hayes|gertrude yorkes|hiro|baymax|gogo|go go tamago|honey lemon|wasabi|fred|fredzilla|sersi|ikaris|thena|makkari|phastos|gilgamesh|ajak|druig|sprite|kingo|kahhori|sylvie|wonder man|hercules|eros|starfox|pip.*|solarman|monica rambeau|nick fury|spider|capitan bretagna|captain britain|triton|union jack|hit-monkey|doc green|red hulk|hulk rosso|moon girl|battlestar|hulkling|frigga|odino?|devil dinosaur|patriot|eli bradley|isaiah bradley|kamala.*|tigra|hepzibah|corsair)$/;
const KD_VI = /^(loki|.*\bloki\b.*|thanos|il titano folle|corvus glaive|proxima midnight|ebony maw|fauce d.ebano|cull obsidian|black dwarf|supergiant|iron monger|whiplash|crimson dynamo|mandarino|il mandarino|the mandarin|mandarin|madame masque|blizzard|living laser|killian|aldrich killian|justin hammer|titanium man|ghost|red skull|teschio rosso|crossbones|barone .*|baron .*|zemo|arnim zola|madame hydra|viper|hive|taskmaster|dreykov|malekith.*|algrim|kurse|hela|skurge|executioner|esecutore|enchantress|incantatrice|laufey|gorr.*|ymir|abomin.*|the leader|leader|il capo|absorbing man|uomo assorbente|wrecker|bulldozer|piledriver|thunderball|killmonger|klaw|ulysses klaue|man-ape|yellowjacket|m\.?o\.?d\.?o\.?k\.?|kang.*|immortus|rama-tut|.*ultron|ultimo|ronan.*|l.accusatore|yon-rogg|dar-benn|supremor|korath.*|ayesha|high evolutionary|alto evoluzionario|taserface|prowler|green goblin|goblin|hobgoblin|demogoblin|doctor octopus|doc ock|dottor octopus|electro|sandman|uomo sabbia|lizard|vulture|avvoltoio|scorpion|scorpione|mysterio|rhino|shocker|kraven.*|chameleon|camaleonte|tombstone|tinkerer|hammerhead|hydro-man|molten man|silvermane|boomerang|beetle|jackal|jack o.lantern|morbius|venom|carnage|riot|toxin|shriek|scream|phage|lasher|agony|the spot|spot|macchia|big wheel|white rabbit|speed demon|overdrive|big man|smythe|spider-slayer.*|alistair smythe|rocket racer|swarm|calypso|kingpin.*|wilson fisk|bullseye|muse|typhoid mary|jigsaw|kilgrave|purple man|cottonmouth|black mariah|diamondback|shades|bushmaster|davos|steel serpent|madame gao|arthur harrow|blackheart|magneto|mystica|mystique|sabretooth|juggernaut|fenomeno|toad|pyro|blob|avalanche|emma frost|white queen|apocalisse|apocalypse|mister sinister|sinistro|sauron|lady deathstrike|omega red|silver samurai|mojo|spiral|sentinel.*|sentinella.*|bolivar trask|mastermind|nimrod|master mold|william stryker|deathbird|arcade|callisto|cassandra nova|ajax|francis|black tom.*|stryfe|selene|doctor doom|dottor destino|destino|victor von doom|mole man|uomo talpa|super-skrull|puppet master|terrax.*|annihilus|trapster|wizard|il mago|the wizard|blastaar|diablo|red ghost|molecule man|dragon man|klaw|graviton|grant ward|madame web nera|ezekiel.*|wenwu|razor fist|death dealer|deacon frost|dracula|yokai|obake|agatha.*|mordo|il cappellaio|the hood|hood|maximus|psycho-man|titania|zarda|grim reaper|grandmaster|bloodaxe|whirlwind|egghead|radioactive man|melter|unicorn|living mummy|attuma|krang|byrrah|fin fang foom|void|arclight|exterminator|conte nefaria|count nefaria|man-spider|.*goblin|valentina.*|kasady|gargan|a\.?i\.?m\.?.*)$/;
const KD_FV = /hydra|ordine nero|black order|confraternita|la mano|\bgang\b|criminal|orda|sinistri|signori del male|maggia|inner demons|hellfire|club infernale|circolo interno|cabala|cabal|latveria|purificatori|cavalieri di apocalisse|elfi oscuri|legione di ultron|pride|a\.i\.m|mafia|watchdogs|dora assassin|vampir|zombie|non morti|tracksuit|dreykov|stanza rossa/;
const KD_BV = /\b(nemic[oai]|avversari[oa]|criminal[ei]|malvagi\w*|supercattiv\w*|cattiv[oa]|antagonist\w*|tiranno|assassin[oa]|\bboss\b|terrorist\w|gangster|scagnozz\w|sgherr\w|sicari[oa]|ladr[oa]|trafficant\w|rapinator\w|mafios\w|conquistator\w|signore della guerra|strega malvagia|demone|vampir[oa])\b/;
const KD_FE = /avengers|vendicatori|x-men|fantastici quattro|guardiani della galassia|eterni\b|defenders|difensori|new warriors|champions|runaways|x-force|spider-society|new mutants|nuovi mutanti|giovani mutanti|young avengers|thunderbolts|deadpool corps|howling commandos|inumani|big hero 6|spider-|illuminati|figli della mezzanotte/;
const KD_SQ = /s\.?h\.?i\.?e\.?l\.?d|s\.w\.o\.r\.d|\btva\b|minutemen|nova corps|dora milaje|esercito|marina|aeronautica|polizia|nypd|\bfbi\b|\bcia\b|\bo\.?d\.?i\.?n|guardia|starforce|\bssr\b|damage control|ravager|einherjar|valchirie|marines|militar|kingsguard|interpol|dea\b|u\.s\. /;
const KD_BS = /\b(agente|agenti|soldat\w*|sergente|capitano|colonnello|tenente|generale|maggiore|ufficiale|guardia|guardie|poliziott\w|detective|sceriff\w|militare|cacciator[ei]|guerrier\w|pilota|mercenari\w|ranger|marine)\b/;
function alKd1(c){ // solo da quello che il fascicolo dice di sé: [tipo, quanto è sicuro]
  const N = x => norm(x || '').replace(/["“”]/g, '').trim(), as = [...(c.a || '').split(/[\/,;]/), c.n].map(x => N(x).replace(/^(mecha-|mech |\(chibi\) )/, '')).filter(Boolean), f = N(c.f), sp = N(c.sp), b = N((c.b || '').split(/[.!?](?:\s|$)/)[0]), p = N(c.p);
  if (as.some(x => KD_HE.test(x))) return ['eroe', 3]; if (as.some(x => KD_CO.test(x)) || /celestial|osservator|onnipotenza/.test(f) || /celestiale|^osservatore|^divinita|anziano dell|entita/.test(sp)) return ['cosmo', 3]; if (as.some(x => KD_VI.test(x))) return ['nemico', 3];
  if (KD_FV.test(f) && !/ex |poi /.test(f)) return ['nemico', 2]; if (KD_BV.test(b) && !/vittim|contro|figli[oa] d|moglie d|padre d|madre d|amic[oa]/.test(b)) return ['nemico', 2]; if (KD_FE.test(f)) return ['eroe', 2]; if (/supereroe|supereroina|\beroe\b|\beroina\b/.test(b)) return ['eroe', 2];
  if (KD_SQ.test(f) || KD_BS.test(b)) return ['squadra', 1]; if (/demone|vampir|zombie|simbiont/.test(sp)) return ['nemico', 1]; if ((c.a && !/^nessun/.test(p) && p) || /mutant|inuman|potenziat|stregon/.test(sp)) return ['eroe', 1]; return c.a ? ['nemico', 0] : ['civile', 0];
}
function alKd(ci){ // chi dice poco di sé prende il mestiere delle sue altre versioni
  let k = AL.kd.get(ci); if (k) return k; const c = CARDS.cards[ci]; let r = alKd1(c); if (r[1] < 2){ const V = {}; for (const i of c.ov || []) if (CARDS.cards[i]){ const q = alKd1(CARDS.cards[i]); if (q[1] >= 2) V[q[0]] = (V[q[0]] || 0) + 1; } const e = Object.entries(V).sort((a, b) => b[1] - a[1])[0]; if (e && e[1] > 1 && e[1] > (c.ov || []).length * 0.4) r = [e[0], 1]; }
  AL.kd.set(ci, k = r[0]); return k;
}
const alWd = ci => AL.wd.get(ci) || 'cine';
const KD_GL = { eroe: 'M0-8L2.3-2.6 8-2.5 3.6 1.2 5.1 7 0 3.7-5.1 7-3.6 1.2-8-2.5-2.3-2.6Z', nemico: 'M-7-8L-2.6-3.2H2.6L7-8 6.4 1 0 8-6.4 1ZM-4-.6L-1.2 1.4-3.6 2.4ZM4-.6L1.2 1.4 3.6 2.4Z', squadra: 'M0-8L7-5V1C7 5 3 7.4 0 8.4-3 7.4-7 5-7 1V-5ZM-4.4-1.4V1.2L0 4.6 4.4 1.2V-1.4L0 2Z', civile: 'M0-7.6A3.7 3.7 0 1 1 0-.2 3.7 3.7 0 1 1 0-7.6ZM-6.6 7.4C-6.6 2.8-3.6 1.2 0 1.2S6.600 2.800 6.600 7.400Z', cosmo: 'M0-4.600A4.600 4.600 0 1 1 0 4.600 4.600 4.600 0 1 1 0-4.600ZM-9.500 3.200C-6-.5 4-5.600 9.500-4.400 6.500-.6-3.500 4.800-9.500 3.200ZM-7 2.400C-2.500 2.700 4.500-.8 7-3.400 2.500-3.400-4-.6-7 2.400Z' };
function alInk(t, kd, wd){ const Y = 250; // cornice, targa (comincia a Y), gemme; più la carta è rara più è lavorata
  const w = t * 13, x0 = 125 - w / 2, l = x0 - 20, r = 250 - l; let g = '', ed, pl, ex = '', fx = ''; for (let i = 0; i < t; i++) g += `M${x0 + 6.5 + i * 13} ${Y - 7}l6 7-6 7-6-7z`; const m = (f, k) => f(1, 0) + f(-1, 250), sx = (s, o) => x => (o + s * x).toFixed(1);
  if (kd === 'nemico'){ // punte e artigli
    ed = 'M14 46L20 14H104L125 24L146 14H230L236 46V120L230 134L236 148V300L222 336H146L125 327L104 336H28L14 300V148L20 134L14 120Z'; pl = `M14 ${Y + 20}L44 ${Y + 4}L52 ${Y + 13}L${l - 2} ${Y - 5}L${l + 14} ${Y + 7}H${r - 14}L${r + 2} ${Y - 5}L198 ${Y + 13}L206 ${Y + 4}L236 ${Y + 20}`;
    if (t > 2) ex += m((s, o) => { const X = sx(s, o); return `M${X(14)} 62L${X(28)} 50L${X(20)} 34M${X(14)} 78L${X(24)} 70`; }); if (t > 3) ex += m((s, o) => { const X = sx(s, o); return `M${X(14)} ${Y + 6}L${X(30)} ${Y - 26}L${X(34)} ${Y - 4}M${X(38)} ${Y - 6}L${X(50)} ${Y - 20}L${X(54)} ${Y - 2}`; }); if (t > 4) ex += 'M104 14L125 38L146 14M112 14L125 30L138 14';
  } else if (kd === 'squadra'){ // telaio tecnico, angolari, tacche
    ed = 'M14 14H92L98 20H152L158 14H236V336H158L152 330H98L92 336H14Z'; pl = `M14 ${Y + 12}H${l + 4}V${Y - 1}H${r - 4}V${Y + 12}H236`; ex = m((s, o) => { const X = sx(s, o); return `M${X(20)} 44V20H${X(44)}M${X(20)} 306V330H${X(44)}`; });
    if (t > 2) ex += m((s, o) => { const X = sx(s, o); let q = ''; for (let i = 0; i < 5; i++) q += `M${X(20 + i * 7)} ${Y + 7}L${X(25 + i * 7)} ${Y - 1}`; return q; }); if (t > 3) ex += m((s, o) => { const X = sx(s, o); let q = ''; for (let i = 0; i < 9; i++) q += `M${X(14)} ${96 + i * 11}H${X(i % 4 ? 19 : 25)}`; return q; }); if (t > 4) ex += 'M98 20V28H152V20M108 28V34H142V28';
  } else if (kd === 'civile'){ // semplice, da album di famiglia
    ed = 'M30 14H220Q236 14 236 30V320Q236 336 220 336H30Q14 336 14 320V30Q14 14 30 14Z'; pl = `M14 ${Y + 12}H${l + 10}Q${l + 16} ${Y + 12} ${l + 18} ${Y + 6}Q${l + 20} ${Y} ${l + 26} ${Y}H${r - 26}Q${r - 20} ${Y} ${r - 18} ${Y + 6}Q${r - 16} ${Y + 12} ${r - 10} ${Y + 12}H236`;
    if (t > 2) ex += m((s, o) => { const X = sx(s, o); return `M${X(20)} 40Q${X(20)} 20 ${X(40)} 20M${X(20)} 310Q${X(20)} 330 ${X(40)} 330`; }); if (t > 3) ex += `M24 ${Y + 6}H${l + 6}M226 ${Y + 6}H${r - 6}`; if (t > 4) ex += m((s, o) => { const X = sx(s, o); return `M${X(14)} ${Y - 6}Q${X(34)} ${Y - 8} ${X(40)} ${Y - 24}Q${X(46)} ${Y - 8} ${X(66)} ${Y - 6}`; });
  } else if (kd === 'cosmo'){ // orbite e orizzonte di un pianeta
    ed = 'M14 60Q14 14 60 14H190Q236 14 236 60V290Q236 336 190 336H60Q14 336 14 290Z'; pl = `M14 ${Y + 24}Q125 ${Y - 16} 236 ${Y + 24}`; ex = `M14 ${Y + 15}Q125 ${Y - 25} 236 ${Y + 15}`;
    if (t > 2) ex += m((s, o) => { const X = sx(s, o); return `M${X(20)} 74Q${X(20)} 20 ${X(74)} 20`; }); if (t > 3) ex += `M14 ${Y - 30}Q60 ${Y - 6} 125 ${Y - 6}T236 ${Y - 30}`; if (t > 4) ex += `M14 110Q34 175 14 240M236 110Q216 175 236 240`;
  } else {
    ed = 'M14 25L25 14H225L236 25V325L225 336H25L14 325Z'; pl = `M14 ${Y + 12}H${l}L${l + 12} ${Y}H${r - 12}L${r} ${Y + 12}H236`;
    if (t > 2) ex += 'M20 292V320L30 330H60M190 330H220L230 320V292'; if (t > 3) ex += `M14 ${Y - 7}H${l - 16}L${l - 4} ${Y - 17}M236 ${Y - 7}H${r + 16}L${r + 4} ${Y - 17}M14 ${Y - 14}H${l - 34}M236 ${Y - 14}H${r + 34}`; if (t > 4) ex += `M14 ${Y - 21}C34 ${Y - 21} 38 ${Y - 36} 56 ${Y - 38}M236 ${Y - 21}C216 ${Y - 21} 212 ${Y - 36} 194 ${Y - 38}`;
  }
  const bt = { nemico: 'V300L222 336H146L125 327L104 336H28L14 300Z', squadra: 'V336H158L152 330H98L92 336H14Z', civile: 'V320Q236 336 220 336H30Q14 336 14 320Z', cosmo: 'V290Q236 336 190 336H60Q14 336 14 290Z' }[kd] || 'V325L225 336H25L14 325Z';
  // il mondo da cui viene: vetro spezzato, pixel (i puntini del fumetto sono nel CSS)
  if (wd === 'wi') fx = `<path d="M250 78L206 92 184 66 158 74M206 92L198 128 212 150 250 158M198 128L168 118M212 150L200 176 214 ${Y - 40}M184 66L176 30 190 0M0 196L38 184 58 204 46 ${Y - 14}M38 184L30 150 0 138M58 204L82 198" stroke="#fff" stroke-opacity=".75" stroke-width="1.1"/><path d="M206 92L184 66 176 30 190 0H250V78ZM38 184L30 150 0 138V196Z" fill="#fff" fill-opacity=".1"/><path d="M206 92L198 128 212 150 250 158V78Z" fill="var(--u)" fill-opacity=".16"/>`;
  else if (wd === 'gioco'){ let q = ''; for (const [x, y] of [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [0, 2], [3, 1], [1, 3], [0, 4], [5, 0]]) q += `M${236 - 9 * (x + 1)} ${Y - 40 - 9 * y}h9v9h-9zM${14 + 9 * x} ${Y - 40 - 9 * y}h9v9h-9z`; fx = `<path d="${q}" fill="var(--u)" fill-opacity=".72"/>`; }
  return `<svg viewBox="0 0 250 350" preserveAspectRatio="none" fill="none" aria-hidden="true">${fx}<path d="${pl}${bt}" fill="rgba(9,10,13,.78)"/><g style="stroke:var(--g)"><path d="${ed}" stroke-width="${kd === 'civile' ? 1 : 1.4}"/><path d="${pl}" stroke-width="2.4"/>${ex ? `<path d="${ex}" stroke-width="1.6"/>` : ''}</g><path d="${g}" style="fill:var(--rc)" stroke="#0b0c0f" stroke-width="1"/><g transform="translate(221 57)"><circle r="13" fill="rgba(9,10,13,.72)" style="stroke:var(--g)" stroke-width="1.2"/><path d="${KD_GL[kd]}" fill-rule="evenodd" style="fill:var(--rc)"/></g></svg>`;
}
/* chi non ha ancora la foto: una sagoma in controluce davanti allo stemma della sua famiglia */
const KD_SI = {
  eroe: 'M125 78C146 78 157 94 156 114C155 130 150 141 143 148V160C164 168 190 170 202 188C212 206 216 250 218 300H32C34 250 38 206 48 188C60 170 86 168 107 160V148C100 141 95 130 94 114C93 94 104 78 125 78ZM60 176C40 200 24 250 20 300H46C44 250 48 206 60 176ZM190 176C210 200 226 250 230 300H204C206 250 202 206 190 176Z',
  nemico: 'M125 64L138 80C152 86 160 100 158 118C157 132 152 142 145 150C150 158 160 160 172 164L206 152L200 176C212 200 218 250 222 300H28C32 250 38 200 50 176L44 152L78 164C90 160 100 158 105 150C98 142 93 132 92 118C90 100 98 86 112 80Z',
  squadra: 'M125 74C148 74 160 88 160 106H164V116H158C157 132 152 142 144 149V160L190 172C204 178 208 196 210 220L214 300H36L40 220C42 196 46 178 60 172L106 160V149C98 142 93 132 92 116H86V106H90C90 88 102 74 125 74Z',
  civile: 'M125 84C144 84 153 98 152 114C151 130 146 140 140 146V160C158 168 182 172 190 192C198 214 200 256 202 300H48C50 256 52 214 60 192C68 172 92 168 110 160V146C104 140 99 130 98 114C97 98 106 84 125 84Z',
  cosmo: 'M125 52C160 52 174 78 171 104C169 126 158 146 148 154C150 164 160 168 176 172C200 180 214 196 220 220C228 250 230 280 232 300H18C20 280 22 250 30 220C36 196 50 180 74 172C90 168 100 164 102 154C92 146 81 126 79 104C76 78 90 52 125 52Z' };
function alSil(ci){
  const f = alFam(ci), F = f && AL.re.f[f]; return `<span class="si">${F ? `<img src="retro/${f}-v${AL.re.v}.webp" alt="" draggable="false" decoding="async">` : ''}<svg viewBox="0 0 250 350" preserveAspectRatio="none" aria-hidden="true"><path d="${KD_SI[alKd(ci)]}"/></svg></span>`;
}
const alShort = n => n.replace(/\s*["“][^"”]+["”]\s*/, ' ').trim();
// il corpo del nome si misura col carattere vero: una riga se ci sta grande, altrimenti due
const alW = (() => { const x = document.createElement('canvas').getContext('2d'), f = getComputedStyle(document.documentElement).getPropertyValue('--font-display') || 'sans-serif', M = new Map(); x.font = `800 100px ${f}`; return s => { let w = M.get(s); if (w == null){ w = x.measureText(s.toUpperCase()).width / 100 * 1.02; if (document.fonts.check(`800 20px ${f}`)) M.set(s, w); } return w; }; })();
function alPrint(ci, full){
  const c = CARDS.cards[ci], n = AL.pos.get(ci)[1], nm = full ? c.n : alShort(c.n), one = Math.min(3.7, 20.4 / alW(nm)), wd = Math.max(...nm.split(/\s+/).map(alW)), two = Math.min(c.a ? 2.35 : 2.9, 20.4 / wd, 38 / alW(nm)), l2 = one < 2.3 && two > one && / /.test(nm), ns = l2 ? two : one;
  return `${alPh(ci) ? '' : alSil(ci)}<span class="cf w-${alWd(ci)}"><span class="wd"></span>${alInk(alTier(ci), alKd(ci), alWd(ci))}<span class="ug"><b>${esc(alCd(AL.U[AL.pos.get(ci)[0]].uc))}</b></span><span class="nu">${n}</span><span class="pl"><b style="--ns:${ns.toFixed(2)}em${l2 ? '' : ';white-space:nowrap'}">${esc(nm)}</b>${c.a ? `<i>${esc(c.a)}</i>` : ''}</span></span>`;
}
/* ---- il retro: di chi è la famiglia (regole in data/retri.json, scritte in tools/retri.py) ---- */
function alFam(ci){ let f = AL.fm.get(ci); if (f === undefined && AL.re){ f = alFam0(ci); AL.fm.set(ci, f); } return f || null; }
function alFam0(ci){
  const R = AL.re, c = CARDS.cards[ci]; if (!R) return null; if (!R.rx){ R.rx = {}; for (const k of ['nome', 'aff', 'tit']) R.rx[k] = R[k].map(([f, r]) => [f, new RegExp(r)]); }
  const N = s => norm(s || '').trim().replace(/^mecha-/, ''), hit = (L, s) => { const x = s && L.find(([, r]) => r.test(s)); return x ? x[0] || '' : null; }, me = N(c.n), own = hit(R.rx.nome.filter(([f]) => f === 'miles' || f === 'gwen'), me); if (own) return own;
  for (const s of [...(c.a || '').split('/'), c.n]){ const f = hit(R.rx.nome, N(s)); if (f != null) return f; } const w = AL.wh.get(ci), S = w && AL.B[w[0]].S.find(S => S.L.includes(ci));
  const af = hit(R.rx.aff, N(c.f)); return af != null ? af : (S ? hit(R.rx.tit, N(CARDS.prods[S.pi][1])) : null);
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
/* ---- l'inquadratura (26/12/2026): la figura più intera possibile, ben centrata; mai ingrandita sul volto (l'utente l'ha provato e scartato) ----
   data/volti.json dice dov'è il volto in ogni foto: file = [centro x, centro y, altezza, larghezza/altezza della foto] (frazioni), controllato a occhio su tutte le 230 foto del 26/12/2026.
   Una foto nuova la guarda il telefono (alLook) con lo stesso riconoscitore (data/viso.json, OpenCV LBP) e se lo ricorda in stl-volti-v1. L'inquadratura fatta a mano nel fascicolo (doc.photoCrop) vince sempre. */
const ALVO = 'stl-volti-v1';
function alCrop(f){ // [x%, y%, ingrandimento], come photoCrop
  const m = doc.photoCrop && doc.photoCrop[f]; if (m) return m; const v = (AL.vo && AL.vo[f]) || (AL.vm || (AL.vm = (() => { try { return JSON.parse(store.get(ALVO)) || {}; } catch { return {}; } })()))[f]; if (!v){ alLook(f); return [50, 20, 1]; } if (!v[2]) return [50, 20, 1];
  // figura intera: mai ingrandita. Di lato si centra sul personaggio; in verticale resta al centro, ma senza mai tagliare la testa; un primo piano (volto grande) si centra sul volto
  const [cx, cy, s, r] = v, k = r * 1.4, w = Math.min(1, 1 / k), h = Math.min(1, k), q = 0.8 + 0.2 * clamp((s / h - 0.24) * 10, 0, 1), x = clamp(cx * q + 0.5 * (1 - q) - w / 2, 0, 1 - w), y = clamp(cy - 0.95 * s - 0.05 * h, 0, (1 - h) / 2); return [w < 0.999 ? +(x / (1 - w) * 100).toFixed(1) : 50, h < 0.999 ? +(y / (1 - h) * 100).toFixed(1) : 50, 1];
}
const alCss = f => { const c = alCrop(f); return `object-position:${c[0]}% ${c[1]}%;transform:scale(${c[2]});transform-origin:${c[0]}% ${c[1]}%`; };
// il riconoscitore: finestre di 24 x 24 sulla foto rimpicciolita, una cascata di confronti tra riquadri
function alSee(px, W, H, M){
  const R = []; for (let sc = Math.max(1.15, Math.min(W, H) > 200 ? 1.15 : 1); W / sc > 25 && H / sc > 25; sc *= 1.1){
    const w = Math.floor(W / sc), h = Math.floor(H / sc), I = new Int32Array((w + 1) * (h + 1)), n = w + 1; for (let y = 0; y < h; y++){ let q = 0; const y0 = Math.min(H - 1, Math.floor(y * sc)), y1 = Math.max(y0 + 1, Math.min(H, Math.floor((y + 1) * sc))); for (let x = 0; x < w; x++){ const x0 = Math.min(W - 1, Math.floor(x * sc)), x1 = Math.max(x0 + 1, Math.min(W, Math.floor((x + 1) * sc))); let t = 0; for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) t += px[j * W + i]; q += Math.round(t / ((y1 - y0) * (x1 - x0))); I[(y + 1) * n + x + 1] = I[y * n + x + 1] + q; } }
    const O = M.r.map(([x, y, a, b]) => { const o = []; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) o.push((y + j * b) * n + x + i * a); return o; });
    for (let y = 0; y + 24 <= h; y += 1) for (let x = 0; x + 24 <= w; x += 1){ const b = y * n + x; let ok = true; for (const st of M.s){ let S = 0; for (const k of st[1]){ const o = O[k[0]], g = (i, j) => { const q = j * 4 + i; return I[b + o[q]] - I[b + o[q + 1]] - I[b + o[q + 4]] + I[b + o[q + 5]]; }, c = g(1, 1), v = (g(0, 0) >= c ? 128 : 0) | (g(1, 0) >= c ? 64 : 0) | (g(2, 0) >= c ? 32 : 0) | (g(2, 1) >= c ? 16 : 0) | (g(2, 2) >= c ? 8 : 0) | (g(1, 2) >= c ? 4 : 0) | (g(0, 2) >= c ? 2 : 0) | (g(0, 1) >= c ? 1 : 0); S += k[1][v >> 5] & (1 << (v & 31)) ? k[2] : k[3]; } if (S < st[0]){ ok = false; break; } } if (ok) R.push([(x + 12) * sc, (y + 12) * sc, 24 * sc]); }
  }
  const G = []; for (const r of R){ const g = G.find(g => Math.abs(g.x / g.n - r[0]) < g.s / g.n * 0.3 && Math.abs(g.y / g.n - r[1]) < g.s / g.n * 0.3 && r[2] / (g.s / g.n) < 1.6 && r[2] / (g.s / g.n) > 0.62); if (g){ g.x += r[0]; g.y += r[1]; g.s += r[2]; g.n++; } else G.push({ x: r[0], y: r[1], s: r[2], n: 1 }); }
  let B = null, bs = 0; for (const g of G){ if (g.n < 3) continue; const x = g.x / g.n / W, y = g.y / g.n / H, s = g.s / g.n, k = Math.sqrt(g.n) * Math.pow(s / Math.min(W, H), 0.8) * (y > 0.62 ? 0.25 : 1) * (1 - Math.abs(x - 0.5)); if (k > bs){ bs = k; B = [x, y, s / H]; } } return B;
}
const alQ = []; let alQon = false;
function alLook(f){ if (alQ.includes(f)) return; alQ.push(f); if (!alQon){ alQon = true; setTimeout(alLook1, 80); } }
async function alLook1(){
  try { while (alQ.length && AL.on){ const f = alQ[0]; let v = null; try {
    if (!AL.vi) AL.vi = await fetchJson('data/viso.json'); const u = srcFor(f), im = new Image(); if (/^https?:/.test(u) && !u.startsWith(location.origin)) im.crossOrigin = 'anonymous'; im.src = u; await im.decode(); const nw = im.naturalWidth, nh = im.naturalHeight, k = Math.min(1, 240 / Math.max(nw, nh)), W = Math.round(nw * k), H = Math.round(nh * k), c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, W, H);
    const d = x.getImageData(0, 0, W, H).data, p = new Float32Array(W * H); let lo = 255, hi = 0; for (let i = 0; i < p.length; i++){ const q = d[i * 4] * 0.299 + d[i * 4 + 1] * 0.587 + d[i * 4 + 2] * 0.114; p[i] = q; if (q < lo) lo = q; if (q > hi) hi = q; } for (let i = 0; i < p.length; i++) p[i] = (p[i] - lo) * 255 / Math.max(1, hi - lo);
    const b = alSee(p, W, H, AL.vi); v = b ? [...b.map(q => +q.toFixed(3)), +(nw / nh).toFixed(3)] : [0, 0, 0, 1]; } catch (e){ console.warn(f, e); }
    alQ.shift(); if (v){ AL.vm[f] = v; store.set(ALVO, JSON.stringify(AL.vm)); AL.pre.clear(); AL.pg1 = null; if (v[2]) for (const m of AL.el.querySelectorAll('img[data-f]')) if (m.dataset.f === f) m.style.cssText = alCss(f); if (CV.on && alPh(CV.ci) === f && !CV.D) cvSet(CV.ci); } else { AL.vm[f] = [0, 0, 0, 1]; } await new Promise(r => setTimeout(r, 30)); } } finally { alQon = false; }
}
function alSt(ci){
  const c = CARDS.cards[ci], ph = alPh(ci), n = AL.pos.get(ci)[1], t = alTier(ci), was = AL.ph.get(ci), nw = AL.ph.has(ci) && ph && was !== ph; AL.ph.set(ci, ph);
  return `<button type="button" class="ca t${t} ${ph ? 'ok' : 'no'}${nw ? ' new' : ''}" style="--u:${alCol(c)}" data-al="card" data-i="${ci}" aria-label="Carta ${n}, ${esc(c.n)}${c.a ? ', ' + esc(c.a) : ''}, ${AL_RA[t].toLowerCase()}${ph ? '' : ', senza foto'}">${ph ? `<span class="in"><img data-f="${esc(ph)}" src="${esc(srcFor(ph))}" alt="" draggable="false" decoding="async" style="${alCss(ph)}"></span><span><span class="fo"></span></span>` : ''}${alPrint(ci)}</button>`;
}
const AL_SEAL = c => { let p = ''; for (let i = 0; i < 40; i++){ const a = i * Math.PI / 20, r = i % 2 ? 41 : 47; p += `${i ? 'L' : 'M'}${(50 + r * Math.cos(a)).toFixed(1)} ${(50 + r * Math.sin(a)).toFixed(1)}`; } return `<svg class="al-se ${c || ''}" viewBox="0 0 100 100" aria-hidden="true"><path d="${p}Z" style="fill:url(#alG5)" stroke="#6d4b10" stroke-width="1.5"/><circle cx="50" cy="50" r="33" fill="#c98a1e" stroke="#6d4b10" stroke-width="1.5"/><circle cx="50" cy="50" r="29" fill="none" stroke="#ffe9a0" stroke-width="1.2" stroke-dasharray="2 3"/><path d="M35 51l11 11 20-24" fill="none" stroke="#fff6cf" stroke-width="7.500" stroke-linecap="round" stroke-linejoin="round"/></svg>`; };
const ALSG = 'stl-album-sigilli-v1', alSgK = S => S.U.uc + '|' + CARDS.prods[S.pi][0], alSgs = () => { try { return JSON.parse(store.get(ALSG)) || []; } catch { return []; } }, alFull = S => S.L.length > 0 && alHas(S.L) === S.L.length;
function alSgAdd(S){ const L = alSgs(), k = alSgK(S); if (L.includes(k)) return false; L.push(k); store.set(ALSG, JSON.stringify(L)); return true; }
const alSet = S => { const P = CARDS.prods[S.pi], f = alFull(S); return `<button type="button" class="ca se t1${f ? ' fu' : ''}" style="--u:${S.U.col}" data-al="set" data-p="${S.pi}" data-k="${esc(alSgK(S))}" aria-label="${esc(P[1])}: apri la scheda del titolo${f ? ', completo' : ''}"><span class="lo">${alLogo(S.pi, 'calc(var(--iw)*.84)', 'calc(var(--ih)*.44)')}</span><span class="cf"><svg viewBox="0 0 250 350" fill="none" aria-hidden="true"><path d="M14 25L25 14H225L236 25V325L225 336H25L14 325Z M14 258H236" stroke="${f ? '#ffe08a' : '#fff'}" stroke-opacity=".6" stroke-width="1.4"/></svg><span class="ug"><b>${esc(alCd(S.U.uc))}</b></span><span class="pl"><b>${esc(P[1])}</b><i>${P[2].slice(0, 4)}, ${alHas(S.L)} su ${S.L.length}</i></span></span>${f ? AL_SEAL() : ''}</button>`; };

/* ---- la libreria ---- */
const alK = s => s.length <= 3 ? 3.6 : s.length <= 5 ? 2.9 : s.length <= 7 ? 2.2 : 1.75;
const alCover = (B, big) => `<span class="lo">${B.U.length > 1 ? `<span style="font:800 1.8em/1.05 var(--font-display);text-align:center">${B.U.slice(0, big ? 24 : 6).map(U => esc(alCd(U.uc))).join(' ')}</span>` : alLogo(B.lo, 'calc(var(--bw,107px)*.72)', 'calc(var(--bw,107px)*.62)')}</span><span class="no" style="--k:${alK(B.cd)}">${esc(B.cd)}</span>`;
const alBi = (B, i) => `<button type="button" class="al-bi${alHas(B.L) ? alHas(B.L) === B.L.length ? ' fu' : '' : ' z'}" style="--u:${B.col}" data-al="bk" data-b="${i}" aria-label="Raccoglitore ${esc(B.hd)}, ${esc(B.nm)}: ${alHas(B.L)} carte su ${B.L.length}"><span class="al-co">${alCover(B)}</span><em>${alHas(B.L)} / ${B.L.length}</em></button>`;
function alHero(){
  const all = [...AL.pos.keys()], got = all.filter(alPh), N = x => x.toLocaleString('it-IT'), seen = new Set(), top = got.map(ci => [ci, alScore(CARDS.cards[ci])]).sort((a, b) => b[1] - a[1]).filter(([ci]) => { const n = CARDS.cards[ci].n; return !seen.has(n) && seen.add(n); }).slice(0, 12).map(x => x[0]);
  if (!AL.fan || AL.fan.some(ci => !CARDS.cards[ci] || !alPh(ci))) AL.fan = top.sort(() => Math.random() - 0.5).slice(0, 3); const s = store.get(ALKEY), ci = s ? CARDS.cards.findIndex(c => c.id === s) : -1, w = AL.wh.get(ci);
  return `<div class="al-he"><div class="al-fan">${AL.fan.map(alSt).join('')}</div><p>${N(got.length)} carte su ${N(all.length)}, in ${AL.U.length} universi</p><ul class="al-rr">${[1, 2, 3, 4, 5].map(t => { const L = all.filter(ci => alTier(ci) === t); return `<li class="t${t}"><button type="button" data-al="ra" data-t="${t}" aria-label="${AL_RP[t]}: ${alHas(L)} su ${L.length}. Sfoglia">${alGem(t)}<b>${alHas(L)}</b>su ${N(L.length)}</button></li>`; }).join('')}</ul><div class="al-two">${w ? `<button class="al-b" data-al="go" data-i="${ci}">Riprendi da ${esc(AL.B[w[0]].hd)}</button>` : ''}${readOnly ? '' : '<button class="al-b p" data-al="ab"><svg class="i"><use href="#i-camera"/></svg>Foto in serie</button>'}</div></div>${alNext()}${alNear()}`;
}
const alMiss = () => [...AL.pos.keys()].filter(ci => !alPh(ci)).map(ci => [ci, alScore(CARDS.cards[ci]) + (CARDS.cards[ci].uc === '616' ? 9 : alWd(ci) === 'cine' ? 5 : 0)]).sort((a, b) => b[1] - a[1]).map(x => x[0]);
function alNext(){ // le più importanti senza foto, un volto per personaggio
  const seen = new Set(), L = alMiss().filter(ci => { const n = CARDS.cards[ci].n; return !seen.has(n) && seen.add(n); }).slice(0, 14); if (!L.length) return ''; AL.nx = L;
  return `<div class="al-h2"><b>Prossime da trovare</b></div><div class="al-nx">${L.map(ci => `<div>${alSt(ci)}${readOnly ? '' : `<button class="al-b" data-al="ph" data-i="${ci}" aria-label="Aggiungi la foto di ${esc(CARDS.cards[ci].n)}">Aggiungi foto</button>`}</div>`).join('')}</div>`;
}
function alNear(){
  const L = AL.B.flatMap((B, i) => B.S.map(S => [i, S, S.L.length - alHas(S.L)])).filter(([, S, m]) => m && m < S.L.length).sort((a, b) => b[1].L.length / (b[1].L.length + b[2] * 3) - a[1].L.length / (a[1].L.length + a[2] * 3)).slice(0, 4); if (!L.length) return '';
  return `<div class="al-h2"><b>Quasi completi</b></div><div class="al-qs">${L.map(([i, S, m]) => `<button type="button" class="al-q" style="--u:${S.U.col}" data-al="go" data-b="${i}" data-p="${S.p}">${alLogo(S.pi, '88px', '44px')}<span><b>${esc(CARDS.prods[S.pi][1])}</b><small>${m === 1 ? 'Ti manca 1 carta' : `Ti mancano ${m} carte`} su ${S.L.length}</small><i style="--w:${(1 - m / S.L.length) * 100}%"></i></span></button>`).join('')}</div>`;
}
function alShelves(){
  const row = (L, t, sc) => { const R = []; for (let i = 0; i < L.length; i += 3) R.push(L.slice(i, i + 3)); return R.length ? `<h3 data-sc="${sc}">${t}</h3>${R.map(r => `<div class="al-rw">${r.map(([B, i]) => alBi(B, i)).join('')}</div>`).join('')}` : ''; }, I = AL.B.map((B, i) => [B, i]);
  return row(I.filter(([B]) => alHas(B.L)).sort((a, b) => alHas(b[0].L) - alHas(a[0].L)).slice(0, 6), 'Iniziati', 'mio') + AL_SC.map(([sc, t]) => row(I.filter(([B]) => B.sc === sc), t, sc)).join('');
}
function alLib(){ // riscrive la libreria e torna dov'era
  const el = $('.al-li', AL.el), nx = $('.al-nx', el), x = nx ? nx.scrollLeft : 0; el.innerHTML = `<div class="al-fi"><label><input type="search" placeholder="Cerca un nome, un titolo" aria-label="Cerca nella collezione: nome, universo o titolo" autocomplete="off" autocorrect="off" spellcheck="false" value="${esc(AL.q)}"><button type="button" class="al-b" data-al="fi">Filtri</button></label><div>${AL_SC.map(([k, t]) => `<button type="button" data-al="sc" data-k="${k}">${t}</button>`).join('')}</div></div><div class="al-ri">${AL.q ? alFind() : alHero() + alShelves()}</div>`; el.style.setProperty('--bw', ((el.clientWidth - 64) / 3) + 'px'); el.style.setProperty('--iw', '154px'); el.scrollTop = AL.top; const n2 = $('.al-nx', el); if (n2) n2.scrollLeft = x;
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
function alSize(){ // il libro prende la misura delle carte; se avanza posto, sopra c'è il titolo e sotto le azioni
  const r = $('.al-rm', AL.el), W = Math.min(r.clientWidth - 16, 640), H = r.clientHeight - 20; if (!W || H < 100) return; const X = 30 + 9 + 10 + 18, Y = 16 + 10 + 18, iw = Math.floor(Math.min((W - X) / 3, (H - Y) / 3 / 1.4)), ih = Math.floor(iw * 1.4), bh = ih * 3 + Y;
  for (const [k, v] of [['iw', iw], ['ih', ih], ['bw', iw * 3 + X], ['bh', bh]]) r.style.setProperty('--' + k, v + 'px'); AL.xh = H - bh > 74; AL.xf = H - bh > 142; AL.pre.clear();
}
const AL_HO = [17, 50, 83];
function alFace(k){
  const B = AL.b; if (!k){ const n = alHas(B.L); return `<div class="al-co al-cv">${alCover(B, 1)}<span class="st">${B.hd !== B.cd || B.nm !== B.cd ? `<b>${esc(B.nm)}</b><br>` : ''}${n} carte su ${B.L.length}<i style="--w:${n ? Math.max(3, n / B.L.length * 100) : 0}%"></i></span></div>`; }
  return `<div class="al-f">${AL_HO.map(y => `<u style="top:${y}%"></u>`).join('')}<div class="al-gr">${Array.from({ length: AL.N }, (_, i) => { const x = B.Q[(k - 1) * AL.N + i]; return `<div class="al-pk" style="grid-area:${1 + Math.floor(i / 3)}/${1 + i % 3}">${x == null ? '' : typeof x === 'number' ? alSt(x) : alSet(x)}</div>`; }).join('')}</div></div>`;
}
const alPg = k => { const d = document.createElement('div'); d.className = 'al-pg'; d.innerHTML = alFace(k) + '<div class="al-om"></div>'; return d; };
const alLeaves = (...n) => { const bk = $('.al-bk', AL.el); for (const x of [...bk.querySelectorAll('.al-pg')]) if (!n.includes(x)) x.remove(); const rg = $('.al-rg', bk); for (const x of n) bk.insertBefore(x, rg); };
const alLo = () => AL.b.v ? 1 : 0;
function alShow(k, hit){ alStop(); AL.at = clamp(k, alLo(), AL.b.n); alLeaves(alPg(AL.at)); alUi(hit); }
const alSec = () => { let s = null; if (AL.b.v) return AL.b.S.find(S => S.L.includes(AL.b.Q[(AL.at - 1) * AL.N])) || AL.b.S[0]; for (const S of AL.b.S) if (S.p <= Math.max(1, AL.at)) s = S; return s; };
function alUi(hit){
  const B = AL.b, first = AL.at ? B.Q.slice((AL.at - 1) * AL.N, AL.at * AL.N).find(x => typeof x === 'number') : null; $('.al-tt', AL.el).textContent = B.hd; $('.al-ts', AL.el).textContent = AL.at ? `Pagina ${AL.at} di ${B.n}` : `${B.n} ${B.n === 1 ? 'pagina' : 'pagine'}`; $('.al-rg', AL.el).style.opacity = AL.at ? 1 : 0;
  alHead2(); const c = hit != null ? hit : first; if (c != null && !B.v){ store.set(ALKEY, CARDS.cards[c].id); let m = {}; try { m = JSON.parse(store.get(ALPG)) || {}; } catch {} m[B.id] = CARDS.cards[c].id; store.set(ALPG, JSON.stringify(m)); }
  const S = alSec(), i = B.S.indexOf(S), tb = $('.al-tb', AL.el), b = tb.children[i]; for (const x of tb.children) if (x !== b) x.classList.remove('on'); if (b && !b.classList.contains('on')){ b.classList.add('on'); tb.scrollTo({ left: b.offsetLeft - tb.clientWidth / 2 + b.offsetWidth / 2, behavior: cvCalm() ? 'auto' : 'smooth' }); }
  if (hit != null){ const h = $(`.al-bk .ca[data-i="${hit}"]`, AL.el); if (h){ h.classList.add('hit'); setTimeout(() => h.classList.remove('hit'), 2200); } }
}
// la testata del titolo aperto, e sotto cosa si può fare
function alHead2(){
  const B = AL.b, el = AL.el, hd = $('.al-hd', el), ft = $('.al-ft', el), S = AL.at ? alSec() : null; hd.hidden = !AL.xh || !S; ft.hidden = !AL.xf || !S; if (!S) return;
  const L = B.v ? B.L : S.L, n = alHas(L), P = B.v ? null : CARDS.prods[S.pi], full = n === L.length, k = (B.v ? B.id : alSgK(S)) + n; if (hd.dataset.k !== k){ hd.dataset.k = k; hd.disabled = !!B.v; hd.dataset.p = B.v ? '' : S.pi; hd.innerHTML = `${P ? `<span class="lo">${alLogo(S.pi, '90px', '40px')}</span>` : ''}<div><b>${esc(P ? P[1] : B.nm)}</b><small>${P ? P[2].slice(0, 4) + ', ' : ''}${full ? `completo, ${n} carte` : `${n} ${n === 1 ? 'carta' : 'carte'} su ${L.length}`}</small>${full ? '' : `<i style="--w:${n / L.length * 100}%"></i>`}</div>${full && P ? AL_SEAL() : ''}`; }
  ft.innerHTML = `${full || readOnly ? '' : `<button class="al-b" data-al="ab" data-s="1"><svg class="i"><use href="#i-camera"/></svg>Foto in serie</button>`}`;
  if (P){ const c = $('.al-bk .ca.fu', el); if (c && !alSgs().includes(c.dataset.k)){ const Q = B.S.find(S => alSgK(S) === c.dataset.k), s = $('.al-se', c); if (Q && s){ s.classList.add('st'); alSgAdd(Q); } } }
}
/* ---- il foglio che gira (rifatto il 26/12/2026: «meno rigido e più reale») ----
   La pagina è carta plastificata: strisce verticali che stanno su una curva. L.a = quanto è girata (0 a destra, 1 a sinistra), L.c = quanto si inarca (il bordo va avanti, la costa resta indietro).
   Finché c'è il dito il punto preso lo segue; quando lo si lascia, la pagina ha un peso: molla, smorzamento e un filo di tremolio. La copertina è rigida (una striscia sola). */
const AL_NS = 9, AL_EYE = 1700;
function alBf(k){ const B = AL.b; return `<div class="al-f al-bf">${AL_HO.map(y => `<u style="top:${y}%"></u>`).join('')}<div class="al-gr">${Array.from({ length: AL.N }, (_, i) => { const x = B.Q[(k - 1) * AL.N + i]; if (x == null) return ''; const f = typeof x === 'number' && alFam(x), F = f && AL.re.f[f]; return `<div class="al-pk" style="grid-area:${1 + Math.floor(i / 3)}/${1 + i % 3}"><span class="al-bc" style="--b:${F ? '#' + F[0] : `color-mix(in srgb,${typeof x === 'number' ? alCol(CARDS.cards[x]) : x.U.col} 45%,#17181d)`}">${F ? `<img src="retro/${f}-v${AL.re.v}.webp" alt="" decoding="sync">` : ''}</span></div>`; }).join('')}</div></div>`; }
function alCurl(pg, k){ // la pagina tagliata a strisce: ognuna tiene solo le tasche che tocca
  const W = $('.al-bk', AL.el).clientWidth, cu = document.createElement('div'), n = k ? AL_NS : 1, w = W / n, pw = (W - 49) / 3, S = []; cu.className = 'al-cu'; const face = pg.firstElementChild, bk = document.createElement('div'); bk.innerHTML = k ? alBf(k) : '<div class="al-r"></div>';
  for (let i = 0; i < n; i++){
    const st = document.createElement('div'); st.className = 'al-st' + (k ? '' : ' w'); st.style.width = (w + (i < n - 1 ? 0.8 : 0)) + 'px';
    for (const [c, src] of [['ff', face], ['bf', bk.firstElementChild]]){ const d = document.createElement('div'), q = src.cloneNode(false); d.className = c; d.style.cssText = `width:${W}px;left:${-i * w}px`; if (k){ for (const h of src.children) if (h.tagName === 'U'){ if (!i) q.append(h.cloneNode()); } else { const g = h.cloneNode(false); for (const p of h.children){ const x0 = 30 + ((parseInt(p.style.gridColumnStart) || 1) - 1) * (pw + 5); if (x0 < (i + 1) * w + 3 && x0 + pw > i * w - 3) g.append(p.cloneNode(true)); } q.append(g); } } else q.innerHTML = src.innerHTML; d.append(q); st.append(d); }
    for (const m of st.querySelectorAll('img')){ m.decoding = 'sync'; m.loading = 'eager'; } st.insertAdjacentHTML('beforeend', '<b></b><b></b>'); cu.append(st); S.push({ e: st, a: st.children[2], b: st.children[3], k: null });
  }
  return { cu, S, W, w };
}
const alKey = k => AL.b.id + '|' + k;
function alReady(k, cur){ let P = AL.pre.get(alKey(k)); if (!P){ const pg = cur || alPg(k); AL.pre.set(alKey(k), P = { pg, C: alCurl(pg, k) }); if (AL.pre.size > 5) AL.pre.delete(AL.pre.keys().next().value); } return P; }
let alIdleT = 0;
function alIdle(){ clearTimeout(alIdleT); if (cvCalm()) return; const B = AL.b, at = AL.at; let L = [() => alReady(at), () => at < B.n && alPgOf(at + 1), () => at > alLo() && alReady(at - 1)]; const go = () => { if (!AL.on || AL.b !== B || AL.at !== at || AL.leaf || CV.on) return; const f = L.shift(); if (f){ f(); alIdleT = setTimeout(go, 60); } }; alIdleT = setTimeout(go, 260); }
const alPgOf = k => { const P = AL.pre.get(alKey(k)), q = AL.pg1; if (P && !P.pg.isConnected) return P.pg; if (q && q.k === alKey(k) && !q.pg.isConnected) return q.pg; const pg = alPg(k); AL.pg1 = { k: alKey(k), pg }; return pg; };
function alStop(){ const L = AL.leaf; if (!L) return; cancelAnimationFrame(L.raf); L.C.cu.remove(); L.ds.remove(); AL.leaf = null; }
function alLift(to){
  alStop(); if (to < alLo() || to > AL.b.n || to === AL.at) return null; clearTimeout(alIdleT); const fw = to > AL.at, tk = fw ? AL.at : to, cur = $('.al-bk .al-pg', AL.el) || alPg(AL.at), P = alReady(tk, fw ? cur : null), oth = fw ? alPgOf(to) : P.pg, bot = fw ? oth : cur; alLeaves(bot);
  const bk = $('.al-bk', AL.el), ds = document.createElement('div'); ds.className = 'al-ds'; bk.insertBefore(ds, $('.al-rg', bk)); bk.insertBefore(P.C.cu, $('.al-rg', bk)); if (fw){ const A = cur.querySelectorAll('.al-pk'), M = new Map(); A.forEach(p => { const f = $('.fo', p); if (f) M.set(p.style.gridArea, getComputedStyle(f).transform); }); for (const f of P.C.cu.querySelectorAll('.ff .fo')) f.style.transform = M.get(f.closest('.al-pk').style.gridArea) || ''; }
  const L = AL.leaf = { to, fw, tk, cur, oth, bot, C: P.C, ds, om: $('.al-om', bot), a: fw ? 0 : 1, va: 0, c: 0, vc: 0, tg: fw ? 0 : 1, hold: true, t: 0, last: performance.now(), raf: 0, hit: null, go: true }; if (!AL.at || !to) $('.al-rg', AL.el).style.opacity = 0; alBend(L); L.raf = requestAnimationFrame(alTick); return L;
}
function alSpine(L, a, c, cb){ // la curva: angolo di ogni striscia, posizione dopo posizione; torna dov'è finito il bordo
  const { S, w, W } = L.C, n = S.length, sh = Math.pow(Math.max(0, Math.sin(Math.PI * clamp(a, 0, 1))), 0.75), wb = L.hold ? 0 : clamp(Math.abs(L.va), 0, 4) * 0.012; let X = 0, Z = 0;
  for (let i = 0; i < n; i++){ const s = n > 1 ? (i + 0.5) / n : 0.5, th = Math.PI * clamp(a + (n > 1 ? (c * (s - 0.42) + wb * s * Math.sin(s * 5 - L.t * 17)) * sh : 0), 0, 1); if (cb) cb(S[i], i, X, Z, th); X += w * Math.cos(th); Z += w * Math.sin(th); }
  return W / 2 + (X - W / 2) * AL_EYE / (AL_EYE - Z);
}
function alBend(L){
  const W = L.C.W, T = []; let mx = 0; const e = alSpine(L, L.a, L.c, (s, i, X, Z, th) => T.push([s, X, Z, th]));
  T.forEach(([s, X, Z, th], i) => {
    const co = Math.cos(th), si = Math.sin(th), w = L.C.w, bk = -si * (W / 2 - X - co * w / 2) + co * (AL_EYE - Z - si * w / 2) < 0; if (s.k !== bk){ s.k = bk; s.e.classList.toggle('k', bk); }
    s.e.style.transform = `translate3d(${X.toFixed(2)}px,0,${Z.toFixed(2)}px) rotateY(${(-th * 180 / Math.PI).toFixed(2)}deg)`; s.e.style.zIndex = 1 + Math.round(Z + si * w / 2); mx = Math.max(mx, X, X + co * w);
    const lit = t => { const I = (bk ? -1 : 1) * (0.42 * Math.sin(t) + 0.9 * Math.cos(t)); return clamp((0.9 - I) * 0.62, 0, 0.78); }, p = i ? (T[i - 1][3] + th) / 2 : th, q = i < T.length - 1 ? (T[i + 1][3] + th) / 2 : th; s.a.style.opacity = lit(p).toFixed(3); s.b.style.opacity = lit(q).toFixed(3);
  });
  const up = Math.sin(Math.PI * clamp(L.a, 0, 1)); L.ds.style.transform = `translate3d(${(mx - W * 0.03).toFixed(1)}px,0,0)`; L.ds.style.opacity = (0.75 * Math.pow(up, 0.6) * (1 - 0.5 * L.a)).toFixed(3); L.om.style.opacity = (0.42 * (1 - clamp(L.a, 0, 1)) * Math.min(1, up * 4 + (L.a < 0.5 ? 1 : 0))).toFixed(3); return e;
}
function alAim(L, x){ // quanto dev'essere girata perché il punto preso stia sotto il dito
  let lo = 0, hi = 1; const c = L.c; for (let i = 0; i < 13; i++){ const m = (lo + hi) / 2; if (alSpine(L, m, c) > x) lo = m; else hi = m; } return (lo + hi) / 2;
}
function alTick(n){
  const L = AL.leaf; if (!L) return; let dt = clamp((n - L.last) / 1000, 0.001, 0.05); L.last = n; L.t += dt; const dir = L.fw ? 1 : -1, g = L.hold ? L.tg : (L.fw === L.go ? 1 : 0);
  for (let k = Math.ceil(dt / 0.009), h = dt / k; k > 0; k--){
    if (L.hold){ const a0 = L.a; L.a += (g - L.a) * (1 - Math.exp(-h * 26)); L.va = L.va * 0.85 + (L.a - a0) / h * 0.15; } else { L.va += ((g - L.a) * 78 - L.va * 13.5) * h; L.a += L.va * h; if ((g ? L.a > 1 : L.a < 0)){ L.a = g; L.va *= -0.12; } }
    const p = L.fw ? L.a : 1 - L.a, ct = L.hold ? dir * 0.78 : dir * (0.72 - 1.05 * p) * (L.go ? 1 : 0.5); L.vc += ((ct - L.c) * 150 - L.vc * 17) * h; L.c += L.vc * h;
  }
  if (!L.hold && Math.abs(g - L.a) < 0.004 && Math.abs(L.va) < 0.25){ alLand(L); return; } alBend(L); L.raf = requestAnimationFrame(alTick);
}
function alLand(L){ // la pagina è posata: tornano i fogli veri
  if (AL.leaf !== L) return; alStop(); const keep = L.go ? L.oth : L.cur; if (L.go) AL.at = L.to; for (const p of [L.oth, L.cur]) $('.al-om', p).style.opacity = 0; alLeaves(keep); alUi(L.go ? L.hit : null); alIdle();
}
function alEnd(L, go, hit){ L.hold = false; L.go = go; L.hit = hit; if (go && Math.abs(L.va) < 0.4) L.va += L.fw ? 0.9 : -0.9; }
function alGo(to, hit){
  if (AL.leaf){ AL.leaf.go = true; AL.leaf.hit = null; alLand(AL.leaf); }
  to = clamp(to, alLo(), AL.b.n); if (cvCalm() || to === AL.at){ alShow(to, hit); alIdle(); return; } const L = alLift(to); if (L) alEnd(L, true, hit);
}
// dallo scaffale alle mani: la copertina arriva, si ferma un attimo e si apre dove eri rimasto
function alBook(bi, page, hit, from){
  const el = AL.el, li = $('.al-li', el), B = typeof bi === 'object' ? bi : AL.B[bi]; if (!li.hidden) AL.top = li.scrollTop; alStop(); AL.b = B; const a = from && from.getBoundingClientRect(); if (page == null){ let m = {}; try { m = JSON.parse(store.get(ALPG)) || {}; } catch {} const ci = m[B.id] ? CARDS.cards.findIndex(c => c.id === m[B.id]) : -1, w = AL.wh.get(ci); page = w && w[0] === bi ? w[1] : 1; }
  li.hidden = true; $('.al-rm', el).hidden = $('.al-tb', el).hidden = $('[data-al=li]', el).hidden = false; el.classList.add('bk'); el.style.setProperty('--u', B.col);
  $('.al-hd', el).dataset.k = ''; $('.al-tb', el).innerHTML = B.v ? B.S.map(S => `<button type="button" data-al="tb" data-p="${S.p}" style="font-size:15px;color:${S.U.col}" aria-label="${esc(alHead(S.U))}">${esc(alCd(S.U.uc))}</button>`).join('') : B.S.map(S => `<button type="button" data-al="tb" data-p="${S.p}" aria-label="${esc(CARDS.prods[S.pi][1])}">${alLogo(S.pi, '78px', '34px').replace('class="al-tx" style="', 'style="font-size:12px;" data-x="')}</button>`).join(''); alSize();
  if (!a || cvCalm()){ alShow(page, hit); alIdle(); return; } alShow(0); alReady(0, $('.al-bk .al-pg', el)); const bk = $('.al-bk', el), b = bk.getBoundingClientRect(), t = 'transform .42s cubic-bezier(.22,.8,.25,1)';
  bk.style.transformOrigin = '0 0'; bk.style.transform = `translate(${a.left - b.left}px,${a.top - b.top}px) scale(${a.width / b.width})`; void bk.offsetWidth; bk.style.transition = t; bk.style.transform = 'none'; clearTimeout(alBook.t); alBook.t = setTimeout(() => { bk.style.transition = bk.style.transform = ''; if (AL.on && AL.b === B && !AL.at && !AL.leaf) alGo(page, hit); }, 520);
}
function alShelf(){ clearTimeout(alBook.t); alStop(); const el = AL.el, bk = $('.al-bk', el); bk.style.transition = bk.style.transform = ''; AL.b = null; alLeaves(); el.classList.remove('bk'); el.style.removeProperty('--u'); $('.al-rm', el).hidden = $('.al-tb', el).hidden = $('[data-al=li]', el).hidden = true; $('.al-li', el).hidden = false; AL.from = []; $('.al-tt', el).textContent = 'Archivio delle varianti'; $('.al-ts', el).textContent = ''; alLib(); }

/* ---- raccoglitori composti al volo: tutte le versioni di un personaggio, o il risultato dei filtri ---- */
function alVirt(id, nm, hd, pick, col){
  const mk = () => { const L = pick(), B = { v: 1, id, nm, hd, cd: '', col: col || '#a9adb8', L, Q: L, S: [], U: [], n: Math.max(1, Math.ceil(L.length / AL.N)), mk }; L.forEach((ci, i) => { const U = AL.U[AL.pos.get(ci)[0]], s = B.S[B.S.length - 1]; if (s && s.U === U) s.L.push(ci); else B.S.push({ U, L: [ci], p: 1 + Math.floor(i / AL.N) }); }); return B; }; return mk();
}
const alOrd = L => L.sort((a, b) => { const p = AL.pos.get(a), q = AL.pos.get(b); return (AL.U[q[0]].uc === '616') - (AL.U[p[0]].uc === '616') || p[0] - q[0] || p[1] - q[1]; });
const alVarL = ci => alOrd([...new Set([ci, ...(CARDS.cards[ci].ov || [])])].filter(i => AL.pos.has(i)));
function alInto(B, hit){ if (AL.b){ (AL.from = AL.from || []).push([AL.b, AL.at]); } const i = hit != null ? B.L.indexOf(hit) : 0; alBook(B, 1 + Math.floor(Math.max(0, i) / AL.N), hit); }
function alOut(){ const p = AL.from && AL.from.pop(); if (!p){ alShelf(); return; } const b = p[0].v ? p[0].mk() : AL.B.find(B => B.id === p[0].id); b ? alBook(b.v ? b : AL.B.indexOf(b), p[1]) : alShelf(); }
const alPage = ci => { const B = AL.b; if (!B) return null; if (B.v){ const i = B.L.indexOf(ci); return i < 0 ? null : 1 + Math.floor(i / AL.N); } const w = AL.wh.get(ci); return w && AL.B[w[0]] === B ? w[1] : null; };
/* ---- pannelli ---- */
const alOv = (c, h) => { const d = document.createElement('div'); d.className = 'al-ov ' + c; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.innerHTML = h; AL.el.append(d); return d; };
const AL_X = '<button class="al-b r" data-o="x" aria-label="Chiudi"><svg class="i"><use href="#i-close"/></svg></button>';
const AL_FN = { iron: 'Iron Man', arco: 'Reattore Arc', cap: 'Captain America', thor: 'Thor', loki: 'Loki', hulk: 'Hulk', gamma: 'Raggi gamma', widow: 'Vedova Nera', hawk: 'Occhio di Falco', falcon: 'Falcon', war: 'War Machine', ant: 'Ant-Man', wasp: 'Wasp', panther: 'Black Panther', vision: 'Visione', strange: 'Doctor Strange', spider: 'Spider-Man', ragno: 'Mondo di Spider-Man', miles: 'Miles Morales', gwen: 'Ghost-Spider', venom: 'Venom', carnage: 'Carnage', fury: 'Nick Fury', shield: 'S.H.I.E.L.D.', hydra: 'Hydra', ave: 'Avengers', guard: 'Guardiani', lord: 'Star-Lord', gamora: 'Gamora', drax: 'Drax', groot: 'Groot', rocket: 'Rocket', nova: 'Nova Corps', ravager: 'Ravagers', xmen: 'X-Men', wolv: 'Wolverine', fenice: 'Fenice', dead: 'Deadpool', ff: 'Fantastici Quattro', cm: 'Captain Marvel', msm: 'Ms. Marvel', pun: 'Punisher', dd: 'Daredevil', luke: 'Luke Cage', jess: 'Jessica Jones', elek: 'Elektra', fist: 'Iron Fist', moon: 'Moon Knight', ghost: 'Ghost Rider', inverno: 'Soldato d\'Inverno', witch: 'Scarlet Witch', quick: 'Quicksilver', anelli: 'Dieci Anelli' };
const alPass = (F, ci) => (!F.st || (F.st === 'si') === !!alPh(ci)) && (!F.t || alTier(ci) === F.t) && (!F.k || alKd(ci) === F.k) && (!F.f || alFam(ci) === F.f);
function alFOpen(F){ const G = { ...F }, nm = [G.f && AL_FN[G.f], G.k && AL_KD[G.k][1], G.t && AL_RP[G.t], G.st && (G.st === 'si' ? 'Con foto' : 'Senza foto')].filter(Boolean).join(', ') || 'Tutte le carte'; alInto(alVirt('f:' + JSON.stringify(G), nm, nm, () => alOrd([...AL.pos.keys()].filter(ci => alPass(G, ci))), G.f && AL.re.f[G.f] ? alLight('#' + AL.re.f[G.f][0]) : null)); }
const alLight = h => { const v = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), k = Math.max(0, (110 - (v[0] * 0.3 + v[1] * 0.6 + v[2] * 0.1)) / 255); return '#' + v.map(x => Math.round(x + (255 - x) * k).toString(16).padStart(2, '0')).join(''); };
function alFilt(){
  const F = AL.F, ch = (k, L) => `<div class="al-ch${k === 'f' ? ' lg' : ''}">${L.map(([v, t, h]) => `<button type="button" data-o="f" data-k="${k}" data-v="${v}" aria-label="${esc(t)}" aria-pressed="false">${h || esc(t)}</button>`).join('')}</div>`, have = new Set(); for (const ci of AL.pos.keys()){ const f = alFam(ci); if (f) have.add(f); }
  const d = alOv('', `<header><b>Filtri</b>${AL_X}</header><main><h4>Foto</h4>${ch('st', [['no', 'Senza foto'], ['si', 'Con foto']])}<h4>Rarità</h4>${ch('t', [1, 2, 3, 4, 5].map(t => [t, AL_RP[t]]))}<h4>Tipologia</h4>${ch('k', Object.keys(AL_KD).map(k => [k, AL_KD[k][1]]))}<h4>Famiglia</h4>${ch('f', Object.keys(AL_FN).filter(f => have.has(f) && AL.re.f[f]).map(f => [f, AL_FN[f], `<img src="retro/${f}-v${AL.re.v}.webp" alt="" loading="lazy">`]))}</main><footer><button class="al-b" data-o="z" style="flex:none">Azzera</button><button class="al-b p" data-o="go"></button></footer>`);
  const ui = () => { for (const b of d.querySelectorAll('[data-o=f]')){ const on = String(F[b.dataset.k] || '') === b.dataset.v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); } let n = 0; for (const ci of AL.pos.keys()) if (alPass(F, ci)) n++; const g = $('[data-o=go]', d); g.disabled = !n; g.textContent = n ? `${n === 1 ? 'Sfoglia 1 carta' : `Sfoglia ${n.toLocaleString('it-IT')} carte`}${F.f ? `: ${AL_FN[F.f]}` : ''}` : 'Nessuna carta così'; };
  d.addEventListener('click', e => { e.stopPropagation(); const b = e.target.closest('[data-o]'); if (!b) return; const o = b.dataset.o; if (o === 'x') d.remove(); else if (o === 'z'){ AL.F = Object.assign(F, { st: '', t: 0, k: '', f: '' }); ui(); } else if (o === 'go'){ d.remove(); alFOpen(F); } else { const k = b.dataset.k, v = k === 't' ? +b.dataset.v : b.dataset.v; F[k] = F[k] === v ? (k === 't' ? 0 : '') : v; ui(); } }); ui();
}
/* ---- una carta ha preso la foto: se chiude un titolo, si festeggia ---- */
function alSave(ci, name){ doc.cardPhotos = doc.cardPhotos || {}; doc.cardPhotos[CARDS.cards[ci].id] = name; AL.pre.clear(); AL.pg1 = null; markDirty(); maybeExplainSaving(); }
function alDone(cis){ const R = []; for (const ci of cis){ const w = AL.wh.get(ci), S = w && AL.B[w[0]].S.find(S => S.L.includes(ci)); if (S && !R.includes(S) && alFull(S) && alSgAdd(S)) R.push(S); } return R; }
function alParty(R){
  const S = R.shift(); if (!S || !AL.on) return; const P = CARDS.prods[S.pi], d = alOv('al-pt', `${alSet(S).replace('al-se ', 'al-se st')}<h2>Titolo completato</h2><p>${esc(P[1])}, ${S.L.length === 1 ? '1 carta' : S.L.length + ' carte'}</p><button class="al-b p" data-o="x">${R.length ? 'Il prossimo' : 'Continua'}</button>${Array.from({ length: 34 }, (_, i) => { const a = i * 2.4, r = 130 + (i * 53) % 150; return `<u style="--x:${Math.round(Math.cos(a) * r)}px;--y:${Math.round(Math.sin(a) * r + 90)}px;--r:${i * 97}deg"></u>`; }).join('')}`); d.style.setProperty('--u', S.U.col);
  d.addEventListener('click', e => { e.stopPropagation(); if (!e.target.closest('[data-o]')) return; d.remove(); alParty(R); });
}
/* ---- foto in serie: si scelgono tutte insieme, poi una alla volta si dice di chi sono ---- */
const alPick = (multi, fn) => { const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*'; i.multiple = multi; i.hidden = true; i.addEventListener('change', () => { const L = [...(i.files || [])]; i.remove(); if (L.length) fn(L); }); i.addEventListener('cancel', () => i.remove()); document.body.append(i); i.click(); };
function alBulk(pi, given){ // pi = [universo, titolo] da cui si parte, se c'è
  (given ? (_, f) => f(given) : alPick)(true, files => {
    let at = 0, url = '', q = '', S0 = pi || null, busy = false; const done = [], order = alMiss(), rank = new Map(order.map((c, i) => [c, i]));
    const d = alOv('', `<header><b>Foto in serie</b>${AL_X}</header><main><div class="ab-p"><div><img alt="La foto da assegnare"></div><div><b></b><p></p></div></div><input type="search" placeholder="Cerca un nome o un titolo" aria-label="Cerca la carta" autocomplete="off" autocorrect="off" spellcheck="false"><div class="ab-l"></div></main><footer><button class="al-b" data-o="u">Annulla l'ultima</button><button class="al-b" data-o="s">Salta</button></footer>`), inp = $('input', d);
    const free = ci => !alPh(ci), row = ci => { const c = CARDS.cards[ci], U = AL.U[AL.pos.get(ci)[0]], w = AL.wh.get(ci), S = AL.B[w[0]].S.find(S => S.L.includes(ci)); return `<button type="button" class="al-l" style="--u:${U.col}" data-o="c" data-i="${ci}"><span>${esc(c.n + (c.a ? ' / ' + c.a : ''))}<small>${esc(CARDS.prods[S.pi][1])}, ${esc(alHead(U)).replace('-', '&#8209;')}</small></span><em>${alGem(alTier(ci)).replace('<svg', `<svg class="t${alTier(ci)}" height="10" style="fill:var(--rc)"`)}</em></button>`; };
    const list = () => { const s = norm(q).trim(); let h = ''; if (s){ const W = s.split(/\s+/), hit = x => { const n = norm(x); return W.every(w => n.includes(w)); }, T = AL.B.flatMap(B => B.S).filter(S => S.L.some(free) && hit(CARDS.prods[S.pi][1] + ' ' + alHead(S.U))).slice(0, 4), C = order.filter(ci => free(ci) && hit(CARDS.cards[ci].n + ' ' + (CARDS.cards[ci].a || '') + ' ' + alHead(AL.U[AL.pos.get(ci)[0]]))).sort((a, b) => (AL.U[AL.pos.get(b)[0]].uc === '616') - (AL.U[AL.pos.get(a)[0]].uc === '616') || rank.get(a) - rank.get(b)).slice(0, 40); AL.abT = T;
        h = (T.length ? `<h4>Titoli</h4>${T.map((S, i) => `<button type="button" class="al-l" style="--u:${S.U.col}" data-o="t" data-n="${i}"><span>${esc(CARDS.prods[S.pi][1])}<small>${esc(alHead(S.U))}</small></span><em>mancano ${S.L.filter(free).length}</em></button>`).join('')}` : '') + (C.length ? `<h4>Carte senza foto</h4>${C.map(row).join('')}` : '') || '<p class="al-no">Nessuna carta senza foto con questo nome.</p>'; }
      else { const L = S0 ? S0.L.filter(free) : []; h = (L.length ? `<h4>Mancano in ${esc(CARDS.prods[S0.pi][1])}</h4>${L.map(row).join('')}` : '') + `<h4>Le più importanti</h4>${order.filter(ci => free(ci) && !L.includes(ci)).slice(0, 12).map(row).join('')}`; } $('.ab-l', d).innerHTML = h; };
    const show = () => { if (url) URL.revokeObjectURL(url); url = ''; if (at >= files.length){ end(); return; } url = URL.createObjectURL(files[at]); $('.ab-p img', d).src = url; $('.ab-p b', d).textContent = 'Di chi è questa foto?'; $('.ab-p p', d).textContent = `Foto ${at + 1} di ${files.length}`; $('[data-o=u]', d).disabled = !done.length; q = inp.value = ''; list(); $('main', d).scrollTop = 0; };
    const end = () => { if (url) URL.revokeObjectURL(url); d.remove(); const c = done.map(x => x[1]), R = alDone(c); alFit(); if (c.length) toast(c.length === 1 ? '1 carta aggiunta all\'album' : `${c.length} carte aggiunte all'album`); alParty(R); };
    d.addEventListener('input', () => { q = inp.value; list(); });
    d.addEventListener('click', async e => {
      e.stopPropagation(); const b = e.target.closest('[data-o]'); if (!b || busy) return; const o = b.dataset.o; if (o === 'x') end(); else if (o === 's'){ at++; show(); } else if (o === 't'){ S0 = AL.abT[+b.dataset.n]; q = inp.value = ''; inp.blur(); list(); $('main', d).scrollTop = 0; }
      else if (o === 'u'){ const [k, ci] = done.pop(); delete doc.cardPhotos[CARDS.cards[ci].id]; AL.pre.clear(); AL.pg1 = null; markDirty(); at = k; show(); }
      else if (o === 'c'){ const ci = +b.dataset.i; busy = true; inp.blur(); $('.ab-p p', d).textContent = 'La metto nella tasca…'; let n = null; try { const f = files[at]; if (f.nome){ n = f.nome; pendingFiles.set('img/' + n, f); blobs.set(n, URL.createObjectURL(f)); } else n = await ingestPortrait(f); } catch (err){ console.error(err); } busy = false; if (!n){ $('.ab-p p', d).textContent = 'Questa foto non si apre: saltala.'; return; } alSave(ci, n); done.push([at, ci]); const w = AL.wh.get(ci); S0 = AL.B[w[0]].S.find(S => S.L.includes(ci)); at++; show(); }
    }); show();
  });
}
const alOne = ci => alPick(false, async ([f]) => { const n = await ingestPortrait(f); if (!n) return; alSave(ci, n); AL.ph.set(ci, undefined); alFit(ci); cvOpen(ci); CV.L = AL.nx; CV.fl = cvCalm() ? 0 : 1; cvSay(`Carta ottenuta: ${AL_RA[alTier(ci)].toLowerCase()}`); setTimeout(() => alParty(alDone([ci])), 1700); });

function alDom(){
  const el = AL.el = document.createElement('section'); el.id = 'al'; el.tabIndex = -1; el.hidden = true; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Archivio delle varianti');
  el.innerHTML = `${AL_DEF}<div class="al-top"><button class="al-b r" data-al="li" aria-label="Torna alla libreria" hidden><svg class="i"><use href="#i-back"/></svg></button><div><b class="al-tt"></b><small class="al-ts" aria-live="polite"></small></div><button class="al-b r" data-al="x" aria-label="Chiudi l'album"><svg class="i"><use href="#i-close"/></svg></button></div><div class="al-li"></div><div class="al-rm" hidden><button type="button" class="al-hd" data-al="set"></button><div class="al-bk"><div class="al-bd"></div><div class="al-rg">${AL_HO.map(y => `<i style="top:${y}%"></i>`).join('')}</div></div><div class="al-ft"></div></div><nav class="al-tb" aria-label="Titoli del raccoglitore" hidden></nav>`;
  $('#app').insertBefore(el, $('#cardWrap'));
  let D = null, mute = 0;
  el.addEventListener('click', e => {
    if (performance.now() < mute){ e.preventDefault(); e.stopPropagation(); return; } const b = e.target.closest('[data-al]'); if (!b) return; const a = b.dataset.al;
    if (a === 'x') alClose(); else if (a === 'li') alOut(); else if (a === 'fi') alFilt(); else if (a === 'ra') alFOpen({ st: '', t: +b.dataset.t, k: '', f: '' }); else if (a === 'ab') alBulk(b.dataset.s && AL.b && !AL.b.v ? alSec() : null); else if (a === 'ph') alOne(+b.dataset.i); else if (a === 'tb') alGo(+b.dataset.p); else if (a === 'bk') alBook(+b.dataset.b, null, null, $('.al-co', b));
    else if (a === 'go'){ if (document.activeElement) document.activeElement.blur(); if (b.dataset.i != null){ const i = +b.dataset.i, w = AL.wh.get(i); if (w) alBook(w[0], w[1], i); } else alBook(+b.dataset.b, +b.dataset.p); }
    else if (a === 'sc'){ const li = $('.al-li', el), i = $('.al-fi input', el); if (AL.q){ AL.q = i.value = ''; $('.al-ri', el).innerHTML = alHero() + alShelves(); } const h = $(`h3[data-sc="${b.dataset.k}"]`, el); if (h) li.scrollTo({ top: h.offsetTop - li.offsetTop - $('.al-fi', el).offsetHeight - 14, behavior: 'auto' }); }
    else if (a === 'set') openTitle(+b.dataset.p, true); else if (a === 'card') cvOpen(+b.dataset.i, b, b.closest('.al-nx') ? AL.nx : null);
  });
  el.addEventListener('input', e => { if (e.target.type !== 'search' || e.target.closest('.al-ov')) return; AL.q = e.target.value; $('.al-ri', el).innerHTML = AL.q.trim() ? alFind() : alHero() + alShelves(); $('.al-li', el).scrollTop = 0; });
  const bk = $('.al-bk', el), rm = $('.al-rm', el);
  rm.addEventListener('pointerdown', e => { if (!e.isPrimary || e.button) return; const r = bk.getBoundingClientRect(); D = { x: e.clientX, y: e.clientY, id: e.pointerId, l: r.left, W: r.width, L: null, p: [] }; });
  rm.addEventListener('pointermove', e => {
    if (!D || e.pointerId !== D.id) return; const dx = e.clientX - D.x, dy = e.clientY - D.y;
    if (D.rb){ bk.style.transform = `translate3d(${(dx * 0.14).toFixed(1)}px,0,0)`; return; }
    if (!D.L){
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return; if (Math.abs(dx) < Math.abs(dy) * 1.2){ D = null; return; } clearTimeout(alBook.t); bk.style.transition = bk.style.transform = ''; const fw = dx < 0, F = AL.leaf; try { rm.setPointerCapture(e.pointerId); } catch {} mute = performance.now() + 350;
      if (F && F.go && F.fw !== fw){ D.L = F; F.hold = true; } else { if (F) alLand(F); D.L = cvCalm() ? null : alLift(AL.at + (fw ? 1 : -1)); } // si può sfogliare in fretta, o riprendere al volo la pagina che sta girando
      if (!D.L){ if (cvCalm()){ alGo(AL.at + (fw ? 1 : -1)); D = null; } else { D.rb = 1; bk.classList.remove('rb'); } return; } const L = D.L; D.e0 = alSpine(L, L.a, L.c); D.x1 = e.clientX; D.g = clamp((e.clientX - D.l) / D.W, 0.35, 1);
    }
    const L = D.L; if (AL.leaf !== L){ D = null; return; } const n = performance.now(), mv = e.clientX - D.x1; // il punto preso sta sotto il dito; da sinistra il foglio arriva prima, perché parte fuori dallo schermo
    const to = L.fw && D.e0 > D.W * 0.9 ? D.W + mv / D.g * 1.02 : D.e0 + mv * (mv > 0 ? 1.75 : 1.4); L.tg = alAim(L, to); D.p.push([n, L.tg]); while (D.p.length > 2 && n - D.p[0][0] > 90) D.p.shift();
  });
  const up = e => { if (!D || e.pointerId !== D.id) return; const d = D; D = null; if (d.rb){ bk.classList.add('rb'); bk.style.transform = ''; setTimeout(() => bk.classList.remove('rb'), 380); return; } const L = d.L; if (!L || AL.leaf !== L) return; mute = performance.now() + 350;
    const p = d.p, a = p[0], z = p[p.length - 1], v = p.length > 1 && z[0] > a[0] && performance.now() - z[0] < 70 ? clamp((z[1] - a[1]) / (z[0] - a[0]) * 1000, -7, 7) : 0, f = L.tg + v * 0.2, go = e.type === 'pointerup' && (L.fw ? f > 0.22 : f < 0.78); L.va = v; alEnd(L, go); };
  rm.addEventListener('pointerup', up); rm.addEventListener('pointercancel', up);
  addEventListener('resize', () => { const t = document.activeElement; if (AL.on && !(t && t.type === 'search')){ alFit(); if (CV.on) cvFit(); } });
}
// ridisegna quello che si vede (foto nuova, archivio cambiato, schermo girato), restando sulla stessa carta
function alFit(ci){
  if (!AL.on) return; const id = ci != null && CARDS.cards[ci] ? CARDS.cards[ci].id : null; if (AL.dirty) alBuild(); if (!AL.b){ if ($('.al-li', AL.el).hidden) alShelf(); else { AL.top = $('.al-li', AL.el).scrollTop; alLib(); } return; }
  alSize(); let to = AL.at; if (id){ const p = alPage(CARDS.cards.findIndex(c => c.id === id)); if (p) to = p; } $('.al-hd', AL.el).dataset.k = ''; alShow(to); alIdle();
}
async function alOpen(){
  if (!CARDS) await loadCards(); if (!CARDS || !doc){ toast('L\'archivio non è ancora pronto: riprova tra un attimo'); return; } if (!AL.lg || !AL.re) [AL.lg, AL.re, AL.vo] = await Promise.all(['data/loghi.json', 'data/retri.json', 'data/volti.json'].map(f => fetchJson(f).catch(() => null)));
  if (!AL.el) alDom(); AL.ph.clear(); AL.el.hidden = false; AL.on = true; AL.q = ''; AL.top = 0; BB('album'); if (AL.dirty) alBuild(); alShelf(); AL.el.focus({ preventScroll: true });
}
function alClose(){ if (!AL.on) return; cvClose(true); clearTimeout(alBook.t); alStop(); AL.on = false; AL.el.hidden = true; AL.b = null; AL.from = []; AL.pre.clear(); AL.pg1 = null; clearTimeout(alIdleT); for (const x of AL.el.querySelectorAll('.al-ov')) x.remove(); alLeaves(); $('.al-li', AL.el).replaceChildren(); schedule(); }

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
  vec2 au=(u-.5)*vec2(1.055,1.039)+.5-L*.007; /* la foto sta tutta dentro il bordo di metallo, come nella tasca */vec3 a;float lm;vec2 n=vec2(0.);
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
  el.innerHTML = `<div class="cv-t"><div class="cv-ra"></div><button class="al-b" data-cv="va" style="margin:0 8px 0 auto"></button><button class="al-b r" data-cv="x" aria-label="Torna alla pagina"><svg class="i"><use href="#i-close"/></svg></button></div><div class="cv-s"><div class="cv-c"><div class="cv-f"></div><div class="cv-b"></div></div></div><div class="cv-a"><p>Trascinala per inclinarla, toccala per girarla</p><div><button class="al-b r" data-cv="pv" aria-label="Carta precedente"><svg class="i"><use href="#i-back"/></svg></button><button class="al-b" data-cv="ph"><svg class="i"><use href="#i-camera"/></svg>Aggiungi foto</button><button class="al-b" data-cv="fa">Fascicolo</button><button class="al-b r" data-cv="nx" aria-label="Carta successiva"><svg class="i"><use href="#i-next"/></svg></button></div></div><input type="file" accept="image/*" hidden>`;
  el.addEventListener('click', e => { e.stopPropagation(); const b = e.target.closest('[data-cv]'); if (!b) return; const a = b.dataset.cv; if (a === 'x') cvClose(); else if (a === 'pv') cvStep(-1); else if (a === 'nx') cvStep(1); else if (a === 'va'){ const ci = CV.ci; cvClose(true); alInto(alVirt('v:' + ci, alShort(CARDS.cards[ci].n), 'Le versioni', () => alVarL(ci), alCol(CARDS.cards[ci])), ci); } else if (a === 'fa') openCard(CV.ci, true, { alb: 1 }); else if (a === 'ph') $('input', el).click(); });
  $('input', el).addEventListener('change', async e => {
    const f = e.target.files && e.target.files[0], ci = CV.ci, id = CARDS.cards[ci].id; e.target.value = ''; if (!f) return; const name = await ingestPortrait(f); if (!name){ cvSay('Questa foto non si apre: provane un\'altra'); return; }
    alSave(ci, name); alFit(ci); setTimeout(() => alParty(alDone([ci])), 1900); if (CV.on && CV.ci === ci){ cvSet(ci); if (!cvCalm()){ CV.ry = -540; CV.vy = 0; CV.fl = 1; } if (navigator.vibrate) navigator.vibrate(20); cvSay(`Carta ottenuta: ${AL_RA[alTier(ci)].toLowerCase()}`); }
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
const cvL = ci => CV.L && CV.L.includes(ci) ? CV.L : AL.b && AL.b.L.includes(ci) ? AL.b.L : AL.B[AL.wh.get(ci)[0]].L;
function cvSet(ci){
  const c = CARDS.cards[ci], ph = alPh(ci), t = alTier(ci), [ui, n] = AL.pos.get(ci), U = AL.U[ui], h = alHead(U), bl = cvL(ci), el = CV.el; CV.ci = ci; CV.tier = t; const hx = alCol(c); CV.rgb = [1, 3, 5].map(i => parseInt(hx.slice(i, i + 2), 16) / 255);
  el.className = 't' + t; el.style.setProperty('--u', hx); $('.cv-ra', el).innerHTML = `${alGem(t)}${AL_RA[t]}`;
  const vb = $('[data-cv=va]', el), vn = alVarL(ci).length; vb.textContent = `${vn} versioni`; vb.style.display = vn > 1 ? '' : 'none';
  const f = $('.cv-f', el); f.innerHTML = `${ph ? `<img src="${esc(srcFor(ph))}" alt="" draggable="false" style="${alCss(ph)}">` : ''}${alPrint(ci, true)}<div class="cv-fl"></div>`;
  if (!CV.bk){ CV.bk = document.createElement('canvas'); $('.cv-b', el).append(CV.bk); $('.cv-b', el).insertAdjacentHTML('beforeend', '<div class="sh"></div>'); } CV.info = `${AL_KD[alKd(ci)][0]}, ${AL_WD[alWd(ci)]}`; clearTimeout(cvSayT); $('.cv-a p', el).textContent = CV.info;
  $('[data-cv=pv]', el).disabled = bl[0] === ci; $('[data-cv=nx]', el).disabled = bl[bl.length - 1] === ci; const pb = $('[data-cv=ph]', el), fb = $('[data-cv=fa]', el); pb.hidden = !!ph || readOnly; pb.style.display = pb.hidden ? 'none' : ''; pb.className = 'al-b p'; fb.className = 'al-b' + (pb.hidden ? ' p' : '');
  // la foto diventa materia per lo shader; finché non arriva (o senza WebGL) resta l'immagine normale
  CV.has = 0; const g = cvGl(), im = ph ? $('img', f) : null; if (g){ f.insertBefore(CV.cv, f.children[ph ? 1 : 0]); CV.cv.style.opacity = ph ? 0 : 1; }
  if (g && im){ let src = im; const go = () => { if (CV.ci !== ci || !im.naturalWidth || !im.isConnected) return; if (src === im && /^https?:/.test(im.src) && !im.src.startsWith(location.origin)){ src = new Image(); src.crossOrigin = 'anonymous'; src.onload = go; src.src = im.src + '?c'; return; } try {
    const k = Math.min(1, 1400 / Math.max(src.naturalWidth, src.naturalHeight)), w = Math.max(1, Math.round(src.naturalWidth * k)), hh = Math.max(1, Math.round(src.naturalHeight * k)), q = document.createElement('canvas'); q.width = w; q.height = hh; q.getContext('2d').drawImage(src, 0, 0, w, hh);
    g.bindTexture(g.TEXTURE_2D, CV.tex); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, q);
    // stessa inquadratura del fascicolo: object-fit cover, posizione e ingrandimento
    const [px, py, z] = alCrop(ph), ra = w / hh / (1 / 1.4), sx = (ra > 1 ? 1 / ra : 1) / z, sy = (ra > 1 ? 1 : ra) / z; CV.uv = [sx, sy, (1 - sx) * px / 100, (1 - sy) * py / 100]; CV.has = 1; CV.cv.style.opacity = 1;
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
function cvOpen(ci, from, L){
  CV.L = L || null; clearTimeout(alIdleT);
  if (!CV.el) cvDom(); const S = CV; $('#al').append(S.el); S.on = true; cvSet(ci); S.rx = S.vx = S.vy = S.fl = 0; S.t = 0; S.to = 0; S.ry = cvCalm() ? 0 : -150; S.sc = 1; S.ox = S.oy = 0;
  if (from && !cvCalm()){ const a = from.getBoundingClientRect(), b = $('.cv-s', S.el).getBoundingClientRect(); S.sc = a.width / $('.cv-c', S.el).offsetWidth; S.ox = a.left + a.width / 2 - b.left - b.width / 2; S.oy = a.top + a.height / 2 - b.top - b.height / 2; S.ry = 0; S.vy = 420; }
  S.last = performance.now(); cancelAnimationFrame(S.raf); cvDraw(); S.raf = requestAnimationFrame(cvTick); S.el.focus({ preventScroll: true }); BB('carta'); if (!store.get('stl-carte-gira-v1')){ store.set('stl-carte-gira-v1', '1'); cvSay('Trascinala per inclinarla, toccala per girarla'); }
}
function cvStep(d){ const L = cvL(CV.ci), ci = L[L.indexOf(CV.ci) + d]; if (ci == null) return; cvSet(ci); CV.to = 0; CV.ry = cvCalm() ? 0 : d * 75; CV.vy = 0; CV.rx = CV.fl = 0; CV.ox = cvCalm() ? 0 : d * 140; }
function cvClose(quick){ const S = CV; if (!S.on) return; S.on = false; cancelAnimationFrame(S.raf); S.el.remove(); S.D = null; if (!quick){ const p = alPage(S.ci); if (p){ alShow(p, S.ci); alIdle(); } } }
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
  const ov = $('.al-ov', AL.el); if (ov){ if (e.key === 'Escape'){ const x = $('[data-o=x]', ov); if (x) x.click(); e.preventDefault(); } e.stopImmediatePropagation(); return; }
  if (e.key === 'Escape') AL.b ? alOut() : alClose(); else if (AL.b && e.key === 'ArrowRight') alGo(AL.at + 1); else if (AL.b && e.key === 'ArrowLeft') alGo(AL.at - 1); else if (e.key !== 'Tab' && !typ && e.key !== 'Enter' && e.key !== ' '){ e.stopImmediatePropagation(); return; } else { e.stopImmediatePropagation(); return; }
  e.preventDefault(); e.stopImmediatePropagation();
}, true);
window.__al = AL;
