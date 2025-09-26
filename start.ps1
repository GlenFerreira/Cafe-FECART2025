Write-Host "🚀 Iniciando o projeto CAFÉ do AMANHÃ..." -ForegroundColor Green
Write-Host ""

Write-Host "📦 Instalando dependências do backend..." -ForegroundColor Yellow
Set-Location backend
npm install
Write-Host ""

Write-Host "🔧 Iniciando servidor backend (porta 3000)..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "npm start"
Set-Location ..

Write-Host ""
Write-Host "🌐 Iniciando servidor frontend (porta 8000)..." -ForegroundColor Cyan
Set-Location frontend
Start-Process powershell -ArgumentList "-NoExit", "-Command", "python -m http.server 8000"
Set-Location ..

Write-Host ""
Write-Host "✅ Servidores iniciados!" -ForegroundColor Green
Write-Host "🔗 Frontend: http://localhost:8000" -ForegroundColor Blue
Write-Host "🔗 Backend: http://localhost:3000" -ForegroundColor Blue
Write-Host ""
Write-Host "Pressione qualquer tecla para sair..." -ForegroundColor Gray
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
