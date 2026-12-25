const $=q=>document.querySelector(q),by=id=>document.getElementById(id)
const glyph={
 code:'M7 7l-5 5 5 5m10-10 5 5-5 5M14 4l-4 16',
 db:'M3 5a9 3 0 1 0 18 0 9 3 0 1 0-18 0M3 5v14a9 3 0 0 0 18 0V5M3 12a9 3 0 0 0 18 0',
 bar:'M4 3v17h17M9 15V9m5 6V5m5 10v-3',
 save:'M20 6 9 17l-5-5',file:'M14 2H5v20h14V7zM14 2v6h5M8 12h8m-8 4h5',
 clock:'M12 2a10 10 0 1 0 .01 0M12 6v6l4 2',
 list:'M9 5h12M9 12h12M9 19h12M3 5h.5M3 12h.5M3 19h.5',
 bulb:'M9 18c0-5-4-4-4-9a7 7 0 0 1 14 0c0 5-4 4-4 9zM10 22h4',
 copy:'M8 8h13v13H8zM4 15H3V3h12v1',
 reset:'M3 4v6h6M3 10a9 9 0 1 1 2 8',play:'M6 4l13 8-13 8z',
 check:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M7 12l3 3 7-7',
 idle:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0',
 fail:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9l6 6m0-6-6 6',
 left:'M19 12H5m6-6-6 6 6 6',right:'M5 12h14m-6-6 6 6-6 6',close:'M6 6l12 12M18 6 6 18',
 down:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',stop:'M5 5h14v14H5z',pause:'M8 5v14M16 5v14'
}
const icon=n=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+glyph[n]+'"/></svg>'
const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const write=(id,html)=>by(id).innerHTML=html
const heading=(title,ico='list')=>'<h3 class="row">'+icon(ico)+title+'</h3>'
const list=items=>'<ol>'+items.map(t=>'<li>'+t+'</li>').join('')+'</ol>'
const table=rows=>'<div class="table"><table>'+rows.map((row,i)=>'<tr>'+row.map(x=>i?'<td>'+esc(x)+'</td>':'<th>'+esc(x)+'</th>').join('')+'</tr>').join('')+'</table></div>'
const schema='<p class="small"><code>weekly</code> · 24주 × 4가지 정책, 총 96행</p>'+table([['열','의미'],['week, policy','주차, 물량 정책'],['n, observed','평가 건수, 관측 건수'],['sales','평가 대상 판매량'],['over, under','초과량, 부족량']])
const loss='<pre class="sample">손실 지수 = (초과량 + 2 × 부족량) / 판매량</pre>'
const tasks=[
 ['분류 지표 계산','CSV에서 분류 지표 계산하기','Fundus Vision',30,
 '안저 이미지 분류 모델의 성능을 비교합니다. 평가 결과 CSV를 읽어 클래스별 재현율과 전체 지표를 계산하세요.',
 ['<code>summarize(path)</code>에서 주어진 CSV 파일을 읽으세요. 첫 열은 클래스 이름입니다.','<code>accuracy</code>, <code>macro avg</code>, <code>weighted avg</code> 요약 행은 계산에서 제외하세요.','표본 수 합계, 클래스별 F1의 단순 평균, 클래스별 재현율 사전을 이 순서로 튜플에 담아 반환하세요.'],
 '입력 데이터',table([['class','recall','f1-score','support'],['Glaucoma','0.8177','0.7728','576'],['Healthy','0.8019','0.8354','535']])+'<p class="small">A.csv 일부 · 표시값은 소수점 네 자리로 반올림했습니다.</p>',
 'csv.DictReader로 읽으면 이름이 비어 있는 첫 번째 열의 키는 빈 문자열입니다. support에는 121.0처럼 소수점이 있습니다. 반환할 평균은 반올림하지 마세요.',
 'import csv\n\n\ndef summarize(path):\n    # CSV 파일을 읽고 지표를 계산하세요.\n    pass\n',
 ['실제 평가 파일 A · B','새로운 클래스와 표본 수'],['test_reports','test_new_classes'],
 '가중치와 오버샘플링 중 녹내장 재현율이 높은 쪽은 어디인가요? 정상 클래스에서도 같은가요?'],
 ['풀링 구현','풀링 연산 직접 구현하기','Fundus Vision',25,
 '이미지 특징을 압축하는 두 연산을 Python 리스트만 사용해 구현하세요.',
 ['<code>grid</code> 위에서 한 변이 <code>kernel</code>인 정사각형 창을 가로와 세로로 <code>stride</code>만큼 옮기세요.','<code>mode</code>가 <code>max</code>이면 최댓값, <code>avg</code>이면 산술평균을 구하세요.','입력을 벗어나는 창은 버리고 결과를 2차원 리스트로 반환하세요. 패딩은 없습니다.'],
 '입출력 예시','<pre class="sample">grid = [[1, 2, 3],\n        [8, 5, 4],\n        [7, 9, 6]]\n\npool(grid, 2, 1, "max")\n→ [[8, 5], [9, 9]]</pre>',
 '창의 시작 행은 0부터 높이에서 kernel을 뺀 값까지입니다. 가로 길이와 세로 길이가 다른 입력도 고려하세요.',
 'def pool(grid, kernel, stride, mode):\n    # 각 창에서 대표값을 계산하세요.\n    pass\n',
 ['최대 풀링 · 겹치는 창','평균 풀링 · 남는 열 제외'],['test_max','test_avg'],
 '모든 입력이 음수여도 올바르게 계산되나요? 5×5 입력에서 커널과 이동 간격이 모두 2일 때 출력 크기를 설명하세요.'],
 ['예측값 해석','최상위 클래스와 점수 찾기','Fundus Vision',10,
 '모델 출력에서 가장 높은 점수를 받은 클래스를 찾습니다. 분류 점수와 의학적 위험도를 구분해 보세요.',
 ['<code>scores</code>는 클래스명과 점수가 짝을 이룬 사전입니다. 최댓값은 하나입니다.','<code>top_score(scores)</code>에서 최고점 클래스명과 점수만 튜플로 반환하세요.','클래스 이름이나 입력 순서에 의존하지 마세요.'],
 '입출력 예시','<pre class="sample">{"Healthy": 0.95, "Glaucoma": 0.05}\n→ ("Healthy", 0.95)</pre>',
 'max 함수에서 key 인자에 어떤 기준을 전달해야 사전의 값으로 비교할 수 있을지 생각해 보세요.',
 'def top_score(scores):\n    # 클래스명과 해당 점수를 반환하세요.\n    pass\n',
 ['정상 및 녹내장 예측 사례'],['test_top'],
 '최고 확률이 0.7 이상이면 위험하다고 표시하는 방식에 이 예시가 왜 반례가 될까요?'],
 ['정책별 집계','정책별 전체 손실 계산하기','GROUP BY',10,
 '오렌지주스 판매 데이터로 어떤 물량 정책이 가장 유리한지 비교하세요.',
 ['정책별로 평가 건수, 초과량, 부족량, 판매량을 각각 합산하세요.','합산 결과를 아래 식에 대입합니다. 주별 비율을 평균하지 마세요.','정책명, 총 평가 건수, 손실 지수 순으로 반환하고 손실이 낮은 순으로 정렬하세요.'],
 '테이블 구조',loss+schema,'각 정책의 행을 GROUP BY로 묶고 SUM으로 각각의 합계를 구하세요.','-- 정책별 집계\nSELECT \nFROM weekly\n',['4개 정책의 집계와 순서'],[], '매주 같은 사례를 네 정책으로 평가했습니다. 모든 정책의 판매량을 더해도 될까요?'],
 ['주차별 비교','같은 주의 두 정책 비교하기','JOIN',15,
 '중앙값 방식이 평균 방식보다 손실이 낮았던 주차를 찾으세요.',
 ['<code>weekly</code>를 자기 자신과 JOIN해 같은 주차의 두 행을 연결하세요.','<code>median8</code>의 손실이 <code>mean8</code>보다 작은 경우만 남기세요.','주차 한 열만 오름차순으로 반환하세요.'],
 '테이블 구조',loss+schema,'각 테이블에 서로 다른 별칭을 부여하고, 주차가 같은 조건과 정책별 이름 조건을 구분하세요.','-- 같은 주차의 두 정책 비교\nSELECT \nFROM weekly AS a\n',['조건을 만족한 주차와 순서'],[],'부족 비용을 4배로 바꾸면 어느 주차에서 판단이 달라지나요?'],
 ['우수 정책 찾기','주차별 최저 손실 정책 찾기','윈도 함수',20,
 '24주 각각에 대해 손실 지수가 가장 낮은 정책을 하나씩 고르세요.',
 ['각 행의 손실 지수를 계산하세요.','윈도 함수로 주차별 순위를 매기고 동점이면 정책명 오름차순으로 첫 정책을 선택하세요.','주차, 정책명, 손실 지수 순으로 반환하고 주차 오름차순으로 정렬하세요.'],
 '테이블 구조',loss+schema,'CTE에서 ROW_NUMBER() OVER (PARTITION BY … ORDER BY …)로 순위를 계산하고 바깥 쿼리에서 1위 행을 고르세요.','-- 주차별 최저 손실 정책\nSELECT \nFROM weekly\n',['주차별 1위 정책 24행'],[],'주간 1위 횟수가 가장 많은 정책과 전체 손실이 가장 낮은 정책이 다를 수 있는 이유는 무엇인가요?']
].map(([tab, title, topic, minutes, intro, steps, heading, sample, hint, src, labels, tests, question])=>({tab, title, topic, minutes, intro, steps, heading, sample, hint, src, labels, tests, question}))
const key='skill-lab-v1'
let state
try{state=JSON.parse(localStorage.getItem(key))}catch{}
state??={id:0,work:tasks.map(t=>({src:t.src,time:0,tries:0,hint:false,passed:0,note:''}))}
let id=state.id,editor,worker,workerLang,timeout,job=null,running=false,start=0
const current=()=>state.work[id],task=()=>tasks[id],passed=i=>state.work[i].passed===tasks[i].labels.length
const timeStr=seconds=>Math.floor(seconds/60).toString().padStart(2,'0')+':'+Math.floor(seconds%60).toString().padStart(2,'0')
const elapsed=()=>current().time+(running?(Date.now()-start)/1000:0)
function save(){
 try{localStorage.setItem(key,JSON.stringify(state));write('save',icon('save')+'자동 저장됨')}
 catch{write('save','저장 불가 · 결과를 내려받으세요')}
}
function tick(){write('timer',icon(running?'pause':'clock')+timeStr(elapsed()));by('timer').title=running?'일시 정지':'타이머 시작';by('timer').setAttribute('aria-label',by('timer').title+' '+timeStr(elapsed()))}
function pause(){if(running){current().time=elapsed();running=false;save()}tick()}
function play(){if(!running){start=Date.now();running=true;tick()}}
by('timer').onclick=()=>running?pause():play()
setInterval(tick,500)
setInterval(()=>{if(running){current().time=elapsed();start=Date.now();save()}},5000)
addEventListener('pagehide',pause)
function navigation(){
 let n=state.work.filter((_,i)=>passed(i)).length
 write('progress','<span><b>'+n+'</b> / 6 완료</span><div class="rail">'+tasks.map((_,i)=>'<i class="'+(passed(i)?'on':'')+'"></i>').join('')+'</div>')
 by('py').classList.toggle('active',id<3);by('sql').classList.toggle('active',id>=3)
 let nav=$('nav');nav.replaceChildren()
 tasks.forEach((t,i)=>{
 if((i<3)!==(id<3))return
 let b=document.createElement('button');b.innerHTML='<span class="num">'+(passed(i)?icon('save'):'0'+(i%3+1))+'</span>'+t.tab+'<span class="small">'+t.minutes+'분</span>'
 b.className=(i===id?'active ':'')+(passed(i)?'done':'');b.setAttribute('aria-current',i===id?'step':'false')
 b.onclick=()=>go(i);nav.append(b)
 })
 by('prev').disabled=!id
 write('next',id===5?'진단 결과 보기'+icon('bar'):(id===2?'SQL 시작하기':'다음 문제')+icon('right'))
}
function results(){
 const t=task(),w=current(),r=w.result
 write('score',w.passed+' / '+t.labels.length+' 통과')
 let html=t.labels.map((label,i)=>{
 let error=r?.error||r?.results?.[i],c=!r?'idle':error?'fail':'pass'
 return '<div class="row result"><span class="row '+c+'">'+icon(c==='pass'?'check':c)+'</span>'+label+'<span class="'+c+'">'+(!r?'대기 중':error?'재확인':'통과')+'</span>'+(error&&(!r.error||i===0)?'<pre>'+esc(error)+'</pre>':'')+'</div>'
 }).join('')
 if(r?.log)html+='<pre class="sample">'+esc(r.log)+'</pre>'
 if(r?.rows)html+='<details open><summary>쿼리 결과 · '+r.count+'행</summary>'+table(r.rows)+'</details>'
 if(passed(id))html+='<p class="pass">모든 검사를 통과했습니다.</p>'
 write('output',html)
}
function hint(open){
 by('hintText').hidden=!open;by('hint').setAttribute('aria-expanded',open)
 write('hint',icon('bulb')+(open?'힌트 닫기':'힌트 보기')+'<span>'+(open?'−':'+')+'</span>')
 if(open){current().hint=true;play();save()}
}
function render(){
 navigation();tick()
 let t=task(),w=current()
 write('label',(id<3?'PYTHON':'SQL')+' &nbsp;/&nbsp; 0'+(id%3+1));write('topic',t.topic);$('h1').textContent=t.title
 write('brief','<p>'+t.intro+'</p>'+heading('요구 사항')+list(t.steps)+'<div class="row between">'+heading(t.heading,'db')+((id===0||id>=3)?'<button id="data" class="link" style="margin-top:14px">데이터 보기 '+icon('right')+'</button>':'')+'</div>'+t.sample)
 if(by('data'))by('data').onclick=showData
 by('hintText').textContent=t.hint
 hint(false)
 write('file',icon('file')+(id<3?['metrics.py','pooling.py','prediction.py'][id]:'query_'+(id-2)+'.sql'))
 editor?.destroy()
 editor=createEditor(by('edit'),w.src,id>=3,v=>{
   if(job)cancel()
   w.src=v;w.result=null;w.passed=0;play();save();navigation();results()
 },run)
 results();idle()
}
function go(i){if(i===id)return;cancel();pause();id=state.id=i;save();render();window.scrollTo(0,0)}
function idle(){write('run',icon('play')+'실행 및 채점');write('status','<span class="desktop">'+(id<3?'Python 3':'SQLite')+' &nbsp; · &nbsp; </span>Ctrl / ⌘ + Enter')}
function cancel(){
 clearTimeout(timeout)
 if(job){worker?.terminate();worker=null;job=null}
 idle()
}
function finish(r){
 clearTimeout(timeout);job=null;idle()
 const w=current()
 if(r.rows)r.rows=r.rows.map(row=>row.map(v=>typeof v==='string'?v.slice(0,500):v))
 w.result=r;w.passed=r.results?.filter(x=>!x).length||0
 if(passed(id))pause()
 save();navigation();results()
 if(innerWidth<781) $('.results').scrollIntoView({block:'nearest'})
}
function fail(msg){worker?.terminate();worker=null;finish({error:msg})}
function send(){
 write('status','검사 실행 중…')
 clearTimeout(timeout);timeout=setTimeout(()=>fail('실행 시간이 8초를 넘었습니다. 종료 조건을 확인하세요.'),8000)
 worker.postMessage(job)
}
async function run(){
 if(job){cancel();return}
 play();const w=current();w.tries++;save()
 job={id,src:w.src,tests:task().tests,data:dataset,expected:dataset.answers[id-3]}
 const lang=id<3?'py':'sql'
 write('run',icon('stop')+'실행 중지')
 if(worker&&workerLang===lang){send();return}
 worker?.terminate();worker=null;workerLang=lang
 write('status','첫 실행에 필요한 파일을 불러오는 중…')
 timeout=setTimeout(()=>fail('초기화 시간이 초과되었습니다. 최신 Chrome에서 다시 시도하세요.'),90000)
 const request = job
 try{
 const response = await fetch('./worker.js')
 if(!response.ok) throw Error('채점기를 불러올 수 없습니다.')
 const script = await response.text()
 if(job!==request) return
 // The blob worker inherits the page's same-origin network restrictions.
 const url=URL.createObjectURL(new Blob([script],{type:'text/javascript'}))
 const runtime=new Worker(url)
 URL.revokeObjectURL(url)
 worker=runtime
 runtime.onerror=e=>{if(worker===runtime)fail(e.message||'실행 환경을 시작하지 못했습니다.')}
 runtime.onmessage=({data:r})=>{
   if(worker!==runtime)return
   if(r.ready)send()
   else if(r.error)fail(r.error)
   else finish(r)
 }
 runtime.postMessage({init:true,lang,base:new URL('./vendor/', location.href).href,check:dataset.check})
 }catch(e){if(job===request)fail(String(e))}
}
function modal(title,html){
 by('dtitle').textContent=title;write('content',html);$('dialog').showModal()
}
function download(name,text){
 const url=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}))
 let a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)
}
function showData(){
 const csv=id===0?['A','B']:['weekly']
 modal('실습 데이터',csv.map(k=>{
 let rows=k==='weekly'?[['week','policy','n','observed','sales','over','under'],...dataset.rows]:dataset[k].trim().split(/\r?\n/).map(x=>x.split(','))
 return '<h3>'+k+'.csv'+(k==='A'?' · 클래스 가중치':k==='B'?' · 오버샘플링':'')+'</h3>'+table(rows)+'<button class="link" id="dl'+k+'">'+icon('down')+'CSV 다운로드</button>'
 }).join('')+'<p class="small">'+(id===0?'Fundus Vision · 내부 평가 결과. 첫 열의 헤더는 비어 있습니다.':'bayesm orangeJuice · 125~148주, 4가지 물량 정책')+'</p>')
 csv.forEach(k=>by('dl'+k).onclick=()=>download(k+'.csv',dataset[k]))
}
function report(){
 pause()
 const n=state.work.filter((_,i)=>passed(i)).length
 const txt='<div class="report">'+[['문제 완료',n+' / 6'],['힌트 없이 통과',state.work.filter((w,i)=>passed(i)&&!w.hint).length+'개'],['풀이 시간',timeStr(state.work.reduce((s,w)=>s+w.time,0))]].map(([k,v])=>'<div><span class="small">'+k+'</span><strong>'+v+'</strong></div>').join('')+'</div>'
 modal('진단 결과',txt+tasks.map((t,i)=>'<div class="row between summaryrow"><button class="link" data-id="'+i+'">'+(i<3?'PY':'SQL')+' '+(i%3+1)+' · '+t.tab+'</button><span class="'+(passed(i)?'pass':'small')+'">'+state.work[i].passed+'/'+t.labels.length+' 통과 · '+timeStr(state.work[i].time)+'</span></div>').join('')+'<h3>면접 연습</h3><p>'+task().question+'</p><p class="small">첫 시도에는 힌트 없이 풀어 보세요. 기록에는 문제별 코드, 시도 횟수, 시간, 힌트 사용 여부와 복습 질문이 포함됩니다.</p><button id="export" class="primary">'+icon('down')+'답안과 결과 저장 (.txt)</button>')
 document.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>{$('dialog').close();go(+b.dataset.id)})
 by('export').onclick=()=>download('skill-lab.txt',tasks.map((t,i)=>{let w=state.work[i];return [t.title,w.passed+'/'+t.labels.length+' 통과 · '+w.tries+'회 · '+timeStr(w.time)+' · 힌트 '+(w.hint?'사용':'미사용'),w.src,'복습 질문 — '+t.question].join('\n')}).join('\n\n'))
}
write('py',icon('code')+'Python · 비전');write('sql',icon('db')+'SQL')
write('resultTitle',icon('check')+'채점 결과');write('copy',icon('copy')+'복사');write('reset',icon('reset')+'초기화')
write('prev',icon('left')+'이전 문제');write('report',icon('bar')+'진단 결과');write('close',icon('close'))
by('close').onclick=()=>$('dialog').close()
by('py').onclick=()=>{if(id>=3)go(0)}
by('sql').onclick=()=>{if(id<3)go(3)}
by('prev').onclick=()=>go(id-1)
by('next').onclick=()=>id===5?report():go(id+1)
by('hint').onclick=()=>hint(by('hintText').hidden)
by('report').onclick=report;by('run').onclick=run
by('copy').onclick=async()=>{
 try{await navigator.clipboard.writeText(current().src);write('copy',icon('save')+'복사됨');setTimeout(()=>write('copy',icon('copy')+'복사'),1400)}
 catch{modal('코드를 선택해 복사하세요','<pre class="sample">'+esc(current().src)+'</pre>')}
}
by('reset').onclick=()=>{
 modal('현재 문제 초기화','<p>이 문제의 코드와 풀이 기록이 사라집니다. 다른 문제의 기록은 유지됩니다.</p><div class="row"><button id="no" class="outline">취소</button><button id="yes" class="primary">초기화</button></div>')
 by('no').onclick=()=>$('dialog').close()
 by('yes').onclick=()=>{cancel();pause();state.work[id]={src:task().src,time:0,tries:0,hint:false,passed:0};save();render();$('dialog').close()}
}
save();render()
