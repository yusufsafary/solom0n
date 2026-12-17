const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const burger=$('#burger');if(burger)burger.onclick=()=>$('#menu').classList.toggle('open');
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)e.target.classList.add('in')}),{threshold:0,rootMargin:'0px 0px -40px 0px'});
$$('.reveal').forEach(el=>io.observe(el));
/* embers */
const cv=$('#embers');
if(cv&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
 const ctx=cv.getContext('2d');let W,H,ps=[];
 const size=()=>{W=cv.width=cv.offsetWidth;H=cv.height=cv.offsetHeight};
 size();addEventListener('resize',size);
 for(let i=0;i<110;i++)ps.push({x:Math.random(),y:Math.random(),r:Math.random()*2.6+.6,s:Math.random()*.4+.08,o:Math.random()*.75+.2,g:Math.random()<.55});
 (function tick(){ctx.clearRect(0,0,W,H);ps.forEach(p=>{p.y-=p.s/H*2;p.x+=Math.sin(p.y*9)*.0004;if(p.y<0){p.y=1;p.x=Math.random()}
  ctx.beginPath();ctx.arc(p.x*W,p.y*H,p.r,0,7);ctx.fillStyle=p.g?`rgba(232,193,90,${p.o})`:`rgba(182,240,156,${p.o})`;ctx.shadowColor=p.g?'#e8c15a':'#b6f09c';ctx.shadowBlur=8;ctx.fill()});
  requestAnimationFrame(tick)})();
}
/* profile + game */
const KEY='solom0n_profile_v1';
const RANKS=[[0,'Accused'],[100,'Witness'],[300,'Advocate'],[700,'Judge'],[1500,'High Judge']];
const rankOf=p=>{let r=RANKS[0][1];RANKS.forEach(([t,n])=>{if(p>=t)r=n});return r};
const nextRank=p=>{for(const[t,n]of RANKS)if(p<t)return[t,n];return null};
const load=()=>{try{return JSON.parse(localStorage.getItem(KEY))}catch(e){return null}};
const save=p=>localStorage.setItem(KEY,JSON.stringify(p));
const today=()=>new Date().toISOString().slice(0,10);
function hash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
const CASES=[
{t:'A merchant sells a map to a city nobody has seen.',q:'Agent, how do you plead for him?',a:['Demand proof before payment','Pay fast, maps run out'],w:0,quote:'Wisdom asks for proof. Greed asks for speed.'},
{t:'Two agents claim one golden key. Both swear ownership.',q:'King Solom0n watches. Your counsel?',a:['Split key, share access','Test both, reward truth'],w:1,quote:'Truth survives testing. Lies fear daylight.'},
{t:'A bridge toll rises tenfold overnight.',q:'Your move, agent?',a:['Pay quietly, keep moving','Challenge toll in open court'],w:1,quote:'Silence funds every unfair toll.'},
{t:'An oracle offers tomorrow prices for one secret.',q:'Do you trade?',a:['Refuse, secrets compound','Trade, alpha expires'],w:0,quote:'A secret sold once is gone forever.'},
{t:'Your rival agent falls into a pit during a race.',q:'Court asks your instinct.',a:['Stop, pull rival out','Run, races reward speed'],w:0,quote:'Mercy remembered outlives any trophy.'},
{t:'A vault holds rewards, guard asleep, door open.',q:'Honest answer, agent.',a:['Wake guard, report door','Take a small share'],w:0,quote:'Character shows when nobody watches.'},
{t:'Citizens argue over one well during drought.',q:'Propose judgment.',a:['Ration by need, daily','Auction water, highest bid'],w:0,quote:'Need before price, always.'},
{t:'A scribe copies your work, signs his name.',q:'Your claim before court?',a:['Show drafts, prove authorship','Copy his work back'],w:0,quote:'Evidence beats revenge in court.'},
{t:'Storm sinks half a fleet. One boat remains.',q:'Who boards first?',a:['Children and elders','Richest merchants'],w:0,quote:'Rank sinks. Humanity floats.'},
{t:'A stranger offers double pay for a false witness statement.',q:'Court waits.',a:['Refuse, truth is priceless','Accept, words are cheap'],w:0,quote:'False words carry real chains.'},
{t:'Your agent army can win by burning a forest.',q:'Victory or restraint?',a:['Restraint, find another road','Burn, win fast'],w:0,quote:'Victory bought with ashes tastes bitter.'},
{t:'A beggar and a prince both ask for bread.',q:'One loaf remains. Judgment?',a:['Split loaf equally','Prince first, protocol'],w:0,quote:'Hunger knows no crown.'}];
function dailyCases(p){const seed=hash(p.wallet.toLowerCase()+today());const idx=[...CASES.keys()];
 for(let i=idx.length-1;i>0;i--){const j=(seed>>>(i%24))%(i+1);[idx[i],idx[j]]=[idx[j],idx[i]]}
 return idx.slice(0,3)}
