param (
    [string[]]$Folders,
    [string]$JsonFile
)

# Load from JSON file if provided
if ($JsonFile -and (Test-Path $JsonFile)) {
    $jsonContent = Get-Content $JsonFile -Raw | ConvertFrom-Json
    if ($jsonContent -is [array]) {
        $Folders = $jsonContent
    } elseif ($jsonContent.folders) {
        $Folders = $jsonContent.folders
    }
}

if (-not $Folders -or $Folders.Count -eq 0) {
    Write-Warning "No folders specified to open."
    exit 0
}

# Deduplicate and verify paths
$targetFolders = @()
foreach ($f in $Folders) {
    if (Test-Path $f) {
        $full = (Resolve-Path $f).Path
        if (-not ($targetFolders -contains $full)) {
            $targetFolders += $full
        }
    } else {
        Write-Warning "Directory not found: $f"
    }
}

if ($targetFolders.Count -eq 0) {
    Write-Error "None of the specified folders exist."
    exit 1
}

Write-Output "Opening $($targetFolders.Count) folders as tabs in a single File Explorer window..."

$wshell = New-Object -ComObject WScript.Shell
$app = New-Object -ComObject Shell.Application

# Step 1: Open the very first folder in File Explorer if no explorer window is open
$firstFolder = $targetFolders[0]
$firstUri = "file:///" + $firstFolder.Replace('\', '/')

# Check if an explorer window is already running
$existingWin = $null
foreach ($win in $app.Windows()) {
    if ($win.LocationURL) {
        $existingWin = $win
        break
    }
}

if (-not $existingWin) {
    Start-Process "explorer.exe" $firstFolder
    Start-Sleep -Milliseconds 1200
} else {
    # Open new tab in existing window for the first folder
    $wshell.AppActivate("File Explorer") | Out-Null
    $wshell.SendKeys("^{t}")
    Start-Sleep -Milliseconds 400
    foreach ($win in $app.Windows()) {
        if ($win.LocationName -eq "Home" -or $win.LocationURL -eq "" -or $win.LocationName -eq "") {
            $win.Navigate($firstFolder)
            break
        }
    }
}

# Step 2: Open all remaining folders as new tabs
$openUrls = @($firstUri)

for ($i = 1; $i -lt $targetFolders.Count; $i++) {
    $fld = $targetFolders[$i]
    $fldUri = "file:///" + $fld.Replace('\', '/')
    
    # Activate explorer window
    $activated = $wshell.AppActivate("File Explorer")
    if (-not $activated) { $activated = $wshell.AppActivate((Split-Path $fld -Leaf)) }
    if (-not $activated) { $activated = $wshell.AppActivate("Work") }
    
    # Send Ctrl+T to create new tab
    $wshell.SendKeys("^{t}")
    Start-Sleep -Milliseconds 350
    
    # Find new tab and navigate directly via COM
    $navigated = $false
    foreach ($win in $app.Windows()) {
        if ($win.LocationName -eq "Home" -or $win.LocationURL -eq "" -or $win.LocationName -eq "") {
            $win.Navigate($fld)
            $navigated = $true
            break
        }
    }
    
    if ($navigated) {
        $openUrls += $fldUri
        Write-Output "Opened tab ($($i + 1)/$($targetFolders.Count)): $(Split-Path $fld -Leaf)"
    }
    Start-Sleep -Milliseconds 250
}

Write-Output "Successfully opened $($targetFolders.Count) tabs in File Explorer."
