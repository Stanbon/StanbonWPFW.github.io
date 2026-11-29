# Portfolio frontend

This static frontend loads public projects and blog posts from `PortfolioApi`.

1. Start the API over HTTPS.
2. Check that `js/config.js` contains the HTTPS API origin printed by `dotnet run`.
3. Serve this directory with a local development server (for example VS Code Live Server).

The API CORS policy accepts only `localhost` and `127.0.0.1` origins and supports cookies for later authenticated editor/admin requests.
