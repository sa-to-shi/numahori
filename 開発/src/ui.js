// ===== 絵。どれも右向きに揃えてある。[名前, 色の変え方] の組で扱う =====
const U={};
for(const k in IMG){U[k]=URL.createObjectURL(new Blob([Uint8Array.from(atob(IMG[k]),c=>c.charCodeAt(0))],{type:'image/webp'}));delete IMG[k]}
// 沼ごとの色。同じ絵の強敵やボスも、沼が違えば色が変わる
const TINT=['','saturate(.45) brightness(1.25)','sepia(.35) saturate(1.8) hue-rotate(-18deg)','saturate(.5) sepia(.25) hue-rotate(165deg) brightness(1.2)','sepia(.45) saturate(1.4) hue-rotate(-10deg) brightness(.95)','grayscale(.6) sepia(.25) brightness(1.2)','sepia(.3) saturate(1.7) hue-rotate(14deg)','grayscale(.6) brightness(.8) contrast(1.15)'];
const SHINY='hue-rotate(150deg) saturate(1.3)';
const PET=[['pig','pig','boar'],['monax1','monax2'],['croc','croc','dragon'],['falcon1','falcon2','roc'],['nibbler'],['crab'],['squid','squid','kraken'],['firecat'],['dragonfly'],['bunny'],['stoat'],['ant1','ant2','ant3'],['raven1','raven2','raven3'],['starcat1','starcat1','starcat2'],['eye'],
  // ここから下は logic.js の SPECIES と同じ並び。@ の後ろは色（PET_TINT）
  ['bat1','bat1','bat2'],['bigrat'],['gryphon'],['serpent'],['wyvern'],['hunter'],['horsew'],['seahorse'],['monax2@sea'],['seaserpent'],['antf1','antf2'],['horse1','horse2'],['lava'],['roc@fire'],['turtle'],['spiderw'],['bearw'],['yeti'],['vehemoth'],['impaler'],['rat'],['spiderr'],['bear1','bear2'],['scarab'],['doll'],['antqueen'],['bonefish'],['scav'],['headless'],['fungus@bone'],['mole@bone'],['bonebeast'],['starbug'],['scorp1','scorp2','scorp3'],['falcon2@star'],['abolished'],['wyrm'],['toad'],['gumble'],['leech'],['nightmare'],['kraken@dark'],['roc@dark'],['chimera']];
const PET_TINT={sea:'hue-rotate(-75deg) saturate(2.4)',fire:'sepia(1) saturate(5) hue-rotate(-22deg) brightness(1.25)',bone:'grayscale(.75) sepia(.3) brightness(1.35)',star:'hue-rotate(215deg) saturate(1.8) brightness(1.2)',dark:'hue-rotate(110deg) saturate(.7) brightness(.75)'};
const MOB=[['mud','bat','bone','leech'],['seahorse','fish','corpse'],['flame','lava','fireant'],['snow1','yeti','snow2'],['rat','scarab'],['bonefish','bonearmor'],['naiad','starbug'],['shadow','ghost','hand']];
const ELITE=['draug','horn','priest','scorpion','lizard','rock'], BOSS=['doll','giantmud','','lich','asher','tree','mole','serpent','fungus',''];
const LORD=['wraith','seaserpent','turtle','impaler','antqueen','bonebeast','toad','reaper'], KING=['naga','pharaoh','dragon','vehemoth','wyrm','rider','abolished','chimera'];
// 発掘装備の絵。武器は沼ごとに別の絵、ほかの部位はレア度ごとに2種を沼の色で塗り分ける
const ARM_PIC=['cleaver sword-human battleaxe greatsword-human','dagger-human trident trident2-pierce trishula','hatchet hammer-dwarven glaive dragonstaff','sickle spear bow-elven sword-holy','club sword-orcish mace-spiked hammer-dwarven-runic','axe-crude mace-and-chain battleaxe-undead greatsword-orcish','dagger-curved saber-human chakram staff-elven-star','dagger-undead scythe scimitar warblade'].map(s=>s.split(' '));
const WEAR_PIC=['helmet_leather-cap armor_leather fist-human sandals bag / hat-huntsman tunic_elven fist-human foot-shoe bag','helmet_conical cuirass_leather_studded fist foot-boot stone_ring / helmet_chain-coif armor-chain tekko foot-boot ankh_necklace',
  'helmet_bascinet breastplate fist-troll boots_elven jewelry_necklace_amber / helmet_corinthian cuirass_muscled fist-yeti boots_elven ring_gold','helmet_frogmouth breastplate2 claws-animal greaves jewelry_ring_prismatic / circlet_winged steel_armor claws-drake greaves jewelry_butterfly_pin'].map(s=>s.split(' / ').map(x=>x.split(' ')));
// LR。[絵, 色の沼]。並びは logic.js と同じ
const LR_PIC=[['sword-elven'],['boots_elven',7],['steel_armor',1],['staff-elven'],['sword-flaming'],['gaze'],['touch-undead'],['helmet_shiny'],['claws-flaming'],['breastplate2',2],['axe-deathblade'],['cuirass_muscled',5],['magic-missile'],['boots_elven',6],['helmet_great2',7],['claws-shadow'],
  ['tekko',4],['mud-glob'],['ram'],['book2'],['helmet_corinthian',5],['druidstaff'],['claws-animal'],['fangs-snake'],['shield_polished'],['circlet_winged']];
const kindPic=i=>{const k=KIND[i];if(k.u){const [n,t]=LR_PIC[i-DIG_LR];return ['i_'+n,t==null?'':TINT[t]]}return k.p?['i_'+WEAR_PIC[k.r-1][k.a%2][k.p-1],TINT[k.a]]:['i_'+ARM_PIC[k.a][k.r-1],'']};
const ITEM={stone:'i_jewelry_ring_prismatic',pick:'i_pick-axe',gear:'i_chakram',core:'i_jewelry_necklace_amber',flame:'i_fireball',heart:'i_amla-default',fruit:'i_herb-bag',seed:'i_potion_green_small',seal:'i_skull_ring',scroll:'i_scroll_red'};
const GEAR=['i_longsword','i_helmet_crested','i_steel_armor','i_fist','i_greaves','i_ankh_necklace'];
const FLY=['bat','bat1','bat2','wyvern','falcon1','falcon2','roc','dragonfly','raven1','raven3','ghost','starbug','fish','bonefish'];
const stage=(sp,e)=>PET[sp][Math.min(Math.max(e,0),PET[sp].length-1)];
const petArt=(sp,e,shiny)=>{const [k,t]=stage(sp,e).split('@');return [k,shiny?SHINY:t?PET_TINT[t]:'']};
const petPic=p=>petArt(p.sp,p.evo,p.shiny);
const gearPic=(i,g)=>g.id==null?[GEAR[i],'']:kindPic(g.id);
const gearName=(i,g)=>g.id==null?PARTS[i]:KIND[g.id].n;
const bossPic=(a,k)=>k===2?[LORD[a],'']:k===9?[KING[a],'']:[BOSS[k],TINT[a]];
const foePic=(e,loop)=>{const a=areaOf(loop);return e.t==='b'?bossPic(a,e.k):e.t==='e'?[ELITE[e.k],TINT[a]]:[MOB[a][e.k],'']};
const pic=([k,f],alt='')=>`<img src="${U[k]}" alt="${alt}"${f?` style="filter:${f}"`:''}>`;

