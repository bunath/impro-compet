# Construit le MSIX d'Impro Régie à partir du build Tauri Windows.
# Le MSIX produit n'est pas signé : le Store le signe à la soumission.
# Usage : build-msix.ps1 -Version 2.0.0 -IdentityName <nom> -Publisher <CN=...>
param(
  [Parameter(Mandatory = $true)][string]$Version,
  [Parameter(Mandatory = $true)][string]$IdentityName,
  [Parameter(Mandatory = $true)][string]$Publisher,
  [string]$PublisherDisplayName = 'Nathabu-FR',
  [string]$RepoRoot = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path,
  [string]$OutputDir = ''
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

if ($Version -notmatch '^\d+\.\d+\.\d+$') {
  throw "Version invalide : '$Version' (attendu X.Y.Z, ex. 2.0.0)"
}
$msixVersion = "$Version.0"

if ([string]::IsNullOrWhiteSpace($OutputDir)) {
  $OutputDir = Join-Path $RepoRoot 'src-tauri\target\msix'
}

# Exécutable produit par `pnpm tauri build` (nom du package Cargo).
$exeName = 'impro-regie.exe'
$exePath = Join-Path $RepoRoot "src-tauri\target\release\$exeName"
if (-not (Test-Path -LiteralPath $exePath)) {
  throw "Exécutable introuvable : $exePath (lancer 'pnpm tauri build' avant)"
}

$iconPath = Join-Path $RepoRoot 'src-tauri\icons\app-icon.png'
if (-not (Test-Path -LiteralPath $iconPath)) {
  throw "Icône introuvable : $iconPath"
}

# makeappx fait partie du SDK Windows, préinstallé sur les runners GitHub Windows.
$makeappx = Get-ChildItem -Path 'C:\Program Files (x86)\Windows Kits\10\bin\*\x64\makeappx.exe' -ErrorAction SilentlyContinue |
  Sort-Object FullName -Descending |
  Select-Object -First 1 -ExpandProperty FullName
if (-not $makeappx) {
  throw 'makeappx.exe introuvable : installer le SDK Windows (Windows Kits 10)'
}

$stageDir = Join-Path $OutputDir 'payload'
if (Test-Path -LiteralPath $stageDir) { Remove-Item -LiteralPath $stageDir -Recurse -Force }
$assetsDir = Join-Path $stageDir 'Assets'
New-Item -ItemType Directory -Path $assetsDir -Force | Out-Null

Copy-Item -LiteralPath $exePath -Destination $stageDir

Add-Type -AssemblyName System.Drawing

function Resize-Image {
  param(
    [Parameter(Mandatory = $true)][System.Drawing.Image]$Image,
    [Parameter(Mandatory = $true)][int]$Width,
    [Parameter(Mandatory = $true)][int]$Height
  )
  $bitmap = New-Object System.Drawing.Bitmap($Width, $Height)
  $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
  $graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $graphics.DrawImage($Image, 0, 0, $Width, $Height)
  $graphics.Dispose()
  return $bitmap
}

$icon = [System.Drawing.Image]::FromFile($iconPath)
try {
  # Tuiles carrées : logo redimensionné depuis app-icon.png (1024x1024).
  $tiles = @(
    @{ Name = 'Square150x150Logo.png'; Size = 150 },
    @{ Name = 'Square44x44Logo.png'; Size = 44 },
    @{ Name = 'StoreLogo.png'; Size = 50 }
  )
  foreach ($tile in $tiles) {
    $resized = Resize-Image -Image $icon -Width $tile.Size -Height $tile.Size
    try {
      $resized.Save((Join-Path $assetsDir $tile.Name), [System.Drawing.Imaging.ImageFormat]::Png)
    } finally {
      $resized.Dispose()
    }
  }

  # Tuile large : logo centré sur le fond sombre de l'app.
  $wide = New-Object System.Drawing.Bitmap(310, 150)
  $graphics = [System.Drawing.Graphics]::FromImage($wide)
  $graphics.Clear([System.Drawing.Color]::FromArgb(0x0B, 0x0D, 0x14))
  $logo = Resize-Image -Image $icon -Width 130 -Height 130
  try {
    $graphics.DrawImage($logo, 90, 10, 130, 130)
  } finally {
    $logo.Dispose()
  }
  $graphics.Dispose()
  try {
    $wide.Save((Join-Path $assetsDir 'Wide310x150Logo.png'), [System.Drawing.Imaging.ImageFormat]::Png)
  } finally {
    $wide.Dispose()
  }
} finally {
  $icon.Dispose()
}

# Manifeste : remplace les jetons par les valeurs de la release.
$manifestTemplate = Join-Path $PSScriptRoot 'AppxManifest.xml'
$manifest = Join-Path $stageDir 'AppxManifest.xml'
$manifestContent = Get-Content -LiteralPath $manifestTemplate -Raw -Encoding UTF8
$manifestContent = $manifestContent.Replace('__MSIX_VERSION__', $msixVersion)
$manifestContent = $manifestContent.Replace('__MSIX_IDENTITY_NAME__', $IdentityName)
$manifestContent = $manifestContent.Replace('__MSIX_PUBLISHER__', $Publisher)
$manifestContent = $manifestContent.Replace('__MSIX_PUBLISHER_DISPLAY_NAME__', $PublisherDisplayName)
[System.IO.File]::WriteAllText($manifest, $manifestContent, (New-Object System.Text.UTF8Encoding($false)))

$msixName = "ImproRegie_${Version}_x64.msix"
$msixPath = Join-Path $OutputDir $msixName
if (Test-Path -LiteralPath $msixPath) { Remove-Item -LiteralPath $msixPath -Force }

& $makeappx pack /d $stageDir /p $msixPath /o
if ($LASTEXITCODE -ne 0) {
  throw "makeappx a échoué (code $LASTEXITCODE)"
}

$size = (Get-Item -LiteralPath $msixPath).Length
Write-Host "MSIX construit : $msixPath ($size octets, non signé)"
