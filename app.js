"use strict";
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const ICONS={home:`<path d="m3 10.5 9-7.5 9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5"/>`,search:`<circle cx="11" cy="11" r="7"/><path d="m20.5 20.5-4.6-4.6"/>`,star:`<path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.5 9.7l5.9-.9Z"/>`,ticket:`<path d="M4 8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v2a2 2 0 1 0 0 4v2a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-2a2 2 0 1 0 0-4Z"/><path d="M14 6v2M14 11v2M14 16v2" stroke-dasharray="1 3"/>`,chart:`<path d="M4 20V10M10 20V4M16 20v-8M22 20H2" transform="translate(-1 0)"/>`,camera:`<path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z"/><circle cx="12" cy="13.5" r="3.5"/>`,moon:`<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5Z"/>`,sun:`<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>`,globe:`<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.7 3.8 9S14.5 18.4 12 21c-2.5-2.6-3.8-5.7-3.8-9S9.5 5.6 12 3Z"/>`,menu:`<path d="M4 7h16M4 12h16M4 17h16"/>`,download:`<path d="M12 3v12m0 0 5-5m-5 5-5-5"/><path d="M4 19h16"/>`,flame:`<path d="M12 3s5 4.5 5 9a5 5 0 0 1-10 0c0-2 1-3.5 2-5 .5 1.5 1.5 2.5 3 3-.5-2.5-.5-5 0-7Z"/>`,repeat:`<path d="m17 3 4 4-4 4"/><path d="M3 11v-1a3 3 0 0 1 3-3h15M7 21l-4-4 4-4"/><path d="M21 13v1a3 3 0 0 1-3 3H3"/>`,snow:`<path d="M12 2v20M4 6l16 12M20 6L4 18M12 2l-2 3m2-3 2 3M12 22l-2-3m2 3 2-3"/>`,dice:`<rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8.5" cy="8.5" r="1" fill="currentColor"/><circle cx="15.5" cy="8.5" r="1" fill="currentColor"/><circle cx="12" cy="12" r="1" fill="currentColor"/><circle cx="8.5" cy="15.5" r="1" fill="currentColor"/><circle cx="15.5" cy="15.5" r="1" fill="currentColor"/>`,trophy:`<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0Z"/><path d="M7 5H4a3 3 0 0 0 3 5M17 5h3a3 3 0 0 1-3 5"/>`,clock:`<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>`,file:`<path d="M6 2h8l4 4v16H6Z"/><path d="M14 2v4h4"/>`,pin:`<path d="M12 21s7-5.5 7-11a7 7 0 1 0-14 0c0 5.5 7 11 7 11Z"/><circle cx="12" cy="10" r="2.5"/>`,building:`<path d="M3 21h18M5 21V10M9.5 21V10M14.5 21V10M19 21V10M3 10l9-6 9 6Z"/>`,alert:`<path d="M12 3 2.5 20h19Z"/><path d="M12 10v4M12 17.5v.5"/>`,tv:`<rect x="3" y="6" width="18" height="13" rx="2"/><path d="m8 2 4 4 4-4"/>`,play:`<path d="M7 4.5v15l13-7.5Z"/>`,share:`<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="5" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="m8.2 10.8 7.6-4.4M8.2 13.2l7.6 4.4"/>`,spark:`<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8Z"/><path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8Z"/>`,phone:`<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18.5h2"/>`,check:`<circle cx="12" cy="12" r="9"/><path d="m8.5 12.5 2.5 2.5 5-6"/>`,x:`<path d="M5 5l14 14M19 5L5 19"/>`,zap:`<path d="M13 2 4 14h6l-1 8 9-12h-6Z"/>`,barcode:`<path d="M4 5v14M8 5v14M11 5v14M15 5v14M17 5v14M20 5v14"/>`,mic:`<rect x="9" y="2.5" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7"/>`,calendar:`<rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M3 10h18M8 3v4M16 3v4"/>`,layers:`<path d="m12 3 9 5-9 5-9-5Z"/><path d="m3 13 9 5 9-5"/>`,list:`<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>`,chevL:`<path d="m14.5 5.5-6 6.5 6 6.5"/>`,chevR:`<path d="m9.5 5.5 6 6.5-6 6.5"/>`,lock:`<rect x="5" y="11" width="14" height="9.5" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/><path d="M12 15v2"/>`,dots:`<path d="M12 5.5h.01M12 12h.01M12 18.5h.01"/>`,shareUp:`<path d="M12 15V3m0 0L8 7m4-4 4 4"/><path d="M5 12v8h14v-8"/>`,frown:`<circle cx="12" cy="12" r="9"/><path d="M8.5 16.5a5 5 0 0 1 7 0"/><path d="M9 9.5h.01M15 9.5h.01"/>`,party:`<path d="m5 21 3.5-9L18 8.5 8.5 12Z"/><path d="M15 3v2M20 6l-1.5 1.5M19 11h2"/>`,refresh:`<path d="M20 12a8 8 0 1 1-2.3-5.6"/><path d="M20 3v4h-4"/>`};
function icon(n,c){return `<svg class="svgic ${c||''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n]||''}</svg>`;}

const NAMES={BT:"Bhagyathara",SS:"Sthree Sakthi",DL:"Dhanalekshmi",KN:"Karunya Plus",SK:"Suvarna Keralam",KR:"Karunya",SM:"Samrudhi",BR:"Bumper",VB:"Vishu Bumper",FF:"Fifty Fifty"};
const ML={BT:"ഭാഗ്യതാര",SS:"സ്ത്രീശക്തി",DL:"ധനലക്ഷ്മി",KN:"കാരുണ്യ പ്ലസ്",SK:"സുവർണ കേരളം",KR:"കാരുണ്യ",SM:"സമൃദ്ധി",BR:"ബമ്പർ",VB:"വിഷു ബമ്പർ",FF:"ഫിഫ്റ്റി ഫിഫ്റ്റി"};
const TA={BT:"பாக்கியதாரா",SS:"ஸ்திரீ சக்தி",DL:"தனலட்சுமி",KN:"கருண்யா பிளஸ்",SK:"சுவர்ண கேரளம்",KR:"கருண்யா",SM:"சம்ருத்தி",BR:"பம்பர்",VB:"விஷு பம்பர்",FF:"ஃபிஃப்டி ஃபிஃப்டி"};
const BUMPER=new Set(["BR","VB","MC","MY","RK"]);
const WEEK=[["SM","Sunday"],["BT","Monday"],["SS","Tuesday"],["DL","Wednesday"],["KN","Thursday"],["SK","Friday"],["KR","Saturday"]];
const I18N={en:{results:"Results",live:"Live",search:"Search",downloads:"Download",view:"View Full Result",check:"Check Ticket",recent:"Recent Results",schedule:"Weekly Schedule",claim:"How to Claim Prize",faq:"FAQ",upcoming:"Next Draw",watchlive:"Watch Live Draw Status",countdown:"Draw starts in"},
ml:{results:"ഫലങ്ങൾ",live:"ലൈവ്",search:"തിരയുക",downloads:"ഡൗൺലോഡ്",view:"പൂർണ്ണ ഫലം കാണുക",check:"ടിക്കറ്റ് പരിശോധിക്കുക",recent:"സമീപകാല ഫലങ്ങൾ",schedule:"ആഴ്ച ഷെഡ്യൂൾ",claim:"സമ്മാനം എങ്ങനെ ക്ലെയിം ചെയ്യാം",faq:"ചോദ്യങ്ങൾ",upcoming:"അടുത്ത നറുക്കെടുപ്പ്",watchlive:"ലൈവ് നറുക്കെടുപ്പ് കാണുക",countdown:"നറുക്കെടുപ്പിന് ബാക്കി"},
ta:{results:"முடிவுகள்",live:"நேரலை",search:"தேடு",downloads:"பதிவிறக்கம்",view:"முழு முடிவைக் காண்க",check:"டிக்கெட்டைச் சரிபார்க்கவும்",recent:"சமீபத்திய முடிவுகள்",schedule:"வார அட்டவணை",claim:"பரிசை எப்படிப் பெறுவது",faq:"கேள்விகள்",upcoming:"அடுத்த குலுக்கல்",watchlive:"நேரலை குலுக்கலைக் காண்க",countdown:"குலுக்கல் தொடங்க இன்னும்"}};
const LANGS=[["en","English"],["ml","മലയാളം"],["ta","தமிழ்"]];
let lang="ml";try{const _sl=localStorage.getItem("lang");if(["en","ml","ta"].includes(_sl))lang=_sl;}catch(e){}
function titleCase(t){return String(t||"").toLowerCase().replace(/\b\w/g,ch=>ch.toUpperCase());}
function nameOf(c,data){
  if(lang==="ml"&&ML[c])return ML[c];
  if(lang==="ta"&&TA[c])return TA[c];
  const src=data&&data.lottery_name;
  if(src&&(/BUMPER/i.test(src)||!NAMES[c]))return titleCase(src);
  return NAMES[c]||(src?titleCase(src):c);
}
function isBumperDraw(data){
  if(!data)return false;
  const code=(data.draw_code||"").split("-")[0];
  const amt=((data.prizes||{})["1st_prize"]||{}).amount||0;
  return BUMPER.has(code)||/BUMPER/i.test(data.lottery_name||"")||amt>10000000;
}
function tierKeys(data){
  const present=Object.keys((data&&data.prizes)||{});
  return [...TIER_ORDER.filter(t=>present.includes(t)||isPartial(data)),
          ...present.filter(t=>!TIER_ORDER.includes(t)).sort()];
}
function tierLabel(data,t){
  const p=(data&&data.prizes&&data.prizes[t])||{};
  return p.label||TIER_LABELS[t]||titleCase(t.replace(/_/g," "));
}
function tierAmount(data,t){
  const p=(data&&data.prizes&&data.prizes[t])||{};
  // Weekly draws always show the standard amounts (sources sometimes
  // publish wrong ones, e.g. 2nd Prize Rs.25,00,000 instead of
  // Rs.30,00,000); bumper draws keep their source amounts.
  if(!isBumperDraw(data)&&TIER_AMOUNTS[t])return TIER_AMOUNTS[t];
  return p.amount||0;
}
function applyLang(){$$("[data-i]").forEach(e=>{const k=e.dataset.i;const v=(I18N[lang]&&I18N[lang][k])||I18N.en[k];if(v)e.textContent=v;});document.documentElement.lang=lang;const l=$("#langBtn");if(l)l.innerHTML=icon("globe")+" "+(LANGS.find(x=>x[0]===lang)||LANGS[0])[1]+" <span>›</span>";}
/* Language popup: globe button (and drawer language row) opens a small
   menu with English / Malayalam / Tamil. Default language is English;
   a saved choice is remembered. */
