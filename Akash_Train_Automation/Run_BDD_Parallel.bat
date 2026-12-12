@echo off
cd /d "%~dp0"
echo Running BDD Tests in PARALLEL across Chrome, Firefox, and Edge...
node run-bdd.js --mode=parallel --tags "not @RequiresRealPNR"
echo.
echo Screenshots saved in: reports\screenshots\
echo Videos saved in     : reports\videos\
echo Reports saved in    : reports\
pause
