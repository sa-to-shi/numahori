"use strict";
// ===== ゲームの計算（画面には触らない。test.js から単体で読み込む） =====
const SAVE_KEY='numahori-save3', ROUND=.25, FLOORS=100, GATE=50, BOX=100, PARTY=3, FLAME_USES=20, STASH=8;   // STASH=倉庫に部位ごとにしまえる数
const MAX_AWAY=7*86400;            // shortcut: 留守の計算は7日分まで。もっと長く空ける人が出たら伸ばす
const RARES=['LR','UR','SSR','SR','R'];
const BASE={R:.005,SR:.0005,SSR:.0003,UR:.0001,LR:.00005};
const RATE_TOP=10;                 // 探知石や固有能力をいくら積んでも、元の確率の10倍まで
const DROP={b:.0003,e:.0003,l:.00005}; // 固有ドロップ率。b=ボス e=強敵 l=ボスが落とすLR装備。天井なし

// 沼は8つ、それぞれ100階。前の沼の50階を越えると次が開く。8つ目の先は2周目として1つ目に戻る
// lord=30階の主 king=100階の主
const AREAS=[
  {n:'泥見沼',pre:'',soil:['泥炭層','青粘土層'],mobs:['泥だまり','沼コウモリ','さまよう骨','大ヒル'],lord:'鬼火の亡者',king:'沼の古王'},
  {n:'白塩湖',pre:'塩漬けの',soil:['塩殻層','白泥層'],mobs:['ウミウマ','沈み魚','塩の亡者'],lord:'潮溜まりの大海蛇',king:'塩柱の古王'},
  {n:'焔ヶ淵',pre:'灼けた',soil:['火山灰層','溶岩層'],mobs:['火の精','溶岩だまり','火吹きアリ'],lord:'火口の大亀',king:'火口の古王'},
  {n:'凍み穴',pre:'凍てつく',soil:['霜土層','永久氷層'],mobs:['雪こぞう','雪男','氷人形'],lord:'氷角の大鹿',king:'氷室の古王'},
  {n:'錆鉄沼',pre:'錆びた',soil:['赤錆層','鉄くず層'],mobs:['釘ネズミ','青鉄虫'],lord:'鉄喰いの大蟻',king:'炉の古王'},
  {n:'骨埋沢',pre:'骨だけの',soil:['骨粉層','化石層'],mobs:['骨魚','骨鎧の兵'],lord:'骨角の獣',king:'骸の古王'},
  {n:'星落沼',pre:'星憑きの',soil:['星砂層','隕鉄層'],mobs:['星の水虫','隕石虫'],lord:'星を呑む大蛙',king:'星の古王'},
  {n:'底無し',pre:'虚ろな',soil:['黒曜層','無名層'],mobs:['影法師','さまよう外套','掴む手'],lord:'底の見張り',king:'名のない古王'},
];
const areaOf=loop=>loop%AREAS.length;
const areaName=loop=>AREAS[areaOf(loop)].n+(loop>=AREAS.length?' '+(Math.floor(loop/AREAS.length)+1)+'周目':'');

const PARTS=['武器','兜','鎧','手甲','長靴','飾り'];
const STATS=['atk','def','hp','crit','ore','dig'];         // dig は100で1秒に1回
const LABEL={atk:'攻撃力',def:'防御力',hp:'体力',crit:'会心率',ore:'鉱石の量',dig:'自動発掘',egg:'卵の出やすさ',elem:'属性',regen:'階ごとの回復',all:'攻撃・防御・体力・鉱石・自動発掘'};
const CAPS=[{atk:50,def:10,hp:40,crit:12,ore:8,dig:10},{atk:8,def:30,hp:60,crit:6,ore:10,dig:5},{atk:10,def:50,hp:150,crit:4,ore:6,dig:5},
  {atk:30,def:15,hp:30,crit:10,ore:14,dig:20},{atk:10,def:25,hp:60,crit:6,ore:12,dig:15},{atk:25,def:25,hp:80,crit:14,ore:10,dig:10}];

// 発掘装備。沼8つ×レア度4つ×部位6つの192種と、固有能力を持つLRが、掘って出る16種とボスが落とす10種
// セーブは並びの番号で覚えている。種類を足す時は必ず一番後ろに足す
// a=沼 r=レア度 p=部位 n=名前 u=固有能力[種類, 効き, 説明]。同じ物を倍の数見つけるごとにLvが上がり、持っていなくても効く
const TIERS=['N','R','SR','SSR','UR','LR'];
const GEAR_MUL=[1,1.3,1.8,2.6,4,6];                      // レア度による数値の上限の倍率
const PRE=[['泥まみれの','沼鉄の','古沼の','泥王の'],['塩かぶりの','貝殻の','真珠の','海神の'],['煤けた','黒曜の','溶岩の','噴火竜の'],['霜つきの','青氷の','氷柱の','白狼の'],
  ['赤錆の','鋼の','歯車の','炉王の'],['骨粉の','肋骨の','竜骨の','骸王の'],['星砂の','隕鉄の','流星の','天球の'],['影の','虚ろの','奈落の','無名の']];
