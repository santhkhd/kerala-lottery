"use strict";
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const NAMES={BT:"Bhagyathara",SS:"Sthree Sakthi",DL:"Dhanalekshmi",KN:"Karunya Plus",SK:"Suvarna Keralam",KR:"Karunya",SM:"Samrudhi",BR:"Bumper",VB:"Vishu Bumper",FF:"Fifty Fifty"};
const ML={BT:"ഭാഗ്യതാര",SS:"സ്ത്രീശക്തി",DL:"ധനലക്ഷ്മി",KN:"കാരുണ്യ പ്ലസ്",SK:"സുവർണ കേരളം",KR:"കാരുണ്യ",SM:"സമൃദ്ധി",BR:"ബമ്പർ",VB:"വിഷു ബമ്പർ",FF:"ഫിഫ്റ്റി ഫിഫ്റ്റി"};
const BUMPER=new Set(["BR","VB","MC","MY","RK"]);
const WEEK=[["SM","Sunday"],["BT","Monday"],["SS","Tuesday"],["DL","Wednesday"],["KN","Thursday"],["SK","Friday"],["KR","Saturday"]];
const I18N={en:{results:"Results",live:"Live",search:"Search",downloads:"Download",view:"View Full Result",check:"Check Ticket",recent:"Recent Results",schedule:"Weekly Schedule",claim:"How to Claim Prize",faq:"FAQ",upcoming:"Next Draw",watchlive:"Watch Live Draw Status",countdown:"Draw starts in"},
ml:{results:"ഫലങ്ങൾ",live:"ലൈവ്",search:"തിരയുക",downloads:"ഡൗൺലോഡ്",view:"പൂർണ്ണ ഫലം കാണുക",check:"ടിക്കറ്റ് പരിശോധിക്കുക",recent:"സമീപകാല ഫലങ്ങൾ",schedule:"ആഴ്ച ഷെഡ്യൂൾ",claim:"സമ്മാനം എങ്ങനെ ക്ലെയിം ചെയ്യാം",faq:"ചോദ്യങ്ങൾ",upcoming:"അടുത്ത നറുക്കെടുപ്പ്",watchlive:"ലൈവ് നറുക്കെടുപ്പ് കാണുക",countdown:"നറുക്കെടുപ്പിന് ബാക്കി"}};
let lang=localStorage.getItem("lang")||"en";
const nameOf=c=>lang==="ml"&&ML[c]?ML[c]:(NAMES[c]||c);
function applyLang(){$$("[data-i]").forEach(e=>{const k=e.dataset.i;if(I18N[lang][k])e.textContent=I18N[lang][k];});document.documentElement.lang=lang==="ml"?"ml":"en";const l=$("#langBtn");if(l)l.textContent=lang==="ml"?"EN":"മലയാളം";}
function fmtAmt(n){return "₹"+Number(n||0).toLocaleString("en-IN")+"/-";}
function fmtDate(d){if(!d)return"";const[y,m,dd]=d.split("-");return `${dd}/${m}/${y}`;}
function clean(w){return String(w).replace(/\(.*?\)/g,"").trim().toUpperCase();}
function istNow(){return new Date(new Date().toLocaleString("en-US",{timeZone:"Asia/Kolkata"}));}
function istDateStr(d){return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");}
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
async function getJSON(u){const r=await fetch(u,{cache:"no-cache"});if(!r.ok)throw new Error(u);return r.json();}
let _bundlePromise=null;
function loadBundle(fresh){if(fresh||!_bundlePromise)_bundlePromise=getJSON("data_bundle.json");return _bundlePromise;}
async function getDraw(file){const b=await loadBundle();
  const key=(!file||file==="latest.json")?b.latest:file;
  const d=b.draws[key];if(!d)throw new Error("draw not found: "+key);return d;}
function headerInit(){
  const t=$("#themeBtn"),l=$("#langBtn");
  if(localStorage.getItem("theme")==="dark")document.documentElement.dataset.theme="dark";
  if(t)t.textContent=document.documentElement.dataset.theme==="dark"?"☀️":"🌙";
  t&&t.addEventListener("click",()=>{const d=document.documentElement.dataset.theme==="dark";document.documentElement.dataset.theme=d?"":"dark";localStorage.setItem("theme",d?"light":"dark");t.textContent=d?"🌙":"☀️";});
  l&&l.addEventListener("click",()=>{lang=lang==="en"?"ml":"en";localStorage.setItem("lang",lang);location.reload();});
  const now=istNow(),tl=$("#todayLine");
  if(tl)tl.textContent=now.toLocaleDateString(lang==="ml"?"ml-IN":"en-IN",{weekday:"long",day:"numeric",month:"long",year:"numeric"});
  const page=document.body.dataset.page;
  $$(".bottomnav a").forEach(a=>{if(a.dataset.nav===page||(page==="result"&&a.dataset.nav==="home"))a.classList.add("on");});
  applyLang();
}
function prizeCards(data){
  return TIER_ORDER.filter(t=>data.prizes&&data.prizes[t]&&data.prizes[t].winners&&data.prizes[t].winners.length).map(t=>{
    const p=data.prizes[t],big=(t==="1st_prize"||t==="2nd_prize"||t==="3rd_prize");
    return `<section class="card prize${t==="consolation_prize"?" cons":""}"><h3>${p.label||t} – ${fmtAmt(p.amount)}</h3><div class="nums">${p.winners.map(w=>`<div class="num${big?" big":""}">${clean(w)}</div>`).join("")}</div></section>`;
  }).join("");
}
function checkerHTML(){return `<section class="card" id="checker"><h2 data-i="check">Check Ticket</h2>
<input type="text" id="ticketInput" placeholder="SM 307296 / 307296 / 7296" maxlength="10">
<p class="center"><button class="btn blue" id="checkBtn">Check</button></p><div class="msg" id="checkMsg"></div></section>`;}
function wireChecker(data){const b=$("#checkBtn");if(!b)return;
  const run=()=>{const r=checkTicket(data,$("#ticketInput").value),m=$("#checkMsg");
    if(!r.ok){m.className="msg lose";m.textContent=r.error;return;}
    if(r.win){m.className="msg win";m.textContent=`🎉 Congratulations! You won ${r.label} (${fmtAmt(r.amount)}) – ${r.winner}`;}
    else{m.className="msg lose";m.textContent="😔 Better luck next time. This number did not win in this draw.";}};
  b.addEventListener("click",run);
  $("#ticketInput").addEventListener("keydown",e=>{if(e.key==="Enter")run();});}
function drawCard(m,isNew){
  const bumper=BUMPER.has(m.code);
  return `<a class="drawcard${bumper?" bumper":""}" href="result.html?file=${encodeURIComponent(m.filename)}">
  ${isNew?'<span class="newtag">NEW</span>':""}
  <div class="top">${bumper?"🏆 ":""}${nameOf(m.code)}<span class="code">${m.code}-${m.draw_number}</span></div>
  <div class="bot">${fmtDate(m.date)}</div></a>`;
}
function heroHTML(latest){
  const code=(latest.draw_code||"").split("-")[0];
  const p1=(latest.prizes||{})["1st_prize"]||{},p2=(latest.prizes||{})["2nd_prize"]||{};
  const first=clean((p1.winners||[])[0]||""),second=clean((p2.winners||[])[0]||"");
  const isToday=latest.draw_date===istDateStr(istNow());
  return `${isToday?'<span class="newtag">NEW</span>':""}
  <div class="draw">${nameOf(code)} ${latest.draw_code||""}</div>
  <div class="date">${fmtDate(latest.draw_date)} • Gorky Bhavan, Thiruvananthapuram</div>
  <div class="amt">🏆 1st Prize ${fmtAmt(p1.amount)}</div>
  <div class="win">${first}</div>
  ${second?`<div class="sub">2nd Prize ${fmtAmt(p2.amount)} – <b>${second}</b></div>`:""}
  <a class="btn" href="result.html?file=${encodeURIComponent(latest.draw_code+"-"+latest.draw_date+".json")}" data-i="view">View Full Result</a>
  <a class="btn alt" href="#checker" data-i="check">Check Ticket</a>`;
}
function nextDrawInfo(){
  const now=istNow(),mins=now.getHours()*60+now.getMinutes();
  const add=mins>=15*60?1:0;const nd=new Date(now);nd.setDate(now.getDate()+add);
  const[dc,dn]=WEEK[nd.getDay()];
  return{now,mins,add,nd,dc,dn,todayCode:WEEK[now.getDay()][0],todayName:WEEK[now.getDay()][1]};
}
async function homePage(){
  const latest=await getDraw("latest.json");
  $("#hero").innerHTML=heroHTML(latest);
  $("#checkerSlot").innerHTML=checkerHTML();wireChecker(latest);applyLang();
  const n=nextDrawInfo();
  $("#nextDraw").innerHTML=`<span class="live">● ${n.add?"NEXT":"TODAY"}</span> <b>${nameOf(n.dc)} (${n.dc})</b> – ${n.dn}, 3:00 PM IST, Gorky Bhavan, Thiruvananthapuram. Full result usually by about 4:00 PM.`;
  // schedule table, highlight today, tap name filters grid
  const order=[1,2,3,4,5,6,0];
  $("#schedTable").innerHTML="<tr><th>Day</th><th>Lottery</th><th>Code</th><th>1st Prize</th><th></th></tr>"+
    order.map(i=>{const[c,d]=WEEK[i];return `<tr${i===n.now.getDay()?' class="today"':""}><td>${d}</td><td><a href="#recent" data-filter="${c}">${nameOf(c)}</a></td><td>${c}</td><td>₹1 Crore</td><td>${i===n.now.getDay()?"● Today":""}</td></tr>`;}).join("");
  const manifest=await getJSON("result_manifest.json");
  const codes=["ALL","BUMPER",...new Set(manifest.map(m=>m.code).filter(c=>!BUMPER.has(c)))];
  $("#filters").innerHTML=codes.map((c,i)=>`<button class="chip${c==="BUMPER"?" bumperchip":""}${i===0?" on":""}" data-c="${c}">${c==="ALL"?(lang==="ml"?"എല്ലാം":"All Results"):c==="BUMPER"?"⭐ Bumper":nameOf(c)}</button>`).join("");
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
}
async function resultPage(){
  const file=new URLSearchParams(location.search).get("file")||"latest.json";
  const data=await getDraw(file);
  const code=(data.draw_code||"").split("-")[0];
  document.title=`${NAMES[code]||data.lottery_name} ${data.draw_code} Result ${fmtDate(data.draw_date)} | Kerala Lottery Result`;
  $("#title").textContent=`${nameOf(code)} ${data.draw_code||""}`;
  $("#subtitle").textContent=fmtDate(data.draw_date)+" • Gorky Bhavan, Thiruvananthapuram";
  const p1=(data.prizes||{})["1st_prize"]||{};
  $("#heroAmt").textContent="🏆 1st Prize "+fmtAmt(p1.amount);
  $("#heroWin").textContent=clean((p1.winners||[])[0]||"");
  $("#checkerSlot").innerHTML=checkerHTML();wireChecker(data);
  $("#prizes").innerHTML=prizeCards(data);applyLang();
  const share=$("#shareBtn");
  share&&share.addEventListener("click",async()=>{
    const text=`${NAMES[code]||data.lottery_name} ${data.draw_code} (${fmtDate(data.draw_date)}) 1st Prize: ${clean((p1.winners||[])[0]||"")} – Full result: ${location.href}`;
    if(navigator.share){try{await navigator.share({title:document.title,text,url:location.href});}catch(e){}}
    else window.open("https://wa.me/?text="+encodeURIComponent(text),"_blank");});
  const manifest=await getJSON("result_manifest.json");
  $("#moreGrid").innerHTML=manifest.filter(m=>m.filename!==file).slice(0,6).map(m=>drawCard(m,false)).join("");
}
async function searchPage(){
  const manifest=await getJSON("result_manifest.json").catch(()=>[]);
  $("#recentGrid").innerHTML=manifest.slice(0,6).map((m,i)=>drawCard(m,i===0)).join("");
  const run=async()=>{
    const q=$("#ticketInput").value.toUpperCase().replace(/[^A-Z0-9]/g,""),m=$("#checkMsg");
    if(!/^([A-Z]{2}\d{6}|\d{6}|\d{4})$/.test(q)){m.className="msg lose";m.textContent="Enter last 4 digits, 6 digits, or full ticket.";return;}
    m.className="msg win";m.textContent="Searching all draws…";
    const bundle=await loadBundle();
    const order={};manifest.forEach((mm,i)=>order[mm.filename]=i);
    const hits=[];
    for(const fn of Object.keys(bundle.draws).sort((a,b)=>(order[a]??9999)-(order[b]??9999))){
      const r=checkTicket(bundle.draws[fn],q);
      if(r.ok&&r.win)hits.push([fn,r]);
      if(hits.length>=40)break;
    }
    if(!hits.length){m.className="msg lose";m.textContent="😔 No winning match found in saved draws.";return;}
    m.className="msg win";m.innerHTML="🎉 Found "+hits.length+" match(es):<br>"+hits.slice(0,30).map(h=>`<a href="result.html?file=${encodeURIComponent(h[0])}">${h[0].replace(".json","")}</a> – ${h[1].label} (${fmtAmt(h[1].amount)})`).join("<br>");};
  $("#searchBtn").addEventListener("click",run);
  $("#ticketInput").addEventListener("keydown",e=>{if(e.key==="Enter")run();});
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
  function render(){
    const n=nextDrawInfo(),todayStr=istDateStr(n.now);
    const hasToday=latest.draw_date===todayStr;
    const code=(latest.draw_code||"").split("-")[0];
    let hero,feed=[],showCount=false;
    if(hasToday){
      hero=`<span class="newtag">NEW</span><div class="draw">✅ Today's Result Published</div>
      <div class="date">${nameOf(code)} ${latest.draw_code} • ${fmtDate(latest.draw_date)}</div>
      <div class="amt">🏆 1st Prize ${fmtAmt(latest.prizes["1st_prize"].amount)}</div>
      <div class="win">${clean(latest.prizes["1st_prize"].winners[0])}</div>
      <a class="btn" href="result.html?file=${encodeURIComponent(latest.draw_code+"-"+latest.draw_date+".json")}">View Full Result</a>
      <a class="btn alt" href="#checker">Check Ticket</a>`;
      feed=[["green",`<b>Result published.</b> ${nameOf(code)} ${latest.draw_code} full winning numbers are below.`],
            ["gold",`<b>1st Prize:</b> ${clean(latest.prizes["1st_prize"].winners[0])} (${fmtAmt(latest.prizes["1st_prize"].amount)})`],
            ["",`Next draw: <b>${nameOf(n.dc)}</b> ${n.add?"tomorrow":"today"} 3:00 PM IST.`]];
      $("#todayWinners").innerHTML=prizeCards(latest);
    }else if(n.mins<15*60){
      showCount=true;
      hero=`<div class="draw">🔴 Live Draw Today</div>
      <div class="date">${nameOf(n.todayCode)} (${n.todayCode}) • ${n.todayName} • 3:00 PM IST</div>
      <div class="amt">🏆 1st Prize ₹1,00,00,000/-</div>
      <div class="sub">Draw at Gorky Bhavan, Thiruvananthapuram.<br>Keep this page open — result appears here automatically.</div>
      <a class="btn alt" href="index.html">Yesterday's Result</a>`;
      feed=[["red",`<b>Waiting for draw.</b> ${nameOf(n.todayCode)} draw starts today 3:00 PM IST.`],
            ["",`Latest published result: <a href="result.html?file=${encodeURIComponent(latest.draw_code+"-"+latest.draw_date+".json")}">${nameOf(code)} ${latest.draw_code}</a> (${fmtDate(latest.draw_date)}), 1st Prize ${clean(latest.prizes["1st_prize"].winners[0])}.`],
            ["gold","Ticket price ₹50. Check your ticket below after the result."]];
      $("#todayWinners").innerHTML='<p class="muted">Today\'s winners will appear here after the 3:00 PM draw.</p>';
    }else{
      hero=`<div class="draw">🔴 Draw In Progress</div>
      <div class="date">${nameOf(n.todayCode)} (${n.todayCode}) • ${n.todayName}</div>
      <div class="amt">Numbers are being drawn…</div>
      <div class="sub">Full result usually by about 4:00 PM IST.<br>This page checks every minute and updates itself.</div>
      <a class="btn alt" href="index.html">Latest Published Result</a>`;
      feed=[["red",`<b>Live now.</b> ${nameOf(n.todayCode)} draw started at 3:00 PM IST at Gorky Bhavan.`],
            ["",`Waiting for full numbers. Last published: <a href="result.html?file=${encodeURIComponent(latest.draw_code+"-"+latest.draw_date+".json")}">${nameOf(code)} ${latest.draw_code}</a> (${fmtDate(latest.draw_date)}).`],
            ["green","As soon as the full result is confirmed, winners and ticket checker appear on this page."]];
      $("#todayWinners").innerHTML='<p class="muted">Updating… winners will appear here as soon as the full result is published.</p>';
    }
    $("#liveHero").innerHTML=hero;
    $("#liveFeed").innerHTML=feed.map(f=>`<div class="feeditem"><span class="dot ${f[0]}"></span><div>${f[1]}</div></div>`).join("");
    $("#countCard").style.display=showCount?"":"none";
    if(showCount)$("#countNote").textContent=`${nameOf(n.todayCode)} draw today 3:00 PM IST, Gorky Bhavan, Thiruvananthapuram.`;
    if(!$("#checkerSlot").innerHTML){$("#checkerSlot").innerHTML=checkerHTML();applyLang();}
    wireChecker(latest);
  }
  render();applyLang();
  // countdown every second; re-check data every 60s during 3-5:30pm or until today's result lands
  setInterval(()=>{
    const n=nextDrawInfo();
    if(n.mins<15*60&&latest.draw_date!==istDateStr(n.now)){
      const target=new Date(n.now);target.setHours(15,0,0,0);
      let s=Math.max(0,Math.floor((target-n.now)/1000));
      const h=String(Math.floor(s/3600)).padStart(2,"0"),mi=String(Math.floor(s%3600/60)).padStart(2,"0"),se=String(s%60).padStart(2,"0");
      const el=$("#countdown");if(el)el.textContent=`${h}:${mi}:${se}`;
    }
  },1000);
  setInterval(async()=>{
    try{const b=await loadBundle(true);const fresh=b.draws[b.latest];
      if(fresh&&(fresh.draw_date!==latest.draw_date||fresh.draw_code!==latest.draw_code)){latest=fresh;}
      render();}catch(e){}
  },60000);
}
if(typeof document!=="undefined")document.addEventListener("DOMContentLoaded",()=>{headerInit();const p=document.body.dataset.page;
  ({home:homePage,result:resultPage,search:searchPage,downloads:downloadsPage,live:livePage}[p]||(()=>{}))().catch(e=>{console.error(e);const el=$("#error");if(el)el.textContent="Could not load data. Please refresh.";});});
