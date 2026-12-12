@echo off
cd /d "%~dp0"
echo Running Playwright Tests in PARALLEL across Chrome, Firefox, and Edge...
node .\node_modules\@playwright\test\cli.js test --workers=3 --reporter=list --headed
echo.
echo Screenshots and videos saved in: test-results\
echo HTML Report saved in           : playwright-report\
pause
