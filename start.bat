@echo off
echo 🚀 Iniciando o projeto CAFÉ do AMANHÃ...
echo.

echo 📦 Instalando dependências do backend...
cd backend
call npm install
echo.

echo 🔧 Iniciando servidor backend (porta 3000)...
start cmd /k "npm start"
cd ..

echo.
echo 🌐 Iniciando servidor frontend (porta 8000)...
cd frontend
start cmd /k "python -m http.server 8000"
cd ..

echo.
echo ✅ Servidores iniciados!
echo 🔗 Frontend: http://localhost:8000
echo 🔗 Backend: http://localhost:3000
echo.
echo Pressione qualquer tecla para sair...
pause > nul
