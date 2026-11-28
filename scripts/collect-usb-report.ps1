# Read-only Windows PnP snapshot. Full instance IDs and serial numbers are never exported.
$ErrorActionPreference = "Stop"
try {
    $items = Get-PnpDevice -PresentOnly | Where-Object { $_.InstanceId -match '^(USB|HID)\\' }
    $report = @($items | ForEach-Object {
        $instanceId = [string]$_.InstanceId
        $vid = [regex]::Match($instanceId, 'VID_([0-9A-F]{4})', 'IgnoreCase')
        $pid = [regex]::Match($instanceId, 'PID_([0-9A-F]{4})', 'IgnoreCase')
        $mi = [regex]::Match($instanceId, 'MI_([0-9A-F]{2})', 'IgnoreCase')
        [pscustomobject]@{
            class = [string]$_.Class
            name = [string]$_.FriendlyName
            status = [string]$_.Status
            vendorId = if ($vid.Success) { '0x' + $vid.Groups[1].Value.ToUpperInvariant() } else { $null }
            productId = if ($pid.Success) { '0x' + $pid.Groups[1].Value.ToUpperInvariant() } else { $null }
            interface = if ($mi.Success) { 'MI_' + $mi.Groups[1].Value.ToUpperInvariant() } else { $null }
        }
    })
    $output = [pscustomobject]@{
        generatedAt = (Get-Date).ToUniversalTime().ToString('o')
        source = 'Windows Get-PnpDevice'
        readOnly = $true
        serialNumbersIncluded = $false
        devices = $report
    }
    $path = Join-Path (Get-Location) 'gafiglow-usb-report.json'
    $output | ConvertTo-Json -Depth 5 | Set-Content -Path $path -Encoding UTF8
    Write-Host "Relatório guardado em: $path"
    Write-Host "Dispositivos encontrados: $($report.Count)"
}
catch {
    Write-Error "Não foi possível recolher os dispositivos PnP: $($_.Exception.Message)"
    exit 1
}
