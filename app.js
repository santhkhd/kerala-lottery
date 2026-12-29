"use strict";
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const NAMES={BT:"Bhagyathara",SS:"Sthree Sakthi",DL:"Dhanalekshmi",KN:"Karunya Plus",SK:"Suvarna Keralam",KR:"Karunya",SM:"Samrudhi",BR:"Bumper",VB:"Vishu Bumper"};
const ML={BT:"ഭാഗ്യതാര",SS:"സ്ത്രീശക്തി",DL:"ധനലക്ഷ്മി",KN:"കാരുണ്യ പ്ലസ്",SK:"സുവർണ കേരളം",KR:"കാരുണ്യ",SM:"സമൃദ്ധി",BR:"ബമ്പർ"};
const I18N={en:{home:"Home",search:"Search",downloads:"Downloads",today:"Latest Result",view:"View Full Result",check:"Check Ticket",recent:"Recent Results",all:"All",schedule:"Weekly Schedule",claim:"How to Claim Prize",faq:"FAQ",upcoming:"Next Draw"},
ml:{home:"ഹോം",search:"തിരയുക",downloads:"ഡൗൺലോഡ്",today:"ഏറ്റവും പുതിയ ഫലം",view:"പൂർണ്ണ ഫലം കാണുക",check:"ടിക്കറ്റ് പരിശോധിക്കുക",recent:"സമീപകാല ഫലങ്ങൾ",all:"എല്ലാം",schedule:"ആഴ്ച ഷെഡ്യൂൾ",claim:"സമ്മാനം എങ്ങനെ ക്ലെയിം ചെയ്യാം",faq:"ചോദ്യങ്ങൾ",upcoming:"അടുത്ത നറുക്കെടുപ്പ്"}};
let lang=localStorage.getItem("lang")||"en";
function applyLang(){$$("[data-i]").forEach(e=>{const k=e.dataset.i;if(I18N[lang][k])e.textContent=I18N[lang][k];});document.documentElement.lang=lang==="ml"?"ml":"en";}
function fmtAmt(n){return "₹"+Number(n||0).toLocaleString("en-IN")+"/-";}
function fmtDate(d){if(!d)return"";const[y,m,dd]=d.split("-");return `${dd}/${m}/${y}`;}
function clean(w){return String(w).replace(/\(.*?\)/g,"").trim().toUpperCase();}
const TIER_ORDER=["1st_prize","consolation_prize","2nd_prize","3rd_prize","4th_prize","5th_prize","6th_prize","7th_prize","8th_prize","9th_prize"];
function checkTicket(data,input){
  const q=String(input||"").toUpperCase().replace(/[^A-Z0-9]/g,"");
  if(!/^([A-Z]{2}\d{6}|\d{6}|\d{4})$/.test(q))return{ok:false,error:"Enter last 4 digits, 6 digits, or full ticket like SM 307296"};
  for(const tier of TIER_ORDER){const p=(data.prizes||{})[tier];if(!p)continue;
    for(const w of p.winners||[]){const c=clean(w).replace(/\s+/g,"");const digits=c.replace(/\D/g,"");
      const hit=q.length===8?c===q:q.length===6?digits===q:digits.slice(-4)===q;
      if(hit)return{ok:true,win:true,tier,label:p.label||tier,amount:p.amount,winner:clean(w)};}}
  return{ok:true,win:false};
}
if(typeof module!=="undefined")module.exports={checkTicket};
async function getJSON(u){const r=await fetch(u);if(!r.ok)throw new Error(u);return r.json();}
// Single-file data: all draws live in data_bundle.json {latest:"SS-552-....json",draws:{filename:data}}.
// Fetched lazily (only pages/actions that need draw data) and cached for the session.
let _bundlePromise=null;
function loadBundle(){if(!_bundlePromise)_bundlePromise=getJSON("data_bundle.json");return _bundlePromise;}
async function getDraw(file){const b=await loadBundle();
  const key=(!file||file==="latest.json")?b.latest:file;
  const d=b.draws[key];if(!d)throw new Error("draw not found: "+key);return d;}
