FROM node:22-alpine AS frontend-build
WORKDIR /frontend
COPY ReactApp/package*.json ./
RUN npm ci
COPY ReactApp/ ./
RUN npm run build

FROM mcr.microsoft.com/dotnet/sdk:10.0 AS backend-build
WORKDIR /src
COPY PortfolioApi/PortfolioApi/PortfolioApi.csproj PortfolioApi/PortfolioApi/
RUN dotnet restore PortfolioApi/PortfolioApi/PortfolioApi.csproj
COPY PortfolioApi/PortfolioApi/ PortfolioApi/PortfolioApi/
RUN dotnet publish PortfolioApi/PortfolioApi/PortfolioApi.csproj -c Release -o /app/publish --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:10.0
RUN apt-get update \
    && apt-get install -y --no-install-recommends nginx bash \
    && rm -rf /var/lib/apt/lists/* \
    && rm -f /etc/nginx/sites-enabled/default
WORKDIR /app
COPY --from=backend-build /app/publish ./
COPY --from=frontend-build /frontend/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY start.sh /app/start.sh
RUN chmod +x /app/start.sh
ENV ASPNETCORE_URLS=http://+:8080
EXPOSE 80
CMD ["bash", "/app/start.sh"]
