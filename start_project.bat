@echo off
echo 🎓 Starting Campus Event Hub Setup...

cd /d "%~dp0"

echo 🧼 Cleaning up old files...
cd client
if exist node_modules rmdir /s /q node_modules
if exist package-lock.json del package-lock.json

echo 📦 Installing website dependencies (This takes 1-2 minutes)...
call npm install

echo 🏗️ Building the website...
call npm run build

echo 🚀 Starting the Single Server...
cd ../server
call npm install
node index.js

pause
