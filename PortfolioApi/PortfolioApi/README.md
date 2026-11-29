# Portfolio API

ASP.NET Core Web API for portfolio projects and blog posts. It uses PostgreSQL,
EF Core migrations, ASP.NET Core Identity, role-based authorization, and cookie
authentication.

## Project structure

```text
PortfolioApi/
├── PortfolioApi/          # API project and PortfolioApi.sln
├── PortfolioApi.Tests/    # separate xUnit test project
└── Frontend/              # static portfolio site
```

The solution references the sibling `PortfolioApi.Tests` project. Do not move the
test project inside the API project.

## Features and route access

| Method | Route | Access |
|---|---|---|
| GET | `/api/projects`, `/api/projects/{id}` | Public |
| POST, PUT, DELETE | `/api/projects` | Editor or Admin |
| GET | `/api/blogposts`, `/api/blogposts/{id}` | Public |
| POST, PUT, DELETE | `/api/blogposts` | Editor or Admin |
| POST | `/api/auth/register`, `/api/auth/login` | Public |
| POST | `/api/auth/logout` | Authenticated |
| PUT | `/api/auth/users/{email}/roles/editor` | Admin |

`Guest`, `Editor`, and `Admin` roles are seeded at startup. New registrations
receive `Guest`. Unauthenticated write requests return **401**; Guests receive
**403**.

## Configure and run

From the `PortfolioApi/PortfolioApi` folder:

```bash
dotnet user-secrets set "ConnectionStrings:PortfolioDatabase" "Host=localhost;Port=5432;Database=portfolio_db;Username=postgres;Password=YOUR_PASSWORD"
dotnet user-secrets set "SeedAdmin:Email" "admin@portfolio.local"
dotnet user-secrets set "SeedAdmin:Password" "Admin123!"
dotnet restore
dotnet run
```

The API runs at `https://localhost:56548` by default and Swagger is available at
`https://localhost:56548/swagger` in Development. The API applies migrations at
startup; use a new database if an older database was created with
`EnsureCreated()`.

## Frontend

Serve the `Frontend` folder from `localhost` or `127.0.0.1` (for example with
VS Code Live Server). `Frontend/js/config.js` is already set to
`https://localhost:56548`, matching `launchSettings.json`. The projects and blog
pages use the public GET endpoints.

For protected frontend calls, include the authentication cookie:

```js
await fetch(`${window.PORTFOLIO_API_URL}/api/projects`, {
  method: "POST",
  credentials: "include",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(project)
});
```

## Tests

Run all tests from the API folder:

```bash
dotnet test PortfolioApi.sln
```

The xUnit tests use Arrange–Act–Assert and cover service CRUD behavior,
controller responses, route metadata, authorization metadata, found/not-found
branches, and descending date sorting. Service tests use isolated EF Core
in-memory databases, so they do not alter PostgreSQL data.
