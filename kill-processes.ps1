$processIds = @(12280, 17464, 11884)
foreach ($p in $processIds) {
    try {
        Stop-Process -Id $p -Force -ErrorAction Stop
        Write-Host "✓ Killed PID $p"
    } catch {
        Write-Host "✗ Failed to kill PID $p`: $_"
    }
}
Start-Sleep -Seconds 2
Write-Host "`nChecking ports..."
netstat -ano | Select-String ":(3000|5000|8333|9333|18333|18080) " | Select-Object -First 5