function closeLangPopup(){const p=$("#langPopup");if(p)p.remove();document.removeEventListener("click",langPopupOutside,true);document.removeEventListener("keydown",langPopupKey);}
function langPopupOutside(e){const p=$("#langPopup");if(p&&!p.contains(e.target))closeLangPopup();}
function langPopupKey(e){if(e.key==="Escape")closeLangPopup();}
function openLangPopup(anchor){
  if($("#langPopup")){closeLangPopup();return;}
  const p=document.createElement("div");p.id="langPopup";p.className="langpopup";p.setAttribute("role","menu");
  p.innerHTML=LANGS.map(([code,label])=>`<button type="button" class="langopt${code===lang?" on":""}" data-setlang="${code}" role="menuitemradio" aria-checked="${code===lang}"><span>${label}</span>${code===lang?icon("check","msgic"):""}</button>`).join("");
  document.body.appendChild(p);
  const r=anchor?anchor.getBoundingClientRect():{right:innerWidth-12,bottom:70};
  p.style.top=Math.min(r.bottom+8,innerHeight-p.offsetHeight-12)+"px";
  p.style.left=Math.max(12,Math.min(r.right-p.offsetWidth,innerWidth-p.offsetWidth-12))+"px";
  p.addEventListener("click",e=>{
    const b=e.target.closest("[data-setlang]");if(!b)return;
    const code=b.dataset.setlang;closeLangPopup();
    if(code===lang)return;
    lang=code;try{localStorage.setItem("lang",lang);}catch(err){}
    location.reload();
  });
  setTimeout(()=>{document.addEventListener("click",langPopupOutside,true);document.addEventListener("keydown",langPopupKey);},0);
}
function fmtAmt(n){return "₹"+Number(n||0).toLocaleString("en-IN")+"/-";}
function fmtDate(d){if(!d)return"";const[y,m,dd]=d.split("-");return `${dd}/${m}/${y}`;}
function clean(w){return String(w).replace(/\(.*?\)/g,"").trim().toUpperCase();}
function istNow(){return new Date(new Date().toLocaleString("en-US",{timeZone:"Asia/Kolkata"}));}
function istDateStr(d){return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");}
const TIER_ORDER=["1st_prize","consolation_prize","2nd_prize","3rd_prize","4th_prize","5th_prize","6th_prize","7th_prize","8th_prize","9th_prize"];
function checkTicket(data,input){
  const q=String(input||"").toUpperCase().replace(/[^A-Z0-9]/g,"");
  if(!/^([A-Z]{2}\d{6}|\d{6}|\d{4})$/.test(q))return{ok:false,error:"Enter last 4 digits, 6 digits, or full ticket like SM 307296"};
  for(const tier of tierKeys(data)){const p=(data.prizes||{})[tier];if(!p)continue;
    for(const w of p.winners||[]){const c=clean(w).replace(/\s+/g,"");const digits=c.replace(/\D/g,"");
      const hit=q.length===8?c===q:q.length===6?digits===q:digits.slice(-4)===q;
      if(hit)return{ok:true,win:true,tier,label:tierLabel(data,tier),amount:tierAmount(data,tier),winner:clean(w)};}}
  return{ok:true,win:false};
}
if(typeof module!=="undefined")module.exports={checkTicket};
const TIER_LABELS={"1st_prize":"1st Prize","consolation_prize":"Consolation Prize","2nd_prize":"2nd Prize","3rd_prize":"3rd Prize","4th_prize":"4th Prize","5th_prize":"5th Prize","6th_prize":"6th Prize","7th_prize":"7th Prize","8th_prize":"8th Prize","9th_prize":"9th Prize"};
const TIER_AMOUNTS={"1st_prize":10000000,"consolation_prize":5000,"2nd_prize":3000000,"3rd_prize":500000,"4th_prize":5000,"5th_prize":2000,"6th_prize":1000,"7th_prize":500,"8th_prize":200,"9th_prize":100};
function isPartial(data){return !!data&&data.status==="live-partial";}
function tierWinners(data,tier){const p=data&&data.prizes&&data.prizes[tier];return (p&&p.winners)||[];}
function inDrawWindow(){const n=istNow(),mins=n.getHours()*60+n.getMinutes();return mins>=14*60+55&&mins<=17*60;}
function liveTiersHTML(data){
  // Every tier in draw order: number(s) if published, else Waiting...
  const keys=data?tierKeys(data):TIER_ORDER;
  return `<div class="livetiers">`+keys.map(t=>{
    const w=tierWinners(data,t);
    const label=tierLabel(data,t),amt=tierAmount(data,t)?fmtAmt(tierAmount(data,t)):"";
    if(!w.length)return `<div class="livetier waiting"><span class="lt-label">${label} <small>${amt}</small></span><span class="lt-wait"><span class="livedot"></span>Waiting…</span></div>`;
    const shown=w.slice(0,12).map(x=>clean(x)).join("  ");
    const more=w.length>12?` <small>+${w.length-12} more</small>`:"";
    return `<div class="livetier done"><span class="lt-label">${label} <small>${amt}</small></span><span class="lt-num">${shown}${more}</span></div>`;
  }).join("")+"</div>";
}
function refreshBarHTML(){
  return `<div class="refreshbar"><button type="button" class="btn blue refreshbtn" id="liveRefreshBtn">${icon("refresh")} Refresh</button>
  <span class="lastchecked" id="lastChecked">Last checked —</span></div>
  <p class="muted center refreshnote">During the draw (2:55–5:00 PM IST) this updates itself every minute. Tap Refresh anytime to check now.</p>`;
}
function stampChecked(){
  const el=$("#lastChecked");if(!el)return;
  const n=istNow(),pad=v=>String(v).padStart(2,"0");
  el.textContent=`Last checked ${pad(n.getHours())}:${pad(n.getMinutes())}:${pad(n.getSeconds())} IST`;
}
/* Manual Refresh button + 60s auto-refresh in draw window (or while
   today's result is still live-partial). onFresh(bundle) re-renders. */
function wireLiveRefresh(onFresh,shouldAuto,useBundle){
  const btn=$("#liveRefreshBtn");if(!btn)return;
  let busy=false;
  async function refresh(manual){
    if(busy)return;busy=true;btn.disabled=true;btn.classList.add("spinning");
    try{const b=useBundle?await loadBundle(true):await loadLatest(true);await onFresh(b);stampChecked();}
    catch(e){const el=$("#lastChecked");if(el)el.textContent="Refresh failed — check internet, tap Refresh again.";}
    busy=false;btn.disabled=false;btn.classList.remove("spinning");
  }
  btn.addEventListener("click",()=>refresh(true));
  stampChecked();
  setInterval(()=>{if(inDrawWindow()||(shouldAuto&&shouldAuto()))refresh(false);},60000);
  return refresh;
}
async function getJSON(u){const r=await fetch(u,{cache:"no-cache"});if(!r.ok)throw new Error(u);return r.json();}
let _bundlePromise=null,_latestPromise=null;
function loadBundle(fresh){if(fresh||!_bundlePromise)_bundlePromise=getJSON("data_bundle.json"+(fresh?"?t="+Date.now():""));return _bundlePromise;}
/* Small latest.json (newest draw + recent list) so homepage/Live/checker
   do not download the full multi-MB bundle. Same shape as bundle subset:
   {latest, draws:{<latest file>:draw}, recent:[...]}. Falls back to the
   full bundle if latest.json is missing (older deploy). */
function loadLatest(fresh){
  if(fresh||!_latestPromise)_latestPromise=getJSON("latest.json"+(fresh?"?t="+Date.now():""))
    .catch(()=>loadBundle(fresh));
  return _latestPromise;}
async function getDraw(file){
  if(!file||file==="latest.json"){const b=await loadLatest();const d=b.draws[b.latest];
    if(!d)throw new Error("draw not found: latest");return d;}
  // A result page for the newest draw can also use the small file.
  try{const l=await loadLatest();if(l.latest===file&&l.draws[file])return l.draws[file];}catch(e){}
  const b=await loadBundle();
  const d=b.draws[file];if(!d)throw new Error("draw not found: "+file);return d;}
function headerInit(){
  const t=$("#themeBtn"),l=$("#langBtn");
  if(localStorage.getItem("theme")==="dark")document.documentElement.dataset.theme="dark";
  if(t)t.innerHTML=(document.documentElement.dataset.theme==="dark"?icon("sun")+" Light Mode":icon("moon")+" Dark Mode")+" <span>›</span>";
  t&&t.addEventListener("click",()=>{const d=document.documentElement.dataset.theme==="dark";document.documentElement.dataset.theme=d?"":"dark";localStorage.setItem("theme",d?"light":"dark");t.innerHTML=(d?icon("moon")+" Dark Mode":icon("sun")+" Light Mode")+" <span>›</span>";});
  l&&l.addEventListener("click",()=>openLangPopup(l));
  const now=istNow(),tl=$("#todayLine");
  if(tl)tl.textContent=now.toLocaleDateString(lang==="ml"?"ml-IN":lang==="ta"?"ta-IN":"en-IN",{weekday:"long",day:"numeric",month:"long",year:"numeric"});
  const tt=$("#themeToggle"),lt=$("#langToggle");
  tt&&tt.addEventListener("click",()=>{const d=document.documentElement.dataset.theme==="dark";document.documentElement.dataset.theme=d?"":"dark";localStorage.setItem("theme",d?"light":"dark");});
  lt&&lt.addEventListener("click",()=>openLangPopup(lt));
  const page=document.body.dataset.page;
  $$(".bottomnav a").forEach(a=>{if(a.dataset.nav===page||(page==="result"&&a.dataset.nav==="home"))a.classList.add("on");});
  applyLang();
}
function prizeCards(data,showWaiting){
  const keys=showWaiting?tierKeys(data):tierKeys(data).filter(t=>tierWinners(data,t).length);
  return keys.map(t=>{
    const w=tierWinners(data,t);
    const big=(t==="1st_prize"||t==="2nd_prize"||t==="3rd_prize");
    const amt=tierAmount(data,t)?" – "+fmtAmt(tierAmount(data,t)):"";
    if(!w.length)return `<section class="card prize waitingcard"><h3>${tierLabel(data,t)}${amt}</h3><p class="center muted"><span class="livedot"></span> Waiting… this prize is not published yet.</p></section>`;
    return `<section class="card prize${t==="consolation_prize"?" cons":""}"><h3>${tierLabel(data,t)}${amt}</h3><div class="nums">${w.map(x=>`<div class="num${big?" big":""}">${clean(x)}</div>`).join("")}</div></section>`;
  }).join("");
}
function partialNoteHTML(data){
  if(!isPartial(data))return "";
  const got=tierKeys(data).filter(t=>tierWinners(data,t).length).map(t=>tierLabel(data,t)).join(", ");
  return `<section class="card partialnote"><b><span class="livedot"></span> Live result updating…</b><br>
  Published so far: <b>${got||"—"}</b>. Remaining prizes will appear here as they are drawn.
  Ticket checking below works on the published prizes; if your number is not there yet, check again after the full result.
  ${data.updated_at_ist?`<br><span class="muted">Numbers updated ${data.updated_at_ist}. Verify with the official Gazette before claiming.</span>`:""}</section>`;
}
function checkerHTML(){return `<section class="card" id="checker"><h2 data-i="check">Check Ticket</h2>
<input type="text" id="ticketInput" placeholder="SM 307296 / 307296 / 7296" maxlength="10">
<p class="center"><button class="btn blue" id="checkBtn">Check</button></p><div class="msg" id="checkMsg"></div></section>`;}
function wireChecker(data){const b=$("#checkBtn");if(!b)return;
  const run=()=>{const r=checkTicket(data,$("#ticketInput").value),m=$("#checkMsg");
    if(!r.ok){m.className="msg lose";m.textContent=r.error;return;}
    if(r.win){m.className="msg win";m.innerHTML=icon("trophy","msgic")+` Congratulations! You won ${r.label} (${fmtAmt(r.amount)}) – ${r.winner}`;}
    else{m.className="msg lose";m.innerHTML=icon("frown","msgic")+(isPartial(data)
      ?" Not in the published prizes yet. Remaining prizes are still coming — check again after the full result."
      :" Better luck next time. This number did not win in this draw.");}};
  b.addEventListener("click",run);
  $("#ticketInput").addEventListener("keydown",e=>{if(e.key==="Enter")run();});}
function drawCard(m,isNew){
  const bumper=BUMPER.has(m.code);
  return `<a class="drawcard${bumper?" bumper":""}" href="result.html?file=${encodeURIComponent(m.filename)}">
  ${m.status==="live-partial"?'<span class="newtag livetag">LIVE</span>':isNew?'<span class="newtag">NEW</span>':""}
  <div class="top">${bumper?icon("trophy")+" ":""}${nameOf(m.code)}<span class="code">${m.code}-${m.draw_number}</span></div>
  <div class="bot">${fmtDate(m.date)}</div></a>`;
}
/* Official Gazette/result PDF: pdf_data.json maps draw_no+date -> drawserial.
   Serial increases by 1 per day (verified exact from 14/02/2026 onward;
   earlier entries have skipped days, so only compute serials from that date). */
let _pdfPromise=null;
function loadPdfData(){if(!_pdfPromise)_pdfPromise=getJSON("pdf_data.json").catch(()=>[]);return _pdfPromise;}
function officialResultURL(drawCode,drawDate,pdfList){
  if(!drawCode||!drawDate)return null;
  const dmy=fmtDate(drawDate);
  const hit=(pdfList||[]).find(r=>r.draw_no===drawCode&&r.date===dmy);
  if(hit&&hit.drawserial)return "https://result.keralalotteries.com/viewlotisresult.php?drawserial="+hit.drawserial;
  const base=Date.UTC(2026,11,29),t=Date.parse(drawDate+"T00:00:00Z");
  if(isNaN(t)||t<Date.UTC(2026,1,14))return null; // computed serial unreliable before this
  const serial=75487+Math.round((t-base)/86400000);
  if(serial<75000||serial>80000)return null;
  return "https://result.keralalotteries.com/viewlotisresult.php?drawserial="+serial;
}
function officialBtnHTML(url,label){
  return url?`<a class="btn alt officialpdf" target="_blank" rel="noopener" href="${url}">${icon("file")} ${label||"Official PDF / Gazette Result"}</a>`:"";
}
function heroHTML(latest,pdfList){
  const code=(latest.draw_code||"").split("-")[0];
  const p1=(latest.prizes||{})["1st_prize"]||{},p2=(latest.prizes||{})["2nd_prize"]||{};
  const first=clean((p1.winners||[])[0]||""),second=clean((p2.winners||[])[0]||"");
  const isToday=latest.draw_date===istDateStr(istNow());
  const partial=isPartial(latest);
  return `${partial?'<span class="newtag livetag">LIVE</span>':isToday?'<span class="newtag">NEW</span>':""}
  <div class="draw">${nameOf(code,latest)} ${latest.draw_code||""}${partial?' <span class="livepill"><span class="livedot"></span>LIVE UPDATING</span>':""}</div>
  <div class="date">${fmtDate(latest.draw_date)} • Gorky Bhavan, Thiruvananthapuram</div>
  <div class="amt">${icon("trophy")} 1st Prize ${tierAmount(latest,"1st_prize")?fmtAmt(tierAmount(latest,"1st_prize")):""}</div>
  <div class="win">${first||'<span class="waitingwin">Waiting…</span>'}</div>
  ${second?`<div class="sub">2nd Prize ${tierAmount(latest,"2nd_prize")?fmtAmt(tierAmount(latest,"2nd_prize")):""} – <b>${tierWinners(latest,"2nd_prize").map(w=>clean(w)).join(", ")}</b></div>`:""}
  ${partial||(isToday&&inDrawWindow())?liveTiersHTML(latest):""}
  <a class="btn" href="result.html?file=${encodeURIComponent(latest.draw_code+"-"+latest.draw_date+".json")}" data-i="view">View Full Result</a>
  <a class="btn alt" href="#checker" data-i="check">Check Ticket</a>
  ${officialBtnHTML(officialResultURL(latest.draw_code,latest.draw_date,pdfList),"Official PDF")}`;
}
function nextDrawInfo(){
  const now=istNow(),mins=now.getHours()*60+now.getMinutes();
  const add=mins>=15*60?1:0;const nd=new Date(now);nd.setDate(now.getDate()+add);
  const[dc,dn]=WEEK[nd.getDay()];
  return{now,mins,add,nd,dc,dn,todayCode:WEEK[now.getDay()][0],todayName:WEEK[now.getDay()][1]};
}
async function homePage(){
  let latest=await getDraw("latest.json");
  const pdfList=await loadPdfData();
  function renderHero(){
    const keep=($("#ticketInput")||{}).value||"";
    $("#hero").innerHTML=heroHTML(latest,pdfList);
    $("#checkerSlot").innerHTML=checkerHTML();wireChecker(latest);
    if(keep)$("#ticketInput").value=keep;
    applyLang();
  }
  renderHero();
  const slot=$("#liveRefreshSlot");
  if(slot)slot.innerHTML=refreshBarHTML();
  const n=nextDrawInfo();
  $("#nextDraw").innerHTML=`<span class="live"><span class="livedot"></span>${n.add?"NEXT":"TODAY"}</span> <b>${nameOf(n.dc)} (${n.dc})</b> – ${n.dn}, 3:00 PM IST, Gorky Bhavan, Thiruvananthapuram. Full result usually by about 4:00 PM.`;
  // schedule table, highlight today, tap name filters grid
  const order=[1,2,3,4,5,6,0];
  $("#schedTable").innerHTML="<tr><th>Day</th><th>Lottery</th><th>Code</th><th>1st Prize</th><th></th></tr>"+
    order.map(i=>{const[c,d]=WEEK[i];return `<tr${i===n.now.getDay()?' class="today"':""}><td>${d}</td><td><a href="#recent" data-filter="${c}">${nameOf(c)}</a></td><td>${c}</td><td>₹1 Crore</td><td>${i===n.now.getDay()?"● Today":""}</td></tr>`;}).join("");
  let manifest=await getJSON("result_manifest.json");
  const codes=["ALL","BUMPER",...new Set(manifest.map(m=>m.code).filter(c=>!BUMPER.has(c)))];
  $("#filters").innerHTML=codes.map((c,i)=>`<button class="chip${c==="BUMPER"?" bumperchip":""}${i===0?" on":""}" data-c="${c}">${c==="ALL"?(lang==="ml"?"എല്ലാം":lang==="ta"?"எல்லாம்":"All Results"):c==="BUMPER"?icon("star")+" Bumper":nameOf(c)}</button>`).join("");
  let filter="ALL",shown=0;const PAGE=24;
  const filtered=()=>manifest.filter(m=>filter==="ALL"||(filter==="BUMPER"?BUMPER.has(m.code):m.code===filter));
  function render(){const list=filtered();
    $("#grid").innerHTML=list.slice(0,shown).map((m,i)=>drawCard(m,i===0&&filter==="ALL")).join("")||'<p class="muted">No results saved for this lottery yet.</p>';
    $("#moreBtn").style.display=shown<list.length?"":"none";}
  function setFilter(c){filter=c;shown=PAGE;$$("#filters .chip").forEach(x=>x.classList.toggle("on",x.dataset.c===c));render();}
  shown=PAGE;render();
  $("#filters").addEventListener("click",e=>{const b=e.target.closest(".chip");if(b)setFilter(b.dataset.c);});
  $("#schedTable").addEventListener("click",e=>{const a=e.target.closest("[data-filter]");if(a)setFilter(a.dataset.filter);});
  $("#moreBtn").addEventListener("click",()=>{shown+=PAGE;render();});
  wireLiveRefresh(async b=>{
    const fresh=b.draws[b.latest];
    if(fresh)latest=fresh;
    renderHero();
    // Only refetch the full manifest when a newer draw has appeared.
    if(b.latest&&(!manifest[0]||manifest[0].filename!==b.latest)){
      try{manifest=await getJSON("result_manifest.json?t="+Date.now());render();}catch(e){}}
  },()=>isPartial(latest)&&latest.draw_date===istDateStr(istNow()));
}
async function resultPage(){
  const file=new URLSearchParams(location.search).get("file")||"latest.json";
  let data=await getDraw(file);
  const pdfList=await loadPdfData();
  function render(){
    const code=(data.draw_code||"").split("-")[0];
    const partial=isPartial(data);
    document.title=`${nameOf(code,data)} ${data.draw_code} Result ${fmtDate(data.draw_date)} | Kerala Lottery Result`;
    try{const firstW=clean(tierWinners(data,"1st_prize")[0]||"");
      const desc=`${nameOf(code,data)} ${data.draw_code||""} Kerala lottery result ${fmtDate(data.draw_date)}: 1st prize ${tierAmount(data,"1st_prize")?fmtAmt(tierAmount(data,"1st_prize")):""}${firstW?" winning number "+firstW:""}. Full winning numbers 1st to 9th prize with ticket checker.`;
      const setMeta=(sel,attr,val)=>{const el=document.querySelector(sel);if(el)el.setAttribute(attr,val);};
      setMeta('meta[name="description"]',"content",desc);
      setMeta('meta[property="og:title"]',"content",document.title);
      setMeta('meta[property="og:description"]',"content",desc);
      const fn=(file&&file!=="latest.json")?file:(data.draw_code&&data.draw_date?`${data.draw_code}-${data.draw_date}.json`:"");
      if(fn){const url="https://santhkhd.github.io/kerala-lottery/result.html?file="+fn;
        setMeta('link[rel="canonical"]',"href",url);
        setMeta('meta[property="og:url"]',"content",url);}
    }catch(e){}
    $("#title").innerHTML=`${nameOf(code,data)} ${data.draw_code||""}`+(partial?' <span class="livepill"><span class="livedot"></span>LIVE UPDATING</span>':"");
    $("#subtitle").textContent=fmtDate(data.draw_date)+" • Gorky Bhavan, Thiruvananthapuram";
    const amt=tierAmount(data,"1st_prize");
    $("#heroAmt").innerHTML=icon("trophy")+" 1st Prize "+(amt?fmtAmt(amt):"");
    const first=clean(tierWinners(data,"1st_prize")[0]||"");
    $("#heroWin").innerHTML=first||'<span class="waitingwin">Waiting…</span>';
    const keep=($("#ticketInput")||{}).value||"";
    $("#checkerSlot").innerHTML=checkerHTML();wireChecker(data);
    if(keep)$("#ticketInput").value=keep;
    $("#prizes").innerHTML=partialNoteHTML(data)+prizeCards(data,partial);
    applyLang();
    const offUrl=officialResultURL(data.draw_code,data.draw_date,pdfList);
    const offSlot=$("#officialSlot");
    if(offSlot)offSlot.innerHTML=offUrl?officialBtnHTML(offUrl):`<a class="btn alt officialpdf" href="downloads.html">${icon("file")} Official Result PDFs</a>`;
    const slot=$("#liveRefreshSlot");
    if(slot&&!slot.innerHTML&&(partial||data.draw_date===istDateStr(istNow())||inDrawWindow()))
      slot.innerHTML=refreshBarHTML();
  }
  render();
  const share=$("#shareBtn");
  share&&share.addEventListener("click",async()=>{
    const code=(data.draw_code||"").split("-")[0];
    const first=clean(tierWinners(data,"1st_prize")[0]||"Waiting…");
    const text=`${nameOf(code,data)} ${data.draw_code} (${fmtDate(data.draw_date)}) 1st Prize: ${first} – ${isPartial(data)?"Live result updating: ":"Full result: "}${location.href}`;
    if(navigator.share){try{await navigator.share({title:document.title,text,url:location.href});}catch(e){}}
    else window.open("https://wa.me/?text="+encodeURIComponent(text),"_blank");});
  const manifest=await getJSON("result_manifest.json");
  $("#moreGrid").innerHTML=manifest.filter(m=>m.filename!==file).slice(0,6).map(m=>drawCard(m,false)).join("");
  wireLiveRefresh(async b=>{
    const key=file==="latest.json"?b.latest:file;
    if(b.draws[key])data=b.draws[key];
    render();
  },()=>isPartial(data),file!=="latest.json");
}
async function searchPage(){
  const manifest=await getJSON("result_manifest.json").catch(()=>[]);
  const bundle=await loadBundle().catch(()=>null);
  let selected=manifest[0]||null; // default latest draw
  const dateIn=$("#drawDate"),dateLabel=$("#dateLabel"),hint=$("#dateHint");
  const niceDate=d=>{if(!d)return"All Draws";const dt=new Date(d+"T00:00:00");return dt.toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"});};
  function syncDate(){
    if(selected){dateIn.value=selected.date;dateLabel.textContent=niceDate(selected.date);
      hint.innerHTML=`Checking <b>${nameOf(selected.code)} ${selected.code}-${selected.draw_number}</b> (${fmtDate(selected.date)}). Clear (×) for <b>All Draws</b>.`;}
    else{dateIn.value="";dateLabel.textContent="All Draws";
      hint.innerHTML="Searching <b>All Draws</b> (newest first). Pick a date or recent draw to check one draw.";}
    $$("#recentCarousel .rcard").forEach(c=>c.classList.toggle("sel",!!selected&&c.dataset.file===selected.filename));
  }
  // recent carousel
  $("#recentCarousel").innerHTML=manifest.slice(0,14).map((m,i)=>
    `<button class="rcard${i===0?" first":""}" data-file="${m.filename}">
      <span class="rname">${nameOf(m.code)}</span><span class="rcode">${m.code}</span>
      <span class="rdate">${fmtDate(m.date)}</span><span class="rnum">${m.code}-${m.draw_number}</span></button>`).join("");
  $("#recentCarousel").addEventListener("click",e=>{const c=e.target.closest(".rcard");if(!c)return;
    selected=manifest.find(m=>m.filename===c.dataset.file)||null;syncDate();});
  const car=$("#recentCarousel");
  $("#carPrev").addEventListener("click",()=>car.scrollBy({left:-240,behavior:"smooth"}));
  $("#carNext").addEventListener("click",()=>car.scrollBy({left:240,behavior:"smooth"}));
  dateIn.addEventListener("change",()=>{
    if(!dateIn.value){selected=null;}
    else{selected=manifest.find(m=>m.date===dateIn.value)||null;
      if(!selected)hint.innerHTML=`No saved draw on ${niceDate(dateIn.value)}. Searching <b>All Draws</b>.`;}
    syncDate();});
  $("#clearDate").addEventListener("click",()=>{selected=null;syncDate();});
  syncDate();
  // tabs
  const setTab=batch=>{$("#tabSingle").classList.toggle("on",!batch);$("#tabBatch").classList.toggle("on",batch);
    $("#singlePane").hidden=batch;$("#batchPane").hidden=!batch;};
  $("#tabSingle").addEventListener("click",()=>setTab(false));
  $("#tabBatch").addEventListener("click",()=>setTab(true));
  // camera -> existing barcode scanner
  $("#scanBtn").addEventListener("click",()=>{const c=$("#camBtn");if(c)c.click();});
  // favourites
  const favKey="favTickets";
  const getFavs=()=>{try{return JSON.parse(localStorage.getItem(favKey)||"[]");}catch(e){return[];}};
  function renderFavs(){const f=getFavs();
    $("#favRow").innerHTML=f.length?`<span class="muted small">${icon("star","msgic")} Favourites:</span> `+f.map(x=>`<button class="favchip" data-fav="${x}">${x}</button>`).join(" "):"";
    $("#favBtn").innerHTML=icon("star");$("#favBtn").classList.toggle("on",f.includes($("#ticketInput").value.trim().toUpperCase()));
    $("#favBtn").classList.toggle("on",f.includes($("#ticketInput").value.trim().toUpperCase()));}
  $("#favRow").addEventListener("click",e=>{const b=e.target.closest("[data-fav]");if(b){$("#ticketInput").value=b.dataset.fav;renderFavs();}});
  $("#favBtn").addEventListener("click",()=>{const v=$("#ticketInput").value.trim().toUpperCase();if(!v)return;
    let f=getFavs();f=f.includes(v)?f.filter(x=>x!==v):[v,...f].slice(0,8);
    localStorage.setItem(favKey,JSON.stringify(f));renderFavs();});
  $("#ticketInput").addEventListener("input",renderFavs);renderFavs();
  // voice input (mic) — robust: spoken digit-words, clear error reasons,
  // mic-permission request first, auto-search when a number is heard
  function spokenToTicket(text){
    const digitWords={zero:"0",oh:"0",o:"0",one:"1",two:"2",three:"3",four:"4",five:"5",six:"6",seven:"7",eight:"8",nine:"9",
      "പൂജ്യം":"0","ശൂന്യം":"0","ഒന്ന്":"1","ഒന്നു":"1","രണ്ട്":"2","രണ്ടു":"2","മൂന്ന്":"3","മൂന്നു":"3","നാല്":"4","നാലു":"4","അഞ്ച്":"5","അഞ്ചു":"5","ആറ്":"6","ആറു":"6","ഏഴ്":"7","ഏഴു":"7","എട്ട്":"8","എട്ടു":"8","ഒമ്പത്":"9","ഒൻപത്":"9",
      "பூஜ்ஜியம்":"0","சுழியம்":"0","ஒன்று":"1","இரண்டு":"2","மூன்று":"3","நான்கு":"4","ஐந்து":"5","ஆறு":"6","ஏழு":"7","எட்டு":"8","ஒன்பது":"9"};
    const letterWords={ay:"A",bee:"B",see:"C",dee:"D",ee:"E",ef:"F",gee:"G",aitch:"H",eye:"I",jay:"J",kay:"K",el:"L",em:"M",en:"N",pee:"P",queue:"Q",ar:"R",ess:"S",tee:"T",you:"U",vee:"V",doubleyou:"W",ex:"X",why:"Y",zee:"Z",zed:"Z",
      "എ":"A","ബി":"B","സി":"C","ഡി":"D","ഇ":"E","എഫ്":"F","ജി":"G","എച്ച്":"H","ഐ":"I","ജെ":"J","കെ":"K","എൽ":"L","എം":"M","എൻ":"N","ഒ":"O","പി":"P","ക്യു":"Q","ക്യൂ":"Q","ആർ":"R","എസ്":"S","ടി":"T","യു":"U","വി":"V","ഡബ്ല്യു":"W","ഡബ്ല്യൂ":"W","എക്സ്":"X","വൈ":"Y","സെഡ്":"Z",
      "ஏ":"A","பி":"B","சி":"C","டி":"D","இ":"E","எஃப்":"F","ஜி":"G","எச்":"H","ஐ":"I","ஜே":"J","கே":"K","எல்":"L","எம்":"M","என்":"N","ஓ":"O","பீ":"P","க்யூ":"Q","ஆர்":"R","எஸ்":"S","டீ":"T","யு":"U","வி":"V","டபிள்யூ":"W","எக்ஸ்":"X","ஒய்":"Y","ஜெட்":"Z"};
    let out="";
    for(const raw of String(text).toLowerCase().replace(/[-,]/g," ").split(/\s+/)){
      if(!raw)continue;
      if(digitWords[raw]!==undefined){out+=digitWords[raw];continue;}
      if(letterWords[raw]){out+=letterWords[raw];continue;}
      out+=raw.replace(/[^a-z0-9]/g,"").toUpperCase();
    }
    return out.slice(0,8);
  }
  // No visible voice-language selector: recognition defaults to Malayalam
  // (ml-IN); spokenToTicket above still parses English/Malayalam/Tamil
  // digit-words and letter-words from whatever the recognizer returns.
  const voiceLang="ml-IN";
  $("#micBtn").addEventListener("click",async()=>{
    const SR=window.SpeechRecognition||window.webkitSpeechRecognition,m=$("#checkMsg");
    if(!SR){m.className="msg lose";
      m.textContent="Voice input ഈ browser-ൽ support ഇല്ല. Site Chrome browser-ൽ തുറന്ന് mic ഉപയോഗിക്കുക, അല്ലെങ്കിൽ നമ്പർ type ചെയ്യുക. (Voice input is not supported in this browser — please open the site in Chrome or type the number.)";return;}
    // Ask for mic permission first so the browser shows its permission prompt
    try{
      if(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia){
        const stream=await navigator.mediaDevices.getUserMedia({audio:true});
        stream.getTracks().forEach(t=>t.stop());
      }
    }catch(e){
      m.className="msg lose";
      m.textContent="Mic permission കിട്ടിയില്ല. Browser-ന്റെ site settings-ൽ Microphone Allow ചെയ്ത് വീണ്ടും ശ്രമിക്കുക. (Microphone permission was denied — allow the microphone in browser site settings and try again.)";return;
    }
    const rec=new SR();rec.lang=voiceLang;rec.interimResults=true;rec.maxAlternatives=3;rec.continuous=false;
    $("#micBtn").classList.add("listening");m.className="msg win";
    m.innerHTML=icon("mic","msgic")+" കേൾക്കുന്നു… ടിക്കറ്റ് നമ്പർ പറയൂ (ഉദാ: എസ് എം മൂന്ന് പൂജ്യം ഏഴ് രണ്ട് ഒമ്പത് ആറ്)";
    let heard="";
    rec.onresult=e=>{
      let transcript="";
      for(const r of e.results)transcript+=r[0].transcript+" ";
      heard=spokenToTicket(transcript);
      if(heard)$("#ticketInput").value=heard;
      renderFavs();
    };
    rec.onerror=e=>{
      const reasons={
        "not-allowed":"Mic permission കിട്ടിയില്ല. Browser site settings-ൽ Microphone Allow ചെയ്യുക.",
        "service-not-allowed":"Voice service ഈ browser-ൽ അനുവദിച്ചിട്ടില്ല. Site Chrome-ൽ തുറക്കുക.",
        "audio-capture":"Mic കണ്ടെത്താനായില്ല. Phone mic മറ്റൊരു app ഉപയോഗിക്കുന്നുണ്ടോ എന്ന് നോക്കുക.",
        "network":"Voice recognition-ന് internet വേണം. Connection പരിശോധിച്ച് വീണ്ടും ശ്രമിക്കുക.",
        "no-speech":"ശബ്ദം കേട്ടില്ല. Mic-ന് അടുത്ത് നിന്ന് നമ്പർ വീണ്ടും പറയുക.",
        "aborted":"Voice input നിർത്തി. വീണ്ടും mic തൊടുക."
      };
      m.className="msg lose";
      m.textContent=(reasons[e.error]||"Could not hear. Please try again or type the number.")+" ("+(e.error||"error")+")";
    };
    rec.onend=()=>{
      $("#micBtn").classList.remove("listening");
      if(heard&&heard.replace(/[^0-9]/g,"").length>=4){
        m.className="msg win";m.textContent="കേട്ട നമ്പർ: "+heard+" — Search ചെയ്യുന്നു…";
        const b=$("#searchBtn");if(b)b.click();
      }else if(heard){
        m.className="msg lose";m.textContent="കേട്ടത്: "+heard+" — മുഴുവൻ നമ്പർ കിട്ടിയില്ല, വീണ്ടും പറയുക അല്ലെങ്കിൽ type ചെയ്യുക.";
      }
    };
    try{rec.start();}catch(e){
      $("#micBtn").classList.remove("listening");m.className="msg lose";
      m.textContent="Mic തുടങ്ങാനായില്ല. ഒരു നിമിഷം കഴിഞ്ഞ് വീണ്ടും ശ്രമിക്കുക. (Could not start the microphone — try again.)";
    }
  });
  // checking
  function checkOne(q){
    if(!bundle)return{error:"Data not loaded. Refresh."};
    if(selected){const d=bundle.draws[selected.filename];
      if(!d)return{error:"Selected draw data missing."};
      const r=checkTicket(d,q);return{...r,draw:selected};}
    const order={};manifest.forEach((mm,i)=>order[mm.filename]=i);
    const hits=[];
    for(const fn of Object.keys(bundle.draws).sort((a,b)=>(order[a]??9999)-(order[b]??9999))){
      const r=checkTicket(bundle.draws[fn],q);
      if(r.ok&&r.win)hits.push({fn,r,meta:manifest.find(m=>m.filename===fn)});
      if(hits.length>=40)break;}
    return{hits};
  }
  function resultHTML(q,res){
    if(res.error)return`<div class="rescard lose"><b>${q}</b><br>${res.error}</div>`;
    if(res.draw){const d=res.draw;
      if(!res.ok)return`<div class="rescard lose"><b>${q}</b><br>${res.error}</div>`;
      const partialDraw=bundle&&bundle.draws[d.filename]&&isPartial(bundle.draws[d.filename]);
      return res.win
        ?`<div class="rescard win"><div class="restitle">${icon("trophy","msgic")} Congratulations! Winning Ticket</div><b>${q}</b> won <b>${res.label} (${fmtAmt(res.amount)})</b><br>${nameOf(d.code)} ${d.code}-${d.draw_number} • ${fmtDate(d.date)}<br><a href="result.html?file=${encodeURIComponent(d.filename)}">View Result</a></div>`
        :`<div class="rescard lose"><div class="restitle">${icon("frown","msgic")} ${partialDraw?"Not in Published Prizes Yet":"Not a Winning Ticket"}</div><b>${q}</b> ${partialDraw?"is not in the prizes published so far for":"did not win in"} ${nameOf(d.code)} ${d.code}-${d.draw_number} (${fmtDate(d.date)}).${partialDraw?" Remaining prizes are still coming — check again later.":""}</div>`;}
    if(!res.hits||!res.hits.length)return`<div class="rescard lose"><div class="restitle">${icon("frown","msgic")} No Winning Match</div><b>${q}</b> — no win found in saved draws.</div>`;
    return`<div class="rescard win"><div class="restitle">${icon("trophy","msgic")} ${res.hits.length} Winning Match(es) for ${q}</div>`+
      res.hits.slice(0,30).map(h=>`<div class="hitrow"><a href="result.html?file=${encodeURIComponent(h.fn)}">${h.meta?nameOf(h.meta.code)+" "+h.meta.code+"-"+h.meta.draw_number:h.fn.replace(".json","")}</a> <span class="muted">${h.meta?fmtDate(h.meta.date):""}</span><br><b>${h.r.label} (${fmtAmt(h.r.amount)})</b></div>`).join("")+"</div>";
  }
  const valid=q=>/^([A-Z]{2}\d{6}|\d{6}|\d{4})$/.test(q);
  function runSingle(){
    const raw=$("#ticketInput").value,q=raw.toUpperCase().replace(/[^A-Z0-9]/g,""),m=$("#checkMsg");
    if(!valid(q)){m.className="msg lose";m.textContent="Enter last 4 digits, 6 digits, or full ticket like MJ 136429.";$("#searchResults").innerHTML="";return;}
    m.className="";m.textContent="";$("#searchResults").innerHTML=resultHTML(q,checkOne(q));
  }
  function runBatch(){
    const lines=$("#batchInput").value.split(/[\n,;]+/).map(s=>s.trim()).filter(Boolean).slice(0,50);
    const m=$("#checkMsg");
    if(!lines.length){m.className="msg lose";m.textContent="Enter at least one ticket number, one per line.";return;}
    m.className="";m.textContent="";
    $("#searchResults").innerHTML=lines.map(line=>{const q=line.toUpperCase().replace(/[^A-Z0-9]/g,"");
      return valid(q)?resultHTML(q,checkOne(q)):`<div class="rescard lose"><b>${line}</b><br>Invalid number. Use 4 digits, 6 digits, or full ticket.</div>`;}).join("");
  }
  $("#searchBtn").addEventListener("click",runSingle);
  $("#batchBtn").addEventListener("click",runBatch);
  $("#ticketInput").addEventListener("keydown",e=>{if(e.key==="Enter")runSingle();});
}
async function downloadsPage(){
  const list=await getJSON("pdf_data.json").catch(()=>[]);
  let shown=0;const PAGE=40;
  function render(){shown=Math.min(shown+PAGE,list.length);
    $("#pdfList").innerHTML=list.slice(0,shown).map(p=>`<div class="card pdfcard"><div class="info"><b>${p.lottery||""} ${p.draw_no||""}</b><br><span class="muted">${p.date||""}</span></div>
    <a class="btn blue" target="_blank" rel="noopener" href="${p.url}">View / Download</a></div>`).join("")||"<p>No PDF links saved yet.</p>";
    $("#morePdf").style.display=shown<list.length?"":"none";}
  render();
  $("#morePdf").addEventListener("click",render);
}
async function livePage(){
  let latest=await getDraw("latest.json");
  const slot=$("#liveRefreshSlot");
  if(slot)slot.innerHTML=refreshBarHTML();
  function render(){
    const n=nextDrawInfo(),todayStr=istDateStr(n.now);
    // Source date/code/name are authoritative: a postponed draw or a
    // bumper draw today may not match the usual weekday schedule.
    const hasToday=latest.draw_date===todayStr;
    const partial=isPartial(latest);
    const code=(latest.draw_code||"").split("-")[0];
    const first=clean(tierWinners(latest,"1st_prize")[0]||"");
    const firstAmt=tierAmount(latest,"1st_prize");
    let hero,feed=[],showCount=false;
    if(hasToday&&partial){
      hero=`<span class="newtag livetag">LIVE</span><div class="draw"><span class="livedot big"></span>Live Result Updating</div>
      <div class="date">${nameOf(code,latest)} ${latest.draw_code} • ${fmtDate(latest.draw_date)}</div>
      <div class="amt">${icon("trophy")} 1st Prize ${firstAmt?fmtAmt(firstAmt):""}</div>
      <div class="win">${first||'<span class="waitingwin">Waiting…</span>'}</div>
      ${liveTiersHTML(latest)}
      <a class="btn" href="result.html?file=${encodeURIComponent(latest.draw_code+"-"+latest.draw_date+".json")}">View Live Result</a>
      <a class="btn alt" href="#checker">Check Ticket</a>`;
      feed=[["red",`<b>Live now.</b> ${nameOf(code,latest)} ${latest.draw_code} prizes are appearing below as they are drawn.`],
            ["gold",first?`<b>1st Prize:</b> ${first}${firstAmt?" ("+fmtAmt(firstAmt)+")":""}`:"<b>1st Prize:</b> Waiting…"],
            ["green","This page refreshes itself every minute. You can also tap Refresh above."]];
      $("#todayWinners").innerHTML=partialNoteHTML(latest)+prizeCards(latest,true);
    }else if(hasToday){
      hero=`<span class="newtag">NEW</span><div class="draw">${icon("check")} Today's Result Published</div>
      <div class="date">${nameOf(code,latest)} ${latest.draw_code} • ${fmtDate(latest.draw_date)}</div>
      <div class="amt">${icon("trophy")} 1st Prize ${firstAmt?fmtAmt(firstAmt):""}</div>
      <div class="win">${first}</div>
      <a class="btn" href="result.html?file=${encodeURIComponent(latest.draw_code+"-"+latest.draw_date+".json")}">View Full Result</a>
      <a class="btn alt" href="#checker">Check Ticket</a>`;
      feed=[["green",`<b>Result published.</b> ${nameOf(code,latest)} ${latest.draw_code} full winning numbers are below.`],
            ["gold",`<b>1st Prize:</b> ${first}${firstAmt?" ("+fmtAmt(firstAmt)+")":""}`],
            ["",`Next draw usually: <b>${nameOf(n.dc)}</b> ${n.add?"tomorrow":"today"} 3:00 PM IST (schedule can change on bumper/postponed days).`]];
      $("#todayWinners").innerHTML=prizeCards(latest);
    }else if(partial){
      // Postponed/late draw still updating under its source date.
      hero=`<span class="newtag livetag">LIVE</span><div class="draw"><span class="livedot big"></span>Live Result Updating</div>
      <div class="date">${nameOf(code,latest)} ${latest.draw_code} • ${fmtDate(latest.draw_date)}</div>
      <div class="amt">${icon("trophy")} 1st Prize ${firstAmt?fmtAmt(firstAmt):""}</div>
      <div class="win">${first||'<span class="waitingwin">Waiting…</span>'}</div>
      ${liveTiersHTML(latest)}
      <a class="btn alt" href="#checker">Check Ticket</a>`;
      feed=[["red",`<b>Updating.</b> ${nameOf(code,latest)} ${latest.draw_code} (${fmtDate(latest.draw_date)}) is still being published — remaining prizes will appear here.`]];
      $("#todayWinners").innerHTML=partialNoteHTML(latest)+prizeCards(latest,true);
    }else if(n.mins<15*60){
      showCount=true;
      hero=`<div class="draw"><span class="livedot big"></span>Live Draw Today</div>
      <div class="date">Usually ${nameOf(n.todayCode)} (${n.todayCode}) • ${n.todayName} • 3:00 PM IST</div>
      <div class="amt">${icon("trophy")} Draw at 3:00 PM IST</div>
      <div class="sub">Gorky Bhavan, Thiruvananthapuram. Bumper or postponed draws can change the lottery/amount — the actual draw name and prizes will show here from the result itself.<br>Keep this page open — prizes appear here as they are drawn.</div>
      <a class="btn alt" href="index.html">Latest Published Result</a>`;
      feed=[["red",`<b>Waiting for draw.</b> Today's draw starts 3:00 PM IST (usually ${nameOf(n.todayCode)}).`],
            ["",`Latest published result: <a href="result.html?file=${encodeURIComponent(latest.draw_code+"-"+latest.draw_date+".json")}">${nameOf(code,latest)} ${latest.draw_code}</a> (${fmtDate(latest.draw_date)})${first?", 1st Prize "+first:""}.`],
            ["gold","Check your ticket below after prizes start appearing."]];
      $("#todayWinners").innerHTML=liveTiersHTML(null);
    }else{
      hero=`<div class="draw"><span class="livedot big"></span>Draw In Progress</div>
      <div class="date">Usually ${nameOf(n.todayCode)} (${n.todayCode}) • ${n.todayName}</div>
      <div class="amt">Numbers are being drawn…</div>
      <div class="sub">Prizes appear here as soon as each is confirmed — 1st, consolation, 2nd, 3rd, then the rest.<br>This page refreshes itself every minute; tap Refresh to check now.</div>
      <a class="btn alt" href="index.html">Latest Published Result</a>`;
      feed=[["red",`<b>Live now.</b> Today's draw started at 3:00 PM IST at Gorky Bhavan.`],
            ["",`Waiting for confirmed numbers. Last published: <a href="result.html?file=${encodeURIComponent(latest.draw_code+"-"+latest.draw_date+".json")}">${nameOf(code,latest)} ${latest.draw_code}</a> (${fmtDate(latest.draw_date)}).`],
            ["green","As soon as a prize is confirmed, it appears below and the ticket checker works on published prizes."]];
      $("#todayWinners").innerHTML=liveTiersHTML(null);
    }
    $("#liveHero").innerHTML=hero;
    $("#liveFeed").innerHTML=feed.map(f=>`<div class="feeditem"><span class="dot ${f[0]}"></span><div>${f[1]}</div></div>`).join("");
    $("#countCard").style.display=showCount?"":"none";
    if(showCount)$("#countNote").textContent=`Today's draw 3:00 PM IST, Gorky Bhavan, Thiruvananthapuram.`;
    const keep=($("#ticketInput")||{}).value||"";
    $("#checkerSlot").innerHTML=checkerHTML();wireChecker(latest);
    if(keep)$("#ticketInput").value=keep;
    applyLang();
  }
  render();applyLang();
  setInterval(()=>{
    const n=nextDrawInfo();
    if(n.mins<15*60&&latest.draw_date!==istDateStr(n.now)){
      const target=new Date(n.now);target.setHours(15,0,0,0);
      let s=Math.max(0,Math.floor((target-n.now)/1000));
      const h=String(Math.floor(s/3600)).padStart(2,"0"),mi=String(Math.floor(s%3600/60)).padStart(2,"0"),se=String(s%60).padStart(2,"0");
      const el=$("#countdown");if(el)el.textContent=`${h}:${mi}:${se}`;
    }
  },1000);
  wireLiveRefresh(async b=>{
    const fresh=b.draws[b.latest];
    if(fresh)latest=fresh;
    render();
  },()=>isPartial(latest));
}
if(typeof document!=="undefined")document.addEventListener("DOMContentLoaded",()=>{chromeInit();headerInit();const p=document.body.dataset.page;
  ({home:homePage,result:resultPage,search:searchPage,downloads:downloadsPage,live:livePage,stats:statsPage,lucky:luckyPage}[p]||(()=>{}))().catch(e=>{console.error(e);const el=$("#error");if(el)el.textContent="Could not load data. Please refresh.";});});

/* ---- Screenshot chrome: drawer, Ask AI, camera scan, PWA ---- */
let deferredInstall=null;
if(typeof window!=="undefined")window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredInstall=e;});
function chromeInit(){
  if("serviceWorker" in navigator&&location.protocol.startsWith("http"))navigator.serviceWorker.register("sw.js").catch(()=>{});
  const wrap=document.createElement("div");
  wrap.innerHTML=`
  <div class="scrim" id="scrim"></div>
  <aside class="drawer" id="drawer"><button class="x drawerx" id="drawerX" aria-label="Close">${icon("x")}</button>
  <h2>${icon("ticket","hic")}Menu</h2>
  <a href="index.html">${icon("home")} Home <span>›</span></a>
  <a href="live.html"><span class="livedot"></span> Live Draw <span>›</span></a>
  <a href="index.html#recent">${icon("ticket")} Lotteries <span>›</span></a>
  <a href="lucky.html">${icon("star")} Lucky Hub <span>›</span></a>
  <a href="stats.html">${icon("chart")} Statistics <span>›</span></a>
  <a href="search.html">${icon("search")} Search Ticket <span>›</span></a>
  <a href="downloads.html">${icon("download")} Result Downloads <span>›</span></a>
  <button class="row" id="askBtn">${icon("spark")} Ask AI <span>›</span></button>
  <button class="row" id="installBtn">${icon("phone")} Download App <span>›</span></button>
  <a href="index.html#recent">${icon("trophy")} Bumper Results <span>›</span></a>
  <button class="row" id="themeBtn">${icon("moon")} Dark / Light <span>›</span></button>
  <button class="row" id="langBtn">മലയാളം <span>›</span></button>
  <p class="muted">Claim prize within 90 days. Verify results with the official Gazette. Paper tickets only — no online sale.</p></aside>
  <div class="modalwrap" id="askModal"><div class="modal"><button class="x" data-close aria-label="Close">${icon("x")}</button>
  <h2>${icon("spark","hic")}Ask AI <small class="muted">(help assistant)</small></h2>
  <p class="muted">Tap a question. Answers come from this site's own data — no prediction of winning numbers.</p>
  <div class="chatq" id="askQs"></div><div class="chatlog" id="askLog"></div></div></div>
  <div class="scanwrap" id="camModal"><div class="scanbox">
  <div class="scanhead"><button class="scanround" id="scanClose" aria-label="Close">${icon("x")}</button>
  <div class="ttl"><b>${icon("barcode")} Barcode ticket scanner</b><small>SCAN • CHECK • GET RESULTS</small></div>
  <button class="scanround" id="torchBtn" aria-label="Flash">${icon("zap")}</button></div>
  <div class="scanpill">Keep the barcode inside the cyan box</div>
  <div class="scanview"><video id="scanVideo" playsinline muted></video>
  <div class="scancorners"><i></i><i></i><i></i><i></i></div><div class="scanline"></div></div>
  <div class="scanstatus" id="scanStatus">Starting camera…</div>
  <div class="scanwarn" id="scanWarn">${icon("alert","msgic")} Could not open the camera. Please allow camera access to scan your ticket barcode.
  <div class="ml">ക്യാമറ തുറക്കാൻ കഴിഞ്ഞില്ല. ബ്രൗസറിന്റെ lock / menu-യിൽ Camera → Allow എന്ന് കൊടുത്ത് വീണ്ടും ശ്രമിക്കൂ. ക്യാമറ HTTPS സൈറ്റിൽ മാത്രമേ പ്രവർത്തിക്കൂ.</div></div>
  <div class="scanex"><div class="lbl">SCAN THIS BARCODE ON YOUR TICKET</div>
  <div class="barcodeimg"><div class="bars"></div>EIH24U55NXQER09</div>
  <p>Hold your camera steady over the barcode printed on your ticket</p></div>
  <div class="scanfallback"><b>No camera? Photo / type number</b>
  <input type="file" id="camInput" accept="image/*" capture="environment">
  <img class="scanprev" id="scanPrev" alt="Ticket photo">
  <input type="text" id="scanNum" placeholder="SM 307296 / 307296 / 7296" maxlength="10">
  <p class="center"><button class="btn blue" id="scanCheck">Check in Latest Draw</button></p>
  <div class="msg" id="scanMsg"></div>
  <p class="scanmuted">Photo/video stays on your phone — nothing is uploaded.</p></div>
  </div></div>
  <div class="modalwrap" id="installModal"><div class="modal"><button class="x" data-close aria-label="Close">${icon("x")}</button>
  <h2>${icon("phone","hic")}Download App</h2><div id="installBody"></div></div></div>`;
  document.body.appendChild(wrap);
  const drawer=$("#drawer"),scrim=$("#scrim");
  const openDrawer=o=>{drawer.classList.toggle("open",o);scrim.classList.toggle("open",o);};
  $("#menuBtn")&&$("#menuBtn").addEventListener("click",()=>openDrawer(true));
  $("#drawerX").addEventListener("click",()=>openDrawer(false));
  scrim.addEventListener("click",()=>openDrawer(false));
  $$("[data-close]").forEach(b=>b.addEventListener("click",()=>b.closest(".modalwrap").classList.remove("open")));
  $$(".modalwrap").forEach(m=>m.addEventListener("click",e=>{if(e.target===m)m.classList.remove("open");}));
  // Ask AI
  const QA=[
    ["Today's result?",async()=>{const d=await getDraw("latest.json");const c=(d.draw_code||"").split("-")[0];
      const first=clean(tierWinners(d,"1st_prize")[0]||"Waiting…");
      return `Latest: <b>${nameOf(c,d)} ${d.draw_code}</b> (${fmtDate(d.draw_date)})${isPartial(d)?" — live, still updating":""}, 1st Prize <b>${first}</b>. <a href="result.html?file=${encodeURIComponent(d.draw_code+"-"+d.draw_date+".json")}">Result</a>`;}],
    ["What time is the result?",async()=>{const n=nextDrawInfo();
      return `Draw is every day <b>3:00 PM IST</b> at Gorky Bhavan, Thiruvananthapuram. Full numbers usually by about 4:00 PM. Next: <b>${nameOf(n.dc)}</b> ${n.add?"tomorrow":"today"}. See the <a href="live.html">Live page</a>.`;}],
    ["How do I check my ticket?",async()=>"Use the <b>Check Ticket</b> box on the home page, tap the camera button to scan your ticket, or use <a href=\"search.html\">Search</a> to check all saved draws."],
    ["Weekly schedule?",async()=>"Mon Bhagyathara, Tue Sthree Sakthi, Wed Dhanalekshmi, Thu Karunya Plus, Fri Suvarna Keralam, Sat Karunya, Sun Samrudhi — all 3:00 PM, ₹50 ticket, ₹1 crore 1st prize."],
    ["How to claim prize?",async()=>"Claim within <b>90 days</b>. Up to ₹5,000 at any authorised shop; ₹5,001–₹1,00,000 at District Lottery Office; above that at the Directorate, Vikas Bhavan, Thiruvananthapuram. Carry ticket, ID and bank details. Prizes above ₹10,000 attract 30% TDS."],
    ["Bumper lottery?",async()=>"Seasonal bumpers (Vishu, Monsoon, Thiruvonam, Pooja, Christmas, Summer) have bigger jackpots. Tap <b>Bumper</b> filter on the home page for saved bumper results."],
    ["Lucky / hot numbers?",async()=>"See <a href=\"lucky.html\">Lucky Hub</a> / <a href=\"stats.html\">Statistics</a> for past number patterns (entertainment only). But every draw is independent and random — no number is luckier, and nobody can predict winners. Anyone selling \"lucky numbers\" is cheating you."]];
  $("#askQs").innerHTML=QA.map((q,i)=>`<button class="chip" data-q="${i}">${q[0]}</button>`).join("");
  $("#askBtn")&&$("#askBtn").addEventListener("click",()=>$("#askModal").classList.add("open"));
  $("#askQs").addEventListener("click",async e=>{const b=e.target.closest("[data-q]");if(!b)return;
    const[q,fn]=QA[+b.dataset.q],log=$("#askLog");
    log.innerHTML+=`<div class="bubble me">${q}</div>`;
    let a;try{a=await fn();}catch(err){a="Sorry, data could not load. Please refresh.";}
    log.innerHTML+=`<div class="bubble">${a}</div>`;log.lastElementChild.scrollIntoView({behavior:"smooth"});});
  // Live barcode scanner
  let scanStream=null,scanTimer=null,scanDone=false,torchOn=false,zxingReader=null;
  const extractNum=t=>{t=String(t||"").toUpperCase();
    const full=t.match(/\b([A-Z]{2})\s*-?\s*(\d{6})\b/),six=t.match(/(\d{6})/),four=t.match(/(\d{4})/);
    return full?full[1]+" "+full[2]:six?six[1]:four?four[1]:"";};
  function stopScan(){if(scanTimer)clearInterval(scanTimer);scanTimer=null;
    if(zxingReader){try{zxingReader.reset();}catch(e){}zxingReader=null;}
    if(scanStream){scanStream.getTracks().forEach(t=>t.stop());scanStream=null;}
    const v=$("#scanVideo");if(v)v.srcObject=null;torchOn=false;$("#torchBtn").classList.remove("on");}
  function closeScan(){stopScan();$("#camModal").classList.remove("open");}
  async function onScanned(raw){if(scanDone)return;const num=extractNum(raw);
    if(!num){$("#scanStatus").textContent="Barcode read: "+raw+" — no ticket number in it. Try the number side, or type below.";return;}
    scanDone=true;if(navigator.vibrate)navigator.vibrate(200);
    $("#scanNum").value=num;$("#scanStatus").textContent="Found: "+num+" — checking latest draw…";
    stopScan();
    try{const d=await getDraw("latest.json"),r=checkTicket(d,num),m=$("#scanMsg");
      m.className="msg "+(r.ok&&r.win?"win":"lose");
      m.innerHTML=!r.ok?r.error:r.win?icon("trophy","msgic")+` Congratulations! You won ${r.label} (${fmtAmt(r.amount)}) in ${d.draw_code} – ${r.winner}`
        :icon("frown","msgic")+` No win in latest draw ${d.draw_code} for ${num}.`;
      m.scrollIntoView({behavior:"smooth"});
    }catch(e){$("#scanStatus").textContent="Found "+num+" — tap Check below.";}
  }
  async function startScan(){scanDone=false;$("#scanWarn").classList.remove("show");
    $("#scanStatus").textContent="Starting camera…";
    if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){
      $("#scanWarn").classList.add("show");
      $("#scanStatus").textContent="Camera not available here (needs HTTPS). Use photo / type number below.";return;}
    try{
      scanStream=await navigator.mediaDevices.getUserMedia({video:{facingMode:"environment"},audio:false});
      const v=$("#scanVideo");v.srcObject=scanStream;await v.play();
      $("#scanStatus").textContent="Point camera at the ticket barcode…";
      if("BarcodeDetector" in window){
        const det=new BarcodeDetector({formats:["code_128","code_39","ean_13","ean_8","upc_a","upc_e","qr_code","itf","codabar"]});
        scanTimer=setInterval(async()=>{if(scanDone||!scanStream)return;
          try{const codes=await det.detect(v);
            if(codes.length)onScanned(codes[0].rawValue);}catch(e){}},350);
      }else{
        if(!window.ZXing)await new Promise((res,rej)=>{const s=document.createElement("script");
          s.src="https://cdn.jsdelivr.net/npm/@zxing/library@0.21.3/umd/index.min.js";
          s.onload=res;s.onerror=rej;document.head.appendChild(s);});
        zxingReader=new ZXing.BrowserMultiFormatReader();
        zxingReader.decodeFromVideoElement(v,(result)=>{if(result)onScanned(result.getText());});
      }
    }catch(err){$("#scanWarn").classList.add("show");
      $("#scanStatus").textContent="Camera blocked. Allow camera permission, or use photo / type number below.";}
  }
  $("#camBtn")&&$("#camBtn").addEventListener("click",()=>{$("#camModal").classList.add("open");startScan();});
  $("#scanClose").addEventListener("click",closeScan);
  $("#torchBtn").addEventListener("click",async()=>{
    const track=scanStream&&scanStream.getVideoTracks()[0];
    if(!track||!track.getCapabilities||!track.getCapabilities().torch){
      $("#scanStatus").textContent="Flash not supported on this phone/browser.";return;}
    torchOn=!torchOn;
    try{await track.applyConstraints({advanced:[{torch:torchOn}]});
      $("#torchBtn").classList.toggle("on",torchOn);}catch(e){torchOn=false;}
  });
  $("#camInput").addEventListener("change",async e=>{
    const f=e.target.files[0];if(!f)return;
    const prev=$("#scanPrev");prev.src=URL.createObjectURL(f);prev.style.display="block";
    const st=$("#scanStatus");st.textContent="Reading ticket number…";
    try{
      if(!window.Tesseract)await new Promise((res,rej)=>{const s=document.createElement("script");
        s.src="https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js";s.onload=res;s.onerror=rej;document.head.appendChild(s);});
      const r=await Tesseract.recognize(f,"eng");
      const text=(r.data.text||"").toUpperCase();
      const full=text.match(/\b([A-Z]{2})\s*-?\s*(\d{6})\b/),six=text.match(/\b(\d{6})\b/),four=text.match(/\b(\d{4})\b/);
      const num=full?full[1]+" "+full[2]:six?six[1]:four?four[1]:"";
      if(num){$("#scanNum").value=num;st.textContent="Found: "+num+" — please confirm, then tap Check.";}
      else st.textContent="Could not read the number clearly. Please type it below.";
    }catch(err){st.textContent="Scanner could not load (check internet). Please type the number below.";}
  });
  $("#scanCheck").addEventListener("click",async()=>{
    const m=$("#scanMsg");
    try{const d=await getDraw("latest.json"),r=checkTicket(d,$("#scanNum").value);
      if(!r.ok){m.className="msg lose";m.textContent=r.error;return;}
      m.className="msg "+(r.win?"win":"lose");
      m.innerHTML=r.win?icon("trophy","msgic")+` Congratulations! You won ${r.label} (${fmtAmt(r.amount)}) in ${d.draw_code} – ${r.winner}`
        :icon("frown","msgic")+` No win in latest draw ${d.draw_code}. Check older draws on the Search page.`;
    }catch(err){m.className="msg lose";m.textContent="Could not load latest result. Please refresh.";}
  });
  // Install / PWA
  $("#installBtn")&&$("#installBtn").addEventListener("click",async()=>{
    if(deferredInstall){deferredInstall.prompt();await deferredInstall.userChoice;deferredInstall=null;return;}
    $("#installBody").innerHTML=`<p>Add this site to your home screen like an app — it opens full-screen and works fast.</p>
    <p><b>Android (Chrome):</b> tap the menu (three dots) → <b>Add to Home screen / Install app</b>.</p>
    <p><b>iPhone (Safari):</b> tap Share → <b>Add to Home Screen</b>.</p>
    <p class="muted">If you already installed it, open it from your home screen icon.</p>`;
    $("#installModal").classList.add("open");
  });
}
/* ---- Statistics analytics ---- */
function barRows(rows,gold){
  const max=Math.max(...rows.map(r=>r[1]),1);
  return rows.map(r=>`<div class="bar-row"><span>${r[0]}</span><div class="bar-track"><div class="bar-fill${gold?" gold":""}" style="width:${Math.round(r[1]/max*100)}%"></div></div><span>${r[1]}</span></div>`).join("");
}
async function statsPage(){
  const bundle=await loadBundle();
  const draws=Object.values(bundle.draws).filter(d=>!isPartial(d)).sort((a,b)=>(b.draw_date||"").localeCompare(a.draw_date||""));
  $("#statTotal").textContent=draws.length+" draws saved";
  $("#statRange").textContent=draws.length?fmtDate(draws[draws.length-1].draw_date)+" to "+fmtDate(draws[0].draw_date):"";
  const last4=new Map(),digits=Array(10).fill(0),ending=Array(10).fill(0),byLot=new Map(),district=new Map();
  for(const d of draws){
    const code=(d.draw_code||"").split("-")[0];byLot.set(code,(byLot.get(code)||0)+1);
    const w1=((d.prizes||{})["1st_prize"]||{}).winners||[];
    const dm=String(w1[0]||"").match(/\(([^)]+)\)/);
    if(dm){const k=dm[1].trim().toLowerCase().replace(/\b\w/g,c=>c.toUpperCase());district.set(k,(district.get(k)||0)+1);}
    for(const tier of TIER_ORDER){const p=(d.prizes||{})[tier];if(!p)continue;
      for(const w of p.winners||[]){const digs=clean(w).replace(/\D/g,"");if(digs.length<4)continue;
        const l4=digs.slice(-4);last4.set(l4,(last4.get(l4)||0)+1);
        for(const ch of l4)digits[+ch]++;
        ending[+l4[3]]++;}}
  }
  const sorted=[...last4.entries()].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]));
  $("#statHot").innerHTML=barRows(sorted.slice(0,15),true);
  const cold=[...sorted].sort((a,b)=>a[1]-b[1]||a[0].localeCompare(b[0])).slice(0,15);
  $("#statCold").innerHTML=barRows(cold,false);
  $("#statDigits").innerHTML=barRows(digits.map((v,i)=>["Digit "+i,v]),false);
  $("#statEnding").innerHTML=barRows(ending.map((v,i)=>["Ends with "+i,v]),true);
  const dist=[...district.entries()].sort((a,b)=>b[1]-a[1]).slice(0,15);
  $("#statDistrict").innerHTML=dist.length?barRows(dist,true):'<p class="muted">District data not recorded in saved results.</p>';
  $("#statByLottery").innerHTML=barRows([...byLot.entries()].sort((a,b)=>b[1]-a[1]).map(([c,v])=>[nameOf(c),v]),false);
  $("#statRecent").innerHTML=draws.slice(0,15).map(d=>{
    const code=(d.draw_code||"").split("-")[0],p1=(d.prizes||{})["1st_prize"]||{};
    return `<div class="feeditem"><span class="dot gold"></span><div><a href="result.html?file=${encodeURIComponent(d.draw_code+"-"+d.draw_date+".json")}"><b>${nameOf(code)} ${d.draw_code}</b></a> – ${fmtDate(d.draw_date)}<br>1st Prize: <b>${clean((p1.winners||[])[0]||"")}</b> (${fmtAmt(p1.amount)})</div></div>`;}).join("");
}

