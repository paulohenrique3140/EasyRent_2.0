import { NavLink, Outlet } from "react-router";
import { CarFront } from "lucide-react";

function Layout() {
  return (
    <div className="app-container">
      <header className="app-header">
        
        <h1><CarFront size={28} />EasyRent 2.0</h1>

        <nav>
          <NavLink end to="/">Home</NavLink>
          <NavLink to="/clients">Clients</NavLink>
          <NavLink to="/vehicles">Vehicles</NavLink>
        </nav>
      </header>

      <main>
        <Outlet />
      </main>

      <footer className="app-footer">
        <p>EasyRent 2.0 — Vehicle Rental Management System</p>
      </footer>
    </div>
  );
}

export default Layout;
