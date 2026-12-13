import { Link, Outlet } from "react-router";

function Layout() {
  return (
    <div className="app-container">
      <header className="app-header">
        <h1>EasyRent 2.0</h1>

        <nav>
          <Link to="/">Home</Link>
          <Link to="/clients">Clients</Link>
          <Link to="/vehicles">Vehicles</Link>
        </nav>
      </header>

      <main>
        <Outlet />
      </main>

      <footer>
        <p>EasyRent 2.0 — Vehicle Rental Management System</p>
      </footer>
    </div>
  );
}

export default Layout;