function headerInit(){
  const t=$("#themeBtn"),l=$("#langBtn");
  if(localStorage.getItem("theme")==="dark")document.documentElement.dataset.theme="dark";
  t&&t.addEventListener("click",()=>{const d=document.documentElement.dataset.theme==="dark";document.documentElement.dataset.theme=d?"":"dark";localStorage.setItem("theme",d?"light":"dark");});
  l&&l.addEventListener("click",()=>{lang=lang==="en"?"ml":"en";localStorage.setItem("lang",lang);applyLang();location.reload();});
  applyLang();
}
function prizeCards(data){
  return TIER_ORDER.filter(t=>data.prizes&&data.prizes[t]&&data.prizes[t].winners&&data.prizes[t].winners.length).map(t=>{
    const p=data.prizes[t],big=(t==="1st_prize"||t==="2nd_prize"||t==="3rd_prize");
    return `<section class="card prize"><h3>${p.label||t} – ${fmtAmt(p.amount)}</h3><div class="nums">${p.winners.map(w=>`<div class="num${big?" big":""}">${clean(w)}</div>`).join("")}</div></section>`;
  }).join("");
}
function checkerHTML(){return `<section class="card" id="checker"><h2 data-i="check">Check Ticket</h2>
<input type="text" id="ticketInput" placeholder="SM 307296 / 307296 / 7296" maxlength="10" inputmode="text">
<p class="center"><button class="btn blue" id="checkBtn">Check</button></p><div class="msg" id="checkMsg"></div></section>`;}
function wireChecker(data){const b=$("#checkBtn");if(!b)return;b.addEventListener("click",()=>{
  const r=checkTicket(data,$("#ticketInput").value),m=$("#checkMsg");
  if(!r.ok){m.className="msg lose";m.textContent=r.error;return;}
  if(r.win){m.className="msg win";m.textContent=`🎉 Congratulations! You won ${r.label} (${fmtAmt(r.amount)}) – ${r.winner}`;}
  else{m.className="msg lose";m.textContent="😔 Better luck next time. This number did not win in this draw.";}
});}
async function homePage(){
  const latest=await getDraw("latest.json");
  const code=(latest.draw_code||"").split("-")[0];
  const first=clean(((latest.prizes||{})["1st_prize"]||{}).winners?.[0]||"");
  $("#hero").innerHTML=`<div class="draw">${lang==="ml"&&ML[code]?ML[code]:NAMES[code]||latest.lottery_name} ${latest.draw_code||""}</div>
  <div class="date">${fmtDate(latest.draw_date)}</div><div class="amt">🏆 1st Prize ${fmtAmt(latest.prizes["1st_prize"].amount)}</div>
  <div class="win">${first}</div>
  <a class="btn" href="result.html?file=${encodeURIComponent(latest.draw_code+"-"+latest.draw_date+".json")}" data-i="view">View Full Result</a>
  <a class="btn alt" href="#checker" data-i="check">Check Ticket</a>`;
  $("#checkerSlot").innerHTML=checkerHTML();wireChecker(latest);applyLang();
  // next draw info (IST)
  const days=[["SM","Sunday"],["BT","Monday"],["SS","Tuesday"],["DL","Wednesday"],["KN","Thursday"],["SK","Friday"],["KR","Saturday"]];
  const now=new Date(new Date().toLocaleString("en-US",{timeZone:"Asia/Kolkata"}));
  let add=now.getHours()>=15?1:0;const nd=new Date(now);nd.setDate(now.getDate()+add);
  const[dc,dn]=days[nd.getDay()];
  $("#nextDraw").innerHTML=`<span class="live">● ${add?"NEXT":"TODAY"}</span> <b>${NAMES[dc]} (${dc})</b> – ${dn}, 3:00 PM IST, Gorky Bhavan, Thiruvananthapuram. Result PDF by about 4:00 PM.`;
  // grid + filters, lazy
  const manifest=await getJSON("result_manifest.json");
  const codes=["ALL",...new Set(manifest.map(m=>m.code))];
  $("#filters").innerHTML=codes.map((c,i)=>`<button class="chip${i===0?" on":""}" data-c="${c}">${c==="ALL"?(lang==="ml"?"എല്ലാം":"All Results"):(NAMES[c]||c)}</button>`).join("");
  let filter="ALL",shown=0;const PAGE=24;
  function render(){const list=manifest.filter(m=>filter==="ALL"||m.code===filter).slice(0,shown);
    $("#grid").innerHTML=list.map(m=>`<a class="drawcard${/B$|BR|VB/.test(m.code)?" bumper":""}" href="result.html?file=${encodeURIComponent(m.filename)}">
    <div class="top">${lang==="ml"&&ML[m.code]?ML[m.code]:NAMES[m.code]||m.code}<span class="code">${m.code}-${m.draw_number}</span></div>
    <div class="bot">${fmtDate(m.date)}</div></a>`).join("");
    $("#moreBtn").style.display=shown<manifest.filter(m=>filter==="ALL"||m.code===filter).length?"":"none";}
  shown=PAGE;render();
  $("#filters").addEventListener("click",e=>{const b=e.target.closest(".chip");if(!b)return;$$(".chip").forEach(c=>c.classList.remove("on"));b.classList.add("on");filter=b.dataset.c;shown=PAGE;render();});
  $("#moreBtn").addEventListener("click",()=>{shown+=PAGE;render();});
}
async function resultPage(){
  const file=new URLSearchParams(location.search).get("file")||"latest.json";
  const data=await getDraw(file);
  const code=(data.draw_code||"").split("-")[0];
  document.title=`${NAMES[code]||data.lottery_name} ${data.draw_code} Result ${fmtDate(data.draw_date)} | Kerala Lottery Result`;
  $("#title").textContent=`${NAMES[code]||data.lottery_name} ${data.draw_code||""}`;
  $("#subtitle").textContent=fmtDate(data.draw_date)+" • Gorky Bhavan, Thiruvananthapuram";
  $("#checkerSlot").innerHTML=checkerHTML();wireChecker(data);
  $("#prizes").innerHTML=prizeCards(data);applyLang();
}
async function searchPage(){
  $("#searchBtn").addEventListener("click",async()=>{
    const q=$("#ticketInput").value.toUpperCase().replace(/[^A-Z0-9]/g,""),m=$("#checkMsg");
    if(!/^([A-Z]{2}\d{6}|\d{6}|\d{4})$/.test(q)){m.className="msg lose";m.textContent="Enter last 4 digits, 6 digits, or full ticket.";return;}
    m.className="msg win";m.textContent="Searching all draws…";
    const bundle=await loadBundle();
    const manifest=await getJSON("result_manifest.json");
    const order={};manifest.forEach((mm,i)=>order[mm.filename]=i);
    const hits=[];
    for(const fn of Object.keys(bundle.draws).sort((a,b)=>(order[a]??9999)-(order[b]??9999))){
      const r=checkTicket(bundle.draws[fn],q);
      if(r.ok&&r.win)hits.push([fn,r.label]);
      if(hits.length>=40)break;
    }
    if(!hits.length){m.className="msg lose";m.textContent="😔 No winning match found in saved draws.";return;}
    m.className="msg win";m.innerHTML="🎉 Found "+hits.length+" match(es):<br>"+hits.slice(0,30).map(h=>`<a href="result.html?file=${encodeURIComponent(h[0])}">${h[0].replace(".json","")}</a> – ${h[1]}`).join("<br>");
  });
}
async function downloadsPage(){
  const list=await getJSON("pdf_data.json").catch(()=>[]);
  $("#pdfList").innerHTML=list.slice(0,200).map(p=>`<div class="card"><b>${p.lottery||""} ${p.draw_no||""}</b> <span class="muted">${p.date||""}</span>
  <p><a class="btn blue" target="_blank" rel="noopener" href="${p.url}">View / Download Official Result</a></p></div>`).join("")||"<p>No PDF links saved yet.</p>";
}
document.addEventListener("DOMContentLoaded",()=>{headerInit();const p=document.body.dataset.page;
  ({home:homePage,result:resultPage,search:searchPage,downloads:downloadsPage}[p]||(()=>{}))().catch(e=>{console.error(e);const el=$("#error");if(el)el.textContent="Could not load data. Please refresh.";});});
