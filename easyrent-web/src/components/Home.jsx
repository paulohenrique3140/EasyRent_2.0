import { CarFront, Users, CalendarDays } from "lucide-react";
import FeatureCard from "./FeatureCard";

function Home() {
  return (
    <>
      <section className="home-intro">
        <h2>Welcome to EasyRent</h2>
        <p>Your vehicle rental management system.</p>
      </section>

      <div className="home-grid">
        <FeatureCard
          icon={Users}
          title="Client Management"
          description="Register, search and manage your clients."
          to="/clients"
          buttonLabel="Manage Clients"
        />

        <FeatureCard
          icon={CarFront}
          title="Vehicle Management"
          description="Register and manage your vehicle fleet."
          to="/vehicles"
          buttonLabel="Manage Vehicles"
        />

        <FeatureCard
          comingSoon
          icon={CalendarDays}
          title="Rental Management"
          description="Manage vehicle rentals and reservations."
        />
      </div>
    </>
  );
}

export default Home;
