import React from "react";
import { createRoot } from "react-dom/client";
import { MemoryRouter, BrowserRouter } from "react-router-dom";
import App from "./App";
import Navbar from "./pages/Traceability/Navbar";


const mount = (
  el,
  {
    onNavigate
  } = {}
) => {

  const root = createRoot(el);



  root.render(
    <>
      <Navbar />
      <BrowserRouter>

        <App onNavigate={onNavigate} />
      </BrowserRouter>
    </>
  );


  return {

    unmount() {
      root.unmount();
    }

  };

};


if (process.env.NODE_ENV === "development") {

  const devRoot = document.getElementById("mes_root");

  if (devRoot) {

    mount(devRoot, {
      defaultHistory: true
    });

  }

}


export { mount };