/* ---- Lucky Hub (entertainment only; past patterns do not predict) ---- */
async function luckyPage(){
  const bundle=await loadBundle();
  const draws=Object.values(bundle.draws).filter(d=>!isPartial(d));
  $("#luckyDraws").textContent=draws.length;
  const six=new Map(),four=new Map();
  const bump=(m,k)=>m.set(k,(m.get(k)||0)+1);
  for(const d of draws){
    const seen6=new Set(),seen4=new Set();
    for(const tier of TIER_ORDER){const p=(d.prizes||{})[tier];if(!p)continue;
      for(const w of p.winners||[]){const digs=clean(w).replace(/\D/g,"");if(digs.length<4)continue;
        seen4.add(digs.slice(-4));
        if((tier==="1st_prize"||tier==="2nd_prize"||tier==="3rd_prize")&&digs.length>=6)seen6.add(digs.slice(-6));}}
    seen6.forEach(k=>bump(six,k));seen4.forEach(k=>bump(four,k));
  }
  const desc=(a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]);
  const asc=(a,b)=>a[1]-b[1]||a[0].localeCompare(b[0]);
  const sixAll=[...six.entries()],fourAll=[...four.entries()];
  const rand=n=>String(Math.floor(Math.random()*10**n)).padStart(n,"0");
  const chip=r=>`<span>${r[0]} <small>(${r[1]}x)</small></span>`;
  const DESCS={
    hot:"Numbers that appeared most often in past draws. History only — not more likely next time.",
    repeats:"6-digit numbers that won a top prize more than once in saved draws, and the most repeated 4-digit endings.",
    cold:"Numbers seen least often (ending in zero shown first). A cold number is not “due” — every draw starts fresh.",
    random:"Pure random numbers from your phone. Same chance as any other number — entertainment only."};
  let currentMode="hot";
  function hideNumbers(){
    $("#luckyNumbers").hidden=true;
    $("#luckyShow").style.display="";
    $("#lucky6Big").textContent="------";$("#lucky6Chips").innerHTML="";
    $("#lucky4Big").textContent="----";$("#lucky4Chips").innerHTML="";
    $("#luckyAgain").style.display="none";
  }
  function selectMode(mode){
    currentMode=mode;
    $$(".luckymode").forEach(b=>b.classList.toggle("on",b.dataset.mode===mode));
    $("#luckyDesc").textContent=DESCS[mode]+" Tap “Show Lucky Numbers” to see them.";
    hideNumbers();
  }
  function show(mode){
    currentMode=mode;
    $$(".luckymode").forEach(b=>b.classList.toggle("on",b.dataset.mode===mode));
    $("#luckyDesc").textContent=DESCS[mode];
    $("#luckyNumbers").hidden=false;
    $("#luckyShow").style.display="none";
    $("#luckyAgain").style.display=mode==="random"?"":"none";
    let s6,s4;
    if(mode==="hot"){s6=[...sixAll].sort(desc).slice(0,13);s4=[...fourAll].sort(desc).slice(0,13);}
    else if(mode==="repeats"){s6=sixAll.filter(r=>r[1]>=2).sort(desc).slice(0,13);s4=[...fourAll].sort(desc).slice(0,13);}
    else if(mode==="cold"){
      s6=[...sixAll].sort(asc).slice(0,13);
      const zero=fourAll.filter(r=>r[0].endsWith("0")).sort(asc);
      s4=(zero.length>=13?zero:[...fourAll].sort(asc)).slice(0,13);}
    else{s6=Array.from({length:13},()=>{const n=rand(6);return[n,six.get(n)||0];});
         s4=Array.from({length:13},()=>{const n=rand(4);return[n,four.get(n)||0];});}
    $("#lucky6Big").textContent=s6.length?s6[0][0]:"------";
    $("#lucky6Chips").innerHTML=s6.slice(1).map(chip).join("")||'<span>No repeats in saved draws yet</span>';
    $("#lucky4Big").textContent=s4.length?s4[0][0]:"----";
    $("#lucky4Chips").innerHTML=s4.slice(1).map(chip).join("");
  }
  $$(".luckymode").forEach(b=>b.addEventListener("click",()=>selectMode(b.dataset.mode)));
  $("#luckyShow").addEventListener("click",()=>show(currentMode));
  $("#luckyAgain").addEventListener("click",()=>show("random"));
  selectMode("hot");
}
