export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

async function responseData(response) {
  if (response.status === 204) return null;
  const type = response.headers.get("content-type") || "";
  return type.includes("json") ? response.json() : response.text();
}

async function request(path, options = {}) {
  const response = await fetch(path, { credentials: "include", ...options });
  const data = await responseData(response);
  if (!response.ok) {
    const message = data?.message || data?.title ||
      (data?.errors && Object.values(data.errors).flat().join(" ")) ||
      (typeof data === "string" && data) || `HTTP ${response.status}`;
    throw new ApiError(response.status, message);
  }
  return data;
}

export function errorMessage(error) {
  if (error instanceof ApiError) {
    if (error.status === 401) return "Log in om deze actie uit te voeren (401).";
    if (error.status === 403) return "Je account heeft hiervoor geen rechten (403).";
    return error.message;
  }
  return "Geen verbinding met de API. Controleer of de backend draait.";
}

export const api = {
  get: (path, options) => request(path, options),
  async mutate(path, method, body) {
    const { token } = await request("/api/auth/csrf");
    return request(path, {
      method,
      headers: {
        "X-CSRF-TOKEN": token,
        ...(body === undefined ? {} : { "Content-Type": "application/json" })
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) })
    });
  }
};
