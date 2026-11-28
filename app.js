const ST={open:'접수 가능',wait:'접수 대기중',standby:'공석 대기',closed:'마감',none:'해당 없음'};
const ORDER=Object.keys(ST), MAIN=ORDER.slice(0,4), LS='tsAdmin';
const F=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safe=u=>/^https?:\/\//.test(u||'')?u:'';
const safeImg=u=>/^(https?:\/\/|data:image\/|\w[\w.\/-]*$)/.test(u||'');
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,5);
const RE_BLOCK=new RegExp('(<'+'script id="data"[^>]*>)[\\s\\S]*?(<\\/'+'script>)');
const RE_JSON=new RegExp('<'+'script id="data"[^>]*>([\\s\\S]*?)<\\/'+'script>');
const readData=()=>JSON.parse(F('data').textContent);
let ap=null,D=readData(), admin=false, dirty=false, filter='all', q='', editId=null, delId=null;

const cfg=()=>{try{return JSON.parse(localStorage.getItem(LS)||'null')}catch(e){return null}};
const put=c=>{try{c?localStorage.setItem(LS,JSON.stringify(c)):localStorage.removeItem(LS)}catch(e){}};
const guess=()=>{const m=location.hostname.match(/^(.+)\.github\.io$/);return{owner:m?m[1]:'',repo:location.pathname.split('/')[1]||''}};
const has=(s,k)=>k==='all'||s.pre===k||s.gen===k;

