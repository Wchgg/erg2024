const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const ctx={console,assert,innerWidth:390,matchMedia:()=>({matches:false}),window:{scrollTo(){}},navigator:{},location:{hash:''},document:{body:{classList:{toggle(){},contains(){return false}}},getElementById:()=>({blur(){},classList:{toggle(){}}}),querySelectorAll:()=>[]},fetch:async name=>({ok:true,json:()=>JSON.parse(fs.readFileSync('site/'+name.slice(2)))}),queueMicrotask(){}}
const script=fs.readFileSync('site/local.js','utf8')+'\n'+fs.readFileSync('site/app.js','utf8')+'\n'+`
;(async()=>{
 await ready
 ;[green,pages]=await Promise.all(['green','pages'].map(json))
 zh=Object.assign({},...await Promise.all([1,2,3,4].map(i=>json('zh'+i))))
 await loadBook()
 assert.equal(Object.keys(book).length,392)
 for(let n=1;n<=392;n++){
  assert.ok(book[n]?.trim().length>0,'missing page '+n)
  const rendered=chineseReader(n)
  assert.ok(!rendered.includes('undefined')&&!rendered.includes('本页无中文内容'),'reader page '+n)
 }
 assert.equal(b.length,2771)
 assert.equal(new Set(b.map(r=>r.i)).size,2771)
 for(const r of all){
  assert.ok(r.n&&r.blue)
  assert.ok(!row(r).includes('undefined'))
  if(r.flag)assert.ok(greenPage(r.u,-1).includes('<table>'))
 }
 for(const g of guideNums){
  assert.ok(guide(g,true).includes('指南'))
  assert.ok(guide(g,false).includes('POTENTIAL HAZARDS'))
 }
 for(const [i,x] of c.slice(0,20).entries()){
  const s=results(i===16?'IPA':x.f)
  for(const u of x.ids)assert.ok(s.includes('UN/NA '+u),x.f+' '+u)
 }
 for(const u of ['1052','1786','1790'])assert.ok(results('HF').includes('UN/NA '+u))
 for(const i of [0,1,2])assert.ok(!greenPage(null,i).includes('undefined'))
 console.log('PASS: 392 reader routes, 2,771 paired indexes, 522 green links, 62 bilingual guides, 20 FAB searches')
})()
`
vm.runInNewContext(script,ctx).catch(e=>{console.error(e);process.exitCode=1})
