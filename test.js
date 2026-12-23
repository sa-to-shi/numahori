// 計算部分の自己点検。実行: node test.js
const fs=require('fs'),path=require('path'),assert=require('assert');
const html=fs.readFileSync(process.env.NUMA_HTML||path.join(__dirname,'index.html'),'utf8');
const code=html.match(/<script id="logic">([\s\S]*?)<\/script>/)[1];
const G=new Function(code+`;return {KIND,DIG_LR,BOSS_LR,get S(){return S},set S(v){S=v;_st=null},get tally(){return tally},get news(){return news},get bornTop(){return bornTop},AREAS,SPECIES,SHOP,PARTS,STATS,
 newState,rates,dig,hits,reroll,rerollTo,cap,quality,hatch,merge,mergeAll,hatchMerge,fodder,toggleParty,evolve,stats,advance,oreMult,bonusMul,endRun,diveRound,loadState,fmt,makeFoes,ivCap,rollTier,buy,buyAll,shopCost,relicLv,gain,scrapOre,newPiece,clickDig,rerollCost,stow,wear,scrap,stashOf,touch(){_st=null}}`)();
module.exports=G;
if(require.main!==module)return;
const near=(a,b,t,m)=>assert(Math.abs(a-b)<=t*b,`${m}: ${a} / 期待 ${b}`);

// 確率: 1回ずつでも、まとめてでも仕様どおり
G.S=G.newState();const c={R:0,SR:0,SSR:0,UR:0,LR:0};
for(let i=0;i<2e6;i++){const g=G.dig(1);for(const k in c)c[k]+=g[k]}
near(c.R/2e6,.005,.05,'R');near(c.SR/2e6,.0005,.2,'SR');near(c.SSR/2e6,.0003,.25,'SSR');
// 発掘装備: 218種。掘っている沼の物だけが、出た数と同じだけ図鑑に入る。部位はかたよらない
assert.equal(G.KIND.length,218);assert.equal(new Set(G.KIND.map(k=>k.n)).size,218);assert.equal(new Set(G.KIND.filter(k=>k.u).map(k=>k.u[0])).size,26);assert(G.KIND.every(k=>(k.r===5)===!!k.u));
const rel=a=>G.KIND.reduce((x,k,i)=>x+(i<G.BOSS_LR&&k.a===a?G.S.relics[i]:0),0);
assert.equal(rel(0),c.R+c.SR+c.SSR+c.UR+c.LR);assert.equal(rel(1),0);near(G.S.relics[0],c.R/6,.1,'部位');
G.S.site=3;let g=G.dig(1e10);assert.equal(rel(3),g.R+g.SR+g.SSR+g.UR+g.LR);
near(g.R/1e10,.005,.001,'まとめR');near(g.UR/1e10,.0001,.03,'まとめUR');near(g.LR/1e10,.00005,.1,'まとめLR');
assert.deepEqual([0,1,2,3,4,8].map(G.relicLv),[0,1,2,2,3,4]);
// 探知石: 1個で元の半分ずつ増える。山ほど積んでも確定しない
G.S.items.stone=1;near(G.rates().SSR,.00045,1e-9,'石1');G.S.items.stone=2;near(G.rates().SSR,.0006,1e-9,'石2');
G.S.items.stone=1e9;near(G.rates().LR,.0005,1e-9,'上限');assert(Object.values(G.rates()).reduce((a,b)=>a+b)<.1);

// 自動発掘: 初めは0で、時間が経っても掘らない。手では掘れる。工房と装備で速くなる
G.S=G.newState();assert.equal(G.stats().dig,0);const v0=G.S.ore;assert.equal(G.advance(3600),null);assert.equal(G.S.ore,v0);assert(G.clickDig().ore>=1);
G.S.ore=1e5;G.buy('dig');near(G.stats().dig,.2,1e-9,'工房の自動発掘');G.S.gear[4].dig=15;G.touch();near(G.stats().dig,.35,1e-9,'装備の自動発掘');
G.S.acc=0;assert.equal(G.advance(60).n>0,true);assert(G.S.acc<1.01);

