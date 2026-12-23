// 素材候補の絵を、ゲームで使う大きさと明るさに直して img/ に出す。絵を足した時だけ実行: node bake.mjs
import {spawn} from 'child_process';import fs from 'fs';import path from 'path';import os from 'os';import {fileURLToPath} from 'url';
const here=path.dirname(fileURLToPath(import.meta.url)),mat=path.join(here,'../素材候補'),out=path.join(here,'img');
const X='追加_Wesnoth/',C='生き物_Wesnoth/',A='武器_Wesnoth/',B='怪物_AncientBeast/';
const list={};
// 生き物。[ファイル, 左向きなら1（右向きに揃える）, 明るさなど]
const beasts={
  hero:[X+'explorer.webp',1,'brightness(1.12)'],
  // ペット
  pig:[C+'piglet.webp'],boar:[C+'woodland_boar.webp',0,'brightness(1.2)'],monax1:[C+'small-icemonax.webp'],monax2:[C+'big-icemonax.webp'],croc:[C+'crocodile.webp',0,'brightness(1.25)'],dragon:[C+'fire-dragon.webp'],
  falcon1:[C+'falcon.webp',0,'brightness(1.15)'],falcon2:[C+'falcon-elder.webp',0,'brightness(1.3)'],roc:[C+'roc.webp',0,'brightness(1.3)'],nibbler:[C+'nibbler.webp',1],crab:[C+'scorpion-rock.webp'],
  squid:[C+'cuttlefish.webp'],kraken:[C+'kraken.webp',1],firecat:[C+'redtail-cat.webp',0,'brightness(1.5)'],dragonfly:[C+'dragonfly.webp'],bunny:[B+'Snow Bunny.png'],stoat:[C+'stoat.webp'],
  ant1:[C+'ant-giant.webp'],ant2:[C+'ant-soldier.webp'],ant3:[C+'ant-queen.webp',0,'brightness(1.2)'],raven1:[C+'raven.webp',0,'brightness(1.6)'],raven2:[C+'war-harbinger.webp',0,'brightness(1.5)'],raven3:[C+'herald.webp',0,'brightness(1.5)'],
  starcat1:[C+'jumpcat.webp',0,'brightness(1.5)'],starcat2:[C+'tritail-cat.webp'],eye:[B+'Cycloper.png'],egg:[C+'ant-egg.webp'],
  bat1:[C+'bat.webp',0,'brightness(1.8)'],bat2:[C+'bat-dread.webp',0,'brightness(1.4)'],bigrat:[C+'giant-rat.webp',0,'brightness(1.5)'],hunter:[C+'caribe-hunter.webp'],horsew:[C+'white-horse.webp'],antf1:[C+'ant-fire.webp'],antf2:[C+'ant-firebane.webp'],
  horse1:[C+'great-horse.webp',0,'brightness(1.15)'],horse2:[C+'black-stallion.webp',0,'brightness(1.25)'],bearw:[C+'bear-alt.webp',0,'grayscale(.85) brightness(1.7)'],gryphon:[C+'gryphon.webp',0,'brightness(1.2)'],spiderw:[C+'jumping-spider.webp',0,'brightness(1.15)'],spiderr:[C+'jumping-spider.webp',0,'hue-rotate(150deg) saturate(1.3) brightness(1.15)'],bear1:[C+'bear-alt.webp'],bear2:[C+'bear.webp'],
  headless:[B+'Headless.png'],scav:[B+'Scavenger.png',0,'brightness(1.1)'],scorp1:[C+'scorpion.webp',0,'brightness(1.15)'],scorp2:[C+'scamperer.webp'],scorp3:[C+'scuttler.webp'],wyvern:[C+'wyvern.webp',1],nightmare:[C+'nightmare.webp',0,'brightness(1.5)'],gumble:[B+'Gumble.png'],
  // 雑魚
  mud:[C+'mudcrawler.webp',0,'brightness(1.3)'],bat:[C+'bat-red.webp',0,'brightness(1.3)'],bone:[X+'skeleton.webp'],leech:[C+'deep-tentacle.webp',0,'brightness(1.2)'],
  seahorse:[C+'seahorse.webp'],fish:[C+'caribe.webp'],corpse:[X+'walking-corpse.webp'],flame:[C+'fire_guardian.webp'],lava:[B+'Infernal.png'],fireant:[C+'ant-firebomb.webp'],
  snow1:[X+'snowball.webp'],yeti:[C+'yeti.webp'],snow2:[X+'snowgolem.webp'],rat:[X+'zombie-rat.webp',0,'brightness(1.2)'],scarab:[C+'scarab.webp'],bonefish:[X+'zombie-fish.webp',0,'brightness(1.2)'],
  bonearmor:[X+'revenant.webp',0,'brightness(1.3)'],naiad:[C+'naiad.webp'],starbug:[X+'zombie-bug.webp'],shadow:[X+'shadow.webp',0,'brightness(1.1)'],ghost:[X+'ghost.webp',0,'brightness(1.2)'],hand:[X+'soulless.webp',0,'brightness(1.2)'],
  // 強敵
  draug:[X+'draug.webp',0,'brightness(1.5)'],horn:[B+'Horn Head.png',0,'brightness(1.12)'],priest:[B+'Dark Priest gold.png',0,'brightness(1.4)'],scorpion:[C+'scorpion-elder.webp',0,'brightness(1.15)'],lizard:[X+'skirmisher.webp'],rock:[X+'troll-rocklobber.webp',0,'brightness(1.15)'],
  // ボス
  doll:[B+'Cyber Wolf.png',0,'brightness(1.15)'],giantmud:[C+'giant-mudcrawler.webp',0,'brightness(1.3)'],lich:[X+'brown-lich.webp',0,'brightness(1.25)'],asher:[B+'Asher.png'],tree:[X+'ancient-wose.png'],mole:[B+'Stomper.png',0,'brightness(1.4)'],serpent:[C+'water-serpent.webp',0,'brightness(1.2)'],fungus:[B+'Uncle Fungus.png',0,'brightness(1.15)'],
  wraith:[C+'fire_wraith_A.webp'],seaserpent:[C+'sea-serpent.webp'],turtle:[C+'big-icemonax.webp',0,'sepia(1) saturate(4) hue-rotate(-28deg) brightness(.85)'],impaler:[B+'Impaler.png'],antqueen:[C+'ant-fire-queen.webp',0,'brightness(1.15)'],bonebeast:[B+'Nutcase.png',0,'brightness(1.2)'],toad:[X+'ghoul.webp'],reaper:[X+'spectre.webp',0,'brightness(1.2)'],
  naga:[X+'myrmidon.webp',0,'brightness(1.4)'],pharaoh:[X+'ancient-lich.webp',0,'brightness(1.2)'],vehemoth:[B+'Vehemoth.png',0,'brightness(1.1)'],wyrm:[B+'Golden Wyrm.png',0,'brightness(1.1)'],rider:[X+'skeletal_rider.webp'],abolished:[B+'Abolished.png'],chimera:[B+'Chimera.png',0,'brightness(1.3)'],
};
for(const [k,[f,flip,filter]] of Object.entries(beasts))list[k]={f,w:k==='hero'?400:330,flip,filter,trim:1};
// 風景。[ファイル, 画面用の切り抜き, 帯用の切り抜き, 明るさ]（切り抜きは x,y,幅,高さ の割合）
const views=[
  ['swamp-02.jpg',[0,.04,1,.96],[.14,.55,.72,.265],1.8,2.1],['landscape-coast.webp',[.42,.1,.58,.9],[.42,.42,.58,.213],1.15,1.2],['landscape-lava.webp',[0,0,1,1],[0,.5,1,.368],1.2,1.35],
  ['winter.webp',[.12,0,.48,1],[0,.55,.6,.442],1.1,1.15],['landscape-mountains-05.webp',[.12,.05,.88,.95],[.1,.62,.8,.294],1.35,1.6],['landscape-battlefield_nohumans.webp',[0,0,1,1],[0,.42,1,.37],1.15,1.3],
  ['landscape-desert.webp',[.1,.05,.8,.95],[0,.6,1,.4],1,1.1],['swamp-01.webp',[0,0,1,1],[0,.25,1,.368],1.35,1.35]];