// ===== 画面 =====
const $=id=>document.getElementById(id);
const calm=matchMedia('(prefers-reduced-motion:reduce)');
const set=(id,t)=>{const e=$(id);if(e.textContent!==t)e.textContent=t};
const html=(id,t)=>{const e=$(id);if(e._h!==t){e._h=t;e.innerHTML=t}};     // 変わった時だけ書き換える
const src=(id,[k,f])=>{const e=$(id);if(e._s!==k+f){e._s=k+f;e.src=U[k];e.style.filter=f}};
const view=(id,k)=>{const e=$(id);if(e._s!==k){e._s=k;e.style.backgroundImage=`url(${U[k]})`}};
const press=(id,on)=>$(id).setAttribute('aria-pressed',!!on);
const pct=p=>parseFloat((p*100).toPrecision(3))+'%';
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
let sel=0,petMsg='',gearMsg='',find={r:'',text:'',until:0,img:null},toast={text:'',until:0},stopped=false,lastGot='',dexSel='',dexArea=0,dexRare=1,gearTab='roll',stashSel=null,gotEnd=0,wasBonus=false;

// 窓の状態はセーブデータと別に覚える
const TABS=[['dig','掘る','n_dig'],['gear','装備','n_gear'],['pet','ペット','stoat'],['dive','潜る','horn'],['shop','工房','n_shop'],['dex','図鑑','n_dex'],['set','設定','n_set']];
let ui={open:true,tab:'dig',dex:'relic',top:true,gear:0,zoom:1};
try{ui={...ui,...JSON.parse(localStorage.getItem('numahori-ui'))}}catch{}
if(!TABS.some(t=>t[0]===ui.tab))ui.tab='dig';
if(!PARTS[ui.gear])ui.gear=0;
ui.zoom=clamp(+ui.zoom||1,.6,2);
const host=window.chrome&&window.chrome.webview;                            // ダウンロード版の窓。ブラウザ版では無い
const tell=m=>{if(host)host.postMessage(m)};
function saveUi(){try{localStorage.setItem('numahori-ui',JSON.stringify(ui))}catch{}}
function layout(){
  $('panel').hidden=!ui.open;set('toggle',ui.open?'閉じる':'開く');
  for(const [k,n] of TABS){$('t-'+k).hidden=k!==ui.tab;if(k===ui.tab)set('title',n)}
  for(const b of $('tabs').children)b.setAttribute('aria-pressed',b.dataset.t===ui.tab);
  for(const b of $('dexSeg').children)b.setAttribute('aria-pressed',b.dataset.d===ui.dex);
  $('strip').className=ui.open&&ui.tab==='dive'?'slim':'';
  tell(ui.open?'open':'strip');saveUi();
}
// 全体の大きさ。アプリでは窓の幅に合わせ、ブラウザでは設定した倍率にする
function fit(){
  const z=host?innerWidth/560:Math.min(ui.zoom,innerWidth/560,ui.open?innerHeight/480:9);
  $('app').style.zoom=$('off').style.zoom=$('help').style.zoom=z;
  $('app').style.height=ui.open?(host?innerHeight/z:Math.min(innerHeight/z,800))+'px':'';
  $('off').style.maxHeight=$('help').style.maxHeight=innerHeight/z*.94+'px';
  set('sizeN',Math.round((host?z:ui.zoom)*100)+'%');
}

const HOLD={R:2500,SR:5000,SSR:10000,UR:20000,LR:60000};
const say=(text,ms)=>{toast={text,until:performance.now()+ms}};
let newVer='';
function updated(v){newVer=v;say('新しい版を入れた。次に開くと変わる',15000);render()}   // Program.cs が exe を置き換えた後に呼ぶ
function showFind(g){
  if(!g)return;
  const r=RARES.find(k=>g[k])||'',now=performance.now();
  if(g.show&&KIND[g.show.i].r>2)party(KIND[g.show.i].r,kindPic(g.show.i),KIND[g.show.i].n,g.show.first);
  if(now<find.until&&TIERS.indexOf(r)<TIERS.indexOf(find.r))return;        // レアの表示を通常の掘りで流さない
  const s=g.show,k=s&&KIND[s.i],boost=g.SSR*2+g.UR*20+g.LR*100;
  find={r,until:now+(HOLD[r]||(g.pile?500:0)),img:s?kindPic(s.i):null,name:s?k.n:g.pile?'素材の山':'',
    text:(k&&k.u?k.u[2]+'<br>':'')+(s&&!s.kept?(k.r<=S.junk?'自動で捨てて':'倉庫が一杯なので')+'鉱石にした<br>':'')+'鉱石+'+fmt(g.ore)+(g.eggs?'　卵の化石+'+fmt(g.eggs):'')+(boost?'<br>鉱石の量がずっと+'+boost+'%':'')};
  if(s&&k.r>2)say(r+' '+k.n+'を掘り当てた！',HOLD[r]);
}

// 帯の「掘る」で得た物を、帯の中に出す。SSR以上の名前は say が長く出すので、ここでは重ねない
function showGot(g){
  const s=g.show,k=s&&KIND[s.i],n=RARES.reduce((a,r)=>a+g[r],0),named=k&&k.r<3;
  html('got',(named?`<div class="slot r${k.r}">${pic(kindPic(s.i))}</div>`:'')+`<div>${named?tier(k.r)+k.n+(n>1?'　ほか'+fmt(n-1)+'個':'')+(s.kept?'':'（鉱石にした）')+'<br>':''}鉱石+${fmt(g.ore)}${g.eggs?'　卵の化石+'+fmt(g.eggs):''}</div>`);
  gotEnd=performance.now()+3000;
  if(!calm.matches)$('got').animate([{transform:'translateY(6px)'},{}],120);   // 同じ数が続いても、押すたびに変わったと分かるように
}