const ARMS=[['鉈','長剣','戦斧','大剣'],['小刀','三叉槍','銛','宝槍'],['手斧','大槌','薙刀','竜杖'],['鎌','槍','長弓','聖剣'],['棍棒','蛮刀','戦鎚','神鎚'],['斧','鎖鉄球','骨斧','魔剣'],['短刀','細剣','円月輪','星杖'],['短剣','大鎌','曲剣','魔刃']];
const WEAR=[['頭巾','革鎧','手袋','草鞋','小袋'],['鉢金','胸当て','籠手','革靴','護符'],['面兜','甲冑','鉄拳','軍靴','首飾り'],['冠','大鎧','剛腕','具足','宝珠']];
const KIND=[];
for(let a=0;a<8;a++)for(let r=1;r<5;r++)for(let p=0;p<6;p++)KIND.push({a,r,p,n:PRE[a][r-1]+(p?WEAR[r-1][p-1]:ARMS[a][r-1])});
const DIG_LR=KIND.length;
[[0,'沼哭き',['pierce',1,'敵を倒した時、余ったダメージが次の敵に届く。']],[4,'底踏み',['twin',.5,'掘るたびに50%の確率で、もう1回掘る。']],
 [2,'潮満ちの鎧',['steal',.03,'与えたダメージの3%だけ体力が戻る。']],[5,'深海の灯',['eggs',1,'卵の化石が2倍出やすくなる。']],
 [0,'焔裂き',['sweep',.3,'攻撃の30%が、残りの敵全員にも届く。']],[1,'火口の眼',['open',1,'体力が減っていない敵へのダメージが2倍になる。']],
 [3,'凍み手',['frost',.25,'敵の攻撃力を25%下げる。']],[1,'氷室の静寂',['dodge',.2,'20%の確率で、敵の攻撃をすべてかわす。']],
 [3,'錆喰らい',['d2a',.5,'防御力の50%を攻撃力に足す。']],[2,'炉心の鎧',['auto',1,'自動発掘が2倍になる。']],
 [0,'骨断ち',['exec',.15,'狙った敵の体力が15%を切ると、その場で倒す。']],[2,'二度目の骨',['revive',1,'潜るたびに1度だけ、倒れても体力半分で立ち上がる。']],
 [5,'願い星',['luck',.5,'レア度の出る確率が1.5倍になる。']],[4,'流星の靴',['rest',.2,'階を進むごとの回復が20%増える。']],
 [1,'名を消す面',['crit3',1,'会心のダメージが2倍から3倍になる。']],[3,'底さらい',['hand',9,'手で掘ると、1度に10回分掘れる。']],
].forEach(([p,n,u],i)=>KIND.push({a:i>>1,r:5,p,n,u}));
const BOSS_LR=KIND.length;                               // ここからボスのLR。10階ごとのボスと同じ並び
[[3,'からくり腕',['twice',.3,'30%の確率で2回攻撃する。']],[2,'巨人の泥肌',['last',.5,'体力が3割を切ると、受けるダメージが半分になる。']],[1,'沼主の角兜',['slay',.5,'ボスへのダメージが50%増える。']],
 [5,'禁書の栞',['keep',1,'敗北しても、拾った素材を失わない。']],[1,'石像の一ツ目',['hunt',1,'強敵へのダメージが2倍になる。']],[4,'根走り',['root',.02,'攻撃するたびに体力が2%戻る。']],
 [0,'モグラ王の爪',['rich',1,'掘って出る鉱石が2倍になる。']],[0,'大蛇の牙',['venom',.01,'狙った敵に、毎回その最大体力の1%の毒を与える。']],[2,'主の背甲',['thorn',1,'受けたダメージを、攻撃してきた敵にそのまま返す。']],[5,'古王の額飾り',['king',.5,'攻撃力・防御力・体力が50%増える。']],
].forEach(([p,n,u])=>KIND.push({a:0,r:5,p,n,u}));
const LV_STAT=['atk','hp','def','crit','dig','ore'], LV_UP=[0,.005,.02,.05,.1,.2];   // 図鑑のLvで上がる物（部位ごと）と、1Lvの効き
const relicLv=n=>n?Math.floor(Math.log2(n))+1:0;
const lvUp=k=>LV_UP[k.r]*(k.p===3?20:1);                 // 会心率だけは%で足す

