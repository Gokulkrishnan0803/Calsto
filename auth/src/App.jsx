

import { Routes, Route, useNavigate } from "react-router-dom";
import LoginPage from "./pages/LoginPage"


function App({ onNavigate }) {

  // handle navigation . because direct useage of useNavigate is not working.
  //  beacause it is focusing inside the remote routes not container routes
  const navigate = useNavigate();

  // Wrapper navigate function
  const handleNavigate = (path, options) => {
    if (onNavigate) {
      onNavigate({ pathname: path });
    } else {
      navigate(path, options); // fallback for standalone mode
    }
  };

  return (

    <Routes  >
      <Route path="/" element={<LoginPage navigate={handleNavigate} />} />

      {/* Add more routes here */}
    </Routes>

  );
}

export default App;