// 工房: 払った分だけ減り、足りなければ買えない
G.S=G.newState();G.S.ore=4800;const o0=G.stats().ore;assert(G.buy('ore'));assert.equal(G.S.ore,0);near(G.stats().ore/o0,1.1,1e-9,'工房');assert(!G.buy('atk'));
G.S.ore=1e9;assert(G.buyAll()>30);assert(G.S.ore>=0&&Object.keys(G.SHOP).some(k=>G.S.ore<G.shopCost(k)));

// 振り直し: 上限内、固定中は変わらない、炎があれば下がらない
G.S=G.newState();G.S.ore=1e12;
for(let i=0;i<5000;i++){G.S.lock[0]=false;G.reroll(0);for(const k in G.S.gear[0])assert(G.S.gear[0][k]>=1&&G.S.gear[0][k]<=G.cap(0,k))}
G.S.lock[1]=true;const o=G.S.ore;assert(!G.reroll(1)&&G.S.ore===o);
G.S.items.flame=20;G.S.useFlame=true;
for(let i=0;i<20;i++){const b={...G.S.gear[2]};G.S.lock[2]=false;G.reroll(2);for(const k in b)assert(G.S.gear[2][k]>=b[k])}
assert.equal(G.S.items.flame,0);
{G.S.gear[3]=G.newPiece(G.DIG_LR+6,3);G.S.lock[3]=false;const c0=G.rerollCost(3);assert.equal(c0,2400*1000);assert(G.reroll(3));assert(G.S.gear[3].id===G.DIG_LR+6&&G.S.gear[3].r===5&&G.S.gear[3].a===3)}   // 振り直しても種類は残る
// 固定: Sが出たら固定。炎でランクが変わらない時は固定し直さない
G.S.items.flame=99;G.S.gear[5]=Object.fromEntries(G.STATS.map(k=>[k,G.cap(5,k)]));G.S.lock[5]=false;assert.equal(G.quality(5),'神');G.reroll(5);assert(!G.S.lock[5]);
G.S.useFlame=false;let ok=0;for(let i=0;i<20;i++){G.S.lock[5]=false;G.rerollTo(5,'S');if('神S'.includes(G.quality(5))){ok++;assert(G.S.lock[5])}}assert(ok>=17);
G.S.lock[5]=false;assert.equal(G.rerollTo(5,''),1);
G.S.ore=0;G.S.lock[0]=false;assert(!G.reroll(0));

// 倉庫: 中身ごとしまえて、入れ替えても何も消えない。しまってもただで振り直せない
G.S=G.newState();const best={...G.S.gear[0],atk:50,def:9,skill:'まだ無い固有能力'};G.S.gear[0]=best;G.S.lock[0]=true;const ore0=G.S.ore;
const kept=G.stow(0);assert.equal(kept.g,best);assert(!G.S.lock[0]&&G.S.ore===ore0&&G.STATS.every(k=>G.S.gear[0][k]===(k==='dig'?0:1)));assert.equal(G.stow(0),null);
assert.deepEqual(G.loadState(JSON.stringify(G.S)).stash,[{i:0,lock:true,own:true,g:best}]);
const now0=G.S.gear[0]={atk:20,def:5,hp:5,crit:5,ore:5,dig:5};G.wear(kept);assert.equal(G.S.gear[0],best);assert(G.S.lock[0]);assert.deepEqual(G.S.stash,[{i:0,lock:false,own:true,g:now0}]);
G.stow(0);G.wear(G.S.stash[1]);assert.equal(G.S.gear[0],best);assert.equal(G.S.stash.length,1);
for(let i=0;i<20;i++){G.S.gear[0]={...best};G.stow(0)}assert.equal(G.stashOf(0).length,8);assert.equal(G.S.gear[0].atk,50);
G.S.gear[1]={...best};assert(G.stow(1));G.scrap(G.S.stash[0]);assert.equal(G.stashOf(0).length,7);assert.equal(G.stashOf(1).length,1);
{const {stash,...old}=G.S;assert.deepEqual(G.loadState(JSON.stringify(old)).stash,[])}

