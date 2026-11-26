@echo off
title CodePulse Backend (Spring Boot 8085)
cd /d "%~dp0backend"
echo ======================================================================
echo Starting CodePulse Backend Server on http://localhost:8085
echo ======================================================================
call mvn.cmd spring-boot:run
pause
