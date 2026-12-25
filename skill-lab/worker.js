let py, sql

async function ready({lang, base}) {
 if(lang==='sql'){
   importScripts(base+'sql-wasm.js')
   sql=await initSqlJs({locateFile:file=>base+file})
   return
 }
 importScripts(base+'pyodide.js')
 py=await loadPyodide({indexURL:base})
}

function pythonRun({id,src,tests,data}) {
 for(const k of ['A','B'])py.FS.writeFile('/home/pyodide/'+k+'.csv',data[k])
 py.globals.set('submission',src)
 py.globals.set('case_list',JSON.stringify(tests))
 py.globals.set('exercise_id',id)
 return JSON.parse(py.runPython(`
import io, json, traceback, contextlib, types, sys, unittest, os
class Buffer(io.StringIO):
    def write(self,s):
        return super().write(s[:max(0,3000-self.tell())])
def grade():
    out=Buffer()
    os.chdir('/home/pyodide')
    mod=types.ModuleType('exercise')
    mod.__file__='exercise.py'
    sys.modules['exercise']=mod
    env={'__name__':'checks','__file__':'/home/pyodide/check.py'}
    results=[]
    with contextlib.redirect_stdout(out),contextlib.redirect_stderr(out):
        try:
            exec(compile(submission,'exercise.py','exec'),mod.__dict__)
            for name in ['summarize','pool','top_score']:
                if not hasattr(mod,name): setattr(mod,name,None)
            exec(compile(CHECKCODE,'check.py','exec'),env)
            for name in json.loads(case_list):
                r=unittest.TestResult()
                env['Checks'](name).run(r)
                fail=r.failures+r.errors
                results.append('' if r.wasSuccessful() else fail[0][1][-850:])
        except BaseException:
            return json.dumps(dict(error=traceback.format_exc()[-900:],log=out.getvalue()))
    return json.dumps(dict(results=results,log=out.getvalue()))
grade()
`))
}
function sqlRun({src,data,expected}){
 const db=new sql.Database()
 try{
 db.run('CREATE TABLE weekly (week INTEGER,policy TEXT,n INTEGER,observed INTEGER,sales REAL,over REAL,under REAL,PRIMARY KEY(week,policy))')
 for(let row of data.rows)db.run('INSERT INTO weekly VALUES(?,?,?,?,?,?,?)',row)
 db.run('PRAGMA query_only=ON')
 const want=db.exec(expected)[0].values
 let statements=db.iterateStatements(src),first=statements.next()
 if(first.done)throw Error('쿼리를 입력하세요.')
 const st=first.value, cols=st.getColumnNames(), got=[]
 while(st.step()){
  got.push(st.get())
  if(got.length>500)throw Error('결과가 500행을 넘습니다. JOIN 조건과 집계를 확인하세요.')
 }
 if(!statements.next().done)throw Error('쿼리 한 개만 실행할 수 있습니다.')
 let err=''
 if(got.length!==want.length)err='반환된 행 수가 다릅니다. 기대 '+want.length+'행 · 실제 '+got.length+'행'
 else for(let i=0;i<want.length;i++){
  if(got[i].length!==want[i].length){err='반환 열 개수와 순서를 확인하세요.';break}
  if(!want[i].every((v,j)=>typeof v==='number'?typeof got[i][j]==='number'&&Math.abs(got[i][j]-v)<=0.000051:v===got[i][j])){err=(i+1)+'행 값이 다릅니다. 계산식과 정렬 순서를 확인하세요.';break}
 }
 return {results:[err],rows:[cols,...got.slice(0,30)],count:got.length}
 }finally{db.close()}
}
onmessage=async ({data:m})=>{
 try{
 if(m.init){await ready(m);if(py)py.globals.set('CHECKCODE',m.check);postMessage({ready:true})}
 else postMessage(py?pythonRun(m):sqlRun(m))
 }catch(e){postMessage({error:String(e).slice(-1200)})}
}