// 捨てる: レア度が1つ上がるごとに10倍の鉱石。Nは0。2度は捨てられない。ボーナス中も変わらない
{G.S=G.newState();const back=(r,a=0)=>{const x={i:0,lock:false,own:true,g:{...best,r,a}};G.S.stash=[x];const o=G.S.ore,n=G.scrap(x);assert.equal(G.S.ore,o+n);assert.equal(G.S.stash.length,0);assert.equal(G.scrap(x),0);return n};
 const v=[0,1,2,3,4,5].map(r=>back(r));assert.equal(v[0],0);assert(v[1]>=100);for(let r=2;r<6;r++)near(v[r]/v[r-1],10,.01,'捨てた鉱石');near(back(3,2)/v[3],2,.01,'奥の沼');G.S.bonus=30;G.S.bonusX=50;assert.equal(back(3),v[3])}
// 掘り出した装備: 一杯ならレア度の低い物から捨てる。自分でしまった物もURも同じ。いつも8個まで
G.S=G.newState();G.S.gear[0]={...best};G.stow(0);const mine=G.S.stash[0];
for(let i=0;i<50;i++)G.gain(0,1,0);assert.equal(G.stashOf(0).length,8);
assert(!G.S.stash.includes(mine));{const x=G.stashOf(0)[3];x.own=true;for(const y of G.stashOf(0))for(const k of G.STATS)if(y===x)y.g[k]=1;for(let i=0;i<7;i++)G.gain(6,1,0);assert.deepEqual(G.stashOf(0).filter(y=>y.g.r===1),[x])}   // 同じレア度なら、自分でしまった物が最後
for(let i=0;i<50;i++)G.gain(6,1,0);assert(G.stashOf(0).every(x=>x.g.r===2));
assert.equal(G.gain(0,1,0).kept,false);for(let a=0;a<8;a++)assert(G.gain(a*24+18,1,a).kept);assert(G.stashOf(0).length===8&&G.stashOf(0).every(x=>x.g.r===4));
{const L=[G.DIG_LR,G.DIG_LR+4,G.DIG_LR+10,G.BOSS_LR+6].filter(i=>G.KIND[i].p===0);for(let i=0;i<300;i++)G.gain(L[i%L.length],1,0);assert(G.stashOf(0).length===8&&G.stashOf(0).every(x=>x.g.r===5));assert.equal(new Set(G.stashOf(0).map(x=>x.g.id)).size,L.length);assert.equal(G.gain(18,1,0).kept,false)}   // LRの最後の1つは消えない
{const ore=G.S.ore;G.S.gear[0]={...G.newPiece(18,0)};assert.equal(G.stow(0),null);assert.equal(G.S.ore,ore);G.stashOf(0)[2].g=G.newPiece(6,0);const x=G.stow(0);assert(G.S.stash.includes(x)&&G.stashOf(0).length===8&&G.S.ore>ore&&!G.stashOf(0).some(y=>y.g.r===2))}   // 一杯でもしまえる。今の装備が一番低い時はしまえない
assert.deepEqual(G.loadState(JSON.stringify(G.S)),G.S);
// あふれた装備は、捨てた時と同じ鉱石になる。入らなかった物も、入れ替わった物も、20個を超えた分も
{G.S=G.newState();G.tally.ore=0;const put=(...a)=>{const ore=G.S.ore,t=G.tally.ore,r=G.gain(...a);near(G.S.ore-ore,r.ore,1e-6,'増えた鉱石');near(G.tally.ore-t,r.ore,1e-3,'集計');return r};
 for(let i=0;i<8;i++)assert.equal(put(6,1,0).ore,0);                        // 空きがあるうちは0
 const sr=()=>G.scrapOre({g:{r:2,a:0}}),r1=()=>G.scrapOre({g:{r:1,a:0}});
 let r=put(0,1,0);assert(!r.kept&&r.ore===r1());                            // 弱くて入らない
 r=put(12,1,0);assert(r.kept&&r.ore===sr());                                // SSRがSRと入れ替わり、SRが鉱石に
 r=put(0,50,0);assert.equal(r.ore,50*r1());
 const all=G.S.ore,g=G.dig(1e6);near(G.S.ore-all,g.ore,1e-6,'表示の鉱石')}