views.forEach(([f,a,b,l1,l2],i)=>{list['b'+i]={f:X+f,w:1096,crop:a,filter:`brightness(${l1})`};list['w'+i]={f:X+f,w:956,crop:b,filter:`brightness(${l2})`}});
Object.assign(list,{home:{f:X+'swamp-03.jpg',w:1096,crop:[.1,.05,.8,.75],filter:'brightness(1.55)'},wood:{f:X+'grim-altar.jpg',w:1096,crop:[0,.1,1,.7],filter:'brightness(1.2)'},forge:{f:X+'blacksmith.webp',w:1024,crop:[0,.15,1,.75],filter:'brightness(1.25)'},shelf:{f:X+'wesmere.webp',w:1096,crop:[0,0,.9,1],filter:'brightness(1.25)'}});
// 道具の小さい絵。黒い背景のまま、縁の飾り枠だけ落とす
const icons={[A]:'pick-axe longsword chakram fireball fist hammer cleaver dagger-human dagger-curved dagger-undead sword-human sword-orcish sword-elven sword-flaming sword-holy battleaxe battleaxe-undead greatsword-human greatsword-orcish trident trident2-pierce trishula hatchet hammer-dwarven hammer-dwarven-runic glaive dragonstaff sickle spear bow-elven club mace-spiked mace-and-chain axe-crude axe-deathblade saber-human staff-elven-star staff-elven scythe scimitar warblade fist-human fist-troll fist-yeti tekko claws-animal claws-drake claws-shadow claws-flaming foot-shoe foot-boot gaze touch-undead magic-missile mud-glob ram druidstaff fangs-snake baneblade',
  [X]:'jewelry_ring_prismatic stone_ring jewelry_necklace_amber amla-default herb-bag potion_green_small potion_red_medium scroll_red skull_ring helmet_crested steel_armor greaves ankh_necklace coins_copper shield_steel shield_polished bag armor_leather tunic_elven breastplate cuirass_leather_studded armor-chain cuirass_muscled breastplate2 jewelry_butterfly_pin ring_gold helmet_leather-cap hat-huntsman helmet_chain-coif helmet_frogmouth helmet_corinthian helmet_shiny helmet_conical helmet_great2 helmet_bascinet circlet_winged sandals boots_elven book2'};
