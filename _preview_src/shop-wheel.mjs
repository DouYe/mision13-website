import {dialStyle,dialMobile} from "./shop-gifts-public.mjs";
export {wheelDeck} from "./shop-gifts-public.mjs";

// The order and the slot numbers are fixed for the lifetime of this preview.
// Identifiers correspond to the five existing, manually packed figure kits.
export const prizeKeys=["base~red","clone~gray","filo~redblk","aracno~blue","unidad~purple"];
// Temporary preview rehearsal. A null slot restores the standard draw, its
// separate saved results and its original odds. Never read this from a URL.
export const previewFixedSlot=0;
export function wheelPrize(slot){
  return Number.isInteger(slot)&&slot>=0&&slot<100&&slot%20===0?prizeKeys[slot/20]:null;
}

export const wheelStyle=`
.page-free-figures .pages-lead{margin-bottom:16px}
[data-free-gift]{width:100%;max-width:940px;min-width:0}
[data-free-gift] button{cursor:pointer}
[data-free-gift] button:disabled{cursor:wait}
[data-free-gift] button:focus-visible,[data-free-gift] summary:focus-visible,[data-free-gift] input:focus-visible{outline:3px solid #f7bc49;outline-offset:3px}
${dialStyle}
.sw-shell .sg-controls .cta,.sg-popup .cta{background:linear-gradient(#ffce66,#ffb82d);color:#211400;box-shadow:0 3px 20px #e39c171f;font-weight:770;border-radius:13px;justify-content:center}
.sw-shell .sg-controls .cta:hover,.sg-popup .cta:hover{background:#ffda87}
.sw-shell .sg-later,.sw-shell small,.sw-shell .sg-note{color:#cfd8e9}
.sw-shell .sg-kicker strong{color:#ffda84}
.sw-shell .sg-kicker{color:white;font-size:17px}
.sw-shell .sg-controls{gap:5px}
.sw-shell .sg-controls small{padding-bottom:6px}
.sw-restore{min-height:44px;background:#ffffff0c;border:1px solid #ffffff40;border-radius:12px;color:#f9faff;font-size:14px}
.sw-debug{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
.sw-test{flex:auto;padding:6px 10px;min-height:44px;border:1px dashed #96a6bf88;border-radius:12px;background:#ffffff05;color:#cfdefc;font-size:13px;font-weight:620}
.sw-test:hover,.sw-restore:hover{background:#ffffff12}
.sw-spotlight{position:relative;isolation:isolate;display:grid;place-items:center;border-radius:18px;margin-bottom:15px;overflow:hidden;background:#090b11}
.sw-spotlight:before{content:"";position:absolute;inset:0;opacity:.45;background:radial-gradient(ellipse at 50% 85%,var(--tint),transparent 65%);z-index:-1}
.sw-spotlight img{display:block;position:relative;max-height:clamp(135px,32dvh,265px);width:auto;height:auto;max-width:100%;object-fit:contain;mask-image:linear-gradient(90deg,transparent,#000 12% 88%,transparent);-webkit-mask-image:linear-gradient(90deg,transparent,#000 12% 88%,transparent)}
#sg-prize-modal .sg-popup{padding-bottom:16px}
#sg-prize-modal .sg-shipping{margin-top:8px}

.sg-album{margin-top:20px}.sg-album+.sg-voucher{margin-top:0;border-top:0}
.sg-code summary{gap:10px}
.sg-album summary .sg-progress{flex:none;padding:5px 10px;margin-left:auto;border-radius:20px;background:#8792ae22;font-size:13px;font-variant-numeric:tabular-nums}
.sg-album summary i{margin-left:2px}
.sg-six{display:grid;align-items:start;grid-template-columns:minmax(0,1fr) minmax(0,.9fr);gap:clamp(18px,4vw,35px);padding-bottom:24px}
.sg-intro{font-size:14px;line-height:1.5;color:var(--muted);margin:2px 0 17px;max-width:72ch}
.sg-faces{display:grid;gap:10px;grid-template-columns:repeat(2,minmax(0,1fr))}
.sg-faces button{min-height:44px;display:flex;align-items:stretch;flex-direction:column;gap:7px;border:2px solid transparent;border-radius:13px;padding:5px 5px 7px;font-family:inherit;background:#7a85a312;color:var(--ink);min-width:0;text-align:left;overflow-wrap:anywhere}
.sg-faces button[aria-pressed=true]{border-color:var(--hot,#dc132b);background:#ff384014}
.sg-faces button>span:last-child{padding-inline:3px;line-height:1.2;font-size:13px;font-weight:650}
.sg-visual{position:relative;display:block;width:100%;overflow:hidden;aspect-ratio:5/3;border-radius:8px;background:#11131b}
.sg-visual img{display:block;width:100%;height:100%;object-fit:cover}
.sg-active .sg-visual{border-radius:13px}
.sg-stamp{display:grid;place-items:center;position:absolute;inset:0;background:#04131886;color:#7dffd4}
.sg-stamp svg{width:56%;height:78%;filter:drop-shadow(0 2px 6px #00251f)}
.sg-six h3{font-size:17px;margin:12px 0 4px;line-height:1.3}
.sg-six .sg-controls label{font-size:14px;padding-bottom:0}
.sg-claimed,.sg-bonus .sg-saved{display:flex;align-items:center;gap:7px;font-size:15px;font-weight:680}
.sg-bonus{padding-top:17px;border-top:1px solid var(--line)}
@media(max-width:720px){
 .page-free-figures .pages-lead{margin-bottom:11px}
${dialMobile}
 .sw-copy .sg-controls{gap:3px}
 .sw-shell .sg-kicker{padding-top:4px;font-size:16px}
 .sw-odds summary{font-size:12px}
 .sw-debug{margin-top:7px}.sw-test{padding:6px;font-size:12px}
 .sg-six{grid-template-columns:1fr;gap:16px}
 .sg-faces{grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
 .sg-faces button{padding:3px;gap:5px;border-radius:10px}
 .sg-faces button>span:last-child{font-size:12px;padding:0 0 3px;text-align:center}
 .sg-album summary{font-size:15px;gap:7px}
 .sg-album .sg-active{max-width:335px;margin:auto}
 .sg-six h3{margin-top:10px}
 .sg-album summary .sg-progress{font-size:12px;padding:4px 7px}
}
@media(max-width:360px){
 .sw-debug{gap:4px}.sw-test{padding:5px}
 .sg-album summary svg{display:none}
 .sg-faces button>span:last-child{font-size:11px}
}
@media(prefers-reduced-motion:no-preference){
 #sg-prize-modal[open] .sw-spotlight img{animation:sw-reveal .54s cubic-bezier(.14,.82,.21,1)}
 @keyframes sw-reveal{0%{opacity:.1;transform:scale(.78) translateY(8%)}65%{transform:scale(1.04)}100%{opacity:1;transform:none}}
}
`;
