param(
    [Parameter(Mandatory)][string]$TargetProjectPath,
    [ValidateSet('install', 'verify', 'update', 'rollback')][string]$Action = 'install',
    [switch]$DryRun
)
$ErrorActionPreference = 'Stop'
$installerArgs = @((Join-Path $PSScriptRoot 'install.py'), $Action, '--target', $TargetProjectPath)
if ($DryRun) { $installerArgs += '--dry-run' }
if (Get-Command py.exe -ErrorAction SilentlyContinue) {
    & py.exe -3 @installerArgs
} elseif (Get-Command python.exe -ErrorAction SilentlyContinue) {
    & python.exe @installerArgs
} else {
    & python3 @installerArgs
}
exit $LASTEXITCODE