// ----- 珍しい物の演出 -----
// r: 3=SSR 4=UR 5=LR 6=固有品。画面全体に重ねるが、下のボタンはそのまま押せる
const FX_MS=[0,0,0,2800,3600,5000,4000],FX_N=[0,0,0,18,30,50,34];
let fxQ=[],fxOn=false,fxQuiet=[0,0,0,0,0,0];
function party(r,p,name,always){
  const now=performance.now();
  // 後半は数秒おきに出るので、同じか下のレア度を1分休ませる。初めて見つけた種類、ボスのLR、固有品は毎回出す
  if(!always){if(now<fxQuiet[r])return;for(let i=3;i<=r;i++)fxQuiet[i]=now+60000}
  fxQ.push({r,p,name});
  if(fxQ.length>3)fxQ.splice(fxQ.reduce((m,x,i)=>x.r<fxQ[m].r?i:m,0),1);      // 溜まったら珍しい方を残す
}
function nextFx(){
  if(fxOn||!fxQ.length||document.hidden)return;                              // 見えていない間は待つ
  const {r,p,name}=fxQ.shift(),ms=FX_MS[r],box=$('fx');fxOn=true;
  box.className='r'+r+(ui.open?'':' low')+(calm.matches?' calm':'');box.style.setProperty('--ms',ms+'ms');
  box.innerHTML=`<div class="rays"></div><div class="card"><div class="slot ${p[0].startsWith('i_')?'':'pet'}">${pic(p)}</div><div><div class="rank on">${[...(r===6?'固有品':TIERS[r])].map((c,i)=>`<b style="animation-delay:${.25+i*(r===5?.3:.12)}s">${c}</b>`).join('')}</div><div class="name on">${name}</div></div></div>`;
  box.hidden=false;
  if(!calm.matches){
    const W=box.clientWidth,H=box.clientHeight,far=Math.hypot(W,H)*.62;
    for(let wave=0;wave<(r>4?2:1);wave++)for(let i=0;i<FX_N[r];i++){        // 鉱石のかけら。LRと固有品は2度はじける
      const s=document.createElement('i'),a=Math.random()*6.283,d=far*(.45+Math.random()*.6),x=Math.cos(a)*d,y=Math.sin(a)*d,z=6+Math.random()*16;
      s.style.cssText=`width:${z}px;height:${z*1.5}px;background:${['var(--c)','#fff3a0','#fff'][i%3]}`;box.append(s);
      s.animate([{transform:'translate(-50%,-50%) scale(.2)',opacity:1},{transform:`translate(${x*.8}px,${y*.8}px) rotate(${a*200}deg)`,opacity:1,offset:.6},{transform:`translate(${x}px,${y+90}px) rotate(${a*320}deg)`,opacity:0}],{duration:1300+Math.random()*700,delay:180+wave*900,easing:'cubic-bezier(.1,.7,.4,1)',fill:'both'});
    }
  }
  setTimeout(()=>{box.hidden=true;box.innerHTML='';fxOn=false;nextFx()},ms);
}

const GOALS=[0,...BOSSES.map((_,i)=>i*10+10)];
const UNIT=k=>k==='crit'||k==='ore'?'%':'';
const petBox=()=>[...S.pets].sort((a,b)=>inParty(b)-inParty(a)||b.r-a.r||petPower(b)*petMul(b)-petPower(a)*petMul(a)||a.id-b.id);
const traitText=p=>{const [k,v]=SPECIES[p.sp].t,x=trait(p);return LABEL[k]+' +'+(k==='crit'?x.toFixed(1):(x*100).toFixed(1))+'%'};
const tier=r=>`<span class="tier r${r}">${TIERS[r]}</span>`;
const dropFrom=k=>{const z=BOSSES.findIndex(x=>x.drop===k)*10;return `${z+10}階のボス（上の階に加勢で出た時も）が${pct(DROP.b)}、${z+5}階・${z+10}階の強敵が${pct(DROP.e)}で落とす。`};
// 図鑑の1マス。p=絵 n=名前 t=説明 ok=見つけたか h=まだの時の手がかり
function dexCell(key){
  const [kind,x,y]=key.split('-'),a=+x,b=+y;
  if(kind==='drop')return {p:[ITEM[x],''],n:ITEMS[x].n,t:ITEMS[x].d+dropFrom(x),ok:true,num:S.items[x],icon:1};
  if(kind==='relic'){const k=KIND[a],l=relicLv(S.relics[a]),st=LV_STAT[k.p];return {p:kindPic(a),n:k.n,ok:l>0,r:k.r,icon:1,h:AREAS[k.a].n+'で掘ると出る。',
    t:(k.u?k.u[2]+'<br>':'')+`見つけた数 ${fmt(S.relics[a])}　Lv${l}: ${LABEL[st]} +${parseFloat((lvUp(k)*l*(k.p===3?1:100)).toFixed(1))}%<br><span class="dim">${fmt(2**l)}個で次のLv</span>`}}
  if(kind==='boss'){const k=KIND[BOSS_LR+b],l=relicLv(S.relics[BOSS_LR+b]);return {p:bossPic(a,b),n:bossName(a,b),ok:S.beat[a+'-'+b],h:`${AREAS[a].n} ${b*10+10}階にいる。`,
    t:`${AREAS[a].n} ${b*10+10}階　${ITEMS[BOSSES[b].drop].n} ${pct(DROP.b)}<br>${tier(5)}${k.n}（${PARTS[k.p]}） ${pct(DROP.l)}${l?'　Lv'+l:''}<br>${k.u[2]}`}}
  const d=S.dex[a],s=SPECIES[a];return {p:petArt(a,d.e,d.s),n:s.names[Math.max(0,d.e)],t:`特技: ${LABEL[s.t[0]]}${d.s?'<br>色違いあり':''}`,ok:d.e>=0,r:Math.max(d.r,s.r),h:tier(s.r)+AREAS[s.a].n+'を掘っている時に、卵から生まれる。'};
}
// 沼の並び。行ける沼だけを出し、1つしかない間は出さない。from=何番目の沼から数えるか
function sites(id,from,cur){
  const n=Math.min(AREAS.length,S.loops-from+1);
  $(id).hidden=n<2;
  html(id,AREAS.slice(0,n).map((a,i)=>`<button class="on" data-l="${from+i}" aria-pressed="${from+i===cur}" style="background-image:url(${U['b'+i]})">${a.n}</button>`).join(''));
}

