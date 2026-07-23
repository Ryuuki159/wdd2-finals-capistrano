param(
    [switch]$Install,
    [switch]$Update
)

$tools = @(
    @{Name="node"; Check="node --version"; Install="winget install OpenJS.NodeJS.LTS --silent --accept-package-agreements"; Update="winget upgrade OpenJS.NodeJS.LTS --silent --accept-package-agreements"}
    @{Name="npm"; Check="npm --version"; Update="npm i -g npm@latest"}
    @{Name="uv"; Check="uv --version"; Install='powershell -c "irm https://astral.sh/uv/install.ps1 | iex"'; Update="uv self update"}
    @{Name="opencode"; Check="opencode --version"; Install="npm i -g opencode-ai"; Update="npm i -g opencode-ai@latest"}
    @{Name="specify"; Check="specify --version"; Install='uv tool install specify-cli --from git+https://github.com/github/spec-kit.git@v0.13.4'; Update='uv tool upgrade specify-cli --from git+https://github.com/github/spec-kit.git@v0.13.4'}
)

$nodeTool = $null
$otherTools = @()
foreach ($t in $tools) {
    if ($t.Name -eq "node") { $nodeTool = $t }
    else { $otherTools += $t }
}
if ($nodeTool) { $tools = @($nodeTool) + $otherTools }

$passCount = 0
$failCount = 0

function Write-Color {
    param([string]$Text, [string]$Color = "White")
    Write-Host $Text -ForegroundColor $Color
}

Write-Color "========================================" Cyan
Write-Color "  Tool Check Script" Cyan
Write-Color "========================================" Cyan
Write-Host ""

foreach ($tool in $tools) {
    Write-Color "----------------------------------------" Yellow
    Write-Color "Checking $($tool.Name)..." Yellow

    $checkOutput = & cmd /c $tool.Check 2>&1
    $checkSuccess = $LASTEXITCODE -eq 0

    if ($checkSuccess) {
        $version = ($checkOutput | Out-String).Trim()
        Write-Color "[PASS] $($tool.Name) is available. Version: $version" Green
        $passCount++

        if ($Update -and $tool.Update) {
            Write-Color "----------------------------------------" Yellow
            Write-Color "Updating $($tool.Name)..." Yellow
            $updateOutput = & cmd /c $tool.Update 2>&1
            Write-Host ($updateOutput | Out-String).Trim()
            Write-Color "----------------------------------------" Yellow
            Write-Color "$($tool.Name) updated." Green
        }
    } else {
        $errMsg = ($checkOutput | Out-String).Trim()
        if ($errMsg) {
            Write-Host $errMsg -ForegroundColor Red
        }

        if ($Install) {
            Write-Color "----------------------------------------" Yellow
            Write-Color "Installing $($tool.Name)..." Yellow

            if ($tool.Name -eq "npm") {
                Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned -Force 2>&1 | Out-Null
                Write-Host "Execution policy updated."
            } elseif ($tool.Install) {
                $installOutput = & cmd /c $tool.Install 2>&1
                Write-Host ($installOutput | Out-String).Trim()
            }

            Write-Color "----------------------------------------" Yellow
            Write-Color "$($tool.Name) installed." Green

            $recheckOutput = & cmd /c $tool.Check 2>&1
            if ($LASTEXITCODE -eq 0) {
                $passCount++
            } else {
                $failCount++
            }
        } else {
            $failCount++
        }
    }
    Write-Host ""
}

Write-Color "========================================" Cyan
Write-Color "  Check complete. Passed: $passCount, Failed: $failCount" Cyan
Write-Color "========================================" Cyan