function render(){
 document.title=D.title+(D.tagline?' · '+D.tagline:'');
 const T=document.querySelectorAll('.logo,.flogo');
 F('eb').textContent=D.tagline||'';F('h1').textContent=D.hero||'';F('hs').textContent=D.heroSub||'';
 const bn=F('bn');if(safeImg(D.banner)){bn.style.backgroundImage='url("'+D.banner+'")';bn.classList.add('has');}else{bn.style.backgroundImage='';bn.classList.remove('has');}
 F('upd').textContent=D.updated?'마지막 업데이트 '+new Date(D.updated).toLocaleString('ko-KR',{timeZone:'Asia/Seoul',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}):'';
 F('noticeText').textContent=D.notice||'';F('ntc').hidden=!D.notice&&!admin;
 document.querySelectorAll('.adm').forEach(b=>b.hidden=!admin);
 ['uk','hk'].forEach(i=>{const a=F(i);if(safe(D.kakao)){a.href=D.kakao;a.hidden=false;}else a.hidden=true;});
 F('stats').innerHTML=MAIN.map(k=>`<div><span class="b ${k}">${ST[k]}</span><b>${D.shows.filter(s=>has(s,k)).length}</b></div>`).join('');
 F('links').innerHTML=(safe(D.kakao)?`<a class="kk" href="${esc(D.kakao)}" target="_blank" rel="noopener">카카오톡 오픈채팅 바로가기</a>`:'')+(safe(D.twitter)?`<a class="xx" href="${esc(D.twitter)}" target="_blank" rel="noopener">트위터(X) 공지 확인</a>`:'')+(safe(D.form)?`<a class="xx" href="${esc(D.form)}" target="_blank" rel="noopener">접수 양식 작성</a>`:'');
 F('tools').innerHTML=['all',...MAIN].map(k=>`<button class="tab${filter===k?' on':''}" data-f="${k}">${k==='all'?'전체':ST[k]}<b>${D.shows.filter(s=>has(s,k)).length}</b></button>`).join('');
 list();
 F('bar').hidden=!admin;
 if(admin){const c=cfg();F('mode').innerHTML=(c?`깃허브 연결됨 (${esc(c.owner)}/${esc(c.repo)}) · 저장하면 고객 화면에 반영돼요.`:'테스트 모드 (깃허브 키 미연결) · 저장은 되지 않아요.')+(dirty?' <span class="dirty">미반영 수정 있음</span>':'');
  F('bar').querySelector('[data-act=save]').hidden=!c;F('bar').querySelector('[data-act=logout]').hidden=!c;}
}
function list(){
 const t=q.trim().toLowerCase();
 const a=D.shows.filter(s=>has(s,filter)&&(!t||(s.name+' '+(s.venue||'')).toLowerCase().includes(t)));
 if(!admin)a.sort((x,y)=>Math.min(ORDER.indexOf(x.pre),ORDER.indexOf(x.gen))-Math.min(ORDER.indexOf(y.pre),ORDER.indexOf(y.gen)));
 const to=safe(D.kakao)||safe(D.form);
 const fl=[['pre','선예매'],['gen','일반예매']];
 const fin=s=>!['open','wait','standby'].some(k=>s.pre===k||s.gen===k);
 const ago=t=>{const m=Math.floor((Date.now()-t)/6e4);return m<1?'방금 변경':m<60?m+'분 전 변경':m<1440?Math.floor(m/60)+'시간 전 변경':Math.floor(m/1440)+'일 전 변경';};
 const act=s=>{if(admin||!(to||safe(D.apply)))return'';
  const o=fl.filter(x=>s[x[0]]==='open').map(x=>x[1]),w=fl.filter(x=>s[x[0]]==='standby').map(x=>x[1]);
  const b=(alt,btn,tag,ks)=>safe(D.apply)?`<button class="go${alt}" data-apply="${esc(JSON.stringify({id:s.id,tag,ks}))}">${btn}</button>`:`<a class="go${alt}" href="${esc(to)}" target="_blank" rel="noopener" data-copy="${esc('['+tag+'] '+s.name+(s.date?' / '+s.date:'')+' / '+ks.join('·'))}">${btn}</a>`;
  const h=(o.length?b('',(o.length<2?o[0]+' ':'')+'접수하기','접수',o):'')+(w.length?b(' alt',(w.length<2?w[0]+' ':'')+'공석 신청','공석 신청',w):'');
  return h?`<div class="act">${h}</div>`:'';};
 const bd=(s,f,l)=>admin?`<div class="bd"><span>${l}</span><button class="b ${s[f]}" data-id="${s.id}" data-sf="${f}" title="눌러서 상태 변경">${ST[s[f]]}</button></div>`:`<div class="bd"><span>${l}</span><span class="b ${s[f]}">${ST[s[f]]}</span></div>`;
 const best=s=>ORDER[Math.min(ORDER.indexOf(s.pre),ORDER.indexOf(s.gen))];
 F('cnt').textContent=a.length;
 const fl2=filter!=='all'||t;F('flt').hidden=!fl2;
 if(fl2)F('fltT').textContent=[filter!=='all'?'‘'+ST[filter]+'’ 공연만':'' ,t?'‘'+q.trim()+'’ 검색 결과':''].filter(Boolean).join(' · ')+' 보는 중 ('+a.length+'/'+D.shows.length+')';
 F('list').innerHTML=a.length?a.map(s=>{const bs=best(s);
  return `<article class="pc${!admin&&fin(s)?' fin':''}"><div class="pt">${safeImg(s.poster)?`<img src="${esc(s.poster)}" alt="${esc(s.name)} 포스터" loading="lazy">`:`<div class="ph">[포스터 이미지]</div>`}<span class="rb ${bs}">${ST[bs]}</span></div><div class="pi"><h3>${esc(s.name)}</h3><div class="meta">${[s.venue,s.date].filter(Boolean).map(esc).join(' · ')}</div><div class="sts">${bd(s,'pre','선예매')}${bd(s,'gen','일반예매')}</div>${s.at?`<div class="ago">${ago(s.at)}</div>`:''}${s.memo?`<div class="memo">${esc(s.memo)}</div>`:''}${admin?`<div class="ca"><button data-edit="${s.id}">수정</button><button class="dng" data-del="${s.id}">삭제</button></div>`:''}</div>${act(s)}</article>`;}).join(''):'<div class="empty"><b>조건에 맞는 공연이 없어요</b><br>다른 탭을 선택하거나 검색어를 지워 보세요.</div>';
}
const mark=()=>{dirty=true;render();};

document.addEventListener('click',e=>{
 const t=e.target.closest('button');if(!t)return;
 if(t.dataset.f){filter=t.dataset.f;render();}
 else if(t.dataset.sf){const s=D.shows.find(x=>x.id===t.dataset.id);s[t.dataset.sf]=ORDER[(ORDER.indexOf(s[t.dataset.sf])+1)%ORDER.length];s.at=Date.now();mark();}
 else if(t.dataset.apply)openApply(t.dataset.apply);
 else if(t.dataset.edit)openShow(t.dataset.edit);
 else if(t.dataset.del){delId=t.dataset.del;F('delD').showModal();}
 else if(t.dataset.close!==undefined)t.closest('dialog').close();
 else if(t.dataset.act)act(t.dataset.act);
});

function toast(m){const t=F('toast');t.textContent=m;t.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>t.hidden=true,3500);}
document.addEventListener('click',e=>{const a=e.target.closest('a[data-copy]');if(!a)return;
 try{navigator.clipboard.writeText(a.dataset.copy).catch(()=>{});}catch(x){}
 toast('접수 정보를 복사했어요. 채팅방에 붙여넣어 보내 주세요.');});