const MONEY={dig:'ore',gear:'ore',shop:'ore',pet:'egg'};
const RENDER={
  dig(){
    view('digScene','b'+S.site);
    const p=rates(),r=TIERS.indexOf(find.r);
    html('rates',['R','SR','SSR','UR','LR'].map((k,i)=>`<span class="r${i+1}"><i></i>${k}<b>${pct(p[k])}</b></span>`).join(''));
    sites('sites',0,S.site);drawMine();
    html('find',(find.img?`<div class="slot r${r}">${pic(find.img)}</div>`:'')+(find.name?`<div class="z on">${r>0?tier(r)+'<br>':''}${find.name}</div>`:'')
      +(find.text?`<p class="on">${find.text}</p>`:`<div class="z on">${AREAS[S.site].soil[S.items.pick?1:0]}</div><p class="on">おじさんを押すと掘れる。</p>`));
  },
  gear(){
    const st=stats(),i=ui.gear,cost=rerollCost(i),kept=stashOf(i),stashOn=gearTab==='stash',moreOn=gearTab==='more';
    if(!kept.includes(stashSel))stashSel=null;                               // null は今着けている装備
    const g=stashOn&&stashSel?stashSel.g:S.gear[i];
    PARTS.forEach((n,j)=>{const k=quality(j);$('gs'+j).className='slot g r'+(S.gear[j].r||0);src('gi'+j,gearPic(j,S.gear[j]));press('gs'+j,j===i);set('gq'+j,k)});
    html('stats',[['攻撃力',st.atk],['防御力',st.def],['体力',st.hp]].map(([a,v])=>`<span>${a}<b>${fmt(v)}</b></span>`).join(''));
    html('gName',(g.r?tier(g.r):'')+gearName(i,g));
    const u=g.id!=null&&KIND[g.id].u;$('gSkill').hidden=!u||moreOn;html('gSkill',u?u[2]:'');press('gLock',S.lock[i]);
    for(const b of $('gearSeg').children)b.setAttribute('aria-pressed',b.dataset.g===gearTab);
    $('stash').hidden=$('stashBtns').hidden=$('junkRow').hidden=!stashOn;$('more').hidden=!moreOn;$('gLines').hidden=moreOn;
    $('rollBtns').hidden=$('gearMsg').hidden=stashOn||moreOn;
    if(moreOn){
      html('gName','強さの詳細');
      html('more',[['会心率',st.crit.toFixed(0)+'%'],['手数','×'+st.speed.toFixed(2)],['属性','+'+fmt(st.elem*100)+'%'],['階ごとの回復',Math.round(st.regen*100)+'%'],['自動発掘',(st.dig<100?st.dig.toFixed(2):fmt(st.dig))+'回/秒'],['鉱石の量','×'+(oreMult()<100?oreMult().toFixed(2):fmt(oreMult()))]].map(([a,v])=>`<dt class="dim">${a}</dt><dd>${v}</dd>`).join(''));
      return;
    }
    if(stashOn){
      const cell=(x,n,on)=>{const r=quality(i,x);return `<button class="slot r${x.r||0}" data-n="${n}" aria-pressed="${on}" aria-label="${n<0?'着用中 ':''}${TIERS[x.r||0]} ${gearName(i,x)} 評価${r}">${pic(gearPic(i,x))}${n<0?'<span class="now on">今</span>':''}<span class="n on">${r}</span></button>`};
      html('stash',cell(S.gear[i],-1,!stashSel)+Array.from({length:Math.max(STASH,kept.length)},(_,n)=>kept[n]?cell(kept[n].g,n,kept[n]===stashSel):'<div class="slot no"></div>').join(''));
      $('stow').disabled=!canStow(i);$('wear').disabled=$('scrap').disabled=!stashSel;
      const back=stashSel?scrapOre(stashSel):0;set('scrap','捨てる'+(back?'　鉱石+'+fmt(back):''));
      set('junkN',S.junk?TIERS[S.junk]+(S.junk>1?'以下':''):'なし');$('junk').children[0].disabled=!S.junk;$('junk').children[2].disabled=S.junk===4;
    }
    html('gLines',STATS.map(k=>{const v=g[k],c=cap(i,k,g),x=v/c,f=k==='dig'?n=>(n/100).toFixed(2):fmt;return `<div class="ln"><span>${LABEL[k]}</span><div class="bar ${x>=.9?'hot':''}"><i style="width:${Math.min(100,x*100)}%"></i></div><span>${f(v)}<span class="dim">${stashOn&&stashSel?'　今 '+f(S.gear[i][k]):' / '+f(c)}${UNIT(k)}</span></span></div>`}).join(''));
    set('reroll','振り直す　鉱石'+fmt(cost));$('reroll').disabled=S.lock[i]||S.ore<cost;
    set('aim',S.aim?S.aim+'が出るまで':'1回ずつ');
    $('flame').hidden=!S.items.flame;press('flame',S.useFlame);set('flameTxt','炎 残り'+S.items.flame);
    set('gearMsg',gearMsg+(S.lock[i]?'固定を外すと振り直せる。':S.ore<cost?'鉱石があと'+fmt(Math.ceil(cost-S.ore))+'あれば振り直せる。':''));
  },
  pet(){
    $('hatchAll').disabled=S.eggs<1||S.pets.length>=BOX;
    $('mergeAll').disabled=!SPECIES.some((_,i)=>S.pets.filter(q=>q.sp===i).length>1);
    $('hatchMerge').hidden=S.eggs<=BOX;$('hatchAll').hidden=S.eggs>BOX;         // 卵が箱より多い時は、まとめてかえす方だけ出す
    if(!petById(sel))sel=S.party[0]||0;
    html('crew',S.party.map(id=>{const p=petById(id);return p?`<button data-id="${p.id}" aria-pressed="${p.id===sel}">${pic(petPic(p),petName(p))}</button>`:''}).join(''));
    html('box',petBox().map(p=>`<button class="slot pet r${p.r} ${inParty(p)?'in':''}" data-id="${p.id}" aria-pressed="${p.id===sel}" aria-label="${TIERS[p.r]} ${petName(p)}">${pic(petPic(p))}</button>`).join(''));
    const q=petById(sel);
    if(q){
      const f=fodder(q).length,on=inParty(q),full=!on&&S.party.length>=PARTY;
      html('petCard',`<div class="z">${tier(q.r)}${petName(q)}</div>${IVS.map(k=>`${IV_NAME[k]} ${Math.round(q[k]*petMul(q))}<span class="dim">/${Math.round(ivCap()*petMul(q))}</span>`).join('　')}　<span class="dim">特技</span> ${traitText(q)}
        <div class="row" style="margin-top:8px"><button class="act" data-a="go" ${full?'disabled':''}>${on?'休ませる':full?'満員':'連れて行く'}</button>
        <button class="btn" data-a="merge" ${f?'':'disabled'}>同種と合成（${f}）</button>
        ${S.items.fruit?'<button class="btn" data-a="evo">進化の実</button>':''}</div>`);
    }else html('petCard','<p>掘って出た卵の化石をかえすと、ペットが生まれる。</p>');
    set('petMsg',petMsg||AREAS[S.site].n+'のペットが生まれる。');
  },
  dive(){
    const r=S.run,b=S.best-1,n=AREAS.length,lap=Math.floor(S.loop/n),loop=r?r.loop:S.loop,a=areaOf(loop);
    view('diveScene','b'+a);
    html('floor',r?`<b>${Math.max(1,r.f)}</b>階`:'');set('foe',r&&r.foes[0]?foeName(r.foes[0],loop):'');
    html('diveMsg',r?'':S.msg+(S.best?`<br>最高 ${floorText(Math.floor(b/FLOORS),b%FLOORS+1)}`:'')+(S.loop===S.loops?`<br>${GATE}階を越えると次の沼が開く。`:''));
    sites('nodes',lap*n,S.loop);
    $('lap').hidden=S.loops<n;set('lapN',lap+1+'周目');
    set('goalN',S.goal?S.goal+'階':'倒れるまで');
    set('diveBtn',S.diving?'引き上げる':'潜る');
  },
  shop(){
    for(const k in SHOP){
      const c=shopCost(k);
      set('sl-'+k,k==='dig'?'+'+(SHOP.dig.up*S.shop.dig).toFixed(2)+'回/秒':'+'+Math.round(SHOP[k].up*S.shop[k]*100)+'%');
      set('sb-'+k,'鉱石'+fmt(c));$('sb-'+k).disabled=S.ore<c;
    }
    $('buyAll').disabled=!Object.keys(SHOP).some(k=>S.ore>=shopCost(k));
  },
  dex(){
    const kind=ui.dex,by=kind!=='drop',keys=kind==='drop'?Object.keys(ITEMS):kind==='pet'?SPECIES.map((_,i)=>i).filter(i=>SPECIES[i].a===dexArea).sort((x,y)=>SPECIES[x].r-SPECIES[y].r):kind==='boss'?BOSSES.map((_,b)=>dexArea+'-'+b):KIND.map((_,x)=>x).filter(x=>KIND[x].a===dexArea&&KIND[x].r===dexRare&&x<BOSS_LR);
    if(!keys.some(x=>kind+'-'+x===dexSel))dexSel=kind+'-'+keys[0];
    if(by)sites('dexSites',0,dexArea);else $('dexSites').hidden=true;
    $('dexRare').hidden=kind!=='relic';for(const b of $('dexRare').children)b.setAttribute('aria-pressed',+b.dataset.r===dexRare);
    $('dex').style.setProperty('--k',kind==='relic'?3:kind==='pet'?4:5);
    html('dex',keys.map(x=>{const k=kind+'-'+x,c=dexCell(k);return `<button class="slot ${c.icon?'':'pet'} ${c.r?'r'+c.r:''} ${c.num===0?'zero':c.ok?'':'no'}" data-k="${k}" aria-pressed="${k===dexSel}" aria-label="${c.ok?c.n:'未発見'}">${pic(c.p)}${c.num?`<span class="n on">${fmt(c.num)}</span>`:''}</button>`}).join(''));
    const c=dexCell(dexSel);
    view('dexScene',by?'b'+dexArea:'shelf');
    src('dexPic',c.ok?c.p:[c.p[0],'brightness(0)']);$('dexPic').className=c.icon?'icon':'';$('dexPic').hidden=!!c.icon&&!c.ok;
    html('dexName',c.ok?(c.r?tier(c.r):'')+c.n:'？？？');html('dexText',c.ok?c.t:c.h);
  },
  set(){press('top',ui.top);set('ver',VERSION+(newVer?'　次に開くと '+newVer+' に変わる':''))},
};
function render(){
  if(ui.open){
    const m=MONEY[ui.tab];
    html('money',m?`<small>${m==='ore'?'鉱石':'卵の化石'}</small>${fmt(m==='ore'?S.ore:S.eggs)}`:'');
    RENDER[ui.tab]();
  }
  // 帯
  const r=S.run,now=performance.now();
  $('where').hidden=ui.open&&ui.tab==='dive';                                // 上に大きく出ている時は重ねない
  set('where',r?floorText(r.loop,Math.max(1,r.f)):S.diving?'地上で休憩中':'地上');
  if(r&&r.got&&r.got!==lastGot)say(r.got+'を手に入れた！',15000);
  if(r&&r.open&&!r.told){r.told=1;say(r.open+'へ行けるようになった',15000)}
  lastGot=r&&r.got||'';
  for(const [k,x] of news.splice(0))k==='lr'?party(5,kindPic(x),KIND[x].n,true):party(6,[ITEM[x],''],ITEMS[x].n,true);
  nextFx();
  const bonus=S.bonus>0;
  if(bonus&&!wasBonus&&now>=toast.until)say('ボーナス鉱石タイム！　'+S.bonusX+'倍',6000);     // LRなどのお知らせは消さない
  wasBonus=bonus;$('bonus').hidden=!bonus;set('bonus',`鉱石${S.bonusX}倍　残り${Math.ceil(S.bonus)}秒`);
  $('got').hidden=now>=gotEnd||ui.open&&ui.tab==='dig';$('toast').hidden=now>=toast.until;set('toast',toast.text);
  if(ui.open&&ui.tab==='dive')drawFight();else drawStrip();                  // 戦いは、上か帯のどちらか1か所だけに出す
}

