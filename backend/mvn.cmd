@echo off
if exist "%~dp0mvn-dist\apache-maven-3.9.6\bin\mvn.cmd" (
    "%~dp0mvn-dist\apache-maven-3.9.6\bin\mvn.cmd" %*
) else (
    echo Portable Maven is downloading. Please wait a few seconds and run the command again.
)
