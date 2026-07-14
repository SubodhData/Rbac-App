import api, { API_URL } from "./client";

export const authApi = {
  register: (data) => api.post("/auth/register", data),
  login: (data) => api.post("/auth/login", data),
  logout: () => api.post("/auth/logout"),
  refresh: () => api.post("/auth/refresh"),
  verifyEmail: (token) =>
    api.get("/auth/verify-email", { params: { token } }),
  forgetPassword: (email) => api.post("/auth/forget-password", { email }),
  resetPassword: (token, password) =>
    api.post("/auth/reset-password", { token, password }),
  setup2FA: () => api.post("/auth/2fa/setup"),
  verify2FA: (code) => api.post("/auth/2fa/verify", { code }),
  googleLoginUrl: () => `${API_URL}/auth/google`,
};

export const userApi = {
  me: () => api.get("/user/me"),
};

export const adminApi = {
  listUsers: () => api.get("/admin/users"),
};
