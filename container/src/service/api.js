import axios from "axios";

const api = axios.create({
  timeout: 20000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Interceptor ensures up-to-date session values before each request
api.interceptors.request.use((config) => {
  const apiUrl = sessionStorage.getItem("api_url") || "http://192.168.221.6:3312";
  const token = sessionStorage.getItem("access-token");
  const clientName = sessionStorage.getItem("client_name");

  config.baseURL = apiUrl;
  config.headers["Authorization"] = token ? `Bearer ${token}` : "";
  config.headers["client-name"] = clientName || "";

  return config;
});

// export const GetAllMenu = () => {
//   return api.get(`/api/dynamic_menu/menu/all`);
// };

export const Alarm = (data) => {
  return api.post("/api/alarm/live",data);
}

export const All = () => {
  return api.get("/api/alarm/all");
}

export const Project = (data) => {
  return api.post("/api/alarm/project", data);
}

export const ProjectUpdate = (data) => {
  return api.post("/api/alarm/project/update", data);
}

export const LotUpdate = (data) => {
  return api.post("/api/alarm/lot/update", data);
}


export const Views = () => {
  return api.get("/api/alarm/views");
}

export const InsertViews = (data) => {
  return api.post("/api/alarm/insert",data);
}

export const updateTab = (data) => {
  return api.post("/api/alarm/tab/update",data);
}

export const LotViews = (data) => {
  return api.post("/api/alarm/lot",data);
}

// export const AlarmStatus = (data) => {
//   return api.post("/api/alarm/status", data);
// }

export const TabViews = () => {
  return api.get("/api/alarm/tabs");
}
export const GetAllCompany = () => {
  const userId = sessionStorage.getItem("user_id");
  return api.get(`/api/assign_user_company${userId ? `?user_id=${userId}` : ""}`);
};

export const SwitchCompany = (data) => {
  return api.post(`/api/assign_user_company`, data);
};

export default api;