const IVS=['atk','def','spd'], IV_NAME={atk:'攻撃',def:'防御',spd:'素早さ'};
// セーブは種類を番号で覚えているので、足す時は必ず一番後ろに足す。
// どの沼にも N から LR までいる。レア度を掘る時と同じ rates() で決めてから、今掘っている沼（S.site）のそのレア度の種類を選ぶ。
// 全種類そろっても箱（BOX）に空きが残るようにする
// a=どの沼にいるか r=レア度 m=個体値の効き t=特技（個体値が31で書いてある値になる）
const SPECIES=[
  {a:0,r:0,names:['ヌマブタ','ドロブタ','オオヌシイノシシ'],m:{atk:1,def:1,spd:1},t:['ore',.1]},
  {a:0,r:0,names:['イシガメ','ヨロイガメ','ガンバンガメ'],m:{atk:.8,def:1.4,spd:.8},t:['def',.1]},
  {a:0,r:2,names:['アカリイモリ','ホムライモリ','エンリュウ'],m:{atk:1.3,def:.8,spd:.9},t:['elem',.1]},
  {a:0,r:1,names:['アシタカ','カマタカ','アラシワシ'],m:{atk:.9,def:.8,spd:1.3},t:['dig',.1]},
  {a:0,r:1,names:['ドロナマズ','オオナマズ','ジナラシ'],m:{atk:1.2,def:1.1,spd:.7},t:['hp',.15]},
  {a:1,r:0,names:['シオマネキ','ハサミガシラ','ダイカイコウ'],m:{atk:1.4,def:1.2,spd:.6},t:['atk',.15]},
  {a:1,r:1,names:['カサイカ','オボロイカ','ダイオウイカ'],m:{atk:.7,def:1.2,spd:1.2},t:['regen',.05]},
  {a:2,r:1,names:['ホノオネコ','カザンネコ','ヤマヤキ'],m:{atk:1.6,def:.8,spd:1},t:['elem',.25]},
  {a:2,r:0,names:['ヤケトンボ','オニヤケトンボ','ジゴクトンボ'],m:{atk:1.2,def:.6,spd:1.6},t:['dig',.2]},
  {a:3,r:0,names:['ユキウサギ','ツララウサギ','フブキウサギ'],m:{atk:.8,def:1.1,spd:1.6},t:['egg',.3]},
  {a:3,r:1,names:['シモイタチ','ユキイタチ','ハクギンイタチ'],m:{atk:1.5,def:1,spd:1.2},t:['crit',6]},
  {a:4,r:0,names:['テツアリ','ハガネアリ','ジュウオウアリ'],m:{atk:1.7,def:1.3,spd:.7},t:['atk',.25]},
  {a:5,r:0,names:['ホネガラス','シロガラス','ヨミガラス'],m:{atk:1.3,def:.9,spd:1.7},t:['hp',.3]},
  {a:6,r:0,names:['ホシネコ','ナガレネコ','ギンガネコ'],m:{atk:1.5,def:1.4,spd:1.2},t:['ore',.4]},
  {a:7,r:1,names:['ヒトツメ','オオヒトツメ','センリガン'],m:{atk:1.6,def:1.6,spd:1.6},t:['all',.25]},
  {a:0,r:0,names:['ヨイコウモリ','ヤミコウモリ','オオヤミコウモリ'],m:{atk:1.1,def:.7,spd:1.4},t:['crit',3]},
  {a:0,r:0,names:['ドロネズミ','ドブネズミ','ヌマノオオネズミ'],m:{atk:.9,def:.9,spd:1.3},t:['egg',.1]},
  {a:0,r:3,names:['コケジシ','モリジシ','ヌマジシ'],m:{atk:1.2,def:1,spd:1.1},t:['dig',.12]},
  {a:0,r:4,names:['ミズヘビ','ミズチ','ヌマミズチ'],m:{atk:1.2,def:1.3,spd:.8},t:['hp',.15]},
  {a:0,r:5,names:['ヌマヒリュウ','ミドリヒリュウ','ヌマリュウオウ'],m:{atk:1.2,def:1.1,spd:1.2},t:['all',.08]},
  {a:1,r:0,names:['キバウオ','ヨロイキバウオ','オオキバヌシ'],m:{atk:1.5,def:1,spd:.8},t:['crit',4]},
  {a:1,r:2,names:['シオウマ','シラナミウマ','ナミノリウマ'],m:{atk:1,def:1.1,spd:1.4},t:['def',.15]},
  {a:1,r:3,names:['タツノコ','シオタツ','ウミタツ'],m:{atk:1.1,def:1.2,spd:1.2},t:['ore',.15]},
  {a:1,r:4,names:['シオガメ','オオシオガメ','ホウライガメ'],m:{atk:1,def:1.8,spd:.7},t:['hp',.2]},
  {a:1,r:5,names:['ウミヘビ','オオウミヘビ','リュウグウヌシ'],m:{atk:1.5,def:1.2,spd:1},t:['all',.1]},
  {a:2,r:0,names:['ヒアリ','ホムラアリ','ゴウカアリ'],m:{atk:1.5,def:1.1,spd:.8},t:['atk',.2]},
  {a:2,r:2,names:['アカゲウマ','ヒノウマ','ゴウエンウマ'],m:{atk:1.1,def:1,spd:1.4},t:['hp',.2]},
  {a:2,r:3,names:['トケイワ','ヨウガンジュウ','マグマジュウ'],m:{atk:1.6,def:1.3,spd:.6},t:['elem',.25]},
  {a:2,r:4,names:['ヒノトリ','ホムラドリ','フシチョウ'],m:{atk:1.3,def:.8,spd:1.5},t:['regen',.06]},
  {a:2,r:5,names:['カザンガメ','ヨウガンガメ','カコウヌシ'],m:{atk:1.3,def:2,spd:.6},t:['all',.12]},
  {a:3,r:0,names:['シモグモ','コオリグモ','フブキグモ'],m:{atk:1.2,def:1,spd:1.4},t:['dig',.2]},
  {a:3,r:2,names:['ユキグマ','ツララグマ','ヒョウガグマ'],m:{atk:1.3,def:1.6,spd:.7},t:['def',.25]},
  {a:3,r:3,names:['ユキザル','ツララザル','フブキザル'],m:{atk:1.7,def:1.2,spd:.8},t:['atk',.25]},
  {a:3,r:4,names:['コオリオオカミ','ツララオオカミ','フブキオオカミ'],m:{atk:1.5,def:1,spd:1.3},t:['crit',6]},
  {a:3,r:5,names:['コオリヅノ','ツララヅノ','ヒムロヌシ'],m:{atk:1.4,def:1.2,spd:1.4},t:['all',.15]},
  {a:4,r:0,names:['サビネズミ','テツネズミ','ハガネネズミ'],m:{atk:1.1,def:1.3,spd:1.4},t:['egg',.3]},
  {a:4,r:1,names:['サビグモ','テツグモ','ハガネグモ'],m:{atk:1.5,def:.9,spd:1.4},t:['crit',6]},
  {a:4,r:2,names:['アカガネグマ','クロガネグマ','ジュウオウグマ'],m:{atk:1.4,def:1.7,spd:.7},t:['hp',.3]},
  {a:4,r:3,names:['アオガネムシ','ルリガネムシ','タマガネムシ'],m:{atk:1,def:1.9,spd:.9},t:['ore',.3]},
  {a:4,r:4,names:['カラクリオオカミ','テツオオカミ','ハガネオオカミ'],m:{atk:1.7,def:1.2,spd:1.1},t:['dig',.3]},
  {a:4,r:5,names:['テツクイ','オオテツクイ','ロノジョオウ'],m:{atk:1.6,def:1.6,spd:.9},t:['all',.18]},
  {a:5,r:0,names:['カセキウオ','シロカセキウオ','コダイギョ'],m:{atk:1.5,def:1.4,spd:1},t:['hp',.3]},
  {a:5,r:1,names:['ホネヒロイ','ホネアサリ','ホネクイドリ'],m:{atk:1.2,def:1.1,spd:1.7},t:['ore',.35]},
  {a:5,r:2,names:['カオナシムシ','ホネカマムシ','ムクロカマムシ'],m:{atk:1.9,def:1,spd:1.1},t:['elem',.35]},
  {a:5,r:3,names:['カセキリュウ','コダイリュウ','タイコリュウ'],m:{atk:1.9,def:1.3,spd:.9},t:['atk',.35]},
  {a:5,r:4,names:['ホネクダキ','イワクダキ','ヤマクダキ'],m:{atk:1.5,def:2,spd:.6},t:['def',.35]},
  {a:5,r:5,names:['ホネヅノ','オオホネヅノ','ムクロヌシ'],m:{atk:1.7,def:1.4,spd:1.2},t:['all',.2]},
  {a:6,r:0,names:['ホシムシ','ナガレムシ','スイセイムシ'],m:{atk:1.4,def:1,spd:1.8},t:['dig',.3]},
  {a:6,r:1,names:['ホシサソリ','ナガレサソリ','ギンガサソリ'],m:{atk:1.8,def:1.5,spd:.9},t:['crit',7]},
  {a:6,r:2,names:['ホシタカ','ナガレタカ','スイセイダカ'],m:{atk:1.4,def:1,spd:2},t:['egg',.4]},
  {a:6,r:3,names:['ホシビケモノ','ナガレビケモノ','スイセイケモノ'],m:{atk:1.8,def:1.2,spd:1.3},t:['elem',.4]},
  {a:6,r:4,names:['ホシリュウ','ナガレリュウ','ギンガリュウ'],m:{atk:1.9,def:1.4,spd:1.1},t:['atk',.4]},
  {a:6,r:5,names:['ホシノミガエル','ツキノミガエル','ソラノミガエル'],m:{atk:1.4,def:2,spd:1.1},t:['all',.22]},
  {a:7,r:0,names:['ムニムニ','オオムニムニ','ムニムニヌシ'],m:{atk:1.3,def:2,spd:1.4},t:['egg',.45]},
  {a:7,r:0,names:['カゲヒル','ヤミヒル','ウツロヒル'],m:{atk:1.9,def:1.2,spd:1.5},t:['regen',.08]},
  {a:7,r:2,names:['ヨルノウマ','ヤミヨウマ','トコヨウマ'],m:{atk:1.7,def:1.3,spd:1.9},t:['hp',.45]},
  {a:7,r:3,names:['ヤミイカ','ソコナシイカ','シンエンイカ'],m:{atk:1.5,def:1.9,spd:1.4},t:['def',.45]},
  {a:7,r:4,names:['ヤミオオトリ','ヨルオオトリ','トコヨオオトリ'],m:{atk:1.8,def:1.2,spd:2},t:['dig',.4]},
  {a:7,r:5,names:['ソコノケモノ','ナナシノケモノ','ソコナシヌシ'],m:{atk:2,def:1.7,spd:1.5},t:['all',.25]},
];
// ボスは10階ごと。それぞれ別の固有ドロップを持つ。30階と100階は沼ごとに違う主になる
const BOSSES=[
  {n:'からくり沼守',drop:'gear'},{n:'核喰いの泥巨人',drop:'core'},{n:'',drop:'flame'},
  {n:'朽ちた書庫番',drop:'scroll'},{n:'一ツ目の石像',drop:'stone'},{n:'種吐きの大樹',drop:'seed'},
  {n:'岩盤のモグラ王',drop:'pick'},{n:'鎌首の沼蛇',drop:'heart'},{n:'沼の主',drop:'fruit'},{n:'',drop:'seal'},
];
// 強敵は5階と10階の区切りに複数で出て、その区間のボスと同じ固有ドロップを持つ
const ELITES=['沼鎧の番兵','鎖角の泥鬼','骨面の呪い師','大鋏の沼サソリ','毒槍の蛙兵','石抱きの鬼'];
const ITEMS={
  stone:{n:'探知石',d:'持っているだけで、掘る時と卵のレア率が上がる。1個ごとに元の確率の半分ずつ増え、元の10倍まで上がる。'},
  pick:{n:'岩盤砕きのツルハシ',d:'持っているだけで深い層を掘れる。1本ごとに鉱石の量が元の30%ずつ増える。'},
  gear:{n:'連鎖掘削の歯車',d:'持っているだけで自動発掘が速くなる。1個ごとに元の5%ずつ。自動発掘が0の間は効かない。'},
  core:{n:'ボスの核',d:'持っているだけで装備の数値の上限が上がる。1個ごとに元の10%ずつ（会心率と鉱石の量は5%ずつ、自動発掘は変わらない、会心率は25%まで）。振り直しの費用も上がる。'},
  flame:{n:'再錬の炎',d:'使うと、振り直しで数値が下がらなくなる。1個で'+FLAME_USES+'回分。表示は残り回数。'},
  heart:{n:'属性の心臓',d:'持っているだけで攻撃に属性ダメージが乗る。1個ごとに攻撃の20%分。'},
  fruit:{n:'進化の実',d:'ペットに使うと進化し、個体値と特技の効きが元の30%ずつ上がる。'},
  seed:{n:'個体値の種',d:'持っているだけでペットの個体値の上限が1ずつ伸びる。伸びた分は合成で上げる。'},
  seal:{n:'古王の印',d:'持っているだけで攻撃・防御・体力が上がる。1個ごとに元の10%ずつ。'},
  scroll:{n:'継承の巻物',d:'持っていると、合成で高い方の個体値を必ず引き継ぐ。2個目からは+1の確率が2%ずつ上がる。'},
};
// 工房。鉱石で永久に強化する。1段ごとに費用が SHOP_UP 倍。dig だけは割合でなく、1段で1秒に0.2回ずつ足す
const SHOP_UP=2.2;
const SHOP={ore:{up:.1,c:4800},dig:{up:.2,c:6400},atk:{up:.05,c:9600},def:{up:.05,c:9600},hp:{up:.05,c:9600},egg:{up:.05,c:16000}};

