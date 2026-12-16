#!/usr/bin/env bash
set -euo pipefail

: "${AZURE_RESOURCE_GROUP:?Set GitHub variable AZURE_RESOURCE_GROUP}"
: "${AZURE_LOCATION:?Set GitHub variable AZURE_LOCATION}"
: "${ACR_NAME:?Set GitHub variable ACR_NAME (globally unique, lowercase)}"
: "${CONTAINERAPPS_ENVIRONMENT:?Set GitHub variable CONTAINERAPPS_ENVIRONMENT}"
: "${API_CONTAINER_APP:?Set GitHub variable API_CONTAINER_APP}"
: "${FRONTEND_CONTAINER_APP:?Set GitHub variable FRONTEND_CONTAINER_APP}"
: "${DATABASE_CONNECTION_STRING:?Set GitHub secret DATABASE_CONNECTION_STRING}"
: "${IMAGE_TAG:?Set IMAGE_TAG to the commit SHA}"

az group create --name "$AZURE_RESOURCE_GROUP" --location "$AZURE_LOCATION" --output none
az provider register --namespace Microsoft.App --wait
az provider register --namespace Microsoft.OperationalInsights --wait
az provider register --namespace Microsoft.ContainerRegistry --wait

if ! az acr show --name "$ACR_NAME" --resource-group "$AZURE_RESOURCE_GROUP" --output none 2>/dev/null; then
  az acr create --name "$ACR_NAME" --resource-group "$AZURE_RESOURCE_GROUP" --sku Basic --admin-enabled false --output none
fi
if ! az containerapp env show --name "$CONTAINERAPPS_ENVIRONMENT" --resource-group "$AZURE_RESOURCE_GROUP" --output none 2>/dev/null; then
  echo "Creating Container Apps environment $CONTAINERAPPS_ENVIRONMENT in $AZURE_RESOURCE_GROUP"
  az containerapp env create --name "$CONTAINERAPPS_ENVIRONMENT" --resource-group "$AZURE_RESOURCE_GROUP" --location "$AZURE_LOCATION" --output none
fi

# Do not create apps until the managed environment is fully provisioned.
ENV_STATE=""
for attempt in {1..30}; do
  if ENV_STATE="$(az containerapp env show --name "$CONTAINERAPPS_ENVIRONMENT" --resource-group "$AZURE_RESOURCE_GROUP" --query properties.provisioningState --output tsv 2>/dev/null)" && [[ "$ENV_STATE" == "Succeeded" ]]; then
    break
  fi
  if [[ "$ENV_STATE" == "Failed" ]]; then
    echo "Container Apps environment provisioning failed: $CONTAINERAPPS_ENVIRONMENT" >&2
    exit 1
  fi
  echo "Waiting for Container Apps environment provisioning (state: ${ENV_STATE:-not yet available}, attempt $attempt/30)"
  sleep 10
done
if [[ "$ENV_STATE" != "Succeeded" ]]; then
  echo "Timed out waiting for Container Apps environment $CONTAINERAPPS_ENVIRONMENT; last state: ${ENV_STATE:-not available}" >&2
  exit 1
fi
ENVIRONMENT_ID="$(az containerapp env show --name "$CONTAINERAPPS_ENVIRONMENT" --resource-group "$AZURE_RESOURCE_GROUP" --query id --output tsv)"

REGISTRY="$(az acr show --name "$ACR_NAME" --resource-group "$AZURE_RESOURCE_GROUP" --query loginServer --output tsv)"
REGISTRY_ID="$(az acr show --name "$ACR_NAME" --resource-group "$AZURE_RESOURCE_GROUP" --query id --output tsv)"
API_IMAGE="$REGISTRY/portfolio-api:$IMAGE_TAG"
WEB_IMAGE="$REGISTRY/portfolio-web:$IMAGE_TAG"
az acr build --registry "$ACR_NAME" --file PortfolioApi/PortfolioApi/Dockerfile --image "portfolio-api:$IMAGE_TAG" .
az acr build --registry "$ACR_NAME" --file ReactApp/Dockerfile --image "portfolio-web:$IMAGE_TAG" ReactApp

