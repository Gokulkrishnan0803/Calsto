import { Routes, Route, Navigate, useNavigate } from "react-router-dom";

import BarcodeTracePage from "./pages/Traceability/BarcodeTracePage";
import AddScreen from "./pages/Traceability/AddScreen";
import Fixture from "./pages/Traceability/Fixture";
import Enquiry from "./pages/Traceability/Enquiry";
import FixtureAccept from "./pages/Traceability/FixtureAccept";
import EditFixture from "./pages/Traceability/EditFixture";
import ViewFixture from "./pages/Traceability/ViewFixture";
import DesignAcceptance from "./pages/Traceability/DesignAcceptance";
import Design from "./pages/Traceability/Design";
import DatabaseExplorer from "./pages/Traceability/FixtureMaster";

function App() {

 

  return (
    <Routes>
      {/* default route */}
      {/* <Route
        path="/mes"
        element={<Navigate to="/mes/projects" replace />}
      /> */}

      <Route
        path="/mes/projects"
        element={<BarcodeTracePage/>}
      />

      <Route
        path="/mes/add"
        element={<AddScreen />}
      />

      <Route
        path="/mes/design"
        element={<Design />}
      />

      <Route
        path="/mes/add1"
        element={<Fixture/>}
      />

      <Route
        path="/mes/enquiry"
        element={<Enquiry />}
      />

      <Route
        path="/mes/accept"
        element={<FixtureAccept />}
      />

      <Route
        path="/mes/edit"
        element={<EditFixture/>}
      />

       <Route
        path="/mes/view"
        element={<ViewFixture/>}
      />

      <Route
        path="/mes/design-acceptance"
        element={<DesignAcceptance/>}
      />

       <Route
        path="/mes/master"
        element={<DatabaseExplorer/>}
      />
    </Routes>
  );
}

export default App;