function openApply(j){
 const o=JSON.parse(j),sh=D.shows.find(x=>x.id===o.id);if(!sh)return;
 ap={sh,tag:o.tag};
 F('applyT').textContent=o.tag==='접수'?'접수 신청':'공석 신청';
 F('applyS').textContent=[sh.name,sh.date].filter(Boolean).join(' | ');
 F('ak').innerHTML=o.ks.map(k=>`<option>${esc(k)}</option>`).join('');
 try{const u=JSON.parse(localStorage.getItem('tsUser')||'{}');F('an').value=u.n||'';F('ac').value=u.c||'';}catch(e){}
 F('agree').checked=false;F('aq').value='1';F('am').value='';F('ahp').value='';
 F('aerr').hidden=true;F('applyF').hidden=false;F('applyDone').hidden=true;
 F('applyOk').disabled=false;F('applyOk').textContent='신청하기';
 const k=safe(D.kakao);F('applyKakao').hidden=!k;if(k)F('applyKakao').href=k;
 F('applyD').showModal();
}
F('applyOk').onclick=async()=>{
 const n=F('an').value.trim(),c=F('ac').value.trim(),er=F('aerr'),b=F('applyOk');
 const fail=m=>{er.textContent=m;er.hidden=false;};
 if(!n||!c)return fail('닉네임과 연락처를 입력해 주세요.');
 if(!F('agree').checked)return fail('개인정보 수집·이용에 동의해 주세요.');
 let last=0;try{last=+localStorage.getItem('tsLast')||0;}catch(e){}
 if(Date.now()-last<30000)return fail('방금 신청하셨어요. 잠시 후 다시 시도해 주세요.');
 b.disabled=true;b.textContent='보내는 중...';
 try{
  await fetch(D.apply,{method:'POST',mode:'no-cors',headers:{'Content-Type':'text/plain;charset=utf-8'},
   body:JSON.stringify({show:ap.sh.name,date:ap.sh.date||'',kind:ap.tag,which:F('ak').value,nick:n,contact:c,qty:F('aq').value,memo:F('am').value.trim(),hp:F('ahp').value,t:Date.now()})});
  try{localStorage.setItem('tsLast',Date.now());localStorage.setItem('tsUser',JSON.stringify({n,c}));}catch(e){}
  F('sum').innerHTML=[['공연',ap.sh.name],['구분 · 매수',F('ak').value+' · '+F('aq').value+'매'],['닉네임',n]].map(r=>`<div><span>${r[0]}</span><b>${esc(r[1])}</b></div>`).join('');
  F('applyF').hidden=true;F('applyDone').hidden=false;
 }catch(e){b.disabled=false;b.textContent='신청하기';fail('전송에 실패했어요. 잠시 후 다시 시도하거나 카카오톡으로 문의해 주세요.');}
};
function act(a){
 if(a==='add')openShow(null);
 else if(a==='links'){F('lti').value=D.title;F('ltg').value=D.tagline||'';F('lh').value=D.hero||'';F('lhs').value=D.heroSub||'';F('lbn').value=D.banner||'';F('lk').value=D.kakao||'';F('lx').value=D.twitter||'';F('lf').value=D.form||'';F('lap').value=D.apply||'';F('ln').value=D.notice||'';F('linksD').showModal();}
 else if(a==='popup'){const p=D.popup||{};F('pon').checked=!!p.on;F('pb').value=p.badge||'';F('pp').value=p.period||'';F('pt').value=p.title||'';F('px').value=p.body||'';F('pi').value=p.image||'';F('pbt').value=p.btn||'';F('pl').value=p.link||'';F('popupD').showModal();}
 else if(a==='key')openLogin();
 else if(a==='save')save();
 else if(a==='dl')download();
 else if(a==='reset'){if(confirm('저장하지 않은 수정을 모두 버리고 처음 상태로 되돌릴까요?')){D=readData();dirty=false;render();}}
 else if(a==='exit')leave();
 else if(a==='logout'){put(null);leave();}
}
function leave(){admin=false;history.replaceState(null,'',location.pathname+location.search);render();}
function openLogin(){const c=cfg()||guess();F('lo').value=c.owner||'';F('lr').value=c.repo||'';F('lt').value=cfg()?cfg().token:'';F('loginD').showModal();}
F('loginOk').onclick=()=>{const c={owner:F('lo').value.trim(),repo:F('lr').value.trim(),token:F('lt').value.trim()};
 if(!c.owner||!c.repo||!c.token){alert('아이디, 저장소 이름, 키를 모두 입력해 주세요.');return;}
 put(c);F('loginD').close();render();};
F('loginTest').onclick=()=>{F('loginD').close();render();};

