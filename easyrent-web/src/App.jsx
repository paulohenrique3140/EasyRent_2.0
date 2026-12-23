import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router";
import Home from "./components/Home";
import ClientManagement from "./components/ClientManagement";
import VehicleManagement from "./components/VehicleManagement";
import Layout from "./components/Layout";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/clients" element={<ClientManagement />} />
          <Route path="/vehicles" element={<VehicleManagement />} />
          <Route index element={<Home />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
