import { api } from "./client.js";

const path = "/api/projects";

export const getProjects = (options) => api.get(path, options);
export const getProject = (id, options) => api.get(`${path}/${id}`, options);
export const createProject = (values) => api.mutate(path, "POST", values);
export const updateProject = (id, values) => api.mutate(`${path}/${id}`, "PUT", values);
export const deleteProject = (id) => api.mutate(`${path}/${id}`, "DELETE");