// 自動で捨てる: 選んだレア度以下は倉庫に入らず鉱石になる。図鑑には数える。上のレア度と、倉庫にある物はそのまま
{G.S=G.newState();G.gain(0,1,0);G.S.junk=2;const ore=G.S.ore,one=r=>G.scrapOre({g:{r,a:0}});
 for(const [i,r] of [[0,1],[6,2]]){const x=G.gain(i,30,0);assert(!x.kept);assert.equal(x.ore,30*one(r))}
 near(G.S.ore-ore,30*(one(1)+one(2)),1e-9,'自動で捨てた鉱石');assert.equal(G.S.relics[6],30);assert.deepEqual(G.S.stash.map(x=>x.g.r),[1]);
 assert(G.gain(12,1,0).kept);G.S.junk=4;assert(G.gain(G.DIG_LR,1,0).kept);assert.equal(G.loadState(JSON.stringify(G.S)).junk,4);
 const {junk,...old}=G.S;assert.equal(G.loadState(JSON.stringify(old)).junk,0)}
// レア度が高いほど、奥の沼ほど、上限が高い
assert(G.cap(0,'atk',{r:5,a:0})>G.cap(0,'atk',{r:4,a:0})&&G.cap(0,'atk',{r:1,a:7})>G.cap(0,'atk',{r:1,a:0})&&G.cap(0,'atk',{r:1,a:0})>G.cap(0,'atk',{}));
// 固有能力: 着けている間だけ効く
{const id=n=>G.KIND.findIndex(k=>k.n===n),flat={atk:10,def:10,hp:10,crit:0,ore:0,dig:10};
 const on=n=>{G.S=G.newState();G.S.gear=G.S.gear.map(()=>({...flat}));const k=n&&G.KIND[id(n)];if(k)G.S.gear[k.p]={...flat,id:id(n),r:5,a:k.a};G.touch();return G.stats()};
 const z={...on()};near(on('炉心の鎧').dig,z.dig*2,1e-9,'炉心');near(on('錆喰らい').atk,z.atk+z.def/2,1e-9,'錆喰らい');near(on('古王の額飾り').hp,z.hp*1.5,1e-9,'額飾り');near(on('モグラ王の爪').ore,z.ore*2,1e-9,'爪');near(on('深海の灯').egg,z.egg*2,1e-9,'灯');near(on('流星の靴').regen,z.regen+.2,1e-9,'靴');
 on('願い星');near(G.rates().LR,.000075,1e-9,'願い星');on('底さらい');assert.equal(G.clickDig().n,10);on('底踏み');near(G.dig(1e6).n,1.5e6,.01,'底踏み');
 // 1回だけ戦わせる。foes=[体力, 最大, 攻撃, 種類]
 const fight=(n,foes,hp=1e6)=>{on(n);G.S.diving=true;G.stats().hp=1e6;G.stats().crit=0;G.S.run={loop:0,f:3,hp,ore:0,eggs:0,foes:foes.map(([h,m,a,t='m'])=>({t,k:0,hp:h,max:m,atk:a}))};G.diveRound();return G.S.run};
 let q=fight('沼哭き',[[1,9,0],[1e3,1e3,0]]);assert(q.foes.length===1&&q.foes[0].hp<1e3);q=fight('',[[1,9,0],[1e3,1e3,0]]);assert.equal(q.foes[0].hp,1e3);
 q=fight('焔裂き',[[1e3,1e3,0],[1e3,1e3,0]]);assert(q.foes[1].hp<1e3);q=fight('骨断ち',[[140,1e3,0],[9,9,0]]);assert.equal(q.foes.length,1);q=fight('大蛇の牙',[[1e9,1e9,0]]);assert(q.foes[0].hp<=1e9-1e7);
 q=fight('二度目の骨',[[1e9,1e9,1e9]],1);assert(q&&q.hp===5e5&&q.back);assert.equal(fight('',[[1e9,1e9,1e9]],1),null);
 q=fight('主の背甲',[[1e9,1e9,1e5]]);assert(q.foes[0].hp<1e9-5e4);q=fight('根走り',[[1e9,1e9,0]],1);assert(q.hp>=2e4);q=fight('潮満ちの鎧',[[1e9,1e9,0]],1);assert(q.hp>1);
 const hit=(n,t,h=1)=>{let a=0;for(let i=0;i<4000;i++)a+=1e9*h-fight(n,[[1e9*h,1e9,0,t]]).foes[0].hp;return a/4000},hurt=(n,hp)=>{let a=0;for(let i=0;i<4000;i++)a+=hp-fight(n,[[1e9,1e9,1e3]],hp).hp;return a/4000};
 {const h=hit('','m'),t=G.stats();near(h,t.atk*t.speed*(1+t.elem)/1.5,.02,'敵の防御力')}
 near(hit('火口の眼','m')/hit('','m'),2,.03,'火口の眼');near(hit('火口の眼','m',.5)/hit('','m',.5),1,.03,'火口の眼2');near(hit('沼主の角兜','b')/hit('','b'),1.5,.03,'角兜');near(hit('石像の一ツ目','e')/hit('','e'),2,.03,'一ツ目');near(hit('からくり腕','m')/hit('','m'),1.3,.05,'からくり腕');
 near(hurt('氷室の静寂',1e6)/hurt('',1e6),.8,.05,'静寂');assert(hurt('凍み手',1e6)<hurt('',1e6)*.8);near(hurt('巨人の泥肌',1e5)/hurt('',1e5),.5,.03,'泥肌');
 on('名を消す面');G.S.diving=true;G.stats().crit=100;G.S.run={loop:0,f:3,hp:1e6,ore:0,eggs:0,foes:[{t:'m',k:0,hp:1e9,max:1e9,atk:0}]};G.diveRound();assert(1e9-G.S.run.foes[0].hp>G.stats().atk*2.5/1.5);
 on('禁書の栞');G.S.ore=0;G.S.run={loop:0,f:3,hp:0,ore:100,eggs:4,foes:[]};G.endRun('lose');assert.equal(G.S.ore,100)}

