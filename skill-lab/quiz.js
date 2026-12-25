'use strict'
const $ = id => document.getElementById(id)
const paths = {
 book:'M12 6Q7 3 2 5V20Q7 18 12 21Q17 18 22 20V5Q17 3 12 6V21',
 code:'M7 7l-5 5 5 5m10-10 5 5-5 5M14 4l-4 16',
 chart:'M4 3v17h17M9 15V9m5 6V5m5 10v-3',
 sql:'M3 5a9 3 0 1 0 18 0 9 3 0 1 0-18 0M3 5v14a9 3 0 0 0 18 0V5M3 12a9 3 0 0 0 18 0',
 algo:'M9 2h6v5H9zM2 17h6v5H2zm14 0h6v5h-6zM12 7v5M5 17v-5h14v5',
 stats:'M2 19h20M3 16c5 0 5-12 9-12s4 12 9 12',
 ml:'M9 2h6v4h4v4h3v4h-3v4h-4v4H9v-4H5v-4H2v-4h3V6h4zM9 10h6v4H9z',
 dl:'M12 2 2 7l10 5 10-5ZM2 12l10 5 10-5M2 17l10 5 10-5',
 torch:'M13 2c2 7-5 8-3 12-2 0-4-2-4-4-6 10 8 16 13 9 4-6-1-13-6-17Z',
 vision:'M2 12Q12-3 22 12 12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
 rag:'M3 4h18v13H9l-6 5V4ZM7 9h10M7 13h6',
 api:'M3 4h18v6H3zM3 14h18v6H3zM7 7h1M7 17h1',
 docker:'M12 2 3 7v10l9 5 9-5V7L12 2ZM3 7l9 5 9-5m-9 5v10',
 git:'M6 3v13m0 0a3 3 0 1 0 .1 0M18 3a3 3 0 1 0 .1 0M18 9c0 7-9 3-10 8',
 paper:'M14 2H5v20h14V7zM14 2v6h5M8 12h8m-8 4h5',
 check:'m4 12 5 5L20 6',close:'M6 6l12 12M18 6 6 18',
 back:'m15 6-6 6 6 6',next:'M4 12h16m-6-6 6 6-6 6',
 save:'m5 12 4 4 10-10M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0',
 download:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5'
}
function icon(name) {
 return '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[name==='python'?'code':name]+'"/></svg>'
}
document.querySelectorAll('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon)))
const bank = new Map(topics.map(([id,name,questions])=>[id,{id,name,questions}]))
const key='skill-lab-concept-v1'
const groups={python:'프로그래밍 기초',stats:'데이터와 AI',api:'개발 환경과 도구',paper:'연구 역량'}
const pad=n=>String(n).padStart(2,'0')
const text=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
let progress={}
try { progress=JSON.parse(localStorage.getItem(key))||{} } catch {}
let topic,part,round,chosen=null
const modal=document.querySelector('dialog')
const done=r=>r.answers.filter(v=>v!==null).length
const correct=r=>r.answers.filter(v=>v===0).length
const kind=v=>v===null?'empty':v===0?'right':v===-1?'unknown':'wrong'
const label=v=>v===null?'미응답':v===0?'정답':v===-1?'모르겠어요':'오답'
const missed=r=>r.ids.filter((id,i)=>r.answers[i]!==0)
function shuffle(){
 const values=[0,1,2,3]
 for(let i=3;i>0;i--){
  const j=Math.floor(Math.random()*(i+1))
  ;[values[i],values[j]]=[values[j],values[i]]
 }
 return values
}
function newRound(ids){
 return {ids,answers:ids.map(()=>null),order:ids.map(shuffle),at:0}
}
function newPart(t){
 return {first:newRound(t.questions.map((q,i)=>i)),retry:null,reviewing:false}
}
function save(){
 try{
  localStorage.setItem(key, JSON.stringify(progress))
  localStorage.setItem(key+'-last',topic.id)
  $('saved').innerHTML=icon('save')+'이 브라우저에 자동 저장됩니다'
 }catch{
  $('saved').textContent='자동 저장을 사용할 수 없습니다. 진단 결과를 내려받으세요.'
 }
}
function route(){
 let id=location.hash.slice(1)
 if(!bank.has(id)){
  try{id=localStorage.getItem(key+'-last')}catch{}
 }
 topic=bank.get(id)||bank.get('python')
 part=progress[topic.id]??=newPart(topic)
 round=part.reviewing && part.retry?part.retry:part.first
 render()
}
function switchTo(id){
 if(modal.open)modal.close()
 if(location.hash==='#'+id)route()
 else location.hash=id
}
function menu(){
 let html='',options='',total=0
 for(const t of bank.values()){
  const r=progress[t.id]?.first
  const n=r?done(r):0
  total+=n
  if(groups[t.id])html+='<div class="group">'+groups[t.id]+'</div>'
  html+='<button class="part" data-id="'+t.id+'" '+(topic===t?'aria-current="true"':'')+'>'+icon(t.id)+t.name+'<span class="counter">'+(n===10?icon('save'):n+'/10')+'</span></button>'
  options+='<option value="'+t.id+'">'+t.name+' · '+n+'/10</option>'
 }
 $('total').textContent=total+' / 130 응답'
 $('topics').innerHTML=html
 $('choose').innerHTML=options
 $('choose').value=topic.id
 $('subtitle').textContent='PART '+pad(topics.findIndex(x=>x[0]===topic.id)+1)+(part.reviewing?'   /   REVIEW':'')
 $('title').textContent=topic.name
 $('meta').textContent=(part.reviewing?'다시 풀기':'개념 진단')+'　·　4지선다　·　'+round.ids.length+'문항'
}
function stats(r){
 const unknown=r.answers.filter(x=>x===-1).length
 return '<div class="stats">'+[['정답',correct(r)],['오답',done(r)-correct(r)-unknown],['모르겠어요',unknown]].map(([k,v])=>'<div>'+k+'<strong>'+v+'개</strong></div>').join('')+'</div>'
}
function overview(){
 const r=round
 const n=missed(r).length
 $('card').innerHTML='<h2 class="resultTitle" tabindex="-1">'+(part.reviewing?'복습':'파트 진단')+' 완료 · '+correct(r)+' / '+r.ids.length+' 정답</h2>'+
 (part.reviewing?'<p>처음 받은 점수는 '+correct(part.first)+' / 10으로 유지됩니다.</p>':'')+stats(r)+
 '<div class="links">'+(n?'<button id="retry" class="primary">틀리거나 모르는 '+n+'문항 복습</button>':'')+
 (part.reviewing?'<button id="original" class="outline">첫 결과 보기</button>':'<button id="restart" class="outline">파트 다시 시작</button>')+
 '<button id="move" class="outline">다른 파트 선택</button></div>'+
 '<h3 class="reviewTitle">문항별 해설</h3>'+r.ids.map((q,i)=>'<button class="review" data-pos="'+i+'"><span class="'+kind(r.answers[i])+'">'+pad(q+1)+' · '+label(r.answers[i])+'</span>'+text(topic.questions[q][0])+icon('next')+'</button>').join('')
 if($('retry'))$('retry').onclick=()=>{
  round=part.retry=newRound(missed(r));part.reviewing=true;render()
 }
 if($('original'))$('original').onclick=()=>{part.reviewing=false;round=part.first;round.at=10;render()}
 if($('restart'))$('restart').onclick=restart
 $('move').onclick=report
}
function question(){
 const r=round,i=r.at,n=r.ids.length,q=topic.questions[r.ids[i]]
 const answer=r.answers[i],locked=answer!==null
 const steps=r.answers.map((v,j)=>'<button data-pos="'+j+'" class="'+kind(v)+'" aria-label="'+(j+1)+'번 '+label(v)+'" '+(i===j?'aria-current="step"':'')+(v===null&&j>done(r)?' disabled':'')+'></button>').join('')
 const choices=r.order[i].map((v,j)=>{
  const style=locked?(v===0?'correct':v===answer?'incorrect':''):''
  return '<button class="option '+style+'" data-choice="'+v+'" '+(locked?'disabled':'aria-pressed="false"')+'><span class="letter">'+'ABCD'[j]+'</span><span>'+text(q[v+1])+'</span>'+(style?icon(v===0?'check':'close'):'')+'</button>'
 }).join('')
 const explanation=locked?'<div class="feedback" role="status"><b class="'+kind(answer)+'">'+(answer===0?'정답입니다':answer===-1?'핵심 개념':'다시 확인해 보세요')+' · 정답 '+'ABCD'[r.order[i].indexOf(0)]+'</b>'+text(q[5])+'</div>':''
 const complete=done(r)===n
 $('card').innerHTML='<div class="spread"><div class="qn">문제 '+pad(i+1)+' <span>/ '+pad(n)+'</span></div><div class="steps">'+steps+'</div></div>'+
 '<h2 class="question" tabindex="-1">'+text(q[0])+'</h2><div class="answers" role="group" aria-label="보기">'+choices+'</div>'+explanation+
 '<div class="actions"><button class="quiet" id="previous" '+(!i?'disabled':'')+'>'+icon('back')+'이전</button>'+
 (!locked?'<button class="quiet" id="unsure">모르겠어요</button><button class="primary" id="confirm" disabled>정답 확인</button>':
 (complete&&i<n-1?'<button class="quiet" id="summary">결과 보기</button>':'')+'<button class="primary" id="next">'+(i===n-1?'결과 보기':'다음 문제')+icon('next')+'</button>')+'</div>'
 $('previous').onclick=()=>move(i-1)
 if(locked){
  $('next').onclick=()=>move(i+1)
  if($('summary'))$('summary').onclick=()=>move(n)
 }else{
  $('unsure').onclick=()=>answerWith(-1)
  $('confirm').onclick=()=>answerWith(chosen)
 }
}
function move(i){
 if(i<0||i>done(round))return
 round.at=i
 render()
}
function answerWith(value){
 if(value===null||round.answers[round.at]!==null)return
 round.answers[round.at]=value
 save();menu();question()
 $('next').focus({preventScroll:true})
 if($('next').getBoundingClientRect().bottom>innerHeight)$('next').scrollIntoView({block:'end'})
}
function render(){
 chosen=null
 save();menu()
 if(round.at===round.ids.length)overview()
 else question()
 window.scrollTo(0,0)
 $('card').querySelector('h2').focus({preventScroll:true})
}
$('card').addEventListener('click',e=>{
 const btn=e.target.closest('button')
 if(!btn||btn.disabled)return
 if(btn.hasAttribute('data-pos'))move(+btn.dataset.pos)
 if(btn.hasAttribute('data-choice')){
  chosen=+btn.dataset.choice
  for(const b of document.querySelectorAll('.option')){
   b.classList.toggle('selected',b===btn)
   b.setAttribute('aria-pressed',String(b===btn))
  }
  $('confirm').disabled=false
 }
})
function report(){
 const rounds=Object.values(progress).map(p=>p.first)
 const sum=fn=>rounds.reduce((n,r)=>n+fn(r),0)
 const finished=rounds.filter(r=>done(r)===10).length
 $('modalTitle').textContent='진단 결과'
 $('body').innerHTML='<p>완료 '+finished+' / 13파트　·　응답 '+sum(done)+' / 130문항　·　정답 '+sum(correct)+'개</p>'+
 [...bank.values()].map(t=>{
  const p=progress[t.id],r=p?.first,n=r?done(r):0
  return '<button class="line" data-topic="'+t.id+'">'+t.name+'<span>'+(n===10?'정답 '+correct(r)+'/10':n?n+'/10 응답':'시작 전')+(p?.reviewing?' · 복습':'')+'</span></button>'
 }).join('')+'<p>첫 풀이 기준입니다. 파트를 누르면 이어서 풀 수 있습니다.</p><button class="primary" id="export">'+icon('download')+'결과 저장 (.txt)</button>'
 $('export').onclick=download
 modal.showModal()
}
function download(){
 const lines=['Skill Lab · 개념 진단',new Date().toLocaleString('ko-KR')]
 for(const t of bank.values()){
  lines.push('',t.name)
  const p=progress[t.id]
  if(!p){lines.push('시작 전');continue}
  for(const r of [p.first,p.retry]){
   if(!r)continue
   lines.push((r===p.first?'첫 풀이':'최근 복습')+' · 응답 '+done(r)+'/'+r.ids.length+' · 정답 '+correct(r))
   r.ids.forEach((id,i)=>{
    const q=t.questions[id],v=r.answers[i]
    lines.push((id+1)+'. '+q[0],label(v)+(v>=0&&v!==null?' · 선택한 답 '+q[v+1]:''))
    if(v!==null)lines.push('정답 · '+q[1],q[5])
   })
  }
 }
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob(['\ufeff'+lines.join('\n')],{type:'text/plain;charset=utf-8'}))
 a.download='skill-lab-concepts.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)
}
function restart(){
 $('modalTitle').textContent=topic.name+' 다시 시작'
 $('body').innerHTML='<p>이 파트의 첫 풀이와 복습 기록이 지워집니다. 다른 파트와 코딩 실습 기록은 유지됩니다.</p><div class="links"><button class="outline" id="cancel">취소</button><button class="primary" id="clear">기록 지우고 시작</button></div>'
 $('cancel').onclick=()=>modal.close()
 $('clear').onclick=()=>{modal.close();part=progress[topic.id]=newPart(topic);round=part.first;render()}
 modal.showModal()
}
$('topics').onclick=e=>{const b=e.target.closest('[data-id]');if(b)switchTo(b.dataset.id)}
$('choose').onchange=e=>switchTo(e.target.value)
$('report').onclick=report
$('body').onclick=e=>{const b=e.target.closest('[data-topic]');if(b)switchTo(b.dataset.topic)}
$('close').onclick=()=>modal.close()
window.addEventListener('hashchange',route)
route()
