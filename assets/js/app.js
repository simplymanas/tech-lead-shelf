// Rendering and interactions. Content lives in data.js.
const $=i=>document.getElementById(i),KEY="tech-shelf-v1",ROLE={E:"SDE-3",T:"Tech lead",M:"SDM"};
const load=()=>{try{return JSON.parse(localStorage.getItem(KEY))||{}}catch{return{}}};
const saved=load(),read=new Set(saved.read),keep=new Set(saved.keep);
const store=()=>{try{localStorage.setItem(KEY,JSON.stringify({read:[...read],keep:[...keep]}))}catch{}};
let f={q:"",role:"all",status:"all",topic:"all"},open=null,ntopic="All",ni=0,paused=matchMedia("(prefers-reduced-motion:reduce)").matches,tt;
// News comes from assets/js/news.js, rebuilt every few hours by tools/refresh-news.mjs. "Get latest" fetches
// the newest copy of it, plus the Hacker News front page, live. Everything from a feed is escaped.
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const href=u=>/^https:\/\//i.test(u||"")?esc(u):"#";
let NEWSDATA=window.NEWS_DATA||{updated:null,news:[]},NEWS=NEWSDATA.news,HOT=NEWS.filter(n=>n.hot),HN=[];
const stamp=iso=>new Date(iso).toLocaleString("en-GB",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"});

const seg=(id,opts)=>{$(id).innerHTML=opts.map(([v,l])=>`<button data-v="${v}">${l}</button>`).join("");$(id).onclick=e=>{const b=e.target.closest("button");if(b){f[id]=b.dataset.v;draw()}}};
const pickList=(id,opts)=>{$(id).innerHTML=opts.map(([v,l])=>`<option value="${v}">${l}</option>`).join("");$(id).onchange=e=>{f[id]=e.target.value;draw()}};
pickList("role",[["all","Every role"],["E","SDE-3"],["T","Tech lead"],["M","SDM"]]);
pickList("status",[["all","All posts"],["unread","Unread"],["read","Read"],["keep","Saved"]]);
seg("topic",[["all","All"],["ai","AI and ML"],["arch","Architecture"],["craft","Programming"],["sec","Security"],["rel","Reliability"],["lead","Leadership"]]);

$("total").textContent=POSTS.length;
const H=[86,100,79,94,83];
$("shelf").innerHTML=POSTS.map((p,i)=>`<button class="spine" data-id="${p.id}" style="--c:var(--${p.sec});--o:var(--${p.sec}-o);--h:${H[(i*3+(i/5|0))%5]}%" aria-label="${p.co}: ${p.title}"><span>${p.co.replace("Engineer","Eng.")}</span><i></i></button>`).join("");
$("main").innerHTML=SECTIONS.map(([k,n,d])=>`<section class="sec" id="${k}" style="--c:var(--${k})"><div class="head"><p><span class="dot"></span>${d}<strong></strong></p><h2>${n}</h2><div class="meter"><i></i></div></div><div class="cards">${POSTS.filter(p=>p.sec===k).map(p=>`<article class="card" data-id="${p.id}"><div class="meta"><span>${p.co}, ${p.year}</span><button class="save" aria-label="Save ${p.title}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12v18l-6-4.5L6 21z"/></svg></button></div><h3><a href="${p.url}" target="_blank" rel="noopener">${p.title}</a></h3><p class="why">${p.why}</p><div class="acts"><button class="sum txt">Summarise</button><button class="mark"><span class="tick"></span><span></span></button></div></article>`).join("")}</div></section>`).join("")+`<div class="empty" id="empty" hidden><h2>Nothing matches</h2><p>Try a different word or clear the filters.</p><button class="solid" id="clear">Clear filters</button></div>`;

const match=p=>(f.role==="all"||p.roles.includes(f.role))&&(f.topic==="all"||p.sec===f.topic)&&(f.status==="all"||(f.status==="read"?read.has(p.id):f.status==="keep"?keep.has(p.id):!read.has(p.id)))&&f.q.toLowerCase().split(/\s+/).every(w=>[p.title,p.co,p.why,p.gist,...p.take].join(" ").toLowerCase().includes(w));
const setMark=(b,on)=>{b.setAttribute("aria-pressed",on);b.lastElementChild.textContent=on?"Read":"Mark as read"};
function draw(){
  for(const b of $("topic").children)b.setAttribute("aria-pressed",b.dataset.v===f.topic);
  $("role").value=f.role;$("status").value=f.status;
  let shown=0;
  for(const p of POSTS){
    const on=match(p),r=read.has(p.id),c=document.querySelector(`.card[data-id=${p.id}]`),s=document.querySelector(`.spine[data-id=${p.id}]`);
    c.hidden=!on;shown+=on;c.classList.toggle("read",r);s.classList.toggle("read",r);s.classList.toggle("out",!on);
    setMark(c.querySelector(".mark"),r);c.querySelector(".save").setAttribute("aria-pressed",keep.has(p.id));
  }
  for(const [k] of SECTIONS){
    const all=POSTS.filter(p=>p.sec===k),n=all.filter(p=>read.has(p.id)).length,el=$(k);
    el.hidden=!all.some(match);el.querySelector("strong").textContent=`${n} of ${all.length}`;el.querySelector(".meter i").style.width=n/all.length*100+"%";
  }
  $("done").textContent=read.size;$("empty").hidden=shown>0;
}
function toast(msg,undo){$("toast").firstElementChild.textContent=msg;$("toast").lastElementChild.hidden=!undo;$("toast").lastElementChild.onclick=()=>{undo();$("toast").hidden=true};
  (open?$("dlg"):document.body).append($("toast"));$("toast").hidden=false;clearTimeout(tt);tt=setTimeout(()=>$("toast").hidden=true,5000)}
function flip(set,id){set.has(id)?set.delete(id):set.add(id);store();draw();if(open)setMark($("dr"),read.has(open.id))}
function toggleRead(id){
  flip(read,id);const p=POSTS.find(x=>x.id===id),on=read.has(id),s=document.querySelector(`.spine[data-id=${id}]`);
  if(on){s.classList.remove("hop");void s.offsetWidth;s.classList.add("hop")}
  const all=POSTS.filter(x=>x.sec===p.sec),full=on&&all.every(x=>read.has(x.id));
  toast(full?`${SECTIONS.find(x=>x[0]===p.sec)[1]} finished`:on?"Marked as read":"Marked as unread",()=>flip(read,id));
}
function show(p){
  $("toast").hidden=true;
  open=p;$("dlg").style.setProperty("--c",`var(--${p.sec})`);$("dlg").style.setProperty("--o",`var(--${p.sec}-o)`);$("dm").textContent=`${p.co}, ${p.year}. For ${[...p.roles].map(r=>ROLE[r]).join(", ")}`;$("dt").textContent=p.title;$("da").href=p.url;
  $("db").innerHTML=`<p>${p.gist}</p><ol aria-label="Key takeaways">${p.take.map(t=>`<li>${t}</li>`).join("")}</ol><p class="ask"><span>Ask your team</span>${p.ask}</p>`;
  $("db").scrollTop=0;setMark($("dr"),read.has(p.id));if(!$("dlg").open)$("dlg").showModal();
}
const step=d=>{let l=POSTS.filter(match);if(!l.includes(open))l=POSTS;show(l[(l.indexOf(open)+d+l.length)%l.length])};
$("main").onclick=e=>{const b=e.target.closest("button");if(!b)return;if(b.id==="clear"){f={q:"",role:"all",status:"all",topic:"all"};$("q").value="";return draw()}
  const id=b.closest(".card").dataset.id;if(b.matches(".sum"))show(POSTS.find(p=>p.id===id));else if(b.matches(".mark"))toggleRead(id);else{flip(keep,id);toast(keep.has(id)?"Saved for later":"Removed from saved",()=>flip(keep,id))}};
$("shelf").onclick=e=>{const b=e.target.closest(".spine");if(b)show(POSTS.find(p=>p.id===b.dataset.id))};
$("shelf").onpointerover=$("shelf").onfocusin=e=>{const b=e.target.closest(".spine");if(b)$("cap").textContent=b.getAttribute("aria-label")};
$("shelf").addEventListener("focusin",$("shelf").onfocusin);
$("q").oninput=e=>{f.q=e.target.value.trim();draw()};
$("pick").onclick=()=>{let l=POSTS.filter(p=>match(p)&&!read.has(p.id));if(!l.length)return toast("No unread posts in this view");show(l[Math.random()*l.length|0])};
$("dx").onclick=()=>$("dlg").close();$("dlg").onclick=e=>{if(e.target===$("dlg"))$("dlg").close()};
$("dlg").onclose=()=>{open=null;document.body.append($("toast"))};
$("dr").onclick=()=>toggleRead(open.id);$("dp").onclick=()=>step(-1);$("dn").onclick=()=>step(1);
$("dc").onclick=()=>navigator.clipboard.writeText(`${open.title} (${open.co})\n\n${open.gist}\n\n${open.take.map(t=>"- "+t).join("\n")}\n\n${open.url}\n\nCurated by @simplymanas`).then(()=>toast("Summary copied"),()=>toast("Copying is blocked here. Select the text instead."));
addEventListener("keydown",e=>{if(open&&!e.metaKey&&!e.ctrlKey&&!e.altKey){if(e.key==="ArrowRight")step(1);if(e.key==="ArrowLeft")step(-1)}else if(e.key==="/"&&e.target!==$("q")){e.preventDefault();$("q").focus()}});
$("reset").onclick=()=>{const r=[...read],k=[...keep];if(!r.length&&!k.length)return toast("Nothing to clear yet");read.clear();keep.clear();store();draw();toast("Marks cleared",()=>{r.forEach(x=>read.add(x));k.forEach(x=>keep.add(x));store();draw()})};

function lead(){const n=HOT[ni];if(!n){$("npos").textContent="";$("story").innerHTML="<p>No breaking stories right now.</p>";return}$("npos").textContent=`${ni+1} of ${HOT.length}`;$("story").innerHTML=`<a href="${href(n.url)}" target="_blank" rel="noopener">${esc(n.title)}</a>${n.gist?`<p>${esc(n.gist)}</p>`:""}<p>${esc(n.src)}, ${esc(n.date)}</p>`}
const go=d=>{if(HOT.length){ni=(ni+d+HOT.length)%HOT.length;lead()}};
const pause=v=>{paused=v;$("npause").textContent=v?"Play":"Pause";$("npause").setAttribute("aria-pressed",v)};
$("nprev").onclick=()=>{pause(true);go(-1)};$("nnext").onclick=()=>{pause(true);go(1)};$("npause").onclick=()=>pause(!paused);
setInterval(()=>{if(!paused&&!open&&!document.hidden&&!document.querySelector(".leadnews:hover,.leadnews:focus-within"))go(1)},7000);
function news(){$("nf").innerHTML=["All","AI","Security","Developer","Industry",...(HN.length?["Hacker News"]:[])].map(t=>`<button aria-pressed="${t===ntopic}">${t}</button>`).join("");
  const l=ntopic==="Hacker News"?HN:NEWS.filter(n=>ntopic==="All"?!n.hot:n.topic===ntopic);
  $("list").innerHTML=l.map(n=>`<li><a href="${href(n.url)}" target="_blank" rel="noopener">${esc(n.title)}</a><small>${esc(n.src)}, ${esc(n.date)}</small></li>`).join("")||"<li><small>Nothing in this topic right now.</small></li>";$("list").scrollLeft=0;
  $("nwhen").textContent=NEWSDATA.updated?`Updated ${stamp(NEWSDATA.updated)}, from Techmeme and The Hacker News`:"News could not be loaded."}
async function latest(){const b=$("nget");b.disabled=true;b.textContent="Checking…";let fresh=false,hn=false;
  try{const r=await fetch("assets/news.json?t="+Date.now(),{cache:"no-store"});if(r.ok){const d=await r.json();if(d.updated&&(!NEWSDATA.updated||d.updated>NEWSDATA.updated)){NEWSDATA=d;NEWS=d.news;HOT=NEWS.filter(n=>n.hot);ni=0;fresh=true}}}catch{}
  try{const r=await fetch("https://hn.algolia.com/api/v1/search?tags=front_page&hitsPerPage=15");if(r.ok){HN=(await r.json()).hits.map(h=>({title:h.title,url:h.url||`https://news.ycombinator.com/item?id=${h.objectID}`,src:`Hacker News, ${h.points} points`,date:new Date(h.created_at).toLocaleDateString("en-GB",{day:"numeric",month:"short"})}));hn=HN.length>0}}catch{}
  if(hn&&!fresh)ntopic="Hacker News";lead();news();b.disabled=false;b.textContent="Get latest";
  toast(fresh&&hn?"News updated, and the Hacker News front page added":fresh?"News updated":hn?"Hacker News front page added, live. The rest is already the latest.":"Couldn’t reach the news sources. Showing the last update.")}
$("nget").onclick=latest;
$("nf").onclick=e=>{const b=e.target.closest("button");if(b){ntopic=b.textContent;news();[...$("nf").children].find(x=>x.textContent===ntopic).focus()}};

$("links").innerHTML=LINKS.map(([l,u])=>`<a href="${u}" target="_blank" rel="me noopener">${l}</a>`).join("");
draw();lead();news();pause(paused);
