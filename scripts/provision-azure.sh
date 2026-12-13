#!/usr/bin/env bash
set -euo pipefail

: "${AZURE_RESOURCE_GROUP:?}"
: "${AZURE_LOCATION:?}"
: "${ACR_NAME:?}"
: "${CONTAINERAPPS_ENVIRONMENT:?}"
: "${API_CONTAINER_APP:?}"
: "${FRONTEND_CONTAINER_APP:?}"
: "${DATABASE_CONNECTION_STRING:?}"

az group create -n "$AZURE_RESOURCE_GROUP" -l "$AZURE_LOCATION" -o none
az acr show -n "$ACR_NAME" -g "$AZURE_RESOURCE_GROUP" -o none ||
  az acr create -n "$ACR_NAME" -g "$AZURE_RESOURCE_GROUP" --sku Basic -o none
az containerapp env show -g "$AZURE_RESOURCE_GROUP" -n "$CONTAINERAPPS_ENVIRONMENT" -o none ||
  az containerapp env create -g "$AZURE_RESOURCE_GROUP" -n "$CONTAINERAPPS_ENVIRONMENT" -l "$AZURE_LOCATION" -o none

REGISTRY="$(az acr show -n "$ACR_NAME" --query loginServer -o tsv)"
REGISTRY_ID="$(az acr show -n "$ACR_NAME" --query id -o tsv)"
az acr build -r "$ACR_NAME" -f PortfolioApi/PortfolioApi/Dockerfile -t portfolio-api:initial . -o none
az acr build -r "$ACR_NAME" -f ReactApp/Dockerfile -t portfolio-web:initial ReactApp -o none

# Bootstrap met een publiek image zodat de managed identity bestaat voor AcrPull.
az containerapp create -g "$AZURE_RESOURCE_GROUP" -n "$API_CONTAINER_APP" \
  --environment "$CONTAINERAPPS_ENVIRONMENT" --image nginx:1.27-alpine \
  --ingress external --target-port 80 --system-assigned -o none
API_PRINCIPAL="$(az containerapp show -g "$AZURE_RESOURCE_GROUP" -n "$API_CONTAINER_APP" --query identity.principalId -o tsv)"
az role assignment create --assignee-object-id "$API_PRINCIPAL" --assignee-principal-type ServicePrincipal \
  --scope "$REGISTRY_ID" --role AcrPull -o none
az containerapp registry set -g "$AZURE_RESOURCE_GROUP" -n "$API_CONTAINER_APP" \
  --server "$REGISTRY" --identity system -o none
az containerapp secret set -g "$AZURE_RESOURCE_GROUP" -n "$API_CONTAINER_APP" \
  --secrets "db-connection=$DATABASE_CONNECTION_STRING" -o none
az containerapp update -g "$AZURE_RESOURCE_GROUP" -n "$API_CONTAINER_APP" \
  --set-env-vars 'ASPNETCORE_ENVIRONMENT=Production' 'ASPNETCORE_URLS=http://+:8080' \
  'ConnectionStrings__PortfolioDatabase=secretref:db-connection' -o none
if [[ -n "${SEED_ADMIN_EMAIL:-}" && -n "${SEED_ADMIN_PASSWORD:-}" ]]; then
  az containerapp secret set -g "$AZURE_RESOURCE_GROUP" -n "$API_CONTAINER_APP" \
    --secrets "admin-password=$SEED_ADMIN_PASSWORD" -o none
  az containerapp update -g "$AZURE_RESOURCE_GROUP" -n "$API_CONTAINER_APP" \
    --set-env-vars "SeedAdmin__Email=$SEED_ADMIN_EMAIL" \
    'SeedAdmin__Password=secretref:admin-password' -o none
fi
az containerapp ingress update -g "$AZURE_RESOURCE_GROUP" -n "$API_CONTAINER_APP" --target-port 8080 -o none
az containerapp update -g "$AZURE_RESOURCE_GROUP" -n "$API_CONTAINER_APP" \
  --image "$REGISTRY/portfolio-api:initial" -o none
API_FQDN="$(az containerapp show -g "$AZURE_RESOURCE_GROUP" -n "$API_CONTAINER_APP" --query properties.configuration.ingress.fqdn -o tsv)"

az containerapp create -g "$AZURE_RESOURCE_GROUP" -n "$FRONTEND_CONTAINER_APP" \
  --environment "$CONTAINERAPPS_ENVIRONMENT" --image nginx:1.27-alpine \
  --ingress external --target-port 80 --system-assigned -o none
WEB_PRINCIPAL="$(az containerapp show -g "$AZURE_RESOURCE_GROUP" -n "$FRONTEND_CONTAINER_APP" --query identity.principalId -o tsv)"
az role assignment create --assignee-object-id "$WEB_PRINCIPAL" --assignee-principal-type ServicePrincipal \
  --scope "$REGISTRY_ID" --role AcrPull -o none
az containerapp registry set -g "$AZURE_RESOURCE_GROUP" -n "$FRONTEND_CONTAINER_APP" \
  --server "$REGISTRY" --identity system -o none
az containerapp update -g "$AZURE_RESOURCE_GROUP" -n "$FRONTEND_CONTAINER_APP" \
  --set-env-vars "BACKEND_ORIGIN=https://$API_FQDN" "BACKEND_HOST=$API_FQDN" -o none
az containerapp update -g "$AZURE_RESOURCE_GROUP" -n "$FRONTEND_CONTAINER_APP" \
  --image "$REGISTRY/portfolio-web:initial" -o none
WEB_FQDN="$(az containerapp show -g "$AZURE_RESOURCE_GROUP" -n "$FRONTEND_CONTAINER_APP" --query properties.configuration.ingress.fqdn -o tsv)"
printf 'Frontend: https://%s\nBackend: https://%s\n' "$WEB_FQDN" "$API_FQDN"
