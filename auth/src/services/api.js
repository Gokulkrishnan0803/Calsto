import axios from "axios"

const api = axios.create({
  baseURL: sessionStorage.getItem('api_url') || "http://192.168.221.6:3312",
  timeout: 10000, // axios waiting time for response from server
  headers: {
    "Content-Type": "application/json",
    "Authorization": `Bearer ${sessionStorage.getItem('access-token')}`, 
  },
});

//login
export const Login = (data) => {
  return api.post("/api/auth/login", data);
};
 
export default api
