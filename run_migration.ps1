Write-Host "Checking if PostgreSQL is running on localhost:5432..."

try {
    $tcpClient = New-Object System.Net.Sockets.TcpClient
    $tcpClient.Connect("localhost", 5432)
    $tcpClient.Close()
    $portOpen = $true
} catch {
    $portOpen = $false
}

if ($portOpen) {
    Write-Host "PostgreSQL is running. Running migration..."
    Set-Location "backend"
    npx prisma migrate dev --name add-official-flag
    Write-Host "Migration completed!"
} else {
    Write-Host "PostgreSQL is not running. Please start PostgreSQL on localhost:5432 before running this script."
    Write-Host "If using Docker:"
    Write-Host "  docker run --name postgres-db -e POSTGRES_USER=postgres -e POSTGRES_PASSWORD=password -e POSTGRES_DB=war_engie -p 5432:5432 -d postgres:13"
}