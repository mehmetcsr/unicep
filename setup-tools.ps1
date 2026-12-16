$ErrorActionPreference = 'Stop'
$taskRoot = Split-Path -Parent $PSScriptRoot
$taskTools = Join-Path $taskRoot 'android-tools'
New-Item -ItemType Directory -Force -Path $taskTools | Out-Null
$taskDownloads = @(
  @{Name='jdk'; Url='https://github.com/adoptium/temurin21-binaries/releases/download/jdk-21.0.12.1%2B1/OpenJDK21U-jdk_x64_windows_hotspot_21.0.12.1_1.zip'; Hash='f9d6e191ab098c0d416e7d588a24420a8621cd2f4720dab2459b8b7b2d2d8b4e'},
  @{Name='platform'; Url='https://dl.google.com/android/repository/platform-35_r02.zip'},
  @{Name='build-tools'; Url='https://dl.google.com/android/repository/build-tools_r35_windows.zip'},
  @{Name='platform-tools'; Url='https://dl.google.com/android/repository/platform-tools_r37.0.1-win.zip'}
)
foreach ($taskItem in $taskDownloads) {
  $taskZip = Join-Path $taskTools ($taskItem.Name + '.zip')
  $taskDest = Join-Path $taskTools $taskItem.Name
  if (-not (Test-Path $taskDest)) {
    Write-Output ('Downloading ' + $taskItem.Name)
    Invoke-WebRequest -Uri $taskItem.Url -OutFile $taskZip
    if ($taskItem.Hash -and (Get-FileHash $taskZip -Algorithm SHA256).Hash.ToLower() -ne $taskItem.Hash) { throw 'Download checksum mismatch' }
    Expand-Archive -LiteralPath $taskZip -DestinationPath $taskDest -Force
    Write-Output ('Ready ' + $taskItem.Name)
  }
}