document.querySelectorAll('.sel').forEach(s=>s.innerHTML=ORDER.map(k=>`<option value="${k}">${ST[k]}</option>`).join(''));
let pend=null;
const pv=u=>{const i=F('spv');if(safeImg(u)){i.src=u;i.hidden=false;}else i.hidden=true;};
function shrink(f){return new Promise((ok,no)=>{const im=new Image(),u=URL.createObjectURL(f);
 im.onload=()=>{const k=Math.min(1,640/Math.max(im.width,im.height)),c=document.createElement('canvas');
  c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);const x=c.getContext('2d');
  x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);ok(c.toDataURL('image/jpeg',.82));};
 im.onerror=no;im.src=u;});}
F('sf').onchange=e=>{const f=e.target.files[0];if(!f)return;
 shrink(f).then(u=>{pend=u;F('sposter').value='';pv(u);}).catch(()=>alert('이미지를 읽지 못했어요. 다른 파일로 시도해 주세요.'));};
F('sposter').oninput=e=>{pend=null;pv(e.target.value.trim());};
F('spx').onclick=()=>{pend=null;F('sposter').value='';F('sf').value='';pv('');};
function openShow(id){
 editId=id;const s=D.shows.find(x=>x.id===id)||{pre:'none',gen:'none'};
 F('showT').textContent=id?'공연 수정':'공연 추가';
 F('sn').value=s.name||'';F('sv').value=s.venue||'';F('sd').value=s.date||'';F('sp').value=s.pre;F('sg').value=s.gen;F('sm').value=s.memo||'';pend=(s.poster||'').startsWith('data:')?s.poster:null;F('sposter').value=pend?'':(s.poster||'');F('sf').value='';pv(s.poster);
 F('showD').showModal();
}
F('showOk').onclick=()=>{
 const n=F('sn').value.trim();if(!n){F('sn').focus();return;}
 const o={name:n,venue:F('sv').value.trim(),date:F('sd').value.trim(),pre:F('sp').value,gen:F('sg').value,memo:F('sm').value.trim(),poster:pend||F('sposter').value.trim(),at:Date.now()};
 if(editId)Object.assign(D.shows.find(x=>x.id===editId),o);else D.shows.unshift({id:uid(),...o});
 F('showD').close();mark();
};
F('linksOk').onclick=()=>{D.title=F('lti').value.trim()||D.title;D.tagline=F('ltg').value.trim();D.hero=F('lh').value;D.heroSub=F('lhs').value.trim();D.banner=F('lbn').value.trim();D.kakao=F('lk').value.trim();D.twitter=F('lx').value.trim();D.form=F('lf').value.trim();D.apply=F('lap').value.trim();D.notice=F('ln').value.trim();F('linksD').close();mark();};
F('popupOk').onclick=()=>{const o=D.popup||{v:1};D.popup={on:F('pon').checked,badge:F('pb').value.trim(),period:F('pp').value.trim(),title:F('pt').value.trim(),body:F('px').value.trim(),image:F('pi').value.trim(),btn:F('pbt').value.trim(),link:F('pl').value.trim(),v:(o.v||1)+1};F('popupD').close();mark();};
F('delOk').onclick=()=>{D.shows=D.shows.filter(x=>x.id!==delId);F('delD').close();mark();};

const inject=src=>(D.updated=new Date().toISOString(),src).replace(RE_BLOCK,(m,a,b)=>a+'\n'+JSON.stringify(D,null,1).replace(/</g,'\\u003c')+'\n'+b);
const fromB64=b=>new TextDecoder().decode(Uint8Array.from(atob(b.replace(/\n/g,'')),c=>c.charCodeAt(0)));
const toB64=s=>{let r='';new TextEncoder().encode(s).forEach(b=>r+=String.fromCharCode(b));return btoa(r);};

