// Chrome を一時プロファイルで起動し、操作と撮影をする
import {spawn} from 'child_process';import fs from 'fs';import path from 'path';import {pathToFileURL} from 'url';
const [,,page,out]=process.argv,prof=path.join(out,'prof'+Date.now());fs.mkdirSync(prof,{recursive:true});
const ch=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--remote-debugging-port=9333','--user-data-dir='+prof,'--no-first-run','--hide-scrollbars','about:blank'],{stdio:'ignore'});
const wait=ms=>new Promise(r=>setTimeout(r,ms));let t;
for(let i=0;i<40&&!t;i++){await wait(250);try{t=(await (await fetch('http://127.0.0.1:9333/json')).json()).find(x=>x.type==='page')}catch{}}
const ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
let id=0;const pend={},errs=[];
ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id)pend[d.id]?.(d);
 if(d.method==='Runtime.exceptionThrown')errs.push(d.params.exceptionDetails.exception?.description||d.params.exceptionDetails.text);
 if(d.method==='Page.javascriptDialogOpening'){console.log('dialog:',d.params.message.split('\n')[0]);cmd('Page.handleJavaScriptDialog',{accept:true})}};
const cmd=(method,params={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method,params}))});
const ev=async e=>{const r=await cmd('Runtime.evaluate',{expression:e,returnByValue:true});if(r.result.exceptionDetails)console.log('EVAL ERR',e,r.result.exceptionDetails.exception?.description);return r.result.result?.value};
const size=(w,h)=>cmd('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:false});
const shot=async(n,full)=>{const r=await cmd('Page.captureScreenshot',{format:'png',captureBeyondViewport:!!full});fs.writeFileSync(path.join(out,n+'.png'),Buffer.from(r.result.data,'base64'))};
const over=()=>ev(`document.documentElement.scrollWidth+'/'+innerWidth+' h'+document.documentElement.scrollHeight`);
await cmd('Page.enable');await cmd('Runtime.enable');
try{
 await size(560,800);await cmd('Page.navigate',{url:pathToFileURL(page).href});await wait(1200);
 await shot('u0');
 await ev(`Object.assign(S.items,{stone:2,pick:2,gear:5,core:6,flame:40,heart:3,fruit:2,seed:2,scroll:1});S.ore=5e7;S.eggs=59;S.loops=5;dirty();for(let i=0;i<6;i++){S.site=i;dig(300000*(6-i))}for(let i=0;i<6;i++){const b=stashOf(i).sort((x,y)=>worth(y)-worth(x))[0];if(b)wear(b)}gain(DIG_LR,1,0);gain(BOSS_LR+6,1,0);S.ore=9e9;S.eggs=500;for(let i=0;i<6;i++)for(let k=0;k<10-i;k++)S.beat[i+'-'+k]=1;S.loop=2;S.site=2;S.best=257;for(let i=0;i<12;i++)buy(Object.keys(SHOP)[i%6]);S.aim='A';dirty();for(let i=0;i<5;i++)rerollTo(i,'A');rerollTo(0,'S');render()`);
 const tab=async(i,n)=>{await ev(`$('tabs').children[${i}].click()`);await wait(200);await shot(n)};
 const scene=async(loop,f)=>{await ev(`S.diving=true;S.rest=0;S.run={loop:${loop},f:${f},hp:stats().hp*.7,ore:3e5,eggs:3,foes:makeFoes(${loop},${f})};S.rt=-900;render()`)};
 await scene(2,30);await ev(`{const g=dig(1);g.SSR=1;g.show={i:DIG_LR+4,lv:1,up:true,first:true,kept:true};g.SSR=0;g.LR=1;showFind(g)}`);await tab(0,'u1');await tab(1,'u2');
 await ev(`$('gs0').click();$('gearSeg').children[1].click()`);await shot('u2a');await ev(`$('stow').click()`);await ev(`rerollTo(0,'A');render();$('stow').click();rerollTo(0,'B');render();$('stash').children[1].click()`);await shot('u2b');console.log('捨てるボタン',await ev(`$('scrap').textContent+' はみ出し '+($('stashBtns').offsetHeight>40)`));await ev(`{const k=stashSel;$('stash').children[0].click();window.keepSel=k}`);await shot('u2n');console.log('今の装備も同じ形で出る',await ev(`stashSel===null&&$('gName').textContent.endsWith(gearName(0,S.gear[0]))&&$('wear').disabled&&$('scrap').disabled`));await ev(`stashSel=window.keepSel;render()`);
 console.log('倉庫',await ev(`{const a=JSON.stringify(stashSel.g);$('wear').click();const ok=JSON.stringify(S.gear[0])===a;$('scrap').click();ok+' 残り'+stashOf(0).length}`));await ev(`$('gearSeg').children[2].click()`);await shot('u2c');console.log('装備を開き直すと振り直し',await ev(`$('tabs').children[1].click();!$('rollBtns').hidden`));
 await ev(`$('tabs').children[2].click()`);await wait(100);await ev(`$('hatchAll').click();S.pets.forEach((p,i)=>{p.r=i%17===3?4:i%11===2?3:i%7===1?2:i%4===0?1:0});dirty()`);await tab(2,'u3');
 await ev(`toast.until=0;$('digMini').click()`);await shot('u3g');console.log('帯の掘る',await ev(`$('got').hidden+' '+$('got').textContent`),'/ 掘る画面では隠れる',await ev(`$('tabs').children[0].click();$('digMini').hidden+' '+$('got').hidden`));
 await ev(`$('tabs').children[2].click();{const g=dig(1);g.R=3;g.show={i:4,kept:true};showGot(g);render()}`);await shot('u3r');
 await ev(`$('tabs').children[1].click();{const o=S.ore;S.ore=30;render();window.o=o}`);await shot('u2p');await ev(`S.ore=window.o;render()`);
 await ev('S.bonus=24;S.bonusX=15;toast.until=0');await tab(0,'u1b');await tab(3,'u4b');await ev('S.bonus=0;toast.until=0');await tab(3,'u4');for(const [n,l,f] of [['f1',0,3],['f2',1,15],['f3',3,45],['f4',5,100],['f5',6,10]]){await scene(l,f);if(n==='f4')await ev(`S.bonus=20;S.bonusX=25;$('digMini').click()`);await shot(n);await ev('S.bonus=0')}await ev(`S.run=null;S.rest=99;render()`);await shot('f0');await size(560,480);await wait(200);await scene(3,45);await shot('f_low');await size(560,800);await wait(200);await tab(4,'u5');await tab(5,'u6');await ev(`$('dexSeg').children[1].click()`);await shot('u7');await ev(`$('dexSeg').children[2].click()`);await shot('u8');await ev(`$('dexSeg').children[3].click()`);await wait(100);await shot('u8b');await tab(6,'u9');await ev(`$('helpBtn').click()`);console.log('遊び方',await ev(`HELP.map(([n],i)=>{showHelp(i);const b=$('helpB');return n+' '+b.scrollHeight+'/'+b.clientHeight}).join(' | ')+' 幅'+$('help').scrollWidth+'/'+$('help').clientWidth`));for(const i of [0,2,4]){await ev(`$('helpSeg').children[${i}].click()`);await shot('h'+i)}await size(560,480);await wait(150);await shot('h_low');await size(560,800);await wait(200);await ev(`$('helpClose').click()`);console.log('遊び方を閉じた',await ev(`!$('help').open`));
 console.log('溢れ',await ev(`TABS.map(([k],i)=>{$('tabs').children[i].click();const m=document.querySelector('main');if(k==='gear')$('gearSeg').children[1].click();return k+' '+m.scrollWidth+'/'+m.clientWidth+' h'+m.scrollHeight+'/'+m.clientHeight}).join(' | ')`));
 await ev(`$('tabs').children[1].click();for(const i of [DIG_LR,DIG_LR+4,DIG_LR+10,BOSS_LR+6])gain(i,1,0);for(let a=0;a<8;a++)gain(a*24+18,1,a);$('gs0').click();$('gearSeg').children[1].click();stashSel=stashOf(0).find(x=>x.g.r===5);render()`);await shot('u2m');console.log('倉庫2段+LR',await ev(`{const m=document.querySelector('main');stashOf(0).length+'個 h'+m.scrollHeight+'/'+m.clientHeight}`));
 await ev(`$('tabs').children[1].click()`);await size(380,560);await wait(200);await shot('u10');
 await size(1200,1100);await ev(`$('tabs').children[6].click();for(let i=0;i<3;i++)$('size').children[2].click()`);await wait(200);await shot('u11');console.log('倍率',await ev(`ui.zoom+' '+$('app').getBoundingClientRect().width+'x'+$('app').getBoundingClientRect().height`));
 await ev(`$('size1').click();$('toggle').click()`);await size(560,144);await wait(200);await ev("toast.until=0");await ev(`$('digMini').click()`);await shot('s_dig');await ev("gotEnd=toast.until=0;S.bonus=30;S.bonusX=50;render()");await shot('s_bonus');await ev(`$('digMini').click()`);await shot('s_bonus2');await ev("S.bonus=toast.until=0");await ev("gotEnd=0");
 for(const [n,l,f] of [['s0',0,3],['s1',1,30],['s2',2,65],['s3',3,20],['s4',4,30],['s5',5,70],['s6',6,30],['s7',7,100]]){await scene(l,f);await shot(n)}
 await size(560,800);await ev(`$('toggle').click()`);
 await ev(`S.t-=8*3600e3;S.loop=0;S.run=null;S.rt=0;S.diving=true;save();stopped=true`);
 await cmd('Page.reload');await wait(1500);console.log('留守',await ev(`$('off').open+' '+$('offT').textContent`));await shot('u12');
 await ev(`$('offClose').click();$('tabs').children[6].click();$('reset').click()`);await wait(300);console.log('reset',await ev(`S.pets.length+' '+S.loops`));
 await ev(`{const i=document.createElement('iframe');i.src=location.href;document.body.append(i)}`);await wait(1000);console.log('二重起動',await ev(`stopped+' '+$('saveMsg').textContent`));
 console.log('ERRORS',errs);
}finally{await cmd('Browser.close').catch(()=>{});ch.kill()}
process.exit();
