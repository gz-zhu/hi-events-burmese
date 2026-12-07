param(
    [ValidateSet('Start', 'Stop', 'Status')]
    [string]$Action = 'Status',
    [switch]$NoBrowser,
    [string]$WslDistro = 'Ubuntu-24.04'
)
$ErrorActionPreference = 'Stop'
$Project = 'hievents-burmese-official'
$Port = 8123
$MailPort = 18123
$ExpectedImage = 'syuatelier/hi-events:burmese-v2.2.0-portable-preview'
$ExpectedId = 'sha256:1ea6ae5328889fd1946a717caa040028aba1a26d46435b452706fb3032b75859'
$App = "$Project-all-in-one-1"
$Mail = "$Project-mailpit-1"
$Dependencies = @("$Project-postgres-1", "$Project-redis-1", $Mail)
$Services = @($App) + $Dependencies
$Url = "http://localhost:$Port"

$Docker = @(
    (Join-Path $env:ProgramFiles 'Docker\Docker\resources\bin\docker.exe'),
    (Join-Path $env:LOCALAPPDATA 'Programs\DockerDesktop\resources\bin\docker.exe')
) | Where-Object { Test-Path -LiteralPath $_ } | Select-Object -First 1
if (!$Docker) { $Docker = (Get-Command docker.exe -ErrorAction SilentlyContinue).Source }
if (!$Docker) { throw 'Docker Desktop CLI is missing. Install Docker Desktop with Linux containers.' }

function Invoke-Docker {
    param([string[]]$Arguments)
    $output = & $Docker --context desktop-linux @Arguments
    if ($LASTEXITCODE -ne 0) { throw "Docker command failed (exit code $LASTEXITCODE)." }
    $output
}

$waitUntil = [DateTime]::UtcNow.AddSeconds(120)
do {
    $server = & $Docker --context desktop-linux version --format '{{.Server.Version}}' 2>$null
    if ($LASTEXITCODE -eq 0 -and $server) { break }
    if ($Action -ne 'Start') { throw 'Docker Engine is not ready. Open Docker Desktop first.' }
    if (-not (Get-Process -Name 'Docker Desktop' -ErrorAction SilentlyContinue)) {
        $desktop = Join-Path (Split-Path (Split-Path (Split-Path $Docker))) 'Docker Desktop.exe'
        if (Test-Path -LiteralPath $desktop) { Start-Process -FilePath $desktop -WindowStyle Hidden }
    }
    Start-Sleep -Seconds 4
} while ([DateTime]::UtcNow -lt $waitUntil)
if (!$server) { throw 'Docker Engine did not become ready. Check Docker Desktop and the desktop-linux context.' }
"Engine $server"

if ((Get-Command wsl.exe -ErrorAction SilentlyContinue) -and $WslDistro) {
    & wsl.exe -d $WslDistro -- test -S /var/run/docker.sock 2>$null | Out-Null
    if ($LASTEXITCODE -ne 0) { Write-Warning 'WSL Docker socket unavailable. Continuing with the verified Windows Docker Engine connection.' }
}

foreach ($name in $Services) {
    $metadata = Invoke-Docker @('inspect','--format','{{index .Config.Labels "com.docker.compose.project"}}|{{index .Config.Labels "com.docker.compose.project.config_files"}}',$name)
    if (!$metadata.StartsWith("$Project|") -or !$metadata.Split('|')[1]) {
        throw "Compose project or config reference differs for $name."
    }
}
$image = Invoke-Docker @('inspect','--format','{{.Config.Image}}|{{.Image}}',$App)
if ($image -ne "$ExpectedImage|$ExpectedId") { throw 'The installed image is different from the validated milestone.' }

foreach ($binding in @(@($App,'80/tcp',$Port), @($Mail,'8025/tcp',$MailPort))) {
    $raw = Invoke-Docker @('inspect','--format','{{json .HostConfig.PortBindings}}',$binding[0])
    $bind = ($raw | ConvertFrom-Json).PSObject.Properties[$binding[1]].Value
    if (@($bind).Count -ne 1 -or $bind[0].HostIp -ne '127.0.0.1' -or $bind[0].HostPort -ne [string]$binding[2]) {
        throw "Loopback port binding differs for $($binding[0])."
    }
    $running = Invoke-Docker @('inspect','--format','{{.State.Running}}',$binding[0])
    if ($Action -eq 'Start' -and $running -ne 'true' -and (Get-NetTCPConnection -LocalPort $binding[2] -State Listen -ErrorAction SilentlyContinue)) {
        throw "Port $($binding[2]) is occupied. Identify its owner before starting $Project."
    }
}
function Wait-Healthy {
    param([string[]]$Names)
    do {
        $states = Invoke-Docker (@('inspect','--format','{{.State.Health.Status}}') + $Names)
        if (@($states | Where-Object { $_ -ne 'healthy' }).Count -eq 0) { return }
        Start-Sleep -Seconds 3
    } while ([DateTime]::UtcNow -lt $HealthDeadline)
    throw "Docker health wait timed out for $($Names -join ', ')."
}

switch ($Action) {
    'Start' {
        $HealthDeadline = [DateTime]::UtcNow.AddMinutes(5)
        foreach ($name in $Dependencies) {
            if ((Invoke-Docker @('inspect','--format','{{.State.Running}}',$name)) -ne 'true') {
                Invoke-Docker @('start',$name)
            }
        }
        Wait-Healthy $Dependencies
        if ((Invoke-Docker @('inspect','--format','{{.State.Running}}',$App)) -ne 'true') {
            Invoke-Docker @('start',$App)
        }
        Wait-Healthy @($App)
        foreach ($endpoint in @("$Url/auth/login", "http://localhost:$MailPort/api/v1/info")) {
            if ((Invoke-WebRequest -UseBasicParsing -Uri $endpoint -TimeoutSec 8).StatusCode -ne 200) {
                throw "Unexpected HTTP status at $endpoint."
            }
        }
        "App: $Url   Mailpit: http://localhost:$MailPort"
        if (!$NoBrowser) { Start-Process "$Url/auth/login" }
    }
    'Stop' {
        Invoke-Docker @('stop','--timeout','45',$App)
        Invoke-Docker (@('stop','--timeout','45') + $Dependencies)
    }
}
Invoke-Docker (@('inspect','--format','{{.Name}} {{.Config.Image}} {{.State.Status}} {{if .State.Running}}{{.State.Health.Status}}{{end}}') + $Services)