const rnd=(a,b)=>a+Math.random()*(b-a);
let S, _st=null;
const dirty=()=>{_st=null};
let tally=newTally();              // 留守中の集計
let news=[];                       // 潜って得た珍しい物。画面が演出に使って空にする。[種類, 番号か名前]
let bornTop=null;                  // 生まれた中で一番珍しいペット（SSR以上だけ）。画面が演出に使って null に戻す
function newTally(){return {ore:0,eggs:0,LR:0,UR:0,SSR:0,SR:0,R:0,elite:0,boss:0,runs:0,lose:0,items:{},found:[],opened:[]}}
const zeros=(o,v=0)=>Object.fromEntries(Object.keys(o).map(k=>[k,v]));

function newState(){
  return {v:3,t:Date.now(),ore:30,eggs:3,vein:0,acc:0,bonus:0,bonusX:5,site:0,
    items:zeros(ITEMS),shop:zeros(SHOP),relics:KIND.map(()=>0),
    gear:CAPS.map(c=>({...rollGear(c),dig:0})),lock:PARTS.map(()=>false),stash:[],junk:0,useFlame:false,aim:'',
    pets:[],nextId:1,party:[],dex:SPECIES.map(()=>({e:-1,s:false,r:0})),beat:{},
    diving:false,run:null,rest:0,rt:0,loop:0,loops:0,goal:0,best:0,msg:'「潜る」を押すと、倒れるまで自動で進む。初めは、掘って強くなってから。'};
}
function rollGear(cap){const o={};for(const k of STATS)o[k]=1+Math.floor(Math.random()*cap[k]);return o}

// n回試して確率pが何回当たったか。留守中の大量の掘削も1回の掘削も同じ関数で引く
function hits(n,p){
  if(n<=0||p<=0)return 0;
  if(p>=1)return n;
  if(n<60){let c=0;for(let i=0;i<n;i++)if(Math.random()<p)c++;return c}
  const m=n*p;
  if(m<30){const L=Math.exp(-m);let k=0,q=Math.random();while(q>L){k++;q*=Math.random()}return Math.min(k,n)}
  const z=Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(2*Math.PI*Math.random());
  return Math.min(n,Math.max(0,Math.round(m+z*Math.sqrt(m*(1-p)))));
}