// ===== 戦いの帯。左に敵、右に主人公とペット。座標は画面の1ドット単位で、絵は2倍の細かさで持つ =====
const strip=$('diveView').getContext('2d');strip.scale(2,2);
let dv=strip;                                                               // 今描いている先。帯か、「潜る」の上の画面
const shots={},made={};
const photo=k=>{let i=shots[k];if(!i){i=shots[k]=new Image();i.src=U[k]}return i.complete&&i.naturalWidth?i:null};
for(const k in U)if(!/^(i_|n_|b\d)/.test(k))photo(k);                      // 先に読んでおき、敵が変わった時に前の絵を残さない
// w×h に収まる大きさに縮め、色を変えた絵を作り置きする
function spr([k,f],w,h,flip){
  const id=[k,f,w,h,flip].join();if(made[id])return made[id];
  const i=photo(k);if(!i)return null;
  const z=Math.min(w/i.naturalWidth,h/i.naturalHeight)*2,c=document.createElement('canvas');
  c.width=Math.round(i.naturalWidth*z);c.height=Math.round(i.naturalHeight*z);
  const g=c.getContext('2d');g.filter=f||'none';g.imageSmoothingQuality='high';if(flip){g.translate(c.width,0);g.scale(-1,1)}
  g.drawImage(i,0,0,c.width,c.height);
  return made[id]=c;
}
// cx=中心 y=足元。空を飛ぶものは浮かせる
function put(p,cx,y,w,h,flip){
  const c=spr(p,w,h,flip);if(!c)return 0;
  const top=y-c.height/2-(FLY.includes(p[0])?h*.25:0);
  dv.drawImage(c,cx-c.width/4,top,c.width/2,c.height/2);return top;
}
function bar(cx,y,w,v,c,h=6){dv.fillStyle='#10261f';dv.fillRect(cx-w/2,Math.max(3,y),w,h);dv.fillStyle=c;dv.fillRect(cx-w/2+1,Math.max(3,y)+1,Math.max(0,(w-2)*v),h-2)}
// 「潜る」の上の画面いっぱいの戦い。奥にボス、手前に強敵か雑魚。低い窓では全体を縮める。
// 下が切れた絵があるので、敵は全員、画面の下端に立たせる
// おじさん。押されると、ツルハシを振り上げて足元に打ち込む。y は足元、返すのは頭の高さ
const DIG_MS=380;
let poked=-1e9,swinging=false;
function swing(){
  if(calm.matches)return;
  if(performance.now()-poked>DIG_MS*.6)poked=performance.now();              // 連打しても、打ち込むところまでは見せる
  if(swinging)return;
  swinging=true;
  const step=()=>{
    if(ui.open&&ui.tab==='dive')drawFight();else{drawStrip();if(ui.open&&ui.tab==='dig')drawMine()}
    if(performance.now()-poked<DIG_MS)requestAnimationFrame(step);else swinging=false;
  };
  requestAnimationFrame(step);
}
function man(cx,y,w,h){
  const t=(performance.now()-poked)/DIG_MS;
  if(t>=1)return put(['hero',''],cx,y,w,h);
  const up=Math.min(1,t/.3),hit=clamp((t-.3)/.14,0,1),back=clamp((t-.65)/.35,0,1),lean=(up*.07-hit*.23)*(1-back);
  dv.save();dv.translate(cx,y+hit*(1-back)*h*.06);dv.rotate(lean);dv.translate(-cx,-y);
  const top=put(['hero',''],cx,y,w,h);
  dv.translate(cx,y-h*.45);dv.rotate(-.3+up*.8-hit*2.32);dv.globalAlpha=1-back;pickaxe(h*.58);
  dv.restore();
  if(t>.42){                                                                 // 土と鉱石のかけら。打ち込んだ所から弧を描いて飛ぶ
    const p=(t-.42)/.58;
    dv.save();dv.globalAlpha=1-p**4;dv.lineWidth=Math.max(1,h*.006);dv.strokeStyle='#10261f';
    for(let i=0;i<11;i++){
      const a=-2.75+i*.23,d=h*(.28+(i*7%5)*.1),s=h*(.018+(i*3%4)*.009),x=cx-h*.5+Math.cos(a)*d*p,q=y-h*.1+Math.sin(a)*d*p*2.6+h*.75*p*p;
      dv.fillStyle=['#6b4a2f','#8f6a42','#efc22c','#503822'][i%4];
      dv.beginPath();dv.moveTo(x-s,q);dv.lineTo(x-s*.2,q-s);dv.lineTo(x+s,q-s*.3);dv.lineTo(x+s*.5,q+s*.9);dv.closePath();dv.fill();dv.stroke();
    }
    dv.restore();
  }
  return top;
}
// 柄の端（握る所）を原点に、長さ l で上向きに描く
function pickaxe(l){
  const e=l*.045,wood=dv.createLinearGradient(-e,0,e,0),iron=dv.createLinearGradient(0,-l*1.12,0,-l*.78);
  wood.addColorStop(0,'#5d3b20');wood.addColorStop(.45,'#b07c46');wood.addColorStop(1,'#6d4526');
  iron.addColorStop(0,'#eef3f1');iron.addColorStop(.5,'#98a6a6');iron.addColorStop(1,'#54615f');
  dv.lineWidth=Math.max(1.5,l*.022);dv.lineJoin='round';dv.strokeStyle='#10261f';
  dv.beginPath();dv.rect(-e,-l*1.03,e*2,l*1.1);dv.fillStyle=wood;dv.fill();dv.stroke();
  dv.beginPath();dv.moveTo(-l*.52,-l*.7);dv.quadraticCurveTo(-l*.3,-l*1.06,0,-l*1.07);dv.quadraticCurveTo(l*.3,-l*1.06,l*.46,-l*.76);
  dv.quadraticCurveTo(l*.24,-l*.92,0,-l*.91);dv.quadraticCurveTo(-l*.26,-l*.92,-l*.52,-l*.7);dv.fillStyle=iron;dv.fill();dv.stroke();
  dv.beginPath();dv.rect(-e*1.7,-l*1.1,e*3.4,l*.21);dv.fillStyle='#6f7d7b';dv.fill();dv.stroke();
}
// 「掘る」の上の画面。低い窓では縮める
function drawMine(){
  const c=$('mine'),W=548,H=Math.round(W*c.clientHeight/c.clientWidth)||400,h=Math.min(H*.88,376),w=h*238/324,b=$('digBtn').style;
  if(c.height!==H*2)c.height=H*2;
  dv=c.getContext('2d');dv.setTransform(2,0,0,2,0,0);dv.clearRect(0,0,W,H);
  man(W-4-w/2,H+10,w,h);b.width=w/W*100+'%';b.height=h/H*100+'%';
  dv=strip;
}
function drawFight(){
  const c=$('fight'),W=548,H=Math.round(W*c.clientHeight/c.clientWidth)||400,z=clamp(H/430,.55,1.1),r=S.run;
  if(c.height!==H*2)c.height=H*2;
  dv=c.getContext('2d');dv.setTransform(2,0,0,2,0,0);dv.clearRect(0,0,W,H);
  const beat=!calm.matches&&Math.floor(Date.now()/250)%2,fight=r&&r.foes.length,step=fight&&beat?10:0;
  if(fight){
    const boss=r.foes.filter(q=>q.t==='b'),front=r.foes.filter(q=>q.t!=='b'),big=boss.find(q=>q.k===zone(r.f)),lead=r.foes[0],n=front.length;
    const one=(q,cx,w,h)=>{const top=put(foePic(q,r.loop),cx+(q===lead?step:0),H+3,w*z,h*z);if(q===lead||q===big)bar(cx,top-14,w*.6*z,q.hp/q.max,'#d63a2c',9)};
    boss.filter(q=>q!==big).reverse().forEach((q,i)=>one(q,290+i*42,150,205));
    if(big)one(big,140,290,275);
    front.map((q,i)=>[q,i]).reverse().forEach(([q,i])=>n>1||boss.length?one(q,280-i*(boss.length?95:Math.min(110,215/(n-1))),150,boss.length?125:175-i%2*25):one(q,175,300,270));
  }
  [[372,100],[404,6],[334,10]].forEach(([x,up],i)=>{const p=petById(S.party[2-i]);if(p)put(petPic(p),x-step/2,H-up*z,96*z,82*z,1)});
  const top=man(466-step,H+6-(!r&&beat?2:0),190*z,235*z),b=$('digFight').style;b.width=(W-466+95*z)/W*100+'%';b.height=235*z/H*100+'%';
  if(r)bar(466,top-14,120*z,clamp(r.hp/stats().hp,0,1),'#8ed04b',9);
  dv=strip;
}
function drawStrip(){
  const r=S.run,a=areaOf(r?r.loop:S.diving?S.loop:S.site),bg=photo('w'+a);
  if(bg)dv.drawImage(bg,0,0,478,132);
  const beat=!calm.matches&&Math.floor(Date.now()/250)%2,fight=r&&r.foes.length,step=fight&&beat?6:0;
  if(fight){
    const z=zone(r.f),boss=r.foes.filter(q=>q.t==='b'),front=r.foes.filter(q=>q.t!=='b'),big=boss.find(q=>q.k===z),lead=r.foes[0];
    const one=(q,cx,y,w,h)=>{const top=put(foePic(q,r.loop),cx+(q===lead?step:0),y,w,h);if(q===lead||q===big)bar(cx,cx<140?Math.max(28,top-9):top-9,w*.6,q.hp/q.max,'#d63a2c')};   // 体力は、狙っている敵と主だけ
    boss.filter(q=>q!==big).reverse().forEach((q,i)=>one(q,(big?146:56)+i*44,133,92,96));
    if(big)one(big,70,134,150,124);
    const n=front.length,gap=boss.length?56:Math.min(84,250/n),size=boss.length?82:n>1?98:118;
    front.map((q,i)=>[q,i]).reverse().forEach(([q,i])=>one(q,(n>1||boss.length?272:190)-i*gap,133,n>1||boss.length?size:170,size));
  }
  [[352,112],[372,133],[322,133]].forEach(([x,y],i)=>{const p=petById(S.party[2-i]);if(p)put(petPic(p),x-step/2,y,62,52,1)});
  const top=man(424-step,133+(!r&&beat?1:0),104,116);
  if(r)bar(424,top-9,70,clamp(r.hp/stats().hp,0,1),'#8ed04b');
}

