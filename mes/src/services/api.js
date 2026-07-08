import axios from "axios"

const api = axios.create({
  baseURL: sessionStorage.getItem('api_url') || "http://192.168.221.6:3312",
  // timeout: 20000, // axios waiting time for response from server
  headers: {
    "Content-Type": "application/json",
    "Authorization": `Bearer ${sessionStorage.getItem('access-token')}`,
    "client-name": sessionStorage.getItem('client_name')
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

 

// GET MACHINE LIST (sorted by Machine_Sequence)
export const GetMachineList = () => {
    return api.post("/api/mes/chart/list");
};

// CHART - all chart API
export const GetMachinePerformance = (payload) => {
  return api.post("/api/mes/chart/performance", payload);
};

export const GetMachineProduction = (payload) => {
  return api.post("/api/mes/chart/production", payload);
};

export const GetMachineAlarmTop5 = (payload) =>{
  return api.post("/api/mes/chart/top-alarms", payload);
};

export const GetMachineIdleTop5 = (payload) =>{
  return api.post("/api/mes/chart/top-idle", payload);
};

//tracability

export const getBarcodeList = () => {
  return api.get(`/api/mes/barcode/list`);
};

// Get details for a selected barcode
export const getBarcodeDetails = (data) => {
  return api.post(`api/mes/barcode/details`, data);
};

export const getBarcodeFlow= (data) => {
  return api.post(`api/mes/barcode/flow`, data);
};

export const getBarcodeReport= (data) => {
  return api.post(`api/mes/barcode/report`, data);
};

export const getFixtureData =()=>{
  return api.get(`/api/alarm/get/fixture`);
}
export const getdbStatus =()=>{
  return api.get(`/api/alarm/db-status`);
}
export const updateFixtureData =(data)=>{
  return api.post(`/api/alarm/update/assign`,data);
}

export const logout =()=>{
  return api.post(`/api/alarm/logout`);
}

export const updateFixtureStatus = async (data) => {
  return api.post(`/api/alarm/fixtures`, data);
};

export const setSetup = async (data) => {
  return api.post(`/api/alarm/get/setup`, data);
};
export const createProposal = async (data) => {
  return api.post(`/api/alarm/create/proposal`, data);
};

export const getCustomer = async () => {
  return api.get(`/api/alarm/get/customer`);
};

export const getMachine = async () => {
  return api.get(`/api/alarm/get/machine`);
};


export const updateFix = async (data) => {
  return api.post(`/api/alarm/update/fixture`, data);
};

export const updateFixId = async (data) => {
  return api.post(`/api/alarm/update/fixture`, data);
};

export const getTables = async () => {
  return api.get(`/api/alarm/get/table`);
};

export const insertFix =(data)=>{
  return api.post(`/api/alarm/insert/fixture`,data);
}

export const updateFixture =(data)=>{
  return api.post(`/api/alarm/update/data/fixture`,data);
}
// cctv
export const GetCCTVList = () => {
  return api.get("/api/mes/cctv/cameras");
}
export default api