// ----- 強さの合計。変わるたびに dirty() で捨てて、次に使う時に計算し直す -----
function stats(){
  if(_st)return _st;
  const b=zeros(LABEL),add=(k,v)=>{if(k==='all')for(const x of ['atk','def','hp','ore','dig'])b[x]+=x==='dig'?Math.min(1,v):v;else b[k]+=v};
  S.relics.forEach((n,i)=>{if(n)b[LV_STAT[KIND[i].p]]+=lvUp(KIND[i])*relicLv(n)});
  const fx={};for(const g of S.gear)if(g.id!=null&&KIND[g.id].u){const [k,v]=KIND[g.id].u;fx[k]=v}   // 着けている固有能力
  const iv={atk:0,def:0,spd:0};
  for(const id of S.party){
    const p=petById(id);if(!p)continue;
    const sp=SPECIES[p.sp],f=petMul(p)/31;
    for(const k of IVS)iv[k]+=p[k]*sp.m[k]*f;
    add(sp.t[0],trait(p));
  }
  const sum=k=>S.gear.reduce((a,g)=>a+g[k],0),seal=1+.1*S.items.seal;
  const mul=k=>(1+b[k])*(1+SHOP[k].up*S.shop[k])*('atk def hp'.includes(k)?seal:1);
  const king=1+(fx.king||0),def=(3+sum('def'))*(1+iv.def)*mul('def')*king;
  return _st={fx,def,atk:(5+sum('atk'))*(1+iv.atk)*mul('atk')*king+def*(fx.d2a||0),hp:(60+sum('hp'))*mul('hp')*king,
    crit:Math.min(75,5+sum('crit')+b.crit),speed:1+iv.spd/2,elem:.2*S.items.heart+b.elem,regen:Math.min(.4,.15+b.regen)+(fx.rest||0),
    ore:(1+sum('ore')/100)*mul('ore')*(1+.3*S.items.pick)*(1+(fx.rich||0)),egg:Math.min(.4,Math.min(.2,.015*mul('egg'))*(1+(fx.eggs||0))),
    dig:(sum('dig')/100+SHOP.dig.up*S.shop.dig)*(1+b.dig)*(1+.05*S.items.gear)*(1+(fx.auto||0))};   // 自動発掘。初めは0
}

// ----- 掘る -----
function rates(){
  const m=(1+.5*S.items.stone)*(1+(stats().fx.luck||0)),o={};
  for(const r of RARES)o[r]=BASE[r]*Math.min(m,RATE_TOP);
  return o;
}
const digSpeed=()=>stats().dig;                          // 自動掘削の回数/秒
// ボーナス鉱石タイム。平均 every 秒に1回始まり、sec 秒の間、掘っても潜っても鉱石が5〜50倍。
// 掘った回数で抽選すると、自動発掘が速くなった時に始まりっぱなしになるので、時間で抽選する
const BONUS={every:600,sec:30};
// 倍率は5倍刻みで、出やすさは倍率の2乗に反比例（5倍 64.5%、10倍 16.1% … 50倍 0.6%。平均 約9.5倍）
function bonusMul(){
  let u=Math.random()*1.5497677;                         // 1/1²+1/2²+…+1/10²
  for(let i=1;i<10;i++)if((u-=1/i**2)<0)return i*5;
  return 50;
}
const oreBase=()=>(1+S.vein)*stats().ore;
const oreMult=()=>oreBase()*(S.bonus>0?S.bonusX:1);
function dig(n){
  n+=hits(n,stats().fx.twin||0);
  const p=rates(),got={n,show:null};
  let left=n,rest=1;
  for(const r of RARES){got[r]=hits(left,p[r]/rest);left-=got[r];rest-=p[r]}
  got.pile=hits(left,.1);                                // 素材の山
  const plain=left-got.pile;
  const spread=c=>c&&c*(1+rnd(-.3,.3)/Math.sqrt(c));
  const unit=spread(plain)*2+spread(got.pile)*10+spread(got.R)*30+spread(got.SR)*200+spread(got.SSR)*1200+spread(got.UR)*16000+spread(got.LR)*200000;
  got.ore=Math.max(n,unit*oreMult()*(1+S.site*.5));
  got.eggs=hits(left,stats().egg)+got.SR+got.SSR*5+got.UR*30+got.LR*200;
  S.vein+=got.SSR*.02+got.UR*.2+got.LR;                  // SSR以上は鉱石の量を永久に底上げする
  S.ore+=got.ore;S.eggs+=got.eggs;
  tally.ore+=got.ore;tally.eggs+=got.eggs;
  for(const r of RARES)tally[r]+=got[r];
  for(const r of [...RARES].reverse())if(got[r])unearth(r,got[r],got);
  return got;
}
// 掘り当てた数を、今掘っている沼の、そのレア度の種類に振り分ける
function unearth(r,n,got){
  const ids=r==='LR'?[0,1].map(i=>DIG_LR+S.site*2+i):PARTS.map((_,p)=>S.site*24+(TIERS.indexOf(r)-1)*6+p);
  ids.forEach((i,x)=>{const c=hits(n,1/(ids.length-x));n-=c;if(c){got.show=gain(i,c,S.site);got.ore+=got.show.ore}});
}
// 装備を c 個手に入れる。図鑑に数え、実物は倉庫に入れる。あふれた分と、自動で捨てるレア度（S.junk 以下。0はなし）の分は、捨てた時と同じ鉱石になる
function gain(i,c,a){
  const old=relicLv(S.relics[i]);S.relics[i]+=c;
  const lv=relicLv(S.relics[i]);
  if(lv!==old)dirty();
  if(!old)tally.found.push(KIND[i].n);
  const over=KIND[i].r<=S.junk?c:Math.max(0,c-20);
  let kept=false,ore=over*scrapOre({g:{r:KIND[i].r,a}});   // shortcut: 1度に同じ物が20個を超えたら、数値を決めるのは20個まで。残りは鉱石にする
  for(let j=c-over;j--;){
    const x={i:KIND[i].p,lock:false,g:newPiece(i,a)},out=keepNew(x);
    if(out!==x)kept=true;
    if(out)ore+=scrapOre(out);
  }
  S.ore+=ore;tally.ore+=ore;
  return {i,lv,first:!old,up:lv!==old,kept,ore};
}
function newPiece(i,a){
  const g={id:i,r:KIND[i].r,a},c={};
  for(const k of STATS)c[k]=cap(KIND[i].p,k,g);
  return {...g,...rollGear(c)};
}
const clickDig=()=>dig(Math.max(1,Math.round(digSpeed()/2))*(1+(stats().fx.hand||0)));

// ----- 工房 -----
const shopCost=k=>Math.round(SHOP[k].c*SHOP_UP**S.shop[k]);
function buy(k){if(S.ore<shopCost(k))return false;S.ore-=shopCost(k);S.shop[k]++;dirty();return true}
function buyAll(){let n=0;for(;;n++){const k=Object.keys(SHOP).sort((a,b)=>shopCost(a)-shopCost(b))[0];if(!buy(k))return n}}