// ----- 保存 -----
const me=String(Math.random());
function save(){
  if(stopped)return;
  try{localStorage.setItem(SAVE_KEY,JSON.stringify(S));set('saveMsg','自動で保存している。')}
  catch{set('saveMsg','保存できない。ブラウザの設定でこのページのデータ保存を許可してほしい。')}
}
function showAway(sec,g){
  const h=Math.floor(sec/3600),m=Math.floor(sec%3600/60);
  $('offT').textContent='留守の間（'+(h?h+'時間':'')+m+'分）の成果';
  const rows=[...['R','SR','SSR','UR','LR'].filter(r=>g[r]).map(r=>[r,fmt(g[r])+'個']),['鉱石','+'+fmt(g.ore)],['卵の化石','+'+fmt(g.eggs)]];
  if(g.found.length)rows.push(['初めての装備',g.found.length>3?g.found.length+'種':g.found.join('、')]);
  if(g.runs)rows.push(['潜行',fmt(g.runs)+'回（敗北'+fmt(g.lose)+'回）']);
  if(g.elite)rows.push(['倒した強敵',fmt(g.elite)+'体']);
  if(g.boss)rows.push(['倒したボス',fmt(g.boss)+'体']);
  for(const k in g.items)rows.push([ITEMS[k].n,'+'+g.items[k]+(k==='flame'?'回分':'')]);
  for(const n of g.opened)rows.push(['新しい沼',n]);
  $('offB').innerHTML=rows.map(([a,b])=>`<tr><td>${a}</td><td>${b}</td></tr>`).join('');
  if(!ui.open){ui.open=true;layout();fit()}                                     // 帯だけだと結果が読めない
  if(!$('off').open)$('off').showModal();
}
function tick(){
  if(stopped)return;
  const now=Date.now(),sec=(now-S.t)/1000;
  S.t=now;
  if(sec<=0)return;                                                       // 時計が戻された時は進めない
  const away=sec>=300;                                                    // PCのスリープ明けも留守として扱う
  if(away)tally=newTally();
  const g=advance(sec);
  if(away){news=[];showAway(Math.min(sec,MAX_AWAY),tally);save()}else showFind(g);
  if(!document.hidden)render();
}


