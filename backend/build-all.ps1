# Build executables for all platforms

Write-Host "Starting build for all platforms..."

$Platforms = @("linux", "darwin", "windows", "arm64")

foreach ($Platform in $Platforms) {
    Write-Host ""
    Write-Host "=========================================="
    Write-Host "Building platform: $Platform"
    Write-Host "=========================================="
    
    .\build.ps1 $Platform
    
    if ($LASTEXITCODE -ne 0) {
        Write-Host "Build failed for $Platform!"
        break
    }
}

Write-Host ""
Write-Host "=========================================="
Write-Host "Build completed! Generated files:"
Write-Host "=========================================="

Get-ChildItem inspirememo-* | ForEach-Object {
    $SizeMB = [math]::Round($_.Length / 1MB, 2)
    Write-Host "$($_.Name) - $SizeMB MB"
}