// ----- 装備 -----
function cap(i,k,g=S.gear[i]){
  const c=CAPS[i][k],n=S.items.core,r=g.r||0;
  if(k==='crit')return Math.min(25,Math.round(c*(1+.15*r+.05*n)));
  if(k==='dig')return Math.round(c*GEAR_MUL[r]);            // 掘る回数が増えすぎると確率の低さが消えるので、レア度でしか伸びない
  return Math.round(c*GEAR_MUL[r]*(r?1+.3*g.a:1)*(1+(k==='ore'?.05:.1)*n));   // 奥の沼の装備ほど強い
}
const rerollCost=i=>Math.round(2400*[1,3,10,40,200,1000][S.gear[i].r||0]*(1+.5*S.items.core)**2);
const RANKS=['C','B','A','S','神'];
const fill=(i,g)=>STATS.map(k=>g[k]/cap(i,k,g));
const avg=q=>q.reduce((a,b)=>a+b)/q.length;
function quality(i,g=S.gear[i]){
  const q=fill(i,g),m=avg(q);
  return q.every(x=>x>=.9)?'神':m>=.8?'S':m>=.62?'A':m>=.42?'B':'C';
}
function reroll(i){
  if(S.lock[i]||S.ore<rerollCost(i))return false;
  S.ore-=rerollCost(i);
  const c={};for(const k of STATS)c[k]=cap(i,k);
  const g={...S.gear[i],...rollGear(c)};
  const old=quality(i),fire=S.useFlame&&S.items.flame>0;
  if(fire){
    S.items.flame--;
    for(const k of STATS)g[k]=Math.max(g[k],S.gear[i][k]);
  }
  S.gear[i]=g;dirty();
  // 連打で良品を流さないよう自動で固定。炎なら下がらないので、ランクが上がった時だけ
  const now=quality(i);
  if('神S'.includes(now)&&!(fire&&now===old))S.lock[i]=true;
  return true;
}
// 狙いの評価が出るまで続けて振り直す。狙いなしなら1回。1度に1000回まで
function rerollTo(i,aim){
  let n=0;
  while(n<1000&&reroll(i)){n++;if(!aim||RANKS.indexOf(quality(i))>=RANKS.indexOf(aim))break}
  return n;
}

// 倉庫。装備は中身ごと丸ごとしまうので、項目が増えてもそのまま残る
const bare=i=>!S.gear[i].r&&STATS.every(k=>S.gear[i][k]<=1);   // しまった後の間に合わせの装備。最低値なので、ただの振り直しにはならない
const stashOf=i=>S.stash.filter(x=>x.i===i);
// 一杯の時に捨てる物を選ぶ。レア度が低い物から。同じレア度なら、同じLRの重複、掘っただけの物、弱い物の順。
// LRは部位ごとに5種類までなので、重複から捨てれば、最後の1つは消えない
function spare(list){
  const might=x=>STATS.reduce((a,k)=>a+x.g[k]/CAPS[x.i][k],0),low=Math.min(...list.map(x=>x.g.r||0)),l=list.filter(x=>(x.g.r||0)===low);
  const rank=x=>(low===5&&l.some(y=>y!==x&&y.g.id===x.g.id&&might(y)>=might(x))?0:2)+(x.own?1:0);
  return l.sort((x,y)=>rank(x)-rank(y)||might(x)-might(y))[0];
}
// 掘り出した装備を入れる。あふれた物を返す（入れ替わった物か、入らなかった x 自身。あふれなければ null）
function keepNew(x){
  const list=stashOf(x.i);
  if(list.length<STASH){S.stash.push(x);return null}
  const out=spare([x,...list]);
  if(out!==x)S.stash[S.stash.indexOf(out)]=x;
  return out;
}
// 今の装備をしまう。一杯なら、あふれた物は鉱石になる。今の装備が一番低い時はしまえない（そのまま捨てることになる）
const ownGear=i=>({i,lock:!!S.lock[i],own:true,g:S.gear[i]});
const canStow=i=>{const x=ownGear(i),list=stashOf(i);return !bare(i)&&(list.length<STASH||spare([x,...list])!==x)};
function stow(i){
  if(!canStow(i))return null;
  const x=ownGear(i),out=keepNew(x);
  if(out){const n=scrapOre(out);S.ore+=n;tally.ore+=n}
  S.gear[i]={...zeros(CAPS[i],1),dig:0};S.lock[i]=false;dirty();
  return x;
}
// 着けていた装備は、入れ替わりで同じ場所にしまう
function wear(x){
  const n=S.stash.indexOf(x),i=x.i,old=bare(i)?[]:[ownGear(i)];
  S.stash.splice(n,1,...old);S.gear[i]=x.g;S.lock[i]=x.lock;dirty();
}
// 捨てるともらえる鉱石。Nは振り直しで作り直せるので0（作っては捨てる繰り返しで増えてしまう）。
// ボーナス鉱石タイムの倍率は掛けない（捨てずにためて待つのが得になってしまう）
const SCRAP=[0,100,1e3,1e4,1e5,1e6];
const scrapOre=x=>Math.round(SCRAP[x.g.r||0]*oreBase()*(1+(x.g.a||0)*.5));
function scrap(x){
  const n=S.stash.indexOf(x);if(n<0)return 0;
  const ore=scrapOre(x);S.stash.splice(n,1);S.ore+=ore;return ore;
}

