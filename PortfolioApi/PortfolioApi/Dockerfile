FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY PortfolioApi/PortfolioApi/PortfolioApi.csproj PortfolioApi/PortfolioApi/
RUN dotnet restore PortfolioApi/PortfolioApi/PortfolioApi.csproj
COPY PortfolioApi/PortfolioApi/ PortfolioApi/PortfolioApi/
RUN dotnet publish PortfolioApi/PortfolioApi/PortfolioApi.csproj -c Release -o /app/publish --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
COPY --from=build /app/publish .
ENV ASPNETCORE_URLS=http://+:8080
EXPOSE 8080
ENTRYPOINT ["dotnet", "PortfolioApi.dll"]