const why=c=>c===401?'키가 잘못됐거나 만료됐어요. 새 키를 발급해 다시 로그인해 주세요.':c===403?'키에 이 저장소의 Contents 쓰기 권한이 없어요. 키 권한을 확인해 주세요.':c===404?'저장소나 index.html을 찾지 못했어요. 아이디, 저장소 이름, 파일 위치(맨 위)를 확인해 주세요.':c===409||c===422?'다른 곳에서 먼저 저장된 것 같아요. 새로고침 후 다시 시도해 주세요.':'잠시 후 다시 시도해 주세요.';
async function save(){
 const c=cfg();if(!c)return;
 const api=`https://api.github.com/repos/${c.owner}/${c.repo}/contents/index.html`;
 const h={Authorization:'Bearer '+c.token,Accept:'application/vnd.github+json'};
 const btn=F('bar').querySelector('[data-act=save]');btn.disabled=true;btn.textContent='저장 중...';
 try{
  for(const s of D.shows){if((s.poster||'').startsWith('data:')){
   const path='posters/'+s.id+'-'+Date.now().toString(36)+'.jpg';
   const up=await fetch(`https://api.github.com/repos/${c.owner}/${c.repo}/contents/${path}`,{method:'PUT',headers:h,body:JSON.stringify({message:'포스터 추가',content:s.poster.split(',')[1]})});
   if(!up.ok)throw new Error('포스터 업로드 실패: '+why(up.status));
   s.poster=path;}}
  const r=await fetch(api,{headers:h});
  if(!r.ok)throw new Error(why(r.status));
  const f=await r.json();
  const p=await fetch(api,{method:'PUT',headers:h,body:JSON.stringify({message:'현황 업데이트',content:toB64(inject(fromB64(f.content))),sha:f.sha})});
  if(!p.ok)throw new Error(why(p.status));
  dirty=false;render();alert('저장했어요. 고객 화면에는 1~2분 안에 반영돼요.');
 }catch(e){alert(e.message);}
 btn.disabled=false;btn.textContent='깃허브에 저장';
}
async function download(){
 try{
  const t=await (await fetch(location.pathname+'?t='+Date.now(),{cache:'no-store'})).text();
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([inject(t)],{type:'text/html'}));a.download='index.html';a.click();
 }catch(e){alert('현재 페이지를 불러오지 못했어요. 웹 주소(https://)로 접속해서 다시 시도해 주세요.');}
}
F('q').oninput=e=>{q=e.target.value;list();};
F('refresh').onclick=async()=>{
 if(dirty&&!confirm('저장하지 않은 수정이 사라져요. 새로고침할까요?'))return;
 try{
  const t=await (await fetch(location.pathname+'?t='+Date.now(),{cache:'no-store'})).text();
  D=JSON.parse(t.match(RE_JSON)[1]);dirty=false;render();
 }catch(e){location.reload();}
};
const KST=new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit',weekday:'short',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
function tick(){const p={};KST.formatToParts(new Date()).forEach(x=>p[x.type]=x.value);F('clk').textContent=`${p.year}.${p.month}.${p.day}(${p.weekday}) ${p.hour}:${p.minute}:${p.second}`;}
setInterval(tick,1000);tick();setInterval(()=>list(),60000);
setInterval(async()=>{if(admin||document.hidden)return;
 try{const t=await(await fetch(location.pathname+'?t='+Date.now(),{cache:'no-store'})).text();
  const n=JSON.parse(t.match(RE_JSON)[1]);
  const nu=Date.parse(n.updated||'')||0,cu=Date.parse(D.updated||'')||0;
  if(nu>cu){D=n;render();}}catch(e){}},60000);
const PK='bbPop';
function popup(){
 const p=D.popup;if(admin||!p||!p.on||!p.title)return;
 try{const s=JSON.parse(localStorage.getItem(PK)||'null');if(s&&s.v===p.v&&Date.now()<s.until)return;}catch(e){}
 if(sessionStorage.getItem('bbPopClosed')===String(p.v))return;
 F('popB').textContent=p.badge||'EVENT';F('popP').textContent=p.period||'';F('popP').hidden=!p.period;
 F('popT').textContent=p.title;F('popX').textContent=p.body||'';F('popX').hidden=!p.body;
 const im=F('popI');if(safeImg(p.image)){im.style.backgroundImage='url("'+p.image+'")';im.classList.add('has');}else{im.style.backgroundImage='';im.classList.remove('has');}
 const l=F('popL'),href=safe(p.link)||safe(D.kakao);l.textContent=p.btn||'자세히 보기';l.hidden=!href;if(href)l.href=href;
 F('pop').hidden=false;F('popC').focus();
}
function closePop(){const p=D.popup;F('pop').hidden=true;
 try{if(F('pop24').checked)localStorage.setItem(PK,JSON.stringify({v:p.v,until:Date.now()+864e5}));else sessionStorage.setItem('bbPopClosed',String(p.v));}catch(e){}}
F('popC').onclick=closePop;
F('pop').addEventListener('click',e=>{if(e.target===F('pop'))closePop();});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!F('pop').hidden)closePop();});
function route(){
 admin=location.hash==='#admin';render();
 if(admin&&!cfg()&&!F('loginD').open)openLogin();
}
addEventListener('hashchange',route);
addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue='';}});
route();popup();

F('fltX').onclick=()=>{filter='all';q='';F('q').value='';render();};
