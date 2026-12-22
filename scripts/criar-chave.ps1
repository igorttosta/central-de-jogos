# Cria a chave que assina o APK. Rode UMA vez e guarde a pasta: sem ela,
# o Android nao aceita instalar versoes novas por cima da antiga.
param([string]$Pasta = "$HOME\central-de-jogos-chave")
$ErrorActionPreference = 'Stop'

if (Test-Path "$Pasta\chave.jks") { throw "Ja existe uma chave em $Pasta. Nada foi alterado." }

$keytool = @(Get-Command keytool -ErrorAction SilentlyContinue | ForEach-Object Source) +
  @(Get-ChildItem 'C:\Program Files\Java\jdk*\bin\keytool.exe', 'C:\Program Files\Eclipse Adoptium\*\bin\keytool.exe' -ErrorAction SilentlyContinue | ForEach-Object FullName) |
  Select-Object -First 1
if (-not $keytool) { throw 'keytool nao encontrado. Instale um JDK.' }

New-Item -ItemType Directory -Force $Pasta | Out-Null
$bytes = New-Object byte[] 24
[Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
$env:CHAVE_SENHA = [BitConverter]::ToString($bytes).Replace('-', '').ToLower()
try {
  & $keytool -genkeypair -keystore "$Pasta\chave.jks" -storetype PKCS12 -alias central -keyalg RSA -keysize 2048 -validity 10000 -dname 'CN=Central de Jogos' -storepass:env CHAVE_SENHA -keypass:env CHAVE_SENHA
  if ($LASTEXITCODE -ne 0) { throw 'O keytool falhou.' }
  [IO.File]::WriteAllText("$Pasta\CHAVE_SENHA.txt", $env:CHAVE_SENHA)
  [IO.File]::WriteAllText("$Pasta\CHAVE_BASE64.txt", [Convert]::ToBase64String([IO.File]::ReadAllBytes("$Pasta\chave.jks")))
} finally { Remove-Item Env:CHAVE_SENHA }

Write-Host "Chave criada em $Pasta"
Write-Host 'Copie o conteudo de CHAVE_BASE64.txt e CHAVE_SENHA.txt para os secrets de mesmo nome no GitHub.'