# Create apps with a bootstrap image first so their managed identities can receive AcrPull.
if ! az containerapp show --name "$API_CONTAINER_APP" --resource-group "$AZURE_RESOURCE_GROUP" --output none 2>/dev/null; then
  az containerapp create --name "$API_CONTAINER_APP" --resource-group "$AZURE_RESOURCE_GROUP" \
    --environment "$ENVIRONMENT_ID" --image mcr.microsoft.com/azuredocs/containerapps-helloworld:latest \
    --ingress external --target-port 80 --system-assigned --min-replicas 1 --output none
fi
if ! az containerapp show --name "$FRONTEND_CONTAINER_APP" --resource-group "$AZURE_RESOURCE_GROUP" --output none 2>/dev/null; then
  az containerapp create --name "$FRONTEND_CONTAINER_APP" --resource-group "$AZURE_RESOURCE_GROUP" \
    --environment "$ENVIRONMENT_ID" --image nginx:alpine --ingress external --target-port 80 \
    --system-assigned --min-replicas 1 --output none
fi

configure_acr_identity() {
  local app="$1"
  local principal
  principal="$(az containerapp show --name "$app" --resource-group "$AZURE_RESOURCE_GROUP" --query identity.principalId --output tsv)"
  if ! az role assignment list --assignee "$principal" --scope "$REGISTRY_ID" --query "[?roleDefinitionName=='AcrPull'] | length(@)" --output tsv | grep -q '^1$'; then
    az role assignment create --assignee-object-id "$principal" --assignee-principal-type ServicePrincipal \
      --scope "$REGISTRY_ID" --role AcrPull --output none
  fi
  az containerapp registry set --name "$app" --resource-group "$AZURE_RESOURCE_GROUP" \
    --server "$REGISTRY" --identity system --output none
}
configure_acr_identity "$API_CONTAINER_APP"
configure_acr_identity "$FRONTEND_CONTAINER_APP"

# Store sensitive connection values as Container Apps secrets, never image build arguments.
az containerapp secret set --name "$API_CONTAINER_APP" --resource-group "$AZURE_RESOURCE_GROUP" \
  --secrets "db-connection=$DATABASE_CONNECTION_STRING" --output none
API_ENV=("ASPNETCORE_ENVIRONMENT=Production" "ASPNETCORE_URLS=http://+:8080" \
  "ConnectionStrings__PortfolioDatabase=secretref:db-connection")
if [[ -n "${SEED_ADMIN_EMAIL:-}" && -n "${SEED_ADMIN_PASSWORD:-}" ]]; then
  az containerapp secret set --name "$API_CONTAINER_APP" --resource-group "$AZURE_RESOURCE_GROUP" \
    --secrets "admin-password=$SEED_ADMIN_PASSWORD" --output none
  API_ENV+=("SeedAdmin__Email=$SEED_ADMIN_EMAIL" "SeedAdmin__Password=secretref:admin-password")
fi
az containerapp ingress update --name "$API_CONTAINER_APP" --resource-group "$AZURE_RESOURCE_GROUP" --target-port 8080 --output none
az containerapp update --name "$API_CONTAINER_APP" --resource-group "$AZURE_RESOURCE_GROUP" \
  --image "$API_IMAGE" --set-env-vars "${API_ENV[@]}" --min-replicas 1 --output none

API_FQDN="$(az containerapp show --name "$API_CONTAINER_APP" --resource-group "$AZURE_RESOURCE_GROUP" --query properties.configuration.ingress.fqdn --output tsv)"
az containerapp update --name "$FRONTEND_CONTAINER_APP" --resource-group "$AZURE_RESOURCE_GROUP" \
  --image "$WEB_IMAGE" --set-env-vars "BACKEND_ORIGIN=https://$API_FQDN" "BACKEND_HOST=$API_FQDN" \
  --min-replicas 1 --output none
WEB_FQDN="$(az containerapp show --name "$FRONTEND_CONTAINER_APP" --resource-group "$AZURE_RESOURCE_GROUP" --query properties.configuration.ingress.fqdn --output tsv)"
printf 'Frontend: https://%s\nBackend: https://%s\n' "$WEB_FQDN" "$API_FQDN"
