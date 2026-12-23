# index.html を組み立てる: python build.py ../../index.html （最初の1回だけ pip install fonttools brotli）
import re,html,json,time,sys,subprocess,base64,os,tempfile,glob
rd=lambda p:open(p,encoding='utf-8').read()
b64=lambda p:base64.b64encode(open(p,'rb').read()).decode()
page=rd('head.html')+'\n<script id="logic">\n'+rd('logic.js')+'</script>\n\n<script>\n"use strict";\n/*IMG*/\n/*HELP*/\n'+rd('ui.js')+'</script>\n</body>\n</html>\n'
# 説明書。遊び方.md の「## 項目」ごとに切り替えて見せる。使える書き方は「- 」と **太字** だけ
help=[]
for l in rd('../../遊び方.md').split('\n'):
    if l.startswith('## '):help.append([l[3:],''])
    elif l.startswith('- '):help[-1][1]+='<li>'+re.sub(r'\*\*(.+?)\*\*',r'<b>\1</b>',html.escape(l[2:]))+'</li>'
    elif l and help:sys.exit('遊び方.md に使えない書き方がある: '+l)
page=page.replace('/*HELP*/','const HELP='+json.dumps(help,ensure_ascii=False)+';')
F='../font/';d=tempfile.mkdtemp();t=os.path.join(d,'t.txt');w=os.path.join(d,'zen.woff2')
open(t,'w',encoding='utf-8').write(page+''.join(map(chr,range(32,127))))
subprocess.run([sys.executable,'-m','fontTools.subset',F+'ZenAntique-Regular.ttf','--text-file='+t,'--flavor=woff2','--layout-features=','--no-hinting','--name-IDs=*','--output-file='+w],check=True)
page=page.replace('/*FONT*/','@font-face{font-family:Zen;src:url(data:font/woff2;base64,'+b64(w)+') format("woff2")}')
img=',\n'.join(f"'{os.path.basename(p)[:-5]}':'{b64(p)}'" for p in sorted(glob.glob('img/*.webp')))
ver=rd('../../app/version.txt').strip()+time.strftime('（%Y年%m月%d日）')   # 設定の画面に出す。更新されたか見分けるため
page=page.replace('/*IMG*/',f"const VERSION='{ver}';\n"+'// 絵。元の絵と加工の内容は bake.mjs\nconst IMG={\n'+img+'};')
open(sys.argv[1],'w',encoding='utf-8',newline='\n').write(page)
