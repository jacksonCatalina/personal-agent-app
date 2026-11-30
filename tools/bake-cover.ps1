# Bakes the front cover's leather (painted by paintCover in next/js/book.js) into next/assets/cover-front.jpg.
# Needs the local server running on port 8123 (node tools/serve.js) and Chrome installed.
Add-Type -AssemblyName System.Drawing
$chrome = "$env:ProgramFiles\Google\Chrome\Application\chrome.exe"
$png = Join-Path $env:TEMP 'cover-front.png'
$prof = Join-Path $env:TEMP 'bake-cover-profile'   # a throwaway profile, so the real Chrome profile is never touched
& $chrome --headless=new --user-data-dir="$prof" --no-first-run --disable-gpu --hide-scrollbars --force-device-scale-factor=3 --window-size=390,845 --virtual-time-budget=4000 --screenshot="$png" 'http://localhost:8123/tools/bake-cover.html' | Out-Null
$img = [Drawing.Image]::FromFile($png)
$enc = [Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object MimeType -eq 'image/jpeg'
$p = New-Object Drawing.Imaging.EncoderParameters 1; $p.Param[0] = New-Object Drawing.Imaging.EncoderParameter ([Drawing.Imaging.Encoder]::Quality), 74L
$out = Join-Path $PSScriptRoot '..\next\assets\cover-front.jpg'
$size = "$($img.Width)x$($img.Height)"; $img.Save($out, $enc, $p); $img.Dispose(); Remove-Item $png
"$size -> $out ($((Get-Item $out).Length) bytes)"
