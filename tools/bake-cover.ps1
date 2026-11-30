# Bakes the front cover's leather (painted by tools/cover-paint.js) into next/assets/cover-front.jpg.
# Baked at 2x (780x1690), not the phone's full 3x: stretched to the screen it comes out a little soft, which suits the
# hand-drawn look better than a crisp one. Also prints a tiny blurry copy as a data URL; paste it into the .book rule
# in next/css/app.css so the cover is there on the very first frame, before the full picture arrives.
# Needs the local server running on port 8123 (node tools/serve.js) and Chrome installed.
Add-Type -AssemblyName System.Drawing
$chrome = "$env:ProgramFiles\Google\Chrome\Application\chrome.exe"
$png = Join-Path $env:TEMP 'cover-front.png'
$prof = Join-Path $env:TEMP 'bake-cover-profile'   # a throwaway profile, so the real Chrome profile is never touched
& $chrome --headless=new --user-data-dir="$prof" --no-first-run --disable-gpu --hide-scrollbars --force-device-scale-factor=2 --window-size=390,845 --virtual-time-budget=4000 --screenshot="$png" 'http://localhost:8123/tools/bake-cover.html' 2>$null | Out-Null
$img = [Drawing.Image]::FromFile($png)
$enc = [Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object MimeType -eq 'image/jpeg'
$p = New-Object Drawing.Imaging.EncoderParameters 1; $p.Param[0] = New-Object Drawing.Imaging.EncoderParameter ([Drawing.Imaging.Encoder]::Quality), 78L
$out = Join-Path $PSScriptRoot '..\next\assets\cover-front.jpg'
$size = "$($img.Width)x$($img.Height)"; $img.Save($out, $enc, $p)
# the tiny copy: 36 wide, low quality; blurred by the stretch
$t = New-Object Drawing.Bitmap 36, 78; $g = [Drawing.Graphics]::FromImage($t); $g.InterpolationMode = 'HighQualityBicubic'; $g.DrawImage($img, 0, 0, 36, 78); $g.Dispose()
$ms = New-Object IO.MemoryStream; $p.Param[0] = New-Object Drawing.Imaging.EncoderParameter ([Drawing.Imaging.Encoder]::Quality), 60L; $t.Save($ms, $enc, $p); $t.Dispose()
$img.Dispose(); Remove-Item $png
"$size -> $out ($((Get-Item $out).Length) bytes)"
"tiny: data:image/jpeg;base64," + [Convert]::ToBase64String($ms.ToArray())
