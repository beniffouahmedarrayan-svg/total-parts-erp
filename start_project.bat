@echo off
cd /d "%~dp0"

echo Lancement du projet TOTALPARTS et de Prisma Studio...

start "Next.js" cmd /k "npm.cmd run dev"
start "Prisma Studio" cmd /k "npx.cmd prisma studio"

echo Lancement termine.