// ペット: 元の数値は0〜31（レア度1つごとに最低値が5上がる）、合成で下がらない、上限を超えない、同行中の3匹は消えない
G.S=G.newState();
for(let r=0;r<300;r++){G.S.eggs=199;while(G.hatch());assert.equal(G.S.pets.length,100);const a=[...G.S.party];assert.equal(a.length,3);G.mergeAll();assert(a.every(id=>G.S.pets.some(p=>p.id===id)));assert(G.S.pets.length<=12)}
assert(G.S.pets.every(p=>p.atk<=31&&p.def<=31&&p.spd<=31&&G.SPECIES[p.sp].a===0));
const out=G.S.pets.find(p=>!G.S.party.includes(p.id));assert(!G.toggleParty(out));G.toggleParty(G.S.pets.find(p=>G.S.party.includes(p.id)));assert(G.toggleParty(out));
G.S.items.seed=5;G.S.loops=7;for(let r=0;r<300;r++){G.S.site=r%8;G.S.eggs=199;while(G.hatch());G.mergeAll()}
assert(G.S.pets.every(p=>p.atk<=36)&&G.S.pets.some(p=>p.atk>31)&&G.S.dex.every((d,i)=>d.e===0||G.SPECIES[i].r>1));for(const p of G.S.pets)assert(p.r===G.SPECIES[p.sp].r&&[p.atk,p.def,p.spd].every(v=>v>=p.r*5));
// 掘っている沼のペットだけが生まれる。全種類そろい、同じ種類を3匹連れていても、まだかえせる
G.S=G.newState();G.S.loops=7;for(let a=0;a<8;a++){G.S.site=a;G.S.pets=[];G.S.eggs=99;while(G.hatch());assert(G.S.pets.length===99&&G.S.pets.every(p=>G.SPECIES[p.sp].a===a))}
{G.S=G.newState();const one=(id,sp)=>({id,sp,atk:31,def:31,spd:31,evo:0,shiny:false,r:G.SPECIES[sp].r});G.S.pets=[...G.SPECIES.map((_,i)=>one(i+1,i)),one(98,0),one(99,0)];G.S.party=[1,98,99];G.S.nextId=100;G.S.eggs=20000;const t=Date.now();assert.equal(G.hatchMerge(),20000);assert(Date.now()-t<3000)}
// ペットのレア度: 掘る時と同じ確率。合成で良い方を引き継ぐ。強さに掛かる
G.S=G.newState();const tc=[0,0,0,0,0,0];G.S.items.stone=18;G.touch();for(let i=0;i<1e6;i++)tc[G.rollTier()]++;near(tc[1]/1e6,.05,.03,'ペットR');near(tc[2]/1e6,.005,.07,'ペットSR');near(tc[3]/1e6,.003,.12,'ペットSSR');near(tc[5]/1e6,.0005,.3,'ペットLR');assert.equal(tc.length,6);G.S.items.stone=0;
const pet=(id,r)=>({id,sp:0,atk:31,def:31,spd:31,evo:0,shiny:false,r});
G.S.gear.forEach(g=>{g.atk=0});G.S.pets=[pet(1,0),pet(2,4)];G.S.party=[1];G.touch();near(G.stats().atk,7.5,1e-9,'N');
G.S.lock=[];G.mergeAll();assert.equal(G.S.pets.length,1);assert.equal(G.S.pets[0].r,4);near(G.stats().atk,15,1e-9,'UR');assert.equal(G.S.dex[0].r,4);
G.S=G.newState();G.S.loops=7;G.S.eggs=5000;assert.equal(G.hatchMerge(),5000);assert(G.S.eggs===0&&G.S.pets.length<=59);

