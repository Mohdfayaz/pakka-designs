import React, { useState, useEffect } from "react";
import axios from "axios";

const API_URL = "http://localhost:5550/api";

const initialClientForm = {
  name: "",
  code: "",
  country: "",
  currency: "",
  clientManager: "",
  rateType: "Hourly",
  description: "",
  billingName: "",
  sameAsClient: true,
  addressLine1: "",
  addressLine2: "",
  addressLine3: "",
  billingCountry: "",
  billingState: "",
  billingCity: "",
  billingZip: "",
};

export default function Clients({
  countryOptions = [],
  currencyOptions = [],
  projects = [],
}) {
  const [clients, setClients] = useState([]);
  // --- ADDED: State to hold the list of managers ---
  const [clientManagers, setClientManagers] = useState([]);
  const [clientForm, setClientForm] = useState(initialClientForm);
  const [loading, setLoading] = useState(true);
  const [showClientForm, setShowClientForm] = useState(false);

  const [editingClientId, setEditingClientId] = useState(null);
  const [viewingClient, setViewingClient] = useState(null);

  const [isModalEditing, setIsModalEditing] = useState(false);
  const [modalClientForm, setModalClientForm] = useState(null);

  useEffect(() => {
    fetchClients();
    // --- ADDED: Fetch the managers when the component loads ---
    fetchClientManagers();
  }, []);

  useEffect(() => {
    console.log("🔄 clientManagers state changed:", {
      length: clientManagers.length,
      data: clientManagers,
    });
  }, [clientManagers]);

  // const fetchClients = async () => {
  //   setLoading(true);
  //   try {
  //     const res = await axios.get(`${API_URL}/clients`);
  //     if (Array.isArray(res.data)) {
  //       setClients(res.data);
  //     } else {
  //       setClients([]);
  //     }
  //   } catch (err) {
  //     console.error("Error fetching clients:", err);
  //     setClients([]);
  //   }
  //   setLoading(false);
  // };

  // --- ADDED: Function to fetch the list of client managers ---
  //   const fetchClientManagers = async () => {
  //     try {
  //       const res = await axios.get(`${API_URL}/users/client-managers`);
  //       if (Array.isArray(res.data)) {
  //         setClientManagers(res.data);
  //       }
  //     } catch (err) {
  //       console.error("Error fetching client managers:", err);
  //     }
  //   };

  // const fetchClients = async () => {
  //   try {
  //     const res = await axios.get(`${API_URL}/clients`);
  //     const clientsData = Array.isArray(res.data) ? res.data : [];

  //     // Fetch projects once
  //     const projectsRes = await axios.get(`${API_URL}/projects`);
  //     const allProjects = Array.isArray(projectsRes.data)
  //       ? projectsRes.data
  //       : [];

  //     // Calculate project count for each client
  //     const clientsWithCounts = clientsData.map((client) => {
  //       const projectCount = allProjects.filter(
  //         (project) =>
  //           String(project.clientId) === String(client.id) ||
  //           project.clientName === client.name
  //       ).length;

  //       return { ...client, projectCount };
  //     });

  //     setClients(clientsWithCounts);
  //   } catch (err) {
  //     console.error("Error fetching clients:", err);
  //     setClients([]);
  //   }
  // };

  const fetchClients = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_URL}/clients`);
      const clientsData = Array.isArray(res.data) ? res.data : [];

      // Fetch projects once
      const projectsRes = await axios.get(`${API_URL}/projects`);
      const allProjects = Array.isArray(projectsRes.data)
        ? projectsRes.data
        : [];

      console.log("🔍 Clients data:", clientsData);
      console.log("🔍 Projects data:", allProjects);

      // Calculate project count for each client
      const clientsWithCounts = clientsData.map((client) => {
        const projectCount = allProjects.filter((project) => {
          const matchById = String(project.clientId) === String(client.id);
          const matchByName = project.clientName === client.name;

          console.log(
            `Checking project "${project.name}" for client "${client.name}":`,
            {
              projectClientId: project.clientId,
              clientId: client.id,
              projectClientName: project.clientName,
              clientName: client.name,
              matchById,
              matchByName,
            }
          );

          return matchById || matchByName;
        }).length;

        console.log(`✅ Client "${client.name}" has ${projectCount} projects`);
        return { ...client, projectCount };
      });

      setClients(clientsWithCounts);
    } catch (err) {
      console.error("Error fetching clients:", err);
      setClients([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchClientManagers = async () => {
    console.log("🔵 Starting fetchClientManagers...");
    try {
      const res = await axios.get(`${API_URL}/users/client-managers`);

      console.log("=== CLIENT MANAGERS DEBUG ===");
      console.log("📊 Response Status:", res.status);
      console.log("📊 Response Data:", res.data);
      console.log("📊 Is Array?:", Array.isArray(res.data));
      console.log("📊 Array Length:", res.data?.length);
      console.log("📊 First Item:", res.data?.[0]);
      console.log("============================");

      if (Array.isArray(res.data)) {
        setClientManagers(res.data);
        console.log(
          "✅ clientManagers state updated with:",
          res.data.length,
          "items"
        );
      } else {
        console.warn("⚠️ Response is not an array!");
        setClientManagers([]);
      }
    } catch (err) {
      console.error("❌ Error fetching client managers:", err);
      console.error("❌ Error details:", err.response?.data || err.message);
      setClientManagers([]);
    }
  };

  const handleClientInput = (e) => {
    const { name, value, type, checked } = e.target;
    setClientForm((prevForm) => {
      const newValue = type === "checkbox" ? checked : value;
      const updatedForm = { ...prevForm, [name]: newValue };

      if (name === "sameAsClient") {
        updatedForm.billingName = newValue ? updatedForm.name : "";
      }
      if (name === "name" && updatedForm.sameAsClient) {
        updatedForm.billingName = value;
      }
      return updatedForm;
    });
  };

  // const handleClientSubmit = async (e) => {
  //   e.preventDefault();
  //   try {
  //     const payload = { ...clientForm };
  //     if (editingClientId) {
  //       await axios.put(`${API_URL}/clients/${editingClientId}`, payload);
  //     } else {
  //       await axios.post(`${API_URL}/clients`, payload);
  //     }
  //     resetForm();
  //     await fetchClients();
  //   } catch (err) {
  //     console.error("Error saving client:", err.response?.data || err.message);
  //     alert("Failed to save client details.");
  //   }
  // };

  const handleClientSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...clientForm };
      if (editingClientId) {
        await axios.put(`${API_URL}/clients/${editingClientId}`, payload);
        alert("Client updated successfully!");
      } else {
        await axios.post(`${API_URL}/clients`, payload);
        alert("Client added successfully!");
      }
      resetForm();
      await fetchClients();
    } catch (err) {
      console.error("Error saving client:", err.response?.data || err.message);

      // Check for duplicate code error
      if (
        err.response?.data?.message?.includes("Duplicate entry") ||
        err.response?.data?.message?.includes("code")
      ) {
        alert(
          `❌ Error: Client code "${clientForm.code}" already exists. Please use a unique code.`
        );
      } else if (err.code === "ER_DUP_ENTRY" || err.errno === 1062) {
        alert(
          `❌ Error: Client code "${clientForm.code}" already exists. Please use a unique code.`
        );
      } else {
        alert(
          "Failed to save client details. Please check all fields and try again."
        );
      }
    }
  };

  const handleEdit = (client) => {
    setShowClientForm(true);
    setClientForm(client);
    setEditingClientId(client.id);
  };

  const handleDelete = (clientId) => {
    if (
      window.confirm(
        "Are you sure you want to remove this client from the view? This action is only on the frontend."
      )
    ) {
      setClients((currentClients) =>
        currentClients.filter((client) => client.id !== clientId)
      );
    }
  };

  const resetForm = () => {
    setClientForm(initialClientForm);
    setShowClientForm(false);
    setEditingClientId(null);
  };

  const projectsCountForClient = (clientName) => {
    if (!Array.isArray(projects)) return 0;
    return projects.filter((p) => p.clientName === clientName).length;
  };

  const handleStartModalEdit = () => {
    setModalClientForm({ ...viewingClient });
    setIsModalEditing(true);
  };

  const handleCancelModalEdit = () => {
    setIsModalEditing(false);
    setModalClientForm(null);
  };

  const handleModalClientInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setModalClientForm((prevForm) => {
      const newValue = type === "checkbox" ? checked : value;
      const updatedForm = { ...prevForm, [name]: newValue };

      if (name === "sameAsClient") {
        updatedForm.billingName = newValue ? updatedForm.name : "";
      }
      if (name === "name" && updatedForm.sameAsClient) {
        updatedForm.billingName = value;
      }
      return updatedForm;
    });
  };

  const handleModalSave = async () => {
    try {
      await axios.put(
        `${API_URL}/clients/${modalClientForm.id}`,
        modalClientForm
      );
      await fetchClients();
      setViewingClient(modalClientForm);
      setIsModalEditing(false);
      alert("Client updated successfully!");
    } catch (err) {
      console.error("Error updating client from modal:", err);
      alert("Failed to update client.");
    }
  };

  const closeViewModal = () => {
    setViewingClient(null);
    setIsModalEditing(false);
    setModalClientForm(null);
  };

  if (loading) {
    return <div className="p-8">Loading...</div>;
  }

  return (
    <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8 bg-gray-50 min-h-screen">
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-3xl font-bold text-gray-900">All Clients</h2>
        <button
          type="button"
          onClick={() => {
            if (showClientForm && editingClientId) resetForm();
            setShowClientForm((v) => !v);
          }}
          className="bg-indigo-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-indigo-700 transition-colors"
        >
          {showClientForm ? "Hide Form" : "Add Client"}
        </button>
      </div>

      {showClientForm && (
        <section className="mb-8 bg-white rounded-xl shadow-lg p-8 max-w-4xl mx-auto">
          <h3 className="text-2xl font-semibold mb-8 text-indigo-900">
            {editingClientId ? "Edit Client" : "Add New Client"}
          </h3>
          <form onSubmit={handleClientSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block mb-2 font-medium text-gray-700">
                  Name
                </label>
                <input
                  name="name"
                  value={clientForm.name}
                  onChange={handleClientInput}
                  required
                  className="border border-gray-300 rounded-md w-full px-4 py-3"
                  placeholder="Client name"
                />
              </div>
              <div>
                <label className="block mb-2 font-medium text-gray-700">
                  Code
                </label>
                <input
                  name="code"
                  value={clientForm.code}
                  onChange={handleClientInput}
                  className="border border-gray-300 rounded-md w-full px-4 py-3"
                  placeholder="Client code"
                />
              </div>
              <div>
                <label className="block mb-2 font-medium text-gray-700">
                  Country
                </label>
                <select
                  name="country"
                  value={clientForm.country}
                  onChange={handleClientInput}
                  required
                  className="border border-gray-300 rounded-md w-full px-4 py-3"
                >
                  <option value="">Select country</option>
                  {countryOptions.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block mb-2 font-medium text-gray-700">
                  Billing Currency
                </label>
                <select
                  name="currency"
                  value={clientForm.currency}
                  onChange={handleClientInput}
                  required
                  className="border border-gray-300 rounded-md w-full px-4 py-3"
                >
                  <option value="">Select currency</option>
                  {currencyOptions.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div className="md:col-span-2 mb-4 p-4 bg-yellow-50 border-2 border-yellow-400 rounded">
                <h4 className="font-bold text-red-600 mb-2">🐛 DEBUG INFO:</h4>
                <div className="text-sm space-y-1">
                  <p>
                    <strong>clientManagers array length:</strong>{" "}
                    {clientManagers.length}
                  </p>
                  <p>
                    <strong>clientManagers is array?:</strong>{" "}
                    {Array.isArray(clientManagers) ? "YES" : "NO"}
                  </p>
                  <p>
                    <strong>Current clientForm.clientManager value:</strong> "
                    {clientForm.clientManager}"
                  </p>
                  <details className="mt-2">
                    <summary className="cursor-pointer font-bold text-blue-600">
                      Click to see full data
                    </summary>
                    <pre className="text-xs mt-2 overflow-auto max-h-40 bg-white p-2 border">
                      {JSON.stringify(clientManagers, null, 2)}
                    </pre>
                  </details>
                  <div className="mt-2 p-2 bg-white border">
                    <strong>Testing dropdown options:</strong>
                    <ul className="list-disc ml-5 mt-1">
                      {clientManagers.map((manager, idx) => (
                        <li key={idx}>
                          ID: {manager.id} | Name: {manager.name} | Type:{" "}
                          {typeof manager.name}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
              {/* --- CHANGED: Input replaced with a Select Dropdown --- */}
              <div>
                <label className="block mb-2 font-medium text-gray-700">
                  Client Manager
                </label>
                <select
                  name="clientManager"
                  value={clientForm.clientManager}
                  onChange={handleClientInput}
                  className="border border-gray-300 rounded-md w-full px-4 py-3"
                >
                  <option value="">Select a manager</option>
                  {clientManagers.map((manager) => (
                    <option key={manager.id} value={manager.id}>
                      {manager.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block mb-2 font-medium text-gray-700">
                  Rate Type
                </label>
                <select
                  name="rateType"
                  value={clientForm.rateType}
                  onChange={handleClientInput}
                  className="border border-gray-300 rounded-md w-full px-4 py-3"
                >
                  <option value="Hourly">Hourly</option>
                  <option value="Fixed">Fixed</option>
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="block mb-2 font-medium text-gray-700">
                  Description (Optional)
                </label>
                <textarea
                  name="description"
                  value={clientForm.description}
                  onChange={handleClientInput}
                  className="border border-gray-300 rounded-md w-full px-4 py-3"
                  placeholder="Enter client description"
                />
              </div>
            </div>

            <div className="border-t border-gray-300 my-8"></div>
            <h4 className="font-semibold mb-6 text-indigo-700 text-lg">
              Billing Details
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block mb-2 font-medium text-gray-700">
                  Billing Name
                </label>
                <input
                  name="billingName"
                  value={
                    clientForm.sameAsClient
                      ? clientForm.name
                      : clientForm.billingName
                  }
                  onChange={handleClientInput}
                  disabled={clientForm.sameAsClient}
                  className="border border-gray-300 rounded-md w-full px-4 py-3 disabled:bg-gray-100"
                  placeholder="Billing name"
                />
                <label className="inline-flex items-center mt-2 space-x-2 text-gray-700">
                  <input
                    type="checkbox"
                    name="sameAsClient"
                    checked={clientForm.sameAsClient}
                    onChange={handleClientInput}
                    className="rounded border-gray-300 text-indigo-600"
                  />
                  <span>Same as client name</span>
                </label>
              </div>
              <div>
                <label className="block mb-2 font-medium text-gray-700">
                  Address Line 1
                </label>
                <input
                  name="addressLine1"
                  value={clientForm.addressLine1}
                  onChange={handleClientInput}
                  className="border border-gray-300 rounded-md w-full px-4 py-3"
                  placeholder="Enter address line 1"
                />
              </div>
              <div>
                <label className="block mb-2 font-medium text-gray-700">
                  Address Line 2 (Optional)
                </label>
                <input
                  name="addressLine2"
                  value={clientForm.addressLine2}
                  onChange={handleClientInput}
                  className="border border-gray-300 rounded-md w-full px-4 py-3"
                  placeholder="Enter address line 2"
                />
              </div>
              <div>
                <label className="block mb-2 font-medium text-gray-700">
                  Address Line 3 (Optional)
                </label>
                <input
                  name="addressLine3"
                  value={clientForm.addressLine3}
                  onChange={handleClientInput}
                  className="border border-gray-300 rounded-md w-full px-4 py-3"
                  placeholder="Enter address line 3"
                />
              </div>
              <div>
                <label className="block mb-2 font-medium text-gray-700">
                  Billing Country
                </label>
                <select
                  name="billingCountry"
                  value={clientForm.billingCountry}
                  onChange={handleClientInput}
                  className="border border-gray-300 rounded-md w-full px-4 py-3"
                >
                  <option value="">Select billing country</option>
                  {countryOptions.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block mb-2 font-medium text-gray-700">
                  Billing State
                </label>
                <input
                  name="billingState"
                  value={clientForm.billingState}
                  onChange={handleClientInput}
                  className="border border-gray-300 rounded-md w-full px-4 py-3"
                  placeholder="Enter billing state"
                />
              </div>
              <div>
                <label className="block mb-2 font-medium text-gray-700">
                  Billing City
                </label>
                <input
                  name="billingCity"
                  value={clientForm.billingCity}
                  onChange={handleClientInput}
                  className="border border-gray-300 rounded-md w-full px-4 py-3"
                  placeholder="Enter billing city"
                />
              </div>
              <div>
                <label className="block mb-2 font-medium text-gray-700">
                  Billing Zip
                </label>
                <input
                  name="billingZip"
                  value={clientForm.billingZip}
                  onChange={handleClientInput}
                  className="border border-gray-300 rounded-md w-full px-4 py-3"
                  placeholder="Enter billing zip code"
                />
              </div>
            </div>

            <div className="text-right pt-4">
              <button
                type="button"
                onClick={resetForm}
                className="px-6 py-2 bg-gray-200 text-gray-800 rounded-md font-semibold hover:bg-gray-300 mr-4"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-indigo-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-indigo-700"
              >
                {editingClientId ? "Update Client" : "Add Client"}
              </button>
            </div>
          </form>
        </section>
      )}

      <table className="min-w-full bg-white rounded-xl shadow-lg overflow-hidden">
        <thead className="bg-indigo-100">
          <tr className="text-indigo-700 text-left">
            <th className="py-3 px-6 font-semibold uppercase tracking-wide">
              Name
            </th>
            <th className="py-3 px-6 font-semibold uppercase tracking-wide text-center">
              Projects
            </th>
            <th className="py-3 px-6 font-semibold uppercase tracking-wide">
              Code
            </th>
            <th className="py-3 px-6 font-semibold uppercase tracking-wide">
              Country
            </th>
            <th className="py-3 px-6 font-semibold uppercase tracking-wide">
              Actions
            </th>
          </tr>
        </thead>
        <tbody>
          {clients.map((c, idx) => (
            <tr
              key={c.id || idx}
              className={`${
                idx % 2 === 0 ? "bg-white" : "bg-indigo-50"
              } hover:bg-indigo-200 transition-colors`}
            >
              <td className="py-3 px-6">
                <button
                  onClick={() => setViewingClient(c)}
                  className="text-indigo-600 font-semibold hover:underline"
                >
                  {c.name}
                </button>
              </td>
              {/* <td className="py-3 px-6 text-center font-medium text-indigo-600">
                {projectsCountForClient(c.name)}
              </td> */}
              <td className="py-3 px-6 text-center font-medium text-indigo-600">
                {c.projectCount || 0}
              </td>
              <td className="py-3 px-6">{c.code}</td>
              <td className="py-3 px-6">{c.country}</td>
              <td className="py-3 px-6 space-x-4">
                <button
                  onClick={() => handleEdit(c)}
                  className="text-indigo-600 font-semibold hover:underline"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(c.id)}
                  className="text-red-600 font-semibold hover:underline"
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {viewingClient && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-8 shadow-lg w-full max-w-3xl max-h-[90vh] overflow-auto">
            <div className="flex justify-between items-center border-b pb-3 mb-6">
              <h3 className="text-2xl font-bold text-gray-900">
                {isModalEditing ? "Editing Client" : "Client Details"}
              </h3>
              <div>
                {!isModalEditing && (
                  <button
                    onClick={handleStartModalEdit}
                    className="text-indigo-600 font-semibold hover:underline mr-4"
                  >
                    Edit
                  </button>
                )}
                <button
                  onClick={closeViewModal}
                  className="text-gray-500 hover:text-gray-800 text-3xl"
                >
                  &times;
                </button>
              </div>
            </div>

            {isModalEditing ? (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block mb-1 font-medium text-sm text-gray-600">
                      Name
                    </label>
                    <input
                      name="name"
                      value={modalClientForm.name}
                      onChange={handleModalClientInputChange}
                      className="border border-gray-300 rounded-md w-full px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block mb-1 font-medium text-sm text-gray-600">
                      Code
                    </label>
                    <input
                      name="code"
                      value={modalClientForm.code}
                      onChange={handleModalClientInputChange}
                      className="border border-gray-300 rounded-md w-full px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block mb-1 font-medium text-sm text-gray-600">
                      Country
                    </label>
                    <select
                      name="country"
                      value={modalClientForm.country}
                      onChange={handleModalClientInputChange}
                      className="border border-gray-300 rounded-md w-full px-3 py-2"
                    >
                      {countryOptions.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block mb-1 font-medium text-sm text-gray-600">
                      Billing Currency
                    </label>
                    <select
                      name="currency"
                      value={modalClientForm.currency}
                      onChange={handleModalClientInputChange}
                      className="border border-gray-300 rounded-md w-full px-3 py-2"
                    >
                      {currencyOptions.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="mb-4 p-2 bg-yellow-100 border border-yellow-400">
                    <strong>Debug:</strong> Client Managers Count:{" "}
                    {clientManagers.length}
                    <pre className="text-xs mt-2 overflow-auto max-h-32">
                      {JSON.stringify(clientManagers, null, 2)}
                    </pre>
                  </div>
                  {/* --- CHANGED: Input in modal replaced with a Select Dropdown --- */}
                  <div>
                    <label className="block mb-1 font-medium text-sm text-gray-600">
                      Client Manager
                    </label>
                    <select
                      name="clientManager"
                      value={modalClientForm.clientManager}
                      onChange={handleModalClientInputChange}
                      className="border border-gray-300 rounded-md w-full px-3 py-2"
                    >
                      <option value="">Select a manager</option>
                      {clientManagers.map((manager) => (
                        <option key={manager.id} value={manager.id}>
                          {manager.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block mb-1 font-medium text-sm text-gray-600">
                      Rate Type
                    </label>
                    <select
                      name="rateType"
                      value={modalClientForm.rateType}
                      onChange={handleModalClientInputChange}
                      className="border border-gray-300 rounded-md w-full px-3 py-2"
                    >
                      <option>Hourly</option>
                      <option>Fixed</option>
                    </select>
                  </div>
                </div>
                <div className="border-t pt-4">
                  <h4 className="font-semibold text-indigo-700 text-lg mb-4">
                    Billing Address
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block mb-1 font-medium text-sm text-gray-600">
                        Billing Name
                      </label>
                      <input
                        name="billingName"
                        value={
                          modalClientForm.sameAsClient
                            ? modalClientForm.name
                            : modalClientForm.billingName
                        }
                        onChange={handleModalClientInputChange}
                        disabled={modalClientForm.sameAsClient}
                        className="border border-gray-300 rounded-md w-full px-3 py-2 disabled:bg-gray-100"
                      />
                      <label className="inline-flex items-center mt-2 space-x-2">
                        <input
                          type="checkbox"
                          name="sameAsClient"
                          checked={modalClientForm.sameAsClient}
                          onChange={handleModalClientInputChange}
                          className="rounded"
                        />
                        <span>Same as client name</span>
                      </label>
                    </div>
                    <div>
                      <label className="block mb-1 font-medium text-sm text-gray-600">
                        Address Line 1
                      </label>
                      <input
                        name="addressLine1"
                        value={modalClientForm.addressLine1}
                        onChange={handleModalClientInputChange}
                        className="border border-gray-300 rounded-md w-full px-3 py-2"
                      />
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-500">
                      Name
                    </label>
                    <p className="text-lg text-gray-900">
                      {viewingClient.name}
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500">
                      Code
                    </label>
                    <p className="text-lg text-gray-900">
                      {viewingClient.code}
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500">
                      Country
                    </label>
                    <p className="text-lg text-gray-900">
                      {viewingClient.country}
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500">
                      Billing Currency
                    </label>
                    <p className="text-lg text-gray-900">
                      {viewingClient.currency}
                    </p>
                  </div>
                  {/* --- CHANGED: This now displays the manager's name, not their ID --- */}
                  {/* <div>
                    <label className="block text-sm font-medium text-gray-500">
                      Client Manager
                    </label>
                    <p className="text-lg text-gray-900">
                      {clientManagers.find(
                        (m) => m.id === parseInt(viewingClient.clientManager)
                      )?.name || "N/A"}
                    </p>
                  </div> */}
                  <div>
                    <label className="block text-sm font-medium text-gray-500">
                      Client Manager
                    </label>
                    <p className="text-lg text-gray-900">
                      {(() => {
                        // Try to find by ID first
                        const managerById = clientManagers.find(
                          (m) =>
                            String(m.id) === String(viewingClient.clientManager)
                        );
                        if (managerById) return managerById.name;

                        // Try to find by Emp_id (like s2i001)
                        const managerByEmpId = clientManagers.find(
                          (m) =>
                            String(m.id).toLowerCase() ===
                            String(viewingClient.clientManager).toLowerCase()
                        );
                        if (managerByEmpId) return managerByEmpId.name;

                        // If clientManager looks like an employee code (e.g., s2i001), search by it
                        const managerByCode = clientManagers.find(
                          (m) =>
                            String(m.id) ===
                              String(viewingClient.clientManager) ||
                            String(m.name)
                              .toLowerCase()
                              .includes(
                                String(
                                  viewingClient.clientManager
                                ).toLowerCase()
                              )
                        );
                        if (managerByCode) return managerByCode.name;

                        return "N/A";
                      })()}
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500">
                      Rate Type
                    </label>
                    <p className="text-lg text-gray-900">
                      {viewingClient.rateType}
                    </p>
                  </div>
                </div>
                <div className="border-t pt-4">
                  <h4 className="font-semibold text-indigo-700 text-lg mb-2">
                    Billing Address
                  </h4>
                  <p className="text-gray-800">{viewingClient.billingName}</p>
                  <p className="text-gray-800">{viewingClient.addressLine1}</p>
                  {viewingClient.addressLine2 && (
                    <p className="text-gray-800">
                      {viewingClient.addressLine2}
                    </p>
                  )}
                  {viewingClient.addressLine3 && (
                    <p className="text-gray-800">
                      {viewingClient.addressLine3}
                    </p>
                  )}
                  <p className="text-gray-800">
                    {`${viewingClient.billingCity}, ${viewingClient.billingState} ${viewingClient.billingZip}`.replace(
                      /,  /g,
                      ", "
                    )}
                  </p>
                  <p className="text-gray-800">
                    {viewingClient.billingCountry}
                  </p>
                </div>
              </div>
            )}

            <div className="flex justify-end pt-6 border-t mt-6 space-x-3">
              {isModalEditing ? (
                <>
                  <button
                    type="button"
                    onClick={handleCancelModalEdit}
                    className="px-6 py-2 bg-gray-200 text-gray-800 rounded-md font-semibold hover:bg-gray-300"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleModalSave}
                    className="px-8 py-2 bg-indigo-700 text-white rounded-md font-semibold hover:bg-indigo-800"
                  >
                    Save Changes
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={closeViewModal}
                  className="px-8 py-2 bg-red-600 text-white rounded-md font-semibold hover:bg-red-700"
                >
                  Close
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
