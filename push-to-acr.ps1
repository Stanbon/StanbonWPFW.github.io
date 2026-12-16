param(
    [Parameter(Mandatory = $true)]
    [string]$AcrName,

    [string]$ImageName = 'portfolio-app',
    [string]$Tag = 'latest',

    [string]$ResourceGroup
)

$ErrorActionPreference = 'Stop'

if (-not (Get-Command az -ErrorAction SilentlyContinue)) {
    throw 'Azure CLI is not installed. Install it, run az login, then retry.'
}
if (-not (Get-Command docker -ErrorAction SilentlyContinue)) {
    throw 'Docker CLI is not installed or not available on PATH.'
}

$acrQuery = @('--name', $AcrName, '--query', 'loginServer', '--output', 'tsv')
if (-not [string]::IsNullOrWhiteSpace($ResourceGroup)) {
    $acrQuery += @('--resource-group', $ResourceGroup)
}
$loginServer = az acr show @acrQuery
if ($LASTEXITCODE -ne 0 -or [string]::IsNullOrWhiteSpace($loginServer)) {
    throw "Could not find Azure Container Registry '$AcrName'. Provide the registry name with -AcrName, and optionally its resource group with -ResourceGroup."
}

$acrLoginArgs = @('acr', 'login', '--name', $AcrName)
if (-not [string]::IsNullOrWhiteSpace($ResourceGroup)) {
    $acrLoginArgs += @('--resource-group', $ResourceGroup)
}
az @acrLoginArgs
if ($LASTEXITCODE -ne 0) {
    throw "Login to Azure Container Registry '$AcrName' failed."
}

$localImage = "${ImageName}:$Tag"
$remoteImage = "${loginServer}/${ImageName}:$Tag"

docker build --file Dockerfile --tag $localImage .
if ($LASTEXITCODE -ne 0) {
    throw 'Docker image build failed.'
}

docker tag $localImage $remoteImage
if ($LASTEXITCODE -ne 0) {
    throw "Could not tag image as '$remoteImage'."
}

docker push $remoteImage
if ($LASTEXITCODE -ne 0) {
    throw "Push to '$remoteImage' failed."
}

Write-Host "Pushed image: $remoteImage"