// 敗北で半分失う。帰還なら全部残る
for(const [how,k] of [['lose',.5],['back',1]]){G.S=G.newState();G.S.ore=0;G.S.eggs=0;G.S.run={loop:0,f:3,hp:0,ore:100,eggs:4,foes:[]};G.endRun(how);assert.equal(G.S.ore,100*k);assert.equal(G.S.eggs,4*k)}
// 50階を越えると次の沼が開く。潜行はそのまま続く
G.S=G.newState();G.S.diving=true;G.S.run={loop:0,f:50,hp:1e9,ore:0,eggs:0,foes:[{t:'b',k:0,hp:1,max:1,atk:1}]};G.diveRound();assert.equal(G.S.loops,1);assert.equal(G.S.run.f,50);
// 強敵とボスの並び
const line=f=>G.makeFoes(0,f).map(q=>q.t+q.k).join();
assert.equal(line(5).replace(/\d/g,''),'e,e,e');assert.equal(line(10),'e0,e1,b0');assert.equal(line(20),'e1,e2,b1,b0');assert.equal(line(70),'e0,e1,e2,b6,b5,b4,b3,b2');assert.equal(line(100),'e3,e4,e5,b9,b8,b7,b6,b5');assert.equal(line(65).length,14);assert.equal(line(7)[0],'m');
// 固有ドロップ率: ボスも強敵も0.03%
G.S=G.newState();G.S.diving=true;G.S.gear[0].atk=1e9;G.S.gear[0].hp=1e9;G.S.goal=10;G.touch();const b0=G.tally.items.gear||0,k0=(G.tally.boss+G.tally.elite)*.0003;for(let i=0;i<20;i++)G.advance(9e9);
near((G.tally.items.gear||0)-b0,(G.tally.boss+G.tally.elite)*.0003-k0,.15,'固有ドロップ');
// 更新でペットの種類が増えた時も同じ。どの沼にもNからLRまでいる。前のセーブのペットは、種類のレア度まで上がる
{const o=JSON.parse(JSON.stringify(G.newState()));o.dex.length=15;o.dex[3]={e:1,s:true,r:2};o.pets=[{id:1,sp:2,atk:9,def:9,spd:9,evo:0,shiny:false,r:0},{id:2,sp:0,atk:9,def:9,spd:9,evo:0,shiny:false,r:4}];const l=G.loadState(JSON.stringify(o));assert.equal(l.dex.length,59);assert.deepEqual(l.pets.map(p=>p.r),[2,4]);assert.deepEqual(l.dex[3],{e:1,s:true,r:2});assert.equal(l.dex[58].e,-1);for(let a=0;a<8;a++)assert.equal(new Set(G.SPECIES.filter(s=>s.a===a).map(s=>s.r)).size,6);const n=G.SPECIES.flatMap(s=>s.names);assert.equal(new Set(n).size,177)}
// 更新で種類が増えた時: 前のセーブの分は残り、増えた分は0で始まる
{const o=JSON.parse(JSON.stringify(G.S)),n=o.relics.pop(),l=G.loadState(JSON.stringify(o));assert.equal(l.relics.length,218);assert.equal(l.relics[0],G.S.relics[0]);assert.equal(l.relics[217],0)}
// ボーナス鉱石タイム: 平均10分に1回、30秒。細かく進めても留守でまとめても同じ割合。倍率は5〜50倍で、大きいほど出にくい
{const keep=G.S;G.S=G.newState();assert.equal(G.S.bonus,0);const m=G.oreMult();G.S.bonus=30;G.S.bonusX=35;near(G.oreMult()/m,35,1e-9,'倍率');
 const mc={};for(let i=0;i<1e6;i++){const x=G.bonusMul();mc[x]=(mc[x]||0)+1}assert.deepEqual(Object.keys(mc),['5','10','15','20','25','30','35','40','45','50']);
 for(let x=5;x<=50;x+=5){near(mc[x]/1e6,25/x**2/1.5497677,.06,x+'倍');assert(x===5||mc[x]<mc[x-5])}
 G.advance(29.75);near(G.S.bonus,.25,1e-6,'残り');G.advance(.25);
 let on=0;for(let i=0;i<3e6;i++){if(G.S.bonus>0)on++;G.advance(1)}near(on/3e6,30/630,.06,'ボーナスの割合');
 let n=0;for(let i=0;i<2e5;i++){G.advance(60);if(G.S.bonus>0)n++}near(n/2e5,60/630,.06,'留守のボーナス');
 const o=JSON.parse(JSON.stringify(G.S));delete o.bonus;delete o.bonusX;assert.equal(G.loadState(JSON.stringify(o)).bonus,0);G.S=keep;G.touch()}
