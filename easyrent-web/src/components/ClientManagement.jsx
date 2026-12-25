import { useState, useRef, useEffect } from "react";

function ClientManagement() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [cpf, setCpf] = useState("");
  const [cnh, setCnh] = useState("");
  const [isRideshareDriver, setIsRideshareDriver] = useState(false);
  const [clients, setClients] = useState([]);
  const [page, setPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const totalPages = Math.ceil(totalItems / 10);
  const [client, setClient] = useState(null);
  const [clientId, setClientId] = useState("");
  const [validationErrors, setValidationErrors] = useState([]);
  const [updateValidationErrors, setUpdateValidationErrors] = useState([]);
  const [searchError, setSearchError] = useState("");
  const [showClients, setShowClients] = useState(false);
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

    const client = {
      name,
      email,
      phone,
      cpf,
      cnh,
      isRideshareDriver,
    };

    setIsRegistering(true);
    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/clients`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(client),
        },
      );

      if (response.ok) {
        showToast("Client registered successfully.", "success");
        setValidationErrors([]);

        if (showClients) {
          await getAllClients();
        }
      } else if (response.status === 400) {
        const data = await response.json();

        const errors = Object.values(data.errors ?? {}).flat();

        setValidationErrors(errors);
      } else if (response.status === 409) {
        const message = await response.text();
        setValidationErrors([message]);
      } else {
        showToast("Failed to register client.", "error");
      }
    } catch (error) {
      console.error("Request error:", error);
      showToast("Failed to register client.", "error");
    } finally {
      setIsRegistering(false);
    }
  }

  async function getAllClients(pageToLoad = 1) {
    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/clients?page=${pageToLoad}&pageSize=10`,
      );

      if (response.ok) {
        const data = await response.json();
        setClients(data.items);
        setPage(data.page);
        setTotalItems(data.totalItems);
      } else {
        showToast("Failed to fetch clients.", "error");
      }
    } catch (error) {
      console.error("Error fetching clients:", error);
      showToast("Failed to fetch clients.", "error");
    }
  }

  async function handleToggleClients() {
    if (showClients) {
      setShowClients(false);
    } else {
      await getAllClients();
      setShowClients(true);
    }
  }

  async function getClientById(id) {
    setClient(null);
    setSearchError("");
    setUpdateValidationErrors([]);
    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/clients/${id}`,
      );

      if (response.ok) {
        const data = await response.json();
        setClient(data);
      } else if (response.status === 404) {
        setSearchError("Client not found");
      } else {
        showToast("Error fetching client.", "error");
      }
    } catch (error) {
      console.error("Error fetching client by ID:", error);
      showToast("Failed to fetch client.", "error");
    }
  }

  async function handleUpdate(event) {
    event.preventDefault();
    const updatedClient = {
      name: client.name,
      email: client.email,
      phone: client.phone,
      isRideshareDriver: client.isRideshareDriver,
    };

    setIsUpdating(true);
    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/clients/${client.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(updatedClient),
        },
      );

      if (response.ok) {
        showToast("Client updated successfully.", "success");
        setUpdateValidationErrors([]);

        if (showClients) {
          await getAllClients();
        }
      } else if (response.status === 400) {
        const data = await response.json();

        const errors = Object.values(data.errors ?? {}).flat();

        setUpdateValidationErrors(errors);
      } else if (response.status === 409) {
        const message = await response.text();
        setUpdateValidationErrors([message]);
      } else {
        showToast("Failed to update client.", "error");
      }
    } catch (error) {
      console.error("Error updating client:", error);
      showToast("Failed to update client.", "error");
    } finally {
      setIsUpdating(false);
    }
  }

  async function deactivateClient() {
    if (!window.confirm("Are you sure you want to deactivate this client?")) {
      return;
    }

    setIsDeactivating(true);
    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/clients/${client.id}/deactivate`,
        {
          method: "PATCH",
        },
      );

      if (response.ok) {
        showToast("Client deactivated successfully.", "success");
        setClient(null);

        if (showClients) {
          await getAllClients();
        }
      } else {
        showToast("Failed to deactivate client.", "error");
      }
    } catch (error) {
      console.error("Error deactivating client: ", error);
      showToast("Failed to deactivate client.", "error");
    } finally {
      setIsDeactivating(false);
    }
  }

  return (
    <>
      <h2>Client Management</h2>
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
        <h3>Register new client</h3>
        <form onSubmit={handleSubmit} className="management-form">
          <div>
            <label htmlFor="name">Full Name:</label>
            <input
              type="text"
              id="name"
              name="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </div>

          <div>
            <label htmlFor="email">Email:</label>
            <input
              type="email"
              id="email"
              name="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </div>

          <div>
            <label htmlFor="phone">Phone:</label>
            <input
              type="tel"
              id="phone"
              name="phone"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
            />
          </div>

          <div>
            <label htmlFor="cpf">CPF:</label>
            <input
              type="text"
              id="cpf"
              name="cpf"
              value={cpf}
              onChange={(event) => setCpf(event.target.value)}
            />
          </div>

          <div>
            <label htmlFor="cnh">CNH:</label>
            <input
              type="text"
              id="cnh"
              name="cnh"
              value={cnh}
              onChange={(event) => setCnh(event.target.value)}
            />
          </div>

          <div className="checkbox-group">
            <label htmlFor="rideshare">Rideshare Driver:</label>
            <input
              type="checkbox"
              id="rideshare"
              checked={isRideshareDriver}
              onChange={(event) => setIsRideshareDriver(event.target.checked)}
            />
          </div>
          <button type="submit" disabled={isRegistering}>
            {isRegistering ? "Registering..." : "Register Client"}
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
        <button type="button" onClick={handleToggleClients}>
          {showClients ? "Hide Clients" : "Show Clients"}
        </button>

        {showClients && (
          <div>
            <h3>Registered Clients</h3>
            <p>
              Page {page} of {totalPages} - {totalItems} clients in total
            </p>
            <div className="table-wrapper">
              <table className="management-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                  </tr>
                </thead>
                <tbody>
                  {clients.map((client) => (
                    <tr key={client.id}>
                      <td>{client.id}</td>
                      <td>{client.name}</td>
                      <td>{client.email}</td>
                      <td>{client.phone}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="pagination">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => getAllClients(page - 1)}
              >
                Previous
              </button>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => getAllClients(page + 1)}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </section>

      <div className="search-card">
        <h3>Get Client by ID</h3>
        <input
          type="number"
          placeholder="Enter client ID"
          value={clientId}
          onChange={(event) => setClientId(event.target.value)}
        />
        <button onClick={() => getClientById(clientId)}>Search</button>
        {searchError && <p className="search-error">⚠️ {searchError}</p>}

        {client && (
          <form onSubmit={handleUpdate} className="update-form">
            <h3>Client Details</h3>
            <div>
              <label htmlFor="updateName">Name:</label>
              <input
                type="text"
                id="updateName"
                name="updateName"
                value={client.name}
                onChange={(event) =>
                  setClient({ ...client, name: event.target.value })
                }
              />
            </div>

            <div>
              <label htmlFor="updateEmail">Email:</label>
              <input
                type="text"
                id="updateEmail"
                name="updateEmail"
                value={client.email}
                onChange={(event) =>
                  setClient({ ...client, email: event.target.value })
                }
              />
            </div>
            <div>
              <label htmlFor="updatePhone">Phone:</label>
              <input
                type="text"
                id="updatePhone"
                name="updatePhone"
                value={client.phone}
                onChange={(event) =>
                  setClient({ ...client, phone: event.target.value })
                }
              />
            </div>

            <div>
              <label htmlFor="updateCpf">CPF:</label>
              <input
                type="text"
                id="updateCpf"
                name="updateCpf"
                value={client.cpf}
                readOnly
              />
            </div>
            <div>
              <label htmlFor="updateCnh">CNH:</label>
              <input
                type="text"
                id="updateCnh"
                name="updateCnh"
                value={client.cnh}
                readOnly
              />
            </div>
            <div className="update-checkbox">
              <label htmlFor="updateIsRideshareDriver">Rideshare Driver:</label>
              <input
                type="checkbox"
                id="updateIsRideshareDriver"
                name="updateIsRideshareDriver"
                checked={client.isRideshareDriver}
                onChange={(event) =>
                  setClient({
                    ...client,
                    isRideshareDriver: event.target.checked,
                  })
                }
              />
            </div>

            <div className="form-actions">
              <button type="submit" disabled={isUpdating || isDeactivating}>
                {isUpdating ? "Updating..." : "Update Client"}
              </button>
              <button
                type="button"
                className="delete-button"
                onClick={deactivateClient}
                disabled={isUpdating || isDeactivating}
              >
                {isDeactivating ? "Deactivating..." : "Deactivate Client"}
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

export default ClientManagement;