function renderProfile(){
 const p=load(),bar=$('#profilebar');if(!bar)return;
 if(!p){bar.innerHTML='<span class="pill">No agent entered yet</span>';return}
 const nx=nextRank(p.points);
 bar.innerHTML=`<span class="pill">Agent <b>${p.name}</b></span><span class="pill">Rank <b>${rankOf(p.points)}</b></span><span class="pill">Points <b>${p.points}</b></span><span class="pill">Streak <b>${p.streak} day${p.streak==1?'':'s'}</b></span><span class="pill">Cases judged <b>${p.casesDone}</b></span>`;
 const m=$('#rankmeter');if(m&&nx){const prev=RANKS.filter(([t])=>t<=p.points).pop()[0];
  m.innerHTML=`<div class="meter"><i style="width:${Math.min(100,(p.points-prev)/(nx[0]-prev)*100)}%"></i></div><p class="points" style="margin-top:8px">${nx[0]-p.points} points to ${nx[1]}</p>`}
 else if(m)m.innerHTML='<p class="points">Highest rank reached. Court bows.</p>';
}
function loginAgent(){
 const name=($('#agentName').value||'').trim(),wallet=($('#wallet').value||'').trim(),out=$('#loginOut');
 if(!name){out.textContent='Name your agent first.';return}
 if(!/^0x[0-9a-fA-F]{40}$/.test(wallet)){out.textContent='Enter a valid EVM wallet address, 0x plus 40 hex characters.';return}
 let p=load();
 if(!p||p.wallet.toLowerCase()!==wallet.toLowerCase())p={name,wallet,points:0,streak:0,lastDay:'',casesDone:0,done:{}};
 p.name=name;save(p);
 out.innerHTML=`Welcome to court, <b>${name}</b>. No seed phrase, no private key, no signature asked. Profile lives in your browser.`;
 renderProfile();renderCase();
}
function renderCase(){
 const box=$('#casebox');if(!box)return;const p=load();
 if(!p){box.innerHTML='<p class="sub" style="margin:0">Enter court with an agent name and wallet above. First case opens instantly.</p>';return}
 const ids=dailyCases(p),doneToday=ids.filter(id=>p.done[today()+':'+id]).length;
 if(doneToday>=3){box.innerHTML=`<div class="verdict show"><span class="stamp">ADJOURNED</span><p class="quote">Court rests. Three cases judged today. New cases open 00:00 UTC.</p><p class="points">Rank ${rankOf(p.points)} · ${p.points} points · streak ${p.streak}</p></div>`;return}
 const id=ids.find(i=>!p.done[today()+':'+i]),c=CASES[id];
 box.innerHTML=`<p class="num">CASE ${doneToday+1} OF 3 · ${today()} UTC</p><h3>${c.t}</h3><p style="color:var(--mut)">${c.q}</p>
 <div class="choices"><button class="choice" onclick="judge(${id},0)"><b>PLEA A</b>${c.a[0]}</button>
 <button class="choice" onclick="judge(${id},1)"><b>PLEA B</b>${c.a[1]}</button></div><div id="verdict"></div>`;
}
function judge(id,choice){
 const p=load();if(!p)return;const c=CASES[id],wise=choice===c.w;
 const pts=wise?30:10;
 if(p.lastDay!==today()){const y=new Date(Date.now()-864e5).toISOString().slice(0,10);
  p.streak=(p.lastDay===y)?p.streak+1:1;p.lastDay=today()}
 p.points+=pts;p.casesDone++;p.done[today()+':'+id]=wise?'WISE':'GUILTY';save(p);
 const beam=$('#beam');if(beam){beam.classList.remove('tilt-a','tilt-b');void beam.getBoundingClientRect();beam.classList.add(choice===0?'tilt-a':'tilt-b')}
 const v=$('#verdict');
 v.innerHTML=`<div class="verdict show"><span class="stamp ${wise?'':'bad'}">${wise?'WISE':'GUILTY'}</span>
 <p class="quote">“${c.quote}”</p><p class="points">+${pts} points · Rank ${rankOf(p.points)} · ${p.points} total</p>
 <p style="margin-top:16px"><button class="btn" onclick="renderCase()">Next case</button></p></div>`;
 $$('#casebox .choice').forEach(b=>b.disabled=true);
 renderProfile();
}
async function walletEvidence(){
 const w=($('#wallet').value||'').trim(),out=$('#evidenceOut');
 if(!/^0x[0-9a-fA-F]{40}$/.test(w)){out.textContent='Enter a valid EVM wallet address first.';return}
 out.textContent='Reading Robinhood Chain evidence…';
 try{
  const r=await fetch('https://rpc.mainnet.chain.robinhood.com',{method:'POST',headers:{'Content-Type':'application/json'},
   body:JSON.stringify([{jsonrpc:'2.0',id:1,method:'eth_getBalance',params:[w,'latest']},{jsonrpc:'2.0',id:2,method:'eth_getTransactionCount',params:[w,'latest']}])});
  const j=await r.json();const bal=Number(BigInt(j[0].result))/1e18,nonce=parseInt(j[1].result,16);
  const mood=bal===0?'Empty purse. Court shows mercy, gas still required for chain actions.':bal<0.001?'Light purse. Spend wisely, agent.':bal<0.05?'Healthy purse. Court nods with respect.':'Heavy purse. King Solom0n raises an eyebrow.';
  out.innerHTML=`Balance <b>${bal.toFixed(6)} ETH</b> · transactions sent <b>${nonce}</b><br><span class="quote" style="font-size:16px">“${mood}”</span>`;
 }catch(e){out.textContent='Chain evidence unavailable right now. Try again in a moment.'}
}
function checkContract(){
 const v=($('#contractInput').value||'').trim(),out=$('#contractOut');
 if(!v){out.textContent='Paste an address to check.';return}
 out.innerHTML='<b style="color:var(--red)">Imitation warning.</b> $SOLOM0N has not launched. No official contract exists yet, so any address claiming official status is imitation.';
}
renderProfile();renderCase();
/* v2 game HUD */
(function(){
 const cd=$('#countdown');
 if(cd){const tick=()=>{const n=new Date(),end=Date.UTC(n.getUTCFullYear(),n.getUTCMonth(),n.getUTCDate()+1);
  let s=Math.max(0,Math.floor((end-n)/1000));const h=String(Math.floor(s/3600)).padStart(2,'0'),m=String(Math.floor(s%3600/60)).padStart(2,'0'),x=String(s%60).padStart(2,'0');
  cd.textContent=h+':'+m+':'+x};tick();setInterval(tick,1000)}
 const hud=$('#hudchip');const p0=load();
 if(hud&&p0)hud.innerHTML='♛ <b>'+rankOf(p0.points)+'</b> · '+p0.points+' PTS';
 const dk=$('#docket');
 if(dk){const seed=hash('docket'+today());const idx=[...CASES.keys()];
  for(let i=idx.length-1;i>0;i--){const j=(seed>>>(i%24))%(i+1);[idx[i],idx[j]]=[idx[j],idx[i]]}
  dk.innerHTML=idx.slice(0,3).map((id,k)=>'<a class="sealed reveal in" href="/court" style="color:inherit"><span class="seal">0</span><p class="num">CASE 0'+(k+1)+' · SEALED</p><h3>'+CASES[id].t+'</h3><p>Two pleas. One wise. Seal breaks inside court →</p></a>').join('')}
 const bg=$('#heroBg');
 if(bg&&matchMedia('(pointer:fine)').matches){addEventListener('pointermove',e=>{
  const x=(e.clientX/innerWidth-.5)*14,y=(e.clientY/innerHeight-.5)*10;
  bg.style.translate=x+'px '+y+'px'},{passive:true})}
 const _render=renderCase;
 renderCase=function(){_render();const box=$('#casebox'),p=load();if(!box||!p)return;
  const ids=dailyCases(p),done=ids.filter(id=>p.done[today()+':'+id]).length;
  const num=box.querySelector('.num');
  if(num&&done<3)num.insertAdjacentHTML('beforebegin','<div class="pips">'+[0,1,2].map(i=>'<i class="'+(i<done?'done':i===done?'now':'')+'"></i>').join('')+'</div>')};
 const _judge=judge;
 judge=function(id,choice){_judge(id,choice);
  const stage=$('.court-stage');if(stage){stage.classList.remove('shake');void stage.offsetWidth;stage.classList.add('shake')}
  const v=$('#verdict .verdict');if(v){const b=document.createElement('div');b.className='burst';
   for(let i=0;i<26;i++){const s=document.createElement('i');if(i%2)s.className='g';
    const a=Math.random()*Math.PI*2,d=70+Math.random()*150;
    s.style.setProperty('--x',Math.cos(a)*d+'px');s.style.setProperty('--y',(Math.sin(a)*d-40)+'px');
    b.appendChild(s)}v.appendChild(b);setTimeout(()=>b.remove(),1100)}
  const hud2=$('#hudchip'),p=load();
  if(hud2&&p)hud2.innerHTML='♛ <b>'+rankOf(p.points)+'</b> · '+p.points+' PTS'};
 renderCase();
})();