// ----- ペット -----
const ivCap=()=>31+S.items.seed;
const petPower=p=>p.atk+p.def+p.spd;
const petById=id=>S.pets.find(p=>p.id===id);
const PET_POWER=.5;                                       // ペット全体の強さ。数値と特技の両方、画面の数字にも掛かる
const petMul=p=>PET_POWER*(1+.3*p.evo)*(p.shiny?1.2:1)*GEAR_MUL[p.r];   // 進化・色違い・レア度による効きの倍率
const inParty=p=>S.party.includes(p.id);
// 特技の効き。自動発掘だけは1匹で+100%まで（上げすぎると確率の低さが消える）
const trait=p=>{const [k,v]=SPECIES[p.sp].t,x=v*petMul(p)*petPower(p)/93;return k==='dig'?Math.min(1,x):x};
const petName=p=>{const n=SPECIES[p.sp].names;return (p.shiny?'色違いの':'')+n[Math.min(p.evo,2)]+(p.evo>2?'+'+(p.evo-2):'')};
function note(p){const d=S.dex[p.sp];d.e=Math.max(d.e,Math.min(2,p.evo));d.s=d.s||p.shiny;d.r=Math.max(d.r,p.r)}
function rollTier(){
  const p=rates();let u=Math.random();
  for(const r of RARES){if(u<p[r])return TIERS.indexOf(r);u-=p[r]}
  return 0;
}
function hatch(){
  if(S.eggs<1||S.pets.length>=BOX)return null;
  S.eggs--;
  const r=rollTier(),iv=()=>r*5+Math.floor(Math.random()*(32-r*5)),pool=SPECIES.map((s,i)=>s.a===S.site&&s.r===r?i:-1).filter(i=>i>=0);   // レア度が1つ上がるごとに最低値も5上がる
  const p={id:S.nextId++,sp:pool[Math.floor(Math.random()*pool.length)],atk:iv(),def:iv(),spd:iv(),evo:0,shiny:Math.random()<.01,r};
  S.pets.push(p);note(p);
  if(p.r>2&&p.r>(bornTop?bornTop.r:0))bornTop={...p};     // 合成で変わる前の姿で残す
  if(S.party.length<PARTY){S.party.push(p.id);dirty()}
  return p;
}
function toggleParty(p){
  if(inParty(p))S.party=S.party.filter(id=>id!==p.id);
  else if(S.party.length<PARTY)S.party.push(p.id);
  else return false;
  dirty();return true;
}
// 合成の素材候補。連れているペットは素材にしない。弱い順
const fodder=p=>S.pets.filter(q=>q.sp===p.sp&&q.id!==p.id&&!inParty(q)).sort((a,b)=>a.r-b.r||a.evo-b.evo||petPower(a)-petPower(b));
function merge(p,q){
  let up=0;
  const plus=.1+.02*Math.max(0,S.items.scroll-1);
  for(const k of IVS){
    const old=p[k];
    // 巻物なしだと3割で、高い方との中間までしか伸びない
    if(q[k]>p[k])p[k]=S.items.scroll||Math.random()<.7?q[k]:Math.ceil((p[k]+q[k])/2);
    if(p[k]<ivCap()&&Math.random()<plus)p[k]++;
    up+=p[k]-old;
  }
  p.evo=Math.max(p.evo,q.evo);p.shiny=p.shiny||q.shiny;p.r=Math.max(p.r,q.r);note(p);   // 良い方を必ず引き継ぐ
  S.pets=S.pets.filter(x=>x!==q);dirty();
  return up;
}
function mergeAll(){
  let n=0;
  for(let sp=0;sp<SPECIES.length;sp++){
    // 連れているペットを優先して残し、その中で一番強い個体にまとめる
    const base=S.pets.filter(p=>p.sp===sp).sort((a,b)=>inParty(b)-inParty(a)||b.r-a.r||b.evo-a.evo||petPower(b)-petPower(a))[0];
    if(base)for(const q of fodder(base)){merge(base,q);n++}
  }
  return n;
}
// 溜まった卵を、かえしては合成して使い切る。1回の操作で2万個まで（画面が固まらない量）
function hatchMerge(){
  let n=0;
  while(n<20000&&S.eggs>=1){
    const before=n;
    while(n<20000&&hatch())n++;
    mergeAll();
    if(n===before&&S.pets.length>=BOX)break;
  }
  return n;
}
function evolve(p){if(S.items.fruit<1)return false;S.items.fruit--;p.evo++;note(p);dirty();return true}

// ----- 潜る -----
const zone=f=>Math.ceil(f/10)-1;                          // 1〜10階が0、11〜20階が1…
// その階の敵の並び。先頭から順に狙う。t: m=雑魚 e=強敵 b=ボス
function makeFoes(loop,f){
  const pw=1.06**(f-1)*15**loop,z=zone(f);
  const foe=(t,k,hp,atk)=>({t,k,hp:hp*pw,max:hp*pw,atk:atk*pw});
  if(f%5)return [foe('m',Math.floor(Math.random()*AREAS[areaOf(loop)].mobs.length),FOE_HP,FOE_ATK)];
  const elites=n=>Array.from({length:n},(_,i)=>foe('e',(z+i)%ELITES.length,FOE_HP*.7,FOE_ATK*.5));
  if(f%10)return elites(3+Math.min(2,Math.floor(z/3)));     // 強敵の階は3体から5体へ増える
  // ボスの階: 10階の1体から70階の5体まで増え、下の階のボスも加勢する。お供の強敵は2〜3体
  const bosses=Array.from({length:BOSS_N[z]},(_,i)=>foe('b',z-i,FOE_HP*(i?1:2.6),FOE_ATK*(i?.45:1)));
  return [...elites(z<4?2:3),...bosses];
}
const FOE_HP=900, FOE_ATK=160, FOE_DEF=1.5, BOSS_N=[1,2,3,3,4,4,5,5,5,5];
const bossName=(a,k)=>k===2?AREAS[a].lord:k===9?AREAS[a].king:AREAS[a].pre+BOSSES[k].n;
const foeName=(e,loop)=>{const a=areaOf(loop);return e.t==='b'?bossName(a,e.k):e.t==='e'?AREAS[a].pre+ELITES[e.k]:AREAS[a].mobs[e.k]};
const floorText=(loop,f)=>areaName(loop)+(loop>=AREAS.length?' ':'')+f+'階';
function endRun(how){
  const r=S.run;
  let keep=1,lead=floorText(r.loop,r.f)+'から帰還。';
  if(how==='lose'){keep=stats().fx.keep?1:.5;tally.lose++;lead=floorText(r.loop,r.f)+'で敗北。'+(keep<1?'素材の半分を失った。':'素材は無事。')}
  if(how==='clear')lead=areaName(r.loop)+'を踏破した。';
  const ore=r.ore*keep,eggs=Math.floor(r.eggs*keep);
  S.ore+=ore;S.eggs+=eggs;tally.ore+=ore;tally.eggs+=eggs;tally.runs++;
  S.msg=lead+'鉱石'+fmt(ore)+'と卵の化石'+fmt(eggs)+'個を持ち帰った。'+(r.got?'固有ドロップ「'+r.got+'」は無事。':'')+(r.open?'「'+r.open+'」へ行けるようになった。':'');
  S.run=null;S.rest=Math.round(3/ROUND);
}
function loot(r,e){
  r.ore+=4*1.05**r.f*8**r.loop*{m:1,e:3,b:6}[e.t]*oreMult();
  if(e.t==='m')return;
  tally[e.t==='b'?'boss':'elite']++;
  if(e.t==='b'){r.eggs+=1+r.loop;S.beat[areaOf(r.loop)+'-'+e.k]=1}
  if(e.t==='b'&&Math.random()<DROP.l){
    gain(BOSS_LR+e.k,1,areaOf(r.loop));tally.LR++;news.push(['lr',BOSS_LR+e.k]);
    r.got=(r.got?r.got+'、':'')+'LR '+KIND[BOSS_LR+e.k].n;
  }
  if(Math.random()<DROP[e.t]){                             // 1体ごとに抽選。何体倒しても率は変わらない
    const k=BOSSES[e.t==='b'?e.k:zone(r.f)].drop,n=1+r.loop;
    const c=n*(k==='flame'?FLAME_USES:1);                  // 再錬の炎は使える回数で数える
    S.items[k]+=c;dirty();news.push(['item',k]);
    tally.items[k]=(tally.items[k]||0)+c;
    r.got=(r.got?r.got+'、':'')+ITEMS[k].n+(n>1?'×'+n:'');
  }
}
function diveRound(){
  if(!S.diving)return;
  if(S.rest>0){S.rest--;return}
  const st=stats();
  if(!S.run)S.run={loop:S.loop,f:0,hp:st.hp,ore:0,eggs:0,foes:[]};
  const r=S.run;
  if(!r.foes.length){                                      // 次の階へ
    r.f++;r.foes=makeFoes(r.loop,r.f);r.hp=Math.min(st.hp,r.hp+st.hp*st.regen);
    S.best=Math.max(S.best,r.loop*FLOORS+r.f);
    return;
  }
  const e=r.foes[0],fx=st.fx,by=k=>1+(fx[k]||0);
  let d=st.atk*st.speed*(1+st.elem)*rnd(.85,1.15);
  if(Math.random()*100<st.crit)d*=2+(fx.crit3||0);
  if(e.hp>=e.max)d*=by('open');
  if(e.t==='b')d*=by('slay');
  if(e.t==='e')d*=by('hunt');
  if(Math.random()<(fx.twice||0))d*=2;
  d/=FOE_DEF;                                              // 敵の防御力。割合で効く毒やとどめ、反射には掛けない
  if(fx.sweep)for(const q of r.foes)if(q!==e)q.hp-=d*fx.sweep;
  e.hp-=d+e.max*(fx.venom||0);
  if(e.hp<e.max*(fx.exec||0))e.hp=Math.min(0,e.hp);
  if(fx.pierce)for(let i=0;i+1<r.foes.length&&r.foes[i].hp<0;i++)r.foes[i+1].hp+=r.foes[i].hp;
  r.hp=Math.min(st.hp,r.hp+d*(fx.steal||0)+st.hp*(fx.root||0));
  const fall=()=>{const out=r.foes.filter(q=>q.hp<=0);r.foes=r.foes.filter(q=>q.hp>0);for(const q of out)loot(r,q)};
  fall();
  if(Math.random()>=(fx.dodge||0))for(const q of r.foes){   // 残っている全員が殴ってくる
    const a=q.atk*(1-(fx.frost||0)),h=a*a/(a+st.def)*rnd(.85,1.15)*(r.hp<st.hp*.3?1-(fx.last||0):1);
    r.hp-=h;q.hp-=h*(fx.thorn||0);
  }
  if(fx.thorn)fall();
  if(r.hp<=0&&fx.revive&&!r.back){r.back=1;r.hp=st.hp/2}
  if(r.hp<=0)return endRun('lose');
  if(r.foes.length)return;
  if(e.t==='b')r.hp=Math.min(st.hp,r.hp+st.hp*.5);
  if(r.f===GATE&&r.loop===S.loops){S.loops++;r.open=areaName(S.loops);tally.opened.push(r.open)}
  if(r.f>=FLOORS)endRun('clear');
  else if(S.goal&&r.f>=S.goal)endRun('back');
}

