param(
    [ValidateSet('Start', 'Stop', 'Restart', 'Status')]
    [string]$Action = 'Status',
    [switch]$NoBrowser,
    [ValidatePattern('^[a-z0-9][a-z0-9_-]*$')]
    [string]$Project = 'hievents-burmese-official',
    [string]$ComposeFile,
    [ValidateNotNullOrEmpty()]
    [string]$WslDistro = 'Ubuntu-24.04',
    [ValidateRange(1, 65535)]
    [int]$Port = 8123,
    [ValidateRange(1, 65535)]
    [int]$MailpitPort = 18123,
    [ValidateNotNullOrEmpty()]
    [string]$ExpectedImage = 'syuatelier/hi-events:burmese-v2.2.0-portable-preview'
)
$ErrorActionPreference = 'Stop'
if ($Port -eq $MailpitPort) { throw 'The application and Mailpit require different ports.' }

$Docker = (Get-Command docker.exe -ErrorAction SilentlyContinue).Source
if (!$Docker) {
    $Docker = @(
        (Join-Path $env:ProgramFiles 'Docker\Docker\resources\bin\docker.exe'),
        (Join-Path $env:LOCALAPPDATA 'Programs\DockerDesktop\resources\bin\docker.exe')
    ) | Where-Object { Test-Path -LiteralPath $_ } | Select-Object -First 1
}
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
    $server = $null
    if ($Action -ne 'Start') { throw 'Docker Engine is not ready. Open Docker Desktop first.' }
    if (-not (Get-Process -Name 'Docker Desktop' -ErrorAction SilentlyContinue)) {
        $desktop = Join-Path (Split-Path (Split-Path (Split-Path $Docker))) 'Docker Desktop.exe'
        if (Test-Path -LiteralPath $desktop) { Start-Process -FilePath $desktop -WindowStyle Hidden }
    }
    Start-Sleep -Seconds 4
} while ([DateTime]::UtcNow -lt $waitUntil)
if (!$server) { throw 'Docker Engine did not become ready. Check Docker Desktop and the desktop-linux context.' }

$filter = "label=com.docker.compose.project=$Project"
$containers = @(Invoke-Docker @('ps', '-aq', '--filter', $filter, '--filter', 'label=com.docker.compose.oneoff=False'))
if ($containers.Count -eq 0) { throw "Compose project '$Project' has no existing deployment. Run the installation guide first." }
$metadata = @(Invoke-Docker (@('inspect', '--format', '{{json .}}') + $containers) |
    ForEach-Object { ConvertFrom-Json -InputObject $_ })

$services = @{}
$configurations = @{}
foreach ($container in $metadata) {
    $labels = $container.Config.Labels
    if ($labels.'com.docker.compose.project' -cne $Project) { throw "Inspect returned a different Compose project." }
    $config = $labels.'com.docker.compose.project.config_files'
    if (!$config) { throw "Compose project '$Project' has a container without a Compose configuration label." }
    $configurations[$config] = $true
    $service = $labels.'com.docker.compose.service'
    if ($service -notin @('all-in-one', 'postgres', 'redis', 'mailpit')) { continue }
    if ($services.ContainsKey($service)) { throw "Compose project '$Project' has more than one '$service' container." }
    $services[$service] = $container
}
if ($configurations.Count -ne 1) { throw "Compose project '$Project' has conflicting configuration labels." }
if ($ComposeFile) {
    $recordedPaths = @($configurations.Keys | ForEach-Object { $_ -split ',' })
    if ($ComposeFile.StartsWith('/')) {
        $absolute = $ComposeFile
    } else {
        $absolute = (Resolve-Path -LiteralPath $ComposeFile).Path
        if ($absolute -cnotin $recordedPaths -and (Get-Command wsl.exe -ErrorAction SilentlyContinue)) {
            $absolute = & wsl.exe -d $WslDistro --exec wslpath -a $absolute
            if ($LASTEXITCODE -ne 0 -or !$absolute) { throw "Compose file path could not be resolved in '$WslDistro'." }
        }
    }
    if ($absolute -cnotin $recordedPaths) { throw "Compose file is not registered for project '$Project'." }
}
foreach ($service in @('all-in-one', 'postgres', 'redis', 'mailpit')) {
    if (!$services.ContainsKey($service)) { throw "Compose project '$Project' is missing service '$service'." }
}

$app = $services['all-in-one']
$mail = $services['mailpit']
$dependencies = @($services['postgres'].Id, $services['redis'].Id, $mail.Id)
if ($app.Config.Image -cne $ExpectedImage) { throw "Project '$Project' is using a different application image." }
if ($Project -ceq 'hievents-burmese-official' -and
    $app.Image -cne 'sha256:1ea6ae5328889fd1946a717caa040028aba1a26d46435b452706fb3032b75859') {
    throw 'The installed image is different from the validated milestone.'
}

foreach ($binding in @(@($app, '80/tcp', $Port), @($mail, '8025/tcp', $MailpitPort))) {
    $ports = @($binding[0].HostConfig.PortBindings.PSObject.Properties[$binding[1]].Value)
    if ($ports.Count -ne 1 -or $ports[0].HostIp -ne '127.0.0.1' -or $ports[0].HostPort -ne [string]$binding[2]) {
        throw "Loopback port binding differs for $($binding[0].Name)."
    }
    if ($Action -in @('Start', 'Restart') -and !$binding[0].State.Running -and
        (Get-NetTCPConnection -LocalPort $binding[2] -State Listen -ErrorAction SilentlyContinue)) {
        throw "Port $($binding[2]) is occupied. Identify its owner before starting '$Project'."
    }
}

function Wait-Healthy {
    param([string[]]$Ids)
    do {
        $states = @(Invoke-Docker (@('inspect', '--format', '{{if .State.Health}}{{.State.Health.Status}}{{end}}') + $Ids))
        if ($states.Count -eq $Ids.Count -and @($states | Where-Object { $_ -ne 'healthy' }).Count -eq 0) { return }
        Start-Sleep -Seconds 3
    } while ([DateTime]::UtcNow -lt $HealthDeadline)
    throw "Docker health wait timed out for '$Project'."
}

"Engine $server / project $Project"
if ($Action -in @('Stop', 'Restart')) {
    Invoke-Docker @('stop', '--timeout', '45', $app.Id)
    Invoke-Docker (@('stop', '--timeout', '45') + $dependencies)
}
if ($Action -in @('Start', 'Restart')) {
    $HealthDeadline = [DateTime]::UtcNow.AddMinutes(5)
    Invoke-Docker (@('start') + $dependencies)
    Wait-Healthy $dependencies
    Invoke-Docker @('start', $app.Id)
    Wait-Healthy @($app.Id)
    $url = "http://localhost:$Port"
    $mailUrl = "http://localhost:$MailpitPort"
    foreach ($endpoint in @("$url/auth/login", "$mailUrl/api/v1/info")) {
        if ((Invoke-WebRequest -UseBasicParsing -Uri $endpoint -TimeoutSec 8).StatusCode -ne 200) {
            throw "Unexpected HTTP status at $endpoint."
        }
    }
    "App: $url   Mailpit: $mailUrl"
    if (!$NoBrowser) { Start-Process "$url/auth/login" }
}
Invoke-Docker (@('inspect', '--format', '{{.Name}} {{.Config.Image}} {{.State.Status}} {{if .State.Health}}{{.State.Health.Status}}{{end}}', $app.Id) + $dependencies)
