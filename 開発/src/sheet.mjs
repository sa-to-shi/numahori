// 撮った画像を1枚に並べる。node sheet.mjs 出力 列数 幅 高さ 画像...
import {execFileSync} from 'child_process';import fs from 'fs';import {pathToFileURL} from 'url';import path from 'path';
const [,,out,cols,w,h,...f]=process.argv;
fs.writeFileSync('sheet.html',`<body style="margin:0;background:#fff;display:grid;grid-template-columns:repeat(${cols},max-content);gap:8px">${f.map(x=>`<img src="${x}.png">`).join('')}`);
execFileSync('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--user-data-dir='+path.resolve('p-sheet'),'--hide-scrollbars',`--window-size=${w},${h}`,'--screenshot='+path.resolve(out),pathToFileURL(path.resolve('sheet.html')).href],{stdio:'ignore'});