// ボスのLR装備: 0.002%。落としたボスの物が倉庫に入る
{const L=G.BOSS_LR,n0=G.S.relics.slice(L).reduce((a,b)=>a+b);near(n0,G.tally.boss*.00005,.65,'ボスのLR');assert(G.S.relics[L]>0&&G.S.relics[L+5]===0);assert(G.stashOf(3).some(x=>x.g.id===L))}
// 演出の知らせ: 潜って得たLRと固有品が、得た数だけ入る。ペットは一番珍しい1匹だけ
{assert(G.news.some(x=>x[0]==='lr'&&x[1]===G.BOSS_LR));assert(G.news.some(x=>x[0]==='item'&&x[1]==='gear'));assert(G.bornTop===null||G.bornTop.r>2)}
// 7日分の留守計算が待たされない
G.S=G.newState();G.S.diving=true;const t=Date.now();G.advance(9e9);console.log('7日分の計算',Date.now()-t,'ms');assert(Date.now()-t<5000);

// 保存と復元
assert.deepEqual(G.loadState(JSON.stringify(G.S)),G.S);assert.throws(()=>G.loadState('{"v":3}'));assert.throws(()=>G.loadState('null'));
for(const bad of [{gear:[]},{pets:[null]},{pets:[{sp:0,r:9,evo:0,atk:1,def:1,spd:1}]},{pets:[{sp:99,evo:0,atk:1,def:1,spd:1}]},{vein:null},{relics:['x']},{v:2},{stash:[{i:1,g:G.newPiece(0,0)}]},{stash:[{i:9,g:{}}]},{stash:[{i:0,g:{atk:1}}]},{site:8},{junk:5},{loop:3,loops:1}])assert.throws(()=>G.loadState(JSON.stringify({...G.S,...bad})),JSON.stringify(bad));
assert.equal(G.loadState(JSON.stringify({...G.S,run:{}})).run,null);
assert.equal(G.fmt(9999),'9,999');assert.equal(G.fmt(12345),'1.23万');
console.log('すべて合格');
