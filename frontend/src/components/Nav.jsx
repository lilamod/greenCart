import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
export default function Nav(){
  const navigate = useNavigate()
  const logout = () => { localStorage.removeItem('token'); navigate('/login') }
  return (
    <nav className="nav">
      <div className="brand">Purple Merit</div>
      <div className="links">
        <Link to="/">Dashboard</Link>
        <Link to="/simulation">Simulation</Link>
        <Link to="/drivers">Drivers</Link>
        <Link to="/routes">Routes</Link>
        <Link to="/orders">Orders</Link>
        <button onClick={logout}>Logout</button>
      </div>
    </nav>
  )
}
