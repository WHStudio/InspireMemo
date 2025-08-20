# Go Cross-Compilation Build Script
# Usage: .\build.ps1 [platform]
# Example: .\build.ps1 linux

param(
    [string]$Platform = "linux"
)

$AppName = "inspirememo"

switch ($Platform.ToLower()) {
    "linux" {
        $env:GOOS = "linux"
        $env:GOARCH = "amd64"
        $OutputFile = "$AppName-linux"
    }
    "darwin" {
        $env:GOOS = "darwin"
        $env:GOARCH = "amd64"
        $OutputFile = "$AppName-macos"
    }
    "windows" {
        $env:GOOS = "windows"
        $env:GOARCH = "amd64"
        $OutputFile = "$AppName-windows.exe"
    }
    "arm64" {
        $env:GOOS = "linux"
        $env:GOARCH = "arm64"
        $OutputFile = "$AppName-linux-arm64"
    }
    default {
        Write-Host "Unknown platform: $Platform"
        Write-Host "Supported platforms: linux, darwin, windows, arm64"
        exit 1
    }
}

Write-Host "Building for $Platform platform..."
Write-Host "GOOS=$env:GOOS GOARCH=$env:GOARCH"

# Build
go build -ldflags="-s -w" -o $OutputFile main.go

if ($LASTEXITCODE -eq 0) {
    Write-Host "Build successful!"
    Write-Host "Output file: $OutputFile"
    $FileInfo = Get-ChildItem $OutputFile
    Write-Host "File size: $([math]::Round($FileInfo.Length / 1MB, 2)) MB"
} else {
    Write-Host "Build failed!"
    exit 1
}

# Clean up environment variables
Remove-Item Env:GOOS
Remove-Item Env:GOARCH
