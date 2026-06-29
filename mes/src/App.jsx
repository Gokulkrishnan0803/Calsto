import { Routes, Route, Navigate, useNavigate } from "react-router-dom";

import BarcodeTracePage from "./pages/Traceability/BarcodeTracePage";
import AddScreen from "./pages/Traceability/AddScreen";
import Fixture from "./pages/Traceability/Fixture";
import Enquiry from "./pages/Traceability/Enquiry";

function App({ onNavigate }) {
  const navigate = useNavigate();

 const handleNavigate = (path, options) => {

  // update remote router
  navigate(path, options);

  // update host URL
  if (onNavigate) {
    onNavigate({
      pathname: path
    });
  }

};

  return (
    <Routes>
      {/* default route */}
      <Route
        path="/mes"
        element={<Navigate to="/mes/projects" replace />}
      />

      <Route
        path="/mes/projects"
        element={<BarcodeTracePage navigate={handleNavigate} />}
      />

      <Route
        path="/mes/add"
        element={<AddScreen navigate={handleNavigate} />}
      />

      <Route
        path="/mes/add1"
        element={<Fixture />}
      />

      <Route
        path="/mes/enquiry"
        element={<Enquiry navigate={handleNavigate} />}
      />
    </Routes>
  );
}

export default App;