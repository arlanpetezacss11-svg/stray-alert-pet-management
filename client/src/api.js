const API = (import.meta.env.VITE_API_URL || "http://localhost:3000") + "/api";

async function request(path, options = {}) {
  const res = await fetch(`${API}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });

  if (res.status === 204) return null;

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const error = new Error(data?.error || "Request failed");
    error.errors = data?.errors || [];
    error.status = res.status;
    throw error;
  }
  return data;
}

export const api = {
  listPets(params = {}) {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") qs.set(key, value);
    });
    const suffix = qs.toString();
    return request(`/pets${suffix ? `?${suffix}` : ""}`);
  },
  getPet: (id) => request(`/pets/${id}`),
  createPet: (data) => request("/pets", { method: "POST", body: JSON.stringify(data) }),
  updatePet: (id, data) => request(`/pets/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deletePet: (id) => request(`/pets/${id}`, { method: "DELETE" }),
  listOwners: () => request("/owners"),
};
