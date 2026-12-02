$dir = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $dir
Write-Host "啟動《消化道特快車》互動網頁伺服器：http://localhost:8765/" -ForegroundColor Green
Write-Host "按 Ctrl+C 可停止伺服器" -ForegroundColor Yellow
Start-Job -ScriptBlock {
  Start-Sleep -Seconds 1
  Start-Process "http://localhost:8765/"
} | Out-Null
python -m http.server 8765
