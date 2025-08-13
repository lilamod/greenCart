import React, { createContext, useContext, useState } from "react";

const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);

export const AppProvider = ({ children }) => {
  const [kpis, setKpis] = useState(null); // updates after simulation
  const [toast, setToast] = useState(null);
  const showToast = (msg) => { setToast(msg); setTimeout(()=>setToast(null), 2200); };

  return (
    <Ctx.Provider value={{ kpis, setKpis, toast, showToast }}>
      {children}
    </Ctx.Provider>
  );
};