// 時間を進める。起動中も留守中も同じ処理
function advance(sec){
  let last=null;
  for(sec=Math.min(sec,MAX_AWAY);sec>0;){
    const on=S.bonus>0,dt=Math.min(sec,on?S.bonus:60);sec-=dt;
    S.acc+=dt*digSpeed();
    const n=Math.floor(S.acc);
    if(n){S.acc-=n;last=dig(n)}
    for(S.rt+=dt;S.rt>=ROUND;S.rt-=ROUND)diveRound();
    if(on)S.bonus-=dt;
    else if(Math.random()<1-Math.exp(-dt/BONUS.every)){S.bonus=BONUS.sec;S.bonusX=bonusMul()}
  }
  return last;
}

function fmt(n){
  n=Math.floor(n);
  if(n<1e4)return n.toLocaleString('ja-JP');
  if(n>=1e24)return n.toExponential(2).replace('e+','e');
  const u=['','万','億','兆','京','垓'];let i=0;
  while(n>=1e4&&i<5){n/=1e4;i++}
  return (n<100?Math.floor(n*100)/100:n<1000?Math.floor(n*10)/10:Math.floor(n))+u[i];
}

// ----- 保存データの読み込み -----
function loadState(json){
  let s=JSON.parse(json);
  const num=Number.isFinite,bad=()=>{throw new Error('壊れたセーブデータ')};
  if(!s||!Array.isArray(s.gear)||!Array.isArray(s.pets)||!num(s.ore)||!num(s.eggs)||!num(s.t))bad();
  const d=newState();
  const piece=(g,i)=>g&&STATS.every(k=>num(g[k]))&&(g.id==null||KIND[g.id]&&KIND[g.id].p===i&&KIND[g.id].r===g.r&&AREAS[g.a]);
  if(Array.isArray(s.relics))s.relics=d.relics.map((_,i)=>s.relics[i]??0);  // 更新で種類が増えても、前のセーブを読める
  if(Array.isArray(s.dex))s.dex=d.dex.map((x,i)=>s.dex[i]??x);
  s={...d,...s,items:{...d.items,...s.items},shop:{...d.shop,...s.shop}};
  if(s.v!==3||s.gear.length!==PARTS.length||!s.gear.every(piece)
    ||!Array.isArray(s.stash)||!s.stash.every(x=>x&&PARTS[x.i]&&piece(x.g,x.i))
    ||!s.pets.every(p=>p&&SPECIES[p.sp]&&GEAR_MUL[p.r]&&num(p.evo)&&IVS.every(k=>num(p[k])))
    ||!Array.isArray(s.party)||!Array.isArray(s.lock)||!Array.isArray(s.dex)||s.dex.length!==SPECIES.length
    ||!Array.isArray(s.relics)||!s.relics.every(num)
    ||![s.vein,s.acc,s.bonus,s.bonusX,s.rt,s.rest,s.best,s.loops,s.loop,s.site,...Object.values(s.items),...Object.values(s.shop)].every(num)
    ||!AREAS[s.site]||![0,1,2,3,4].includes(s.junk)||!Number.isInteger(s.loops)||!Number.isInteger(s.loop)||s.loop<0||s.loop>s.loops)bad();
  s.party=s.party.filter(id=>s.pets.some(p=>p.id===id)).slice(0,PARTY);
  for(const p of s.pets){const e=s.dex[p.sp];p.r=Math.max(p.r,SPECIES[p.sp].r);e.e=Math.max(e.e,Math.min(2,p.evo));e.s=e.s||p.shiny;e.r=Math.max(e.r,p.r)}
  if(s.run&&!Array.isArray(s.run.foes))s.run=null;
  return s;
}