// ----- 組み立て -----
$('tabs').innerHTML=TABS.map(([k,n,i])=>`<button data-t="${k}">${pic([i,''])}${n}</button>`).join('');
$('hero').src=U.hero;view('heroBox','home');view('petScene','wood');view('shopScene','forge');
$('heroBox').insertAdjacentHTML('beforeend',PARTS.map((n,i)=>`<button class="slot g" id="gs${i}" data-i="${i}" aria-label="${n}" style="${i%2?'right':'left'}:16px;top:${44+(i>>1)*63}px"><img id="gi${i}" alt=""><span class="n on" id="gq${i}"></span></button>`).join(''));
const WARE={ore:'i_coins_copper',dig:'i_pick-axe',atk:'i_longsword',def:'i_shield_steel',hp:'i_potion_red_medium',egg:'egg'};
$('shop').innerHTML=Object.keys(SHOP).map(k=>`<div class="ware"><div class="slot ${k==='egg'?'pet':''}">${pic([WARE[k],''])}</div><span>${LABEL[k]}</span><span class="z" id="sl-${k}"></span><button class="act" id="sb-${k}" aria-label="${LABEL[k]}を強化"></button></div>`).join('');

// 中身を作り直しても、押した物にフォーカスを残す
const refocus=(box,q)=>{render();$(box).querySelector(q)?.focus()};
$('tabs').onclick=ev=>{const b=ev.target.closest('button');if(b){ui.tab=b.dataset.t;gearTab='roll';layout();document.querySelector('main').scrollTop=0;render()}};
$('dexSeg').onclick=ev=>{const d=ev.target.dataset.d;if(d){ui.dex=d;layout();render()}};
$('dex').onclick=ev=>{const b=ev.target.closest('button');if(b){dexSel=b.dataset.k;refocus('dex',`[data-k="${dexSel}"]`)}};
$('toggle').onclick=()=>{ui.open=!ui.open;layout();fit();render()};
$('digBtn').onclick=$('digMini').onclick=$('digFight').onclick=()=>{if(stopped)return;const g=clickDig();swing();showFind(g);showGot(g);render()};
$('sites').onclick=ev=>{const b=ev.target.closest('button');if(b){S.site=+b.dataset.l;refocus('sites',`[data-l="${S.site}"]`)}};
$('dexRare').innerHTML=[1,2,3,4,5].map(r=>`<button class="r${r}" data-r="${r}">${TIERS[r]}</button>`).join('');
$('dexRare').onclick=ev=>{const r=+ev.target.dataset.r;if(r){dexRare=r;render()}};
$('dexSites').onclick=ev=>{const b=ev.target.closest('button');if(b){dexArea=+b.dataset.l;refocus('dexSites',`[data-l="${dexArea}"]`)}};
$('heroBox').onclick=ev=>{const b=ev.target.closest('button');if(b){ui.gear=+b.dataset.i;gearMsg='';saveUi();render()}};
$('reroll').onclick=()=>{const i=ui.gear,c=rerollTo(i,S.aim);gearMsg=S.aim&&c?c+'回振り直した。':'';render()};
$('gearSeg').onclick=ev=>{const g=ev.target.dataset.g;if(g){gearTab=g;render()}};
$('stash').onclick=ev=>{const b=ev.target.closest('button');if(b){stashSel=stashOf(ui.gear)[b.dataset.n]||null;refocus('stash',`[data-n="${b.dataset.n}"]`)}};
$('stow').onclick=()=>{const i=ui.gear,was=stashOf(i);stashSel=stow(i)||stashSel;const out=was.find(x=>!S.stash.includes(x));if(out)say('倉庫が一杯なので、'+TIERS[out.g.r||0]+' '+gearName(i,out.g)+'を捨てた',4000);save();render()};
$('wear').onclick=()=>{const n=stashOf(ui.gear).indexOf(stashSel);wear(stashSel);stashSel=stashOf(ui.gear)[n]||null;save();render()};
$('scrap').onclick=()=>{if(confirm(TIERS[stashSel.g.r||0]+' '+gearName(ui.gear,stashSel.g)+'（評価'+quality(ui.gear,stashSel.g)+'）を捨てますか？\n'+(scrapOre(stashSel)?'鉱石'+fmt(scrapOre(stashSel))+'になります。':'')+'元に戻せません。')){scrap(stashSel);save();render()}};
$('junk').onclick=ev=>{const d=+ev.target.dataset.d;if(d){S.junk+=d;save();render()}};   // 端で止める。一周させると、戻す途中で UR まで捨ててしまう
$('gLock').onclick=()=>{S.lock[ui.gear]=!S.lock[ui.gear];render()};
$('aim').onclick=()=>{S.aim={'':'A',A:'S',S:''}[S.aim]||'';render()};
$('flame').onclick=()=>{S.useFlame=!S.useFlame;render()};
const born=p=>{if(p.r>2)party(p.r,petPic(p),petName(p),p.r===5);if(p.r>2)say(TIERS[p.r]+'の'+petName(p)+'が生まれた！',HOLD[TIERS[p.r]])};
$('hatchAll').onclick=()=>{
  let n=0,shiny=0,top=null;
  for(let p;p=hatch();n++){if(p.shiny)shiny++;if(!top||p.r>top.r||p.r===top.r&&petPower(p)>petPower(top))top=p}
  if(top){sel=top.id;born(top);petMsg=n+'匹生まれた。一番は'+TIERS[top.r]+' '+petName(top)+'。'+(shiny?'色違い'+shiny+'匹！':'')}
  render();
};
$('mergeAll').onclick=()=>{petMsg=mergeAll()+'匹を合成した。';render()};
$('hatchMerge').onclick=()=>{bornTop=null;petMsg=fmt(hatchMerge())+'個をかえして合成した。';if(bornTop)born(bornTop);render()};
$('crew').onclick=$('box').onclick=ev=>{const b=ev.target.closest('button');if(b){sel=+b.dataset.id;refocus(ev.currentTarget.id,`[data-id="${sel}"]`)}};
$('petCard').onclick=ev=>{
  const a=ev.target.dataset.a,p=petById(sel);if(!a||!p)return;
  if(a==='go')toggleParty(p);
  if(a==='merge'){const q=fodder(p)[0],r=p.r;if(q){const up=merge(p,q);petMsg=p.r>r?TIERS[p.r]+'に上がった！':up?'個体値の合計が'+up+'上がった。':'個体値は変わらなかった。'}}
  if(a==='evo'&&evolve(p))petMsg=petName(p)+'に進化した！';
  refocus('petCard',`[data-a=${a}]`);
};
$('nodes').onclick=ev=>{const b=ev.target.closest('button');if(b){S.loop=+b.dataset.l;refocus('nodes',`[data-l="${S.loop}"]`)}};
$('lap').onclick=ev=>{const d=+ev.target.dataset.d;if(d){S.loop=clamp(S.loop+d*AREAS.length,S.loop%AREAS.length,S.loops);render()}};
$('goal').onclick=ev=>{const d=+ev.target.dataset.d;if(d){S.goal=GOALS[(GOALS.indexOf(S.goal)+d+GOALS.length)%GOALS.length];render()}};
$('diveBtn').onclick=()=>{
  S.diving=!S.diving;
  if(!S.diving&&S.run)endRun('back');
  S.rest=0;render();
};
for(const k in SHOP)$('sb-'+k).onclick=()=>{buy(k);render()};
$('buyAll').onclick=()=>{buyAll();render()};
$('offClose').onclick=()=>$('off').close();
// 遊び方。項目を1つずつ見せる
$('helpSeg').innerHTML=HELP.map(([n],i)=>`<button data-i="${i}">${n}</button>`).join('');
function showHelp(i){$('helpB').innerHTML=HELP[i][1];$('helpB').scrollTop=0;[...$('helpSeg').children].forEach((b,j)=>b.setAttribute('aria-pressed',j===i))}
$('helpSeg').onclick=ev=>{const i=ev.target.dataset.i;if(i)showHelp(+i)};
$('helpBtn').onclick=()=>{showHelp(0);$('help').showModal()};
$('helpClose').onclick=()=>$('help').close();
function resize(z){z=clamp(Math.round(z*10)/10,.6,2);ui.zoom=z;saveUi();if(host)tell('zoom:'+z);else fit()}
$('size').onclick=ev=>{const d=+ev.target.dataset.d;if(d)resize((host?innerWidth/560:ui.zoom)+d)};
$('size1').onclick=()=>resize(1);
addEventListener('resize',fit);

