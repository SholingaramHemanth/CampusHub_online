@echo off
echo 🚀 Starting GitHub Push to CampusHub_online...

cd /d "%~dp0"

echo 🛠️ Initializing Git (if needed)...
if not exist .git (
    git init
)

echo 🔗 Setting remote origin...
git remote remove origin >nul 2>&1
git remote add origin https://github.com/SholingaramHemanth/CampusHub_online.git

echo 📁 Adding all project files...
git add .

echo 💬 Committing changes...
git commit -m "Initialize project with Single-Server Setup and In-Memory MongoDB"

echo ⬆️ Pushing to GitHub (Watch for the login popup!)...
git branch -M main
git push -u origin main

echo ✅ Done! Your code is now live on GitHub.
pause
