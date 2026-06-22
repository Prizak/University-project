@echo off
title VEM - Sistema de Presença
echo.
echo  ================================
echo   VEM - Iniciando o servidor...
echo  ================================
echo.

cd /d "%~dp0agente"

:: Verifica se Python está instalado
where python >nul 2>&1
if errorlevel 1 (
    echo [ERRO] Python nao encontrado. Instale o Python 3.x em python.org
    pause
    exit /b 1
)

:: Instala dependências se necessário
echo Verificando dependencias...
pip install -r requirements.txt -q

echo.
echo  Servidor iniciado! Acesse no navegador:
echo  http://localhost:5000
echo.
echo  Pressione CTRL+C para encerrar.
echo.

start "" "http://localhost:5000"
python app.py
pause
