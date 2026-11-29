# Bakes the app's textures (paper, back of the page, inside cover) into image files in next/assets/.
# Run from the app folder:  powershell -File tools\bake-textures.ps1
# Uses headless Chrome to draw tools/textures.html, then saves each as a JPEG (small, loads fast, no work on the phone).
$ErrorActionPreference = 'Stop'
$root  = Split-Path -Parent $PSScriptRoot
$chrome = 'C:\Program Files\Google\Chrome\Application\chrome.exe'
$tmp   = Join-Path $env:TEMP 'fieldnotes-bake'; New-Item -ItemType Directory -Force $tmp | Out-Null
$page  = 'file:///' + ((Join-Path $root 'tools\textures.html') -replace '\\','/')
$scale = 2   # 2x is sharp on a phone and keeps files small; the grain is soft on purpose
Add-Type -AssemblyName System.Drawing
$jpeg = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
$q = New-Object System.Drawing.Imaging.EncoderParameters 1
$q.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter ([System.Drawing.Imaging.Encoder]::Quality), 80L
foreach ($t in @(@('paper',430,932), @('back',430,932), @('cover',344,932))) {
  $name, $w, $h = $t
  $shot = Join-Path $tmp "$name.png"
  & $chrome --headless=new --disable-gpu --hide-scrollbars --user-data-dir="$tmp\prof" --force-device-scale-factor=$scale `
    --window-size=600,$($h + 20) --virtual-time-budget=3000 --screenshot="$shot" "$page`?t=$name" | Out-Null
  Start-Sleep -Milliseconds 800
  $img = [System.Drawing.Bitmap]::FromFile($shot)
  $crop = $img.Clone((New-Object System.Drawing.Rectangle 0, 0, ($w * $scale), ($h * $scale)), [System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
  $img.Dispose()
  $out = Join-Path $root "next\assets\$name.jpg"
  $crop.Save($out, $jpeg, $q); $crop.Dispose()
  '{0}: {1:N0} KB' -f $name, ((Get-Item $out).Length / 1KB)
}
