const G=require('../../test.js');const days=+process.argv[2]||60,S0={click:process.argv[3]==='0'};
G.S=G.newState();G.S.diving=true;const q=i=>G.STATS.reduce((a,k)=>a+G.S.gear[i][k]/G.cap(i,k),0)/5;
const marks=[1,3,5,10,20,30,60,120,240,480,1440,2880,4320,10080,20160,43200,86400,172800];
for(let min=1;min<=days*1440;min++){
  G.S.loop=min%60<30?G.S.loops:Math.max(0,G.S.loops-1);G.S.site=Math.min(7,G.S.loops);G.advance(60);
  if(min>60&&min%60)continue;
  if(!S0.click&&min<=30)for(let i=0;i<120;i++)G.clickDig();   // 初めの30分は1分に120回手で掘る
  for(let i=0;i<6;i++){const v=(g)=>g.atk*2+g.def*2+g.hp+g.dig*4,b=G.stashOf(i).sort((x,y)=>v(y.g)-v(x.g))[0];if(b&&v(b.g)>v(G.S.gear[i]))G.wear(b)}
  const want=min<20?.45:min<120?.5:.6;
  for(let i=0;i<6;i++){let n=0;while(q(i)<want&&n++<200&&G.rerollCost(i)<G.S.ore/5){G.S.lock[i]=false;G.S.useFlame=true;if(!G.reroll(i))break}}
  if(min>5)G.buyAll();
  G.hatchMerge();const v=x=>(x.atk+x.def+x.spd)*(1+.3*x.evo)*[1,1.3,1.8,2.6,4,6][x.r];
  G.S.party=G.S.pets.slice().sort((x,y)=>v(y)-v(x)).slice(0,3).map(p=>p.id);while(G.S.pets.length&&G.evolve(G.S.pets.find(p=>p.id===G.S.party[0])));G.touch();
  if(marks.includes(min)){const s=G.S,st=G.stats(),f=G.fmt;console.log(min+'分',G.AREAS[Math.floor((s.best-1)/100)%8]?.n,((s.best-1)%100)+1+'階','loops',s.loops,'ore',f(s.ore),'atk',f(st.atk),'def',f(st.def),'hp',f(st.hp),'dig',st.dig.toFixed(2),'着用',s.gear.map(g=>g.r||0).join(''),'発掘',s.relics.filter(x=>x).length,'店',Object.values(s.shop).join('/'),Object.values(s.items).join(','))}
}