for(const d in icons)for(const n of icons[d].split(' '))list['i_'+n]={f:d+n+'.png',icon:1,w:52};
// 下の切り替えに使う分は、黒い背景を抜く
for(const [k,f] of [['n_dig',A+'pick-axe'],['n_gear',A+'longsword'],['n_shop',A+'hammer'],['n_dex',X+'book'],['n_set',X+'stone_ring']])list[k]={f:f+'.png',icon:1,cut:1,w:52};

const only=process.argv.slice(2);
const ch=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--remote-debugging-port=9334','--user-data-dir='+fs.mkdtempSync(path.join(os.tmpdir(),'numa-')),'--no-first-run','about:blank'],{stdio:'ignore'});
try{
  let t;for(let i=0;i<40&&!t;i++){await new Promise(r=>setTimeout(r,250));try{t=(await(await fetch('http://127.0.0.1:9334/json')).json()).find(x=>x.type==='page')}catch{}}
  const ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
  let id=0;const pend={};ws.onmessage=m=>{const d=JSON.parse(m.data);pend[d.id]?.(d)};
  const cmd=(method,params={})=>new Promise(r=>{pend[++id]=r;ws.send(JSON.stringify({id,method,params}))});
  const bake=async(url,o)=>{
    const im=new Image();im.src=url;await im.decode();
    let [x,y,w,h]=(o.crop||[0,0,1,1]).map((v,i)=>Math.round(v*(i%2?im.naturalHeight:im.naturalWidth)));
    if(o.icon){x=y=4;w=h=52}
    if(o.trim){const c=new OffscreenCanvas(w,h),g=c.getContext('2d');g.drawImage(im,0,0);const d=g.getImageData(0,0,w,h).data;let a=w,b=h,e=0,f=0;
      for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(d[(j*w+i)*4+3]>40){a=Math.min(a,i);e=Math.max(e,i);b=Math.min(b,j);f=Math.max(f,j)}
      x=a;y=b;w=e-a+1;h=f-b+1}
    const k=Math.min(1,o.w/(o.trim?Math.max(w,h):w)),c=document.createElement('canvas');c.width=Math.round(w*k);c.height=Math.round(h*k);
    const g=c.getContext('2d');if(o.filter)g.filter=o.filter;g.imageSmoothingQuality='high';if(o.flip){g.translate(c.width,0);g.scale(-1,1)}
    g.drawImage(im,x,y,w,h,0,0,c.width,c.height);
    if(o.cut){                                                            // 端からつながった暗い所だけ透明にする
      const W=c.width,H=c.height,q=g.getImageData(0,0,W,H),d=q.data,seen=new Uint8Array(W*H),st=[],lum=i=>Math.max(d[i*4],d[i*4+1],d[i*4+2]);
      for(let i=0;i<W;i++)st.push(i,(H-1)*W+i,i*W,i*W+W-1);
      while(st.length){const i=st.pop();if(seen[i]||lum(i)>62)continue;seen[i]=1;const X=i%W;if(X)st.push(i-1);if(X<W-1)st.push(i+1);if(i>=W)st.push(i-W);if(i<W*(H-1))st.push(i+W)}
      for(let i=0;i<W*H;i++)if(seen[i])d[i*4+3]=Math.max(0,(lum(i)-38)*8);
      g.putImageData(q,0,0)}
    return c.toDataURL('image/webp',o.icon?.9:.8)};
  let sum=0;if(!only.length)for(const f of fs.readdirSync(out))if(!list[f.slice(0,-5)])fs.unlinkSync(path.join(out,f));   // 使わなくなった絵を消す
  for(const [k,o] of Object.entries(list)){
    if(only.length&&!only.includes(k))continue;
    const url=`data:image/${{'.png':'png','.jpg':'jpeg','.webp':'webp'}[path.extname(o.f)]};base64,`+fs.readFileSync(path.join(mat,o.f),'base64');
    const r=await cmd('Runtime.evaluate',{expression:`(${bake})(${JSON.stringify(url)},${JSON.stringify(o)})`,awaitPromise:true,returnByValue:true}),v=r.result?.result?.value;
    if(!v)throw Error(k+' '+JSON.stringify(r.result?.exceptionDetails||r.error));
    const b=Buffer.from(v.split(',')[1],'base64');sum+=b.length;fs.writeFileSync(path.join(out,k+'.webp'),b);
  }
  console.log(Object.keys(list).length+'枚',Math.round(sum/1024)+'KB');
  await cmd('Browser.close').catch(()=>{});
}finally{ch.kill()}
process.exit();
