from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*_): pass
with ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory='site')) as server, sync_playwright() as pw:
 Thread(target=server.serve_forever,daemon=True).start()
 profile=pw.chromium.launch_persistent_context('',executable_path='/usr/bin/chromium')
 page=profile.new_page()
 page.goto('http://127.0.0.1:%d/'%server.server_port)
 page.wait_for_function('!!navigator.serviceWorker.controller',timeout=15000)
 client=profile.new_cdp_session(page)
 assert not client.send('Page.getInstallabilityErrors')['installabilityErrors']
 assert not client.send('Page.getAppManifest')['errors']
 client=profile.browser.new_browser_cdp_session()
 client.send('PWA.install',{'manifestId':page.url,'installUrlOrBundleUrl':page.url})
 print('Chromium PWA install passed',client.send('PWA.getOsAppState',{'manifestId':page.url}))
 client.send('PWA.uninstall',{'manifestId':page.url})
 profile.close()
 server.shutdown()
