from playwright.sync_api import sync_playwright
import os,threading,http.server,functools
class Handler(http.server.SimpleHTTPRequestHandler):
 def translate_path(self,path):
  return super().translate_path(path.removeprefix('/erg2024'))
 def log_message(self,*a): pass
url=os.environ.get('TEST_URL','http://127.0.0.1:7415/erg2024/')
with sync_playwright() as pw:
 for engine,device in [('chromium','Pixel 7'),('webkit','iPhone 13')]:
  server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory='site'))
  threading.Thread(target=server.serve_forever,daemon=True).start()
  url=f'http://127.0.0.1:{server.server_port}/erg2024/'
  browser=getattr(pw,engine).launch(**({'executable_path':'/usr/bin/chromium'} if engine=='chromium' else {}))
  ctx=browser.new_context(**pw.devices[device])
  p=ctx.new_page();p.set_default_timeout(10000)
  errors=[]
  p.on('pageerror',lambda error:errors.append(str(error)))
  p.on('console',lambda msg:print(msg.type,msg.text[:150]) if msg.type=='error' else None)
  p.on('response',lambda r:errors.append([r.status,r.url]) if r.status>=400 else None)
  p.goto(url);p.wait_for_selector('.fab');p.screenshot(path='/tmp/'+engine+'.png',full_page=True)
  def fit():
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),p.url
  fit()
  for names,u,g in [('氯气 Chlorine Cl₂','1017','124'),('无水氟化氢 HF','1052','125'),('硅烷 Silane SiH₄','2203','116'),('磷化氢 Phosphine PH₃','2199','119'),('三氟化氮 NF₃','2451','122'),('Chlorien','1017','124'),('UN1017','1017','124')]:
   for name in names.split():
    p.fill('#q',name);s=p.locator('.row').first.inner_text();assert u in s and g in s,(name,s);fit()
  p.fill('#q','HF')
  for uid in ('1052','1790','1786'): assert uid in p.inner_text('main'),uid
  p.fill('#q','Guide 124');assert '应变指南' in p.inner_text('main')
  p.fill('#q','1017')
  print(device,'search OK')
  p.locator('.row strong').first.click();p.click('#save');p.get_by_text('绿页数据',exact=True).first.click()
  p.wait_for_selector('table');fit()
  assert '60 m (200 ft)' in p.inner_text('main') and '9.6 (6.0)' in p.inner_text('main')
  def goto(s):
   p.goto(url+'#'+s);p.wait_for_timeout(180)
  goto('green/1');assert 'HCl' in p.inner_text('main')
  goto('green/2');assert 'UN/NA 1052 · 无水氟化氢' in p.inner_text('main')
  goto('saved');assert '1017' in p.inner_text('main')
  goto('guide/124');p.wait_for_selector('.body');assert '健康' in p.inner_text('main');fit()
  goto('guide/124/en');assert 'POTENTIAL HAZARDS' in p.inner_text('main')
  goto('guides');assert p.locator('.guide').count()==62
  goto('text/ammonia');p.wait_for_selector('mark')
  goto('text/急救');p.wait_for_selector('mark')
  for page,term in [(1,'指南'),(31,'氯气'),(152,'急救'),(180,'健康'),(292,'氯气'),(337,'氯化氢'),(343,'铁路罐车'),(371,'术语')]:
   goto('read/'+str(page));assert term in p.inner_text('main'),(page,p.inner_text('main')[:150]);fit()
  goto('yellow');p.click('#more');assert p.locator('.row').count()==80
  goto('blue');p.wait_for_selector('.row')
  p.wait_for_function("document.querySelector('#state').innerText.includes('就绪')")
  p.reload();p.wait_for_selector('.row');p.wait_for_function('!!navigator.serviceWorker.controller');server.shutdown();server.server_close();p.reload();p.wait_for_selector('.row')
  p.fill('#q','氯气');assert '1017' in p.locator('.row').first.inner_text()
  goto('pdf/292');p.wait_for_selector('#loading[hidden]',state='attached');fit()
  p.screenshot(path='/tmp/reader'+engine+'.png')
  print(device,'green, favorites, guides, full text, indexes, offline reload/search/pdf OK',errors)
  assert not errors
  browser.close()
