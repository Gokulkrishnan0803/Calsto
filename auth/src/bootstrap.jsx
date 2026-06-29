// remote bootstrap.jsx
import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, MemoryRouter } from "react-router-dom";
import App from "./App";

const mount = (el, { onNavigate, defaultHistory, initialPath, onSignIn } = {}) => {
  // Create a new root instance each time
  const root = createRoot(el);

  const Router = defaultHistory
    ? BrowserRouter
    : ({ children }) => (
        <MemoryRouter initialEntries={[initialPath || "/"]}>
          {children}
        </MemoryRouter>
      );

  root.render(
    <Router>
      <App onSignIn={onSignIn} onNavigate={onNavigate}/>
    </Router>
  );
   

}

export { mount };