function restart(s){S=s;dirty();sel=dexArea=0;petMsg=gearMsg='';find={r:'',text:'',until:0};save();render()}
$('reset').onclick=()=>{
  if(confirm('セーブデータを消して最初から始めますか？\n鉱石、装備、ペット、発掘品、固有ドロップがすべて消え、元に戻せません。'))restart(newState());
};
$('export').onclick=()=>{
  if(host)return tell('save:'+JSON.stringify(S));                          // アプリでは保存先を選ぶ画面を出す
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));a.download='沼掘りクロニクル-セーブ.json';a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),10000);
};
$('import').onclick=()=>$('file').click();
$('file').onchange=async ev=>{
  const f=ev.target.files[0];ev.target.value='';if(!f)return;
  let s;
  try{s=loadState(await f.text())}catch{alert('このファイルは読み込めませんでした。書き出したセーブデータか確かめてください。');return}
  if(confirm('今のデータを、このファイルの内容で置き換えますか？\n今のデータは消えます。'))restart(s);
};
// ダウンロード版の窓の操作
if(host){
  document.body.classList.add('host');
  $('winBtns').hidden=$('appSet').hidden=false;
  $('wMin').onclick=()=>tell('min');
  $('wQuit').onclick=()=>{save();tell('quit')};
  $('top').onclick=()=>{ui.top=!ui.top;tell(ui.top?'top1':'top0');saveUi();render()};
  for(const id of ['strip','grip'])$(id).onmousedown=ev=>{if(ev.button===0&&!ev.target.closest('button'))tell('drag')};
  // 縁をつかむと窓の大きさが変わる。番号は Windows の縁の番号（10左 11右 12上 13左上 14右上 15下 16左下 17右下）
  const app=$('app'),edge=ev=>{
    if(ev.target!==app)return 0;
    const b=app.getBoundingClientRect(),c=b.width*.06,x=ev.clientX-b.left,y=ev.clientY-b.top;
    const h=x<c?1:x>b.width-c?2:0,v=y<c?3:y>b.height-c?6:0;
    return h+v&&9+h+v;
  };
  const CUR={10:'ew',11:'ew',12:'ns',15:'ns',13:'nwse',17:'nwse',14:'nesw',16:'nesw'};
  app.onmousemove=ev=>{const c=CUR[edge(ev)];app.style.cursor=c?c+'-resize':''};
  app.onmousedown=ev=>{const e=edge(ev);if(ev.button===0&&e)tell('size:'+e)};
  tell(ui.top?'top1':'top0');
}

// ----- 起動 -----
let raw=null;
try{raw=localStorage.getItem(SAVE_KEY)}catch{}
try{S=raw?loadState(raw):newState()}
catch{S=newState();S.msg='セーブデータが壊れていて読めなかったので、最初から始めた。元のデータはこのPCに残してある。';try{localStorage.setItem(SAVE_KEY+'-broken',raw)}catch{}}  // 読めないデータは捨てずに退避
// 二重に開くと互いのセーブを上書きするので、後から開いた方だけ動かす
try{localStorage.setItem(SAVE_KEY+'-owner',me)}catch{}
addEventListener('storage',ev=>{
  if(ev.key===SAVE_KEY+'-owner'&&ev.newValue!==me){stopped=true;ui.open=true;ui.tab='set';layout();fit();set('saveMsg','別の画面で開かれたので、この画面は止めた。続けるなら再読み込みする。');$('panel').inert=true}
});
layout();fit();
{
  const sec=(Date.now()-S.t)/1000;
  if(raw&&sec>=60){S.t=Date.now();tally=newTally();advance(sec);news=[];showAway(Math.min(sec,MAX_AWAY),tally)}
}
if(!raw)say('遊び方は「設定」で読める',20000);
save();render();
setInterval(tick,100);
setInterval(save,5000);
addEventListener('pagehide',save);
document.addEventListener('visibilitychange',()=>{if(document.hidden)save();else render()});
