import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Simulation from "./pages/Simulation";
import Drivers from "./pages/Drivers";
import RoutesPage from "./pages/Routes";
import Orders from "./pages/Orders";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import NotFound from "./pages/NotFound";
import { AppProvider } from "./context/AppContext";
import Toast from "./components/Toast";

const Private = ({ children }) => (localStorage.getItem("token") ? children : <Navigate to="/login" />);

export default function App(){
  return (
    <AppProvider>
      <Navbar />
      <Routes>
        <Route path="/" element={<Private><Home/></Private>} />
        <Route path="/simulation" element={<Private><Simulation/></Private>} />
        <Route path="/drivers" element={<Private><Drivers/></Private>} />
        <Route path="/routes" element={<Private><RoutesPage/></Private>} />
        <Route path="/orders" element={<Private><Orders/></Private>} />
        <Route path="/login" element={<Login/>} />
        <Route path="/signup" element={<Signup/>} />
        <Route path="*" element={<NotFound/>}/>
      </Routes>
      <Toast/>
    </AppProvider>
  );
}
