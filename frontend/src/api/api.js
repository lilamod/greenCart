import axios from 'axios'
const API_BASE = 'http://localhost:4000/api'
const instance = axios.create({ baseURL: API_BASE })
instance.interceptors.request.use(cfg => {
  const token = localStorage.getItem('token')
  if(token) cfg.headers.Authorization = `Bearer ${token}`
  return cfg
})
export default {
  auth: { login: (e,p) => instance.post('/auth/login',{email:e,password:p}) },
  drivers: { list: ()=>instance.get('/drivers'), create: d=>instance.post('/drivers',d), update:(id,d)=>instance.put(`/drivers/${id}`,d), del:id=>instance.delete(`/drivers/${id}`) },
  routes: { list: ()=>instance.get('/routes'), create: r=>instance.post('/routes',r), update:(id,r)=>instance.put(`/routes/${id}`,r), del:id=>instance.delete(`/routes/${id}`) },
  orders: { list: ()=>instance.get('/orders'), create: o=>instance.post('/orders',o), update:(id,o)=>instance.put(`/orders/${id}`,o), del:id=>instance.delete(`/orders/${id}`) },
  simulation: { run: p=>instance.post('/simulation/run',p), history: ()=>instance.get('/simulation/history') }
}
