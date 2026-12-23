// ゲームで使っている元の絵の、作者と利用条件を CREDITS.md に書き出し、使っている絵のパスを1行ずつ表示する。絵を替えたら実行: node credits.mjs
import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';
const here=path.dirname(fileURLToPath(import.meta.url)),mat='開発/素材候補/',root=path.join(here,'../..');
const src=fs.readFileSync(path.join(here,'bake.mjs'),'utf8'),list=new Function(src.slice(src.indexOf('const X='),src.indexOf('const only='))+';return list')();
const files=[...new Set(Object.values(list).map(o=>o.f))].sort();
// Ancient Beast は絵ごとの作者を公開していないので、公式の一覧で絵を担当した全員を挙げる
// https://github.com/FreezingMoon/AncientBeast-Website/blob/master/contribute/credits.json
const AB='Dread Knight、Katarzyna Zalecka、Intre Lelertaviciute、Ashirox、Clement Foucault、Gabriel Verdon、n-pigeon、Jeepster3D、Mihai Walther、Game Icons、piacenti、Roberto Roch、Rogue Spark、UndeadKitty13、shiroikuro、Ramon Miranda、David Revoy、GetBacon、Bri Arwiie、Fweeb、BetaSector、Nynn、Maggot Master、random223、Oliwia Grambo、StumpyStrust';
function tiff(b){                                        // Exif の Artist と Copyright
  const le=b.toString('latin1',0,2)==='II',u16=o=>le?b.readUInt16LE(o):b.readUInt16BE(o),u32=o=>le?b.readUInt32LE(o):b.readUInt32BE(o),r={},d=u32(4);
  for(let i=0;i<u16(d);i++){const e=d+2+i*12,t=u16(e),c=u32(e+4),o=c>4?u32(e+8):e+8,k={0x13b:'Artist',0x8298:'Copyright'}[t];if(k)r[k]=b.toString('utf8',o,o+c).replace(/\0+$/,'')}
  return r;
}
function meta(b){
  if(b[0]===0xff){                                       // JPEG
    for(let o=2;b[o]===0xff&&b[o+1]!==0xda;o+=2+b.readUInt16BE(o+2))if(b[o+1]===0xe1&&b.toString('latin1',o+4,o+8)==='Exif')return tiff(b.subarray(o+10,o+2+b.readUInt16BE(o+2)));
    return {};
  }
  const png=b.toString('latin1',1,4)==='PNG';let r={};
  for(let o=png?8:12;o<b.length;){
    const l=png?b.readUInt32BE(o):b.readUInt32LE(o+4),t=png?b.toString('latin1',o+4,o+8):b.toString('latin1',o,o+4);let d=b.subarray(o+8,o+8+l);
    if(t==='tEXt'){const [k,v]=d.toString('latin1').split('\0');r[k]=v}
    if(t==='iTXt'){const s=d.toString('utf8'),k=s.split('\0')[0];r[k]=s.slice(s.lastIndexOf('\0')+1)}
    if(t==='eXIf'||t==='EXIF')r={...r,...tiff(d.toString('latin1',0,4)==='Exif'?d.subarray(6):d)};
    o+=png?12+l:8+l+(l&1);
  }
  return r;
}
const by={};
for(const f of files)if(!f.includes('AncientBeast')){
  const m=meta(fs.readFileSync(path.join(root,mat,f)));
  if(!m.Copyright)throw Error('利用条件の記録がない: '+f);
  const who=(m.Artist||'').replace(/^\((unknown)\)$/,'$1').replace(/^\(([^)]*)\)$/,'$1');
  ((by[m.Copyright]??={})[!who||who==='unknown'?'作者の記録なし':who]??=[]).push(path.basename(f));
}
const beast=files.filter(f=>f.includes('AncientBeast')).map(f=>path.basename(f));
const LINK={'GNU GPL v2+':'GNU GPL v2 以降','CC BY-SA 4.0':'CC BY-SA 4.0（https://creativecommons.org/licenses/by-sa/4.0/deed.ja）','CC0':'CC0'};
fs.writeFileSync(path.join(root,'CREDITS.md'),`# 素材の作者と利用条件

どの絵も、大きさ、明るさ、色、切り抜きを変えて使っています。加工の内容は \`開発/src/bake.mjs\`、加工する前の絵は \`開発/素材候補\` にあります。

## Battle for Wesnoth
https://github.com/wesnoth/wesnoth から。作者と条件は、絵のファイルに入っている記録のとおりです。
${Object.entries(by).map(([c,a])=>`\n### ${LINK[c]||c}\n`+Object.entries(a).sort(([x],[y])=>x<y?-1:1).map(([w,n])=>`- **${w}**: ${n.join(', ')}`).join('\n')).join('\n')}

## Ancient Beast
https://github.com/FreezingMoon/AncientBeast と https://ancientbeast.com から。CC BY-SA 4.0（https://creativecommons.org/licenses/by-sa/4.0/deed.ja）
- 使った絵: ${beast.join(', ')}
- 絵ごとの作者は公開されていないため、公式の一覧で絵を担当した全員を挙げます: ${AB}

## 文字
- Zen Antique: SIL Open Font License 1.1（\`app/OFL-ZenAntique.txt\`）

## 部品
- Microsoft Edge WebView2 SDK（\`app/WebView2-LICENSE.txt\`）
`);
for(const f of files)console.log(mat+f);
