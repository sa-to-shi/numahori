# index.html を1個の exe にする。使い方: powershell -ExecutionPolicy Bypass -File app\build.ps1
$ErrorActionPreference = 'Stop'
$ver = '1.0.4402.50'
$sdk = Join-Path $env:TEMP "numahori-webview2-$ver"
if (-not (Test-Path "$sdk\lib")) {
  Invoke-WebRequest "https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/$ver/microsoft.web.webview2.$ver.nupkg" -OutFile "$sdk.zip" -UseBasicParsing
  Expand-Archive "$sdk.zip" $sdk
}
$lib = Get-ChildItem "$sdk\lib" -Directory -Filter 'net4*' | Select-Object -First 1
$core = "$($lib.FullName)\Microsoft.Web.WebView2.Core.dll"
$forms = "$($lib.FullName)\Microsoft.Web.WebView2.WinForms.dll"
$loader = "$sdk\runtimes\win-x64\native\WebView2Loader.dll"
foreach ($f in $core, $forms, $loader) {
  $s = Get-AuthenticodeSignature $f
  if ($s.Status -ne 'Valid' -or $s.SignerCertificate.Subject -notmatch 'O=Microsoft Corporation') { throw "署名を確認できない: $f" }
}
$root = Split-Path $PSScriptRoot
$out = Join-Path $root '沼掘りクロニクル.exe'
$num = (Get-Content "$PSScriptRoot\version.txt" -TotalCount 1).Trim()   # 版の番号はここだけに書く
$info = Join-Path $env:TEMP 'numahori-version.cs'
Set-Content $info "[assembly: System.Reflection.AssemblyVersion(`"$num`")][assembly: System.Reflection.AssemblyFileVersion(`"$num`")]" -Encoding utf8
& "$env:WINDIR\Microsoft.NET\Framework64\v4.0.30319\csc.exe" /nologo /codepage:65001 /target:winexe /platform:x64 /optimize+ "/out:$out" `
  "/win32icon:$PSScriptRoot\icon.ico" "/win32manifest:$PSScriptRoot\app.manifest" /r:System.Windows.Forms.dll /r:System.Drawing.dll "/r:$core" "/r:$forms" `
  "/resource:$root\index.html,index.html" "/resource:$core,Microsoft.Web.WebView2.Core.dll" "/resource:$forms,Microsoft.Web.WebView2.WinForms.dll" "/resource:$loader,WebView2Loader.dll" `
  "$PSScriptRoot\Program.cs" $info
if ($LASTEXITCODE) { throw 'コンパイルに失敗した' }
Get-Item $out | Select-Object Name, Length
