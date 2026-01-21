import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:5000/api",
});

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Handle 401 globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

// Recipe API
export const recipeAPI = {
  search: (query, filters) =>
    api.get(`/recipes/search`, { params: { query, ...filters } }),
  getDetails: (id) => api.get(`/recipes/${id}`),
  save: (recipeId, data) => api.post(`/recipes/save/${recipeId}`, data),
  unsave: (recipeId) => api.delete(`/recipes/unsave/${recipeId}`),
};

// User API
export const userAPI = {
  getProfile: () => api.get(`/auth/me`),
  updateDietaryRestrictions: (restrictions) =>
    api.put(`/users/dietary-restrictions`, { dietaryRestrictions: restrictions }),
  getSavedRecipes: () => api.get(`/users/saved-recipes`),
};

// Meal Planner API
export const mealPlanAPI = {
  getMealPlan: (weekStart) => api.get(`/meal-plans?weekStart=${weekStart}`),
  addMeal: (data) => api.post(`/meal-plans/add-meal`, data),
  removeMeal: (day, mealType, recipeId) =>
    api.delete(`/meal-plans/remove-meal/${day}/${mealType}/${recipeId}`),
};

// Shopping List API
export const shoppingListAPI = {
  getList: () => api.get(`/shopping-list`),
  addItem: (data) => api.post(`/shopping-list/add-item`, data),
  toggleItem: (itemId) => api.put(`/shopping-list/toggle/${itemId}`),
  removeItem: (itemId) => api.delete(`/shopping-list/remove/${itemId}`),
  clearCompleted: () => api.delete(`/shopping-list/clear-completed`),
  generateFromPlan: (weekStart) =>
    api.post(`/shopping-list/generate-from-plan`, { weekStart }),
};

export default api;
