# 沼掘りクロニクル

画面の隅で遊ぶ、Windows 用の放置ゲームです。沼を掘って装備を集め、沼の底へ潜ります。

## 始め方
1. [numahori.exe をダウンロード](https://github.com/sa-to-shi/numahori/releases/latest/download/numahori.exe)して、好きな場所に置きます。
2. ダブルクリックで始まります。インストールは要りません。

初めて開く時に「WindowsによってPCが保護されました」と出ることがあります。発行元の署名を付けていないためです。このページから落とした物であれば、「詳細情報」→「実行」で開けます。

Windows 10 / 11（64ビット）で動きます。

## 遊び方
[遊び方の説明書](遊び方.md)にまとめてあります。ゲームの中の「設定」でも読めます。

## 更新
新しい版が出ると、遊んでいる間に自動で入れ替わり、次に開いた時に新しくなります。セーブは残ります。更新を調べる時に GitHub へつなぎますが、遊んだ内容は送りません。

セーブの場所は `%LOCALAPPDATA%\Numahori` です。やめる時は、exe とこのフォルダーを消してください。

## 組み立て
```
cd 開発/src
pip install fonttools brotli
python build.py ../../index.html
cd ../..
node test.js
powershell -ExecutionPolicy Bypass -File app/build.ps1
```

## 利用条件
プログラムは GNU GPL v3 以降（[LICENSE](LICENSE)）です。絵と文字の作者と条件は [CREDITS.md](CREDITS.md) にあります。
