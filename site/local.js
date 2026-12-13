'use strict'
// Conditions are drawn from the English ERG shipping entry, separately from the lookup term.
const qualifiers=[
 [/\banhydrous\b/i,'无水'],[/\bcompressed\b/i,'压缩'],[/\brefrigerated liquid\b/i,'冷冻液体'],
 [/\badsorbed\b/i,'吸附'],[/\babsorbed\b/i,'吸收'],[/\baqueous solution\b/i,'水溶液'],
 [/\bmixtures?\b/i,'混合物'],[/\bwetted\b/i,'湿润'],[/\bsolid\b/i,'固体'],[/\bliquefied\b/i,'液化'],
 [/, liquid\b/i,'液体'],[/\bstabilized as necessary\b/i,'按需稳定'],[/\bstabilized\b(?! as necessary)/i,'稳定的'],
 [/\bother than red fuming\b/i,'红发烟型除外'],[/\bwith nitrogen\b/i,'含氮气'],
 [/when spilled in water/i,'仅限泄漏入水'],[/when spilled on land/i,'仅限泄漏在陆地'],
 [/with or without sul(?:f|ph)ur trioxide/i,'含或不含三氧化硫']]
const comp={'not more than':'≤','more than':'>','not less than':'≥','less than':'<','approximately':'约','at least':'≥'}
const substance={'water':'水','water of crystallization':'结晶水','acid':'酸','ammonia':'氨','nitric acid':'硝酸','hydrogen peroxide':'过氧化氢','peroxyacetic acid':'过氧乙酸','available chlorine':'有效氯','hydrogen cyanide':'氰化氢','ethylamine':'乙胺','ethylene oxide':'环氧乙烷','free sulfuric acid':'游离硫酸','free sulphuric acid':'游离硫酸','free acid':'游离酸','hydrazine':'肼','ethanol':'乙醇','magnesium':'镁','alcohol':'醇','oil':'油','moisture':'水分','ethylene':'乙烯','acetylene':'乙炔','propylene':'丙烯','sodium hydroxide':'氢氧化钠','sodium borohydride':'硼氢化钠','combustible substances':'可燃物','calcium carbide':'碳化钙','tetramethylammonium hydroxide':'氢氧化四甲铵'}
function condition(name){
 const fields=qualifiers.filter(([re])=>re.test(name)).map(x=>x[1])
 const zones=Array.from(name.matchAll(/Inhalation Hazard Zone ([A-D])/g),x=>x[1])
 if(zones.length)fields.unshift('吸入危害区 '+[...new Set(zones)].join('、'))
 for(const m of name.toLowerCase().matchAll(/(not more than|not less than|more than|less than|approximately|at least) ([\d.]+%)(?: ([a-z ]+?))?(?= but | and |,| \(|$)/g)){
 fields.push((substance[m[3]]||'')+comp[m[1]]+m[2])
 }
 return [...new Set(fields)].join(' · ')
}
const unnumbered=['硝酸铵与燃料油混合物','爆破剂，未另作规定的','爆炸品，第 1.1、1.2、1.3 或 1.5 项','爆炸品，第 1.4 或 1.6 项']
function zhName(id,i){
 if(id==='——')return unnumbered[i]+'（译名待核）'
 return [...new Set((lookup.get(id)||[]).map(x=>x.zh))].join(' / ')||'中文名称待核实'
}
const vessels={'Rail tank car':'铁路罐车','Highway tank truck or trailer':'公路罐车或罐式挂车','Agricultural nurse tank':'农业用供料罐','Multiple small cylinders':'多个小型气瓶','Multiple ton cylinders':'多个吨级气瓶','Multiple small cylinders or single ton cylinder':'多个小型气瓶或单个吨级气瓶'}
const largeNames={'1005':'无水氨','1017':'氯气','1040':'环氧乙烷／含氮气的环氧乙烷','1050':'无水氯化氢（UN1050）／冷冻液态氯化氢（UN2186）','1052':'无水氟化氢','1079':'二氧化硫'}
const gases={'HCl':'氯化氢','HBr':'溴化氢','HCN':'氰化氢','HF':'氟化氢','HI':'碘化氢','NH3':'氨','H2S':'硫化氢','SO2':'二氧化硫','Br2':'溴','Cl2':'氯气','PH3':'磷化氢','NO2':'二氧化氮'}
function greenLabel(i,u,g,name){
 const id=i===2?u.slice(2,6):u.split(' ')[0]
 const en=i===2?u+' '+g:name
 const label=i===2?largeNames[id]+' · '+vessels[g]:zhName(id)+'　'+condition(name)
 return '<h3>UN/NA '+id+' · '+esc(label)+'</h3><details><summary>核对英文运输名称与条件</summary>'+esc(en)+'</details>'
}
function guideName(g){return zh[gp(g)].split('\n')[0].replace('指南 '+g,'').trim()}
let book
async function loadBook(){
 if(!book){
 const documents=await Promise.all(['front','intro','appendix','glossary','supplement'].map(json))
 const data=Object.assign({},zh,...documents)
 for(let i=1;i<=392;i++){
 if(data[i])continue
 if(i>=31&&i<=89||i>=91&&i<=149){
 const blue=i>90
 data[i]=(blue?'蓝页 · 名称索引':'黄页 · 编号索引')+'\n'+(blue?b:all).filter(r=>(blue?r.blue:r.n)===i).map(r=>r.u+' '+zhName(r.u,r.i)+' '+condition(r.name)+' 指南 '+r.g+(r.flag?' 绿页':'')).join('\n')
 }else if(i>=292&&i<=345){
 data[i]='绿页 · 防护数据\n'+green.flatMap((rows,t)=>rows.filter(r=>r[0]===i).map(([,u,g,name,...d])=>(t===2?largeNames[u.slice(2,6)]+' '+vessels[g]:zhName(u.split(' ')[0])+' '+condition(name))+' '+u+' '+d.join(' '))).join('\n')
 }
 }
 book=data
 }
}
function chineseReader(n){
 const original=readerView(n).split('<div class="pdf">')[0].replaceAll('#pdf/','#read/').replace('原版阅读','中文阅读')
 let html=original+'<div class="tabs"><a href="#pdf/'+n+'">查看英文原页 ↗</a></div>'+warning('中文辅助阅读，未经独立专业审校。图示、运输名称与应变条件须对照英文原页。')
 if(n>=31&&n<=88||n>=91&&n<=149)return html+title(n>90?'蓝页 · 名称索引':'黄页 · 编号索引')+(n>90?b:all).filter(r=>(n>90?r.blue:r.n)===n).map(row).join('')
 if(n>=292&&n<=335||n>=337&&n<=341||n>=343&&n<=345)return html+greenPage(null,n<336?0:n<342?1:2,n)
 const [heading,...rest]=(book[n]||'本页无中文内容').split('\n')
 if(n===5)return html+'<section class="panel"><h2>中文目录</h2><p>右侧为原书印刷页码。点击标题跳至对应中文页。</p>'+rest.slice(1).map(line=>{
  const m=line.match(/　(\d+|封面内页)$/)
  if(!m)return esc(line)
  const page=m[1]==='封面内页'?2:Number(m[1])+2
  return '<a class="toc" href="#read/'+page+'"><span>'+esc(line.slice(0,m.index))+'</span><b>'+m[1]+'</b></a>'
 }).join('')+'</section>'
 return html+'<div class="panel"><h2>'+esc(heading)+'</h2><div class="body">'+esc(rest.join('\n'))+'</div></div>'
}
