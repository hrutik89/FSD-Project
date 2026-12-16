const API_BASE = import.meta.env.VITE_API_URL || "https://fsd-project-lj86.onrender.com/";

export const getToken = () => localStorage.getItem("smartattend_token");
export const getUser = () => {
  try { return JSON.parse(localStorage.getItem("smartattend_user") || "null"); }
  catch { return null; }
};
export const saveSession = (token, user) => {
  localStorage.setItem("smartattend_token", token);
  localStorage.setItem("smartattend_user", JSON.stringify(user));
};
export const clearSession = () => {
  localStorage.removeItem("smartattend_token");
  localStorage.removeItem("smartattend_user");
};

export async function api(path, options = {}) {
  const { headers = {}, ...rest } = options;
  const token = getToken();
  const response = await fetch(`${API_BASE}${path}`, {
    ...rest,
    headers: {
      ...(rest.body ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
  });
  let payload;
  try { payload = await response.json(); }
  catch { payload = {}; }
  if (!response.ok || payload.success === false) {
    if (response.status === 401) clearSession();
    const friendly = response.status === 403 ? (payload.message || "You do not have permission to perform this action. Contact your school administrator.") : response.status === 423 ? (payload.message || "This attendance is locked and cannot be changed.") : payload.message || "The request could not be completed. Please try again.";
    throw new Error(friendly);
  }
  return payload;
}

export const apiUrl = API_BASE;
