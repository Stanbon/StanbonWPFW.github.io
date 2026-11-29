# Portfolio API – beveiliging

ASP.NET Core Web API for the portfolio projects and blog posts. It uses ASP.NET Core Identity, PostgreSQL/EF Core migrations, and secure cookie authentication.

## Rubric coverage

| Requirement | Implementation |
|---|---|
| Registration and authentication | `POST /api/auth/register` creates a `Guest`; `POST /api/auth/login` sends an HttpOnly authentication cookie. |
| Roles | `Guest`, `Editor`, and `Admin` are created at startup. A new account starts as `Guest`. |
| Authorization | Everyone can use the GET endpoints. `POST`, `PUT`, and `DELETE` require `Editor` or `Admin`; the API returns 401 when not logged in and 403 for a Guest. |
| Admin management | An Admin promotes an existing Guest through `PUT /api/auth/users/{email}/roles/editor`. The user must log in again for the new role to be present in the cookie. |
| Persistence | EF Core migrations create Identity, `Projects`, and `Blogposts` tables in PostgreSQL. |
| Frontend integration | `PortfolioFrontend` uses the public GET endpoints and is configured for the HTTPS API URL. |
| Tests | Not added yet, as requested. The separate xUnit project and integration tests remain pending. |

## Requirements

- .NET SDK 10
- PostgreSQL
- A new, empty database such as `portfolio_db`

> The included migration creates all tables. If you used an older database created with `EnsureCreated`, create a fresh database before running migrations. Do not combine `EnsureCreated()` and migrations.

## Configure secrets and start

From the `PortfolioApi` directory:

```bash
dotnet user-secrets init
dotnet user-secrets set "ConnectionStrings:PortfolioDatabase" "Host=localhost;Port=5432;Database=portfolio_db;Username=postgres;Password=Stanbon5@"
dotnet user-secrets set "SeedAdmin:Email" "admin@portfolio.local"
dotnet user-secrets set "SeedAdmin:Password" "Admin123!"
dotnet restore
dotnet run
```

The API applies the included migration on startup. Swagger is available in Development at the HTTPS URL displayed by `dotnet run`, followed by `/swagger`.

No database password is committed. `appsettings.Development.json` is ignored by Git if you prefer it over User Secrets.

## Route and authorization matrix

| Method | Route | Access | Expected result |
|---|---|---|---|
| GET | `/api/projects` | Public | 200 |
| GET | `/api/projects/{id}` | Public | 200 / 404 |
| GET | `/api/blogposts` | Public | 200 |
| GET | `/api/blogposts/{id}` | Public | 200 / 404 |
| POST | `/api/auth/register` | Public | 201; user gets `Guest` |
| POST | `/api/auth/login` | Public | 200 and auth cookie |
| POST | `/api/auth/logout` | Logged in | 204 |
| POST / PUT / DELETE | `/api/projects` | Editor or Admin | 201 / 204 / 204 |
| POST / PUT / DELETE | `/api/blogposts` | Editor or Admin | 201 / 204 / 204 |
| PUT | `/api/auth/users/{email}/roles/editor` | Admin | 204 |

Unauthenticated write calls return **401**. A signed-in `Guest` making a write call receives **403**. The controllers enforce this with the `ContentWrite` policy, so the rule is not dependent on the frontend.

## Example registration

```json
{
  "email": "gebruiker@example.com",
  "password": "Wachtwoord123"
}
```

## Frontend cookie calls

The frontend must run on `localhost` or `127.0.0.1`. Use `credentials: "include"` for login and every protected request:

```js
await fetch(`${window.PORTFOLIO_API_URL}/api/projects`, {
  method: "POST",
  credentials: "include",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(project)
});
```

Set the HTTPS port in `PortfolioFrontend/js/config.js` to match the URL printed by `dotnet run`. The included `launchSettings.json` uses `https://localhost:56548`.

## Manual evidence sequence

1. Run the API and open Swagger.
2. Call a public GET route and capture the 200 result.
3. Register and log in as a Guest.
4. Call a write route as Guest and capture the 403 result.
5. Log in as the configured Admin and promote the Guest to Editor.
6. Log in again as that user, then create, update, and delete a project or blog post. Capture 201 and 204 responses.
7. Call a write route without logging in and capture the 401 result.

## Testing status

No unit or integration tests are included in this version. When tests are requested, add a separate xUnit project in the same solution, use an isolated test database/provider, and cover public GET, registration/login, 401, 403, Admin promotion, and CRUD effects for both entities with Arrange–Act–Assert.
