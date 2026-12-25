import { useState, useRef, useEffect } from "react";

const carBodyNames = {
  1: "Hatchback",
  2: "Sedan",
  3: "SUV",
  4: "Pickup",
  5: "Minivan",
};

function VehicleManagement() {
  const [model, setModel] = useState("");
  const [brand, setBrand] = useState("");
  const [carBody, setCarBody] = useState("");
  const [color, setColor] = useState("");
  const [carYear, setCarYear] = useState("");
  const [dailyRate, setDailyRate] = useState("");
  const [licensePlate, setLicensePlate] = useState("");
  const [vehicles, setVehicles] = useState([]);
  const [page, setPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const totalPages = Math.ceil(totalItems / 10);
  const [validationErrors, setValidationErrors] = useState([]);
  const [vehicle, setVehicle] = useState(null);
  const [vehicleId, setVehicleId] = useState("");
  const [searchError, setSearchError] = useState("");
  const [updateValidationErrors, setUpdateValidationErrors] = useState([]);
  const [showVehicles, setShowVehicles] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const toastTimer = useRef(null);
  const [toastKey, setToastKey] = useState(0);
  const [toastType, setToastType] = useState("success");
  const [isRegistering, setIsRegistering] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeactivating, setIsDeactivating] = useState(false);

  function showToast(message, type) {
    clearTimeout(toastTimer.current);

    setToastMessage(message);
    setToastType(type);
    setToastKey((previous) => previous + 1);

    toastTimer.current = setTimeout(() => {
      setToastMessage("");
    }, 4000);
  }

  useEffect(() => {
    return () => {
      clearTimeout(toastTimer.current);
    };
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();

    const vehicle = {
      model,
      brand,
      carBody: Number(carBody),
      color,
      carYear: Number(carYear),
      dailyRate: Number(dailyRate),
      licensePlate,
    };

    setIsRegistering(true);
    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/vehicles`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(vehicle),
        },
      );

      if (response.ok) {
        showToast("Vehicle registered successfully.", "success");
        setValidationErrors([]);

        if (showVehicles) {
          await getAllVehicles();
        }
      } else if (response.status === 400) {
        const data = await response.json();
        const errors = Object.values(data.errors ?? {}).flat();
        setValidationErrors(errors);
      } else if (response.status === 409) {
        const message = await response.text();
        setValidationErrors([message]);
      } else {
        showToast("Failed to register vehicle.", "error");
      }
    } catch (error) {
      console.error("Request error:", error);
      showToast("Failed to register vehicle.", "error");
    } finally {
      setIsRegistering(false);
    }
  }

  async function getAllVehicles(pageToLoad = 1) {
    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/vehicles?page=${pageToLoad}&pageSize=10`,
      );

      if (response.ok) {
        const data = await response.json();
        setVehicles(data.items);
        setPage(data.page);
        setTotalItems(data.totalItems);
      } else {
        showToast("Failed to fetch vehicles.", "error");
      }
    } catch (error) {
      console.error("Error fetching vehicles:", error);
      showToast("Failed to fetch vehicles.", "error");
    }
  }

  async function handleToggleVehicles() {
    if (showVehicles) {
      setShowVehicles(false);
    } else {
      await getAllVehicles();
      setShowVehicles(true);
    }
  }

  async function getVehicleById(id) {
    setVehicle(null);
    setSearchError("");
    setUpdateValidationErrors([]);
    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/vehicles/${id}`,
      );

      if (response.ok) {
        const data = await response.json();
        setVehicle(data);
      } else if (response.status === 404) {
        setSearchError("Vehicle not found");
      } else {
        showToast("Error fetching vehicle.", "error");
      }
    } catch (error) {
      console.error("Error fetching vehicle by ID:", error);
      showToast("Failed to fetch vehicle.", "error");
    }
  }

  async function handleUpdate(event) {
    event.preventDefault();
    const updatedVehicle = {
      model: vehicle.model,
      brand: vehicle.brand,
      carBody: Number(vehicle.carBody),
      color: vehicle.color,
      carYear: Number(vehicle.carYear),
      dailyRate: Number(vehicle.dailyRate),
      licensePlate: vehicle.licensePlate,
    };

    setIsUpdating(true);
    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/vehicles/${vehicle.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(updatedVehicle),
        },
      );

      if (response.ok) {
        showToast("Vehicle updated successfully.", "success");
        setUpdateValidationErrors([]);
        if (showVehicles) {
          await getAllVehicles();
        }
      } else if (response.status === 400) {
        const data = await response.json();

        const errors = Object.values(data.errors ?? {}).flat();

        setUpdateValidationErrors(errors);
      } else if (response.status === 409) {
        const message = await response.text();
        setUpdateValidationErrors([message]);
      } else {
        showToast("Failed to update vehicle.", "error");
      }
    } catch (error) {
      console.error("Error updating vehicle:", error);
      showToast("Failed to update vehicle.", "error");
    } finally {
      setIsUpdating(false);
    }
  }

  async function deactivateVehicle() {
    if (!window.confirm("Are you sure you want to deactivate this vehicle?")) {
      return;
    }

    setIsDeactivating(true);
    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/vehicles/${vehicle.id}/deactivate`,
        {
          method: "PATCH",
        },
      );

      if (response.ok) {
        showToast("Vehicle deactivated successfully.", "success");
        setVehicle(null);
        if (showVehicles) {
          await getAllVehicles();
        }
      } else {
        showToast("Failed to deactivate vehicle.", "error");
      }
    } catch (error) {
      console.error("Error deactivating vehicle: ", error);
      showToast("Failed to deactivate vehicle.", "error");
    } finally {
      setIsDeactivating(false);
    }
  }

  return (
    <>
      <h2>Vehicle Management</h2>

      {toastMessage && (
        <div
          key={toastKey}
          className={`toast ${toastType}-toast`}
          role="status"
        >
          {toastMessage}
        </div>
      )}

      <section className="form-card">
        <h3>Register new vehicle</h3>
        <form onSubmit={handleSubmit} className="management-form">
          <div>
            <label htmlFor="model">Model:</label>
            <input
              type="text"
              id="model"
              name="model"
              value={model}
              onChange={(event) => setModel(event.target.value)}
            />
          </div>

          <div>
            <label htmlFor="brand">Brand:</label>
            <input
              type="text"
              id="brand"
              name="brand"
              value={brand}
              onChange={(event) => setBrand(event.target.value)}
            />
          </div>

          <div>
            <label htmlFor="carBody">Car Body:</label>

            <select
              id="carBody"
              name="carBody"
              value={carBody}
              onChange={(event) => setCarBody(event.target.value)}
            >
              <option value="">Select car body</option>
              <option value="1">Hatchback</option>
              <option value="2">Sedan</option>
              <option value="3">SUV</option>
              <option value="4">Pickup</option>
              <option value="5">Minivan</option>
            </select>
          </div>

          <div>
            <label htmlFor="color">Color:</label>
            <input
              type="text"
              id="color"
              name="color"
              value={color}
              onChange={(event) => setColor(event.target.value)}
            />
          </div>

          <div>
            <label htmlFor="carYear">Car Year:</label>
            <input
              type="number"
              id="carYear"
              name="carYear"
              min="1990"
              max="2026"
              value={carYear}
              onChange={(event) => setCarYear(event.target.value)}
            />
          </div>

          <div>
            <label htmlFor="dailyRate">Daily Rate: $</label>
            <input
              type="number"
              step="0.01"
              id="dailyRate"
              name="dailyRate"
              value={dailyRate}
              onChange={(event) => setDailyRate(event.target.value)}
            />
          </div>

          <div>
            <label htmlFor="licensePlate">License Plate:</label>
            <input
              type="text"
              id="licensePlate"
              name="licensePlate"
              value={licensePlate}
              onChange={(event) => setLicensePlate(event.target.value)}
            />
          </div>
          <button type="submit" disabled={isRegistering}>
            {isRegistering ? "Registering..." : "Register Vehicle"}
          </button>
        </form>
      </section>

      {validationErrors.length > 0 && (
        <div className="validation-alert">
          <h4>Validation Errors:</h4>
          <ul>
            {validationErrors.map((error, index) => (
              <li key={index}>{error}</li>
            ))}
          </ul>
        </div>
      )}

      <section className="management-card">
        <button type="button" onClick={handleToggleVehicles}>
          {showVehicles ? "Hide Vehicles" : "Show Vehicles"}
        </button>

        {showVehicles && (
          <div>
            <h3>Registered Vehicles</h3>
            <p>
              Page {page} of {totalPages} - {totalItems} vehicles in total
            </p>
            <div className="table-wrapper">
              <table className="management-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Brand</th>
                    <th>Model</th>
                    <th>Car Body</th>
                    <th>Daily Rate</th>
                    <th>Availability</th>
                  </tr>
                </thead>
                <tbody>
                  {vehicles.map((vehicle) => (
                    <tr key={vehicle.id}>
                      <td>{vehicle.id}</td>
                      <td>{vehicle.brand}</td>
                      <td>{vehicle.model}</td>
                      <td>{carBodyNames[vehicle.carBody]}</td>
                      <td>$ {vehicle.dailyRate.toFixed(2)}</td>
                      <td>{vehicle.isAvailable ? "Available" : "Unavailable"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="pagination">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => getAllVehicles(page - 1)}
              >
                Previous
              </button>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => getAllVehicles(page + 1)}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </section>

      <div className="search-card">
        <h3>Get Vehicle by ID</h3>
        <input
          type="number"
          placeholder="Enter vehicle ID"
          value={vehicleId}
          onChange={(event) => setVehicleId(event.target.value)}
        />
        <button onClick={() => getVehicleById(vehicleId)}>Search</button>
        {searchError && <p className="search-error">⚠️ {searchError}</p>}

        {vehicle && (
          <form onSubmit={handleUpdate} className="update-form">
            <h3>Vehicle Details</h3>
            <div>
              <label htmlFor="updateModel">Model:</label>
              <input
                type="text"
                id="updateModel"
                name="updateModel"
                value={vehicle.model}
                onChange={(event) =>
                  setVehicle({ ...vehicle, model: event.target.value })
                }
              />
            </div>

            <div>
              <label htmlFor="updateBrand">Brand:</label>
              <input
                type="text"
                id="updateBrand"
                name="updateBrand"
                value={vehicle.brand}
                onChange={(event) =>
                  setVehicle({ ...vehicle, brand: event.target.value })
                }
              />
            </div>
            <div>
              <label htmlFor="updateCarBody">Car Body:</label>

              <select
                id="updateCarBody"
                name="updateCarBody"
                value={vehicle.carBody}
                onChange={(event) =>
                  setVehicle({ ...vehicle, carBody: event.target.value })
                }
              >
                <option value="">Select car body</option>
                <option value="1">Hatchback</option>
                <option value="2">Sedan</option>
                <option value="3">SUV</option>
                <option value="4">Pickup</option>
                <option value="5">Minivan</option>
              </select>
            </div>

            <div>
              <label htmlFor="updateColor">Color:</label>
              <input
                type="text"
                id="updateColor"
                name="updateColor"
                value={vehicle.color}
                onChange={(event) =>
                  setVehicle({ ...vehicle, color: event.target.value })
                }
              />
            </div>
            <div>
              <label htmlFor="updateCarYear">Car Year:</label>
              <input
                type="number"
                id="updateCarYear"
                name="updateCarYear"
                min="1990"
                max="2026"
                value={vehicle.carYear}
                onChange={(event) =>
                  setVehicle({ ...vehicle, carYear: event.target.value })
                }
              />
            </div>

            <div>
              <label htmlFor="updateDailyRate">Daily Rate $:</label>
              <input
                type="number"
                step="0.01"
                id="updateDailyRate"
                name="updateDailyRate"
                value={vehicle.dailyRate}
                onChange={(event) =>
                  setVehicle({ ...vehicle, dailyRate: event.target.value })
                }
              />
            </div>

            <div>
              <label htmlFor="updateLicensePlate">License Plate:</label>
              <input
                type="text"
                id="updateLicensePlate"
                name="updateLicensePlate"
                value={vehicle.licensePlate}
                onChange={(event) =>
                  setVehicle({ ...vehicle, licensePlate: event.target.value })
                }
              />
            </div>

            <div className="form-actions">
              <button type="submit" disabled={isUpdating || isDeactivating}>
                {isUpdating ? "Updating..." : "Update Vehicle"}
              </button>
              <button
                type="button"
                className="delete-button"
                onClick={deactivateVehicle}
                disabled={isUpdating || isDeactivating}
              >
                {isDeactivating ? "Deactivating..." : "Deactivate Vehicle"}
              </button>
            </div>

            {updateValidationErrors.length > 0 && (
              <div className="validation-alert">
                <h4>Update Validation Errors:</h4>
                <ul>
                  {updateValidationErrors.map((error, index) => (
                    <li key={index}>{error}</li>
                  ))}
                </ul>
              </div>
            )}
          </form>
        )}
      </div>
    </>
  );
}

export default VehicleManagement;
