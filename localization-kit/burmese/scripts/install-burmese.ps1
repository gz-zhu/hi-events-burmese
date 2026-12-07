param(
    [Parameter(Mandatory)][string]$TargetProjectPath,
    [ValidateSet('install', 'verify', 'update', 'rollback')][string]$Action = 'install',
    [switch]$DryRun
)
$ErrorActionPreference = 'Stop'
$installerArgs = @((Join-Path $PSScriptRoot 'install.py'), $Action, '--target', $TargetProjectPath)
if ($DryRun) { $installerArgs += '--dry-run' }
if (Get-Command python3.exe -ErrorAction SilentlyContinue) {
    & python3.exe @installerArgs
} elseif (Get-Command py.exe -ErrorAction SilentlyContinue) {
    & py.exe -3 @installerArgs
} else {
    & python @installerArgs
}
exit $LASTEXITCODE
