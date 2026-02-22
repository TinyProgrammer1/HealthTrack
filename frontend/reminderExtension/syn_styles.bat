@echo off
echo Syncing main CSS to the extension folder...
cd /d "%~dp0"

:: Create the css folder inside the extension if it doesn't exist yet
if not exist "css" mkdir "css"

:: Copy the file and quietly overwrite the old one
copy "..\css\styles.css" "css\shared.css" /Y

echo CSS Sync Complete!
pause