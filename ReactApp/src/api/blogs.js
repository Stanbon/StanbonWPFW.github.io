import { api } from "./client.js";

const path = "/api/blogposts";

export const getBlogs = (options) => api.get(path, options);
export const getBlog = (id, options) => api.get(`${path}/${id}`, options);
export const createBlog = (values) => api.mutate(path, "POST", values);
export const updateBlog = (id, values) => api.mutate(`${path}/${id}`, "PUT", values);
export const deleteBlog = (id) => api.mutate(`${path}/${id}`, "DELETE");
