import React from "react";
import { NavLink, useNavigate } from "react-router-dom";

export default function Navbar() {
  const navigate = useNavigate();
  const logged = !!localStorage.getItem("token");

  const logout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <div className="navbar">
      <div className="navbar-title">Purple Merit</div>
      <NavLink to="/">Dashboard</NavLink>
      <NavLink to="/simulation">Simulation</NavLink>
      <NavLink to="/drivers">Drivers</NavLink>
      <NavLink to="/routes">Routes</NavLink>
      <NavLink to="/orders">Orders</NavLink>
      <div className="nav-spacer"/>
      <div className="nav-user">
        {!logged ? (
          <>
            <NavLink to="/login" className="btn ghost">Login</NavLink>
            <NavLink to="/signup" className="btn">Signup</NavLink>
          </>
        ) : (
          <button className="btn ghost" onClick={logout}>Logout</button>
        )}
      </div>
    </div>
  );
}
