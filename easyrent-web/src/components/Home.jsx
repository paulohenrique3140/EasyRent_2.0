import { Link } from "react-router";
import { CarFront, Users, CalendarDays } from "lucide-react";

function Home() {
  return (
    <>
      <h2>Welcome to EasyRent</h2>
      <p>Your vehicle rental management system.</p>

      <div className="home-grid">
        <article className="home-card">
          <Users size={28} />
          <h3>Client Management</h3>
          <p>Register, search and manage your clients.</p>
          <Link to="/clients" className="card-button">
            Manage Clients
          </Link>
        </article>

        <article className="home-card">
          <CarFront size={28} />
          <h3>Vehicle Management</h3>
          <p>Register and manage your vehicle fleet.</p>
          <Link to="/vehicles" className="card-button">
            Manage Vehicles
          </Link>
        </article>

        <article className="home-card disabled">
          <h3>
            <CalendarDays size={28} />
            Rental Management
          </h3>
          <p>Manage vehicle rentals and reservations</p>
          <span className="badge">Coming soon</span>
        </article>
      </div>
    </>
  );
}

export default Home;
