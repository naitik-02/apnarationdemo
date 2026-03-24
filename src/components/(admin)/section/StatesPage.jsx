"use client";

import { useEffect, useState } from "react";
import axios from "axios";

const StatesPage = () => {
  const [countries, setCountries] = useState([]);
  const [states, setStates] = useState([]);
  const [countryId, setCountryId] = useState("");
  const [name, setName] = useState("");
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchCountries = async () => {
    const res = await axios.get(
      "/api/Admin/e-commerce/location-managemanet/countries"
    );
    setCountries(res.data);
  };

  const fetchStates = async () => {
    if (!countryId) return;
    const res = await axios.get(
      `/api/Admin/e-commerce/location-managemanet/states/fetch?countryId=${countryId}`
    );
    setStates(res.data);
  };

  useEffect(() => {
    fetchCountries();
  }, []);

  useEffect(() => {
    fetchStates();
  }, [countryId]);

  const handleSubmit = async () => {
    if (!name) return alert("Required fields missing");
    setLoading(true);

    try {
      if (editId) {
        await axios.patch(
          "/api/Admin/e-commerce/location-managemanet/states/update",
          {
            id: editId,
            name,
          }
        );
      } else {
        await axios.post(
          "/api/Admin/e-commerce/location-managemanet/states/add",
          {
            countryId,
            name,
          }
        );
      }

      setName("");
      setEditId(null);
      fetchStates();
    } catch (err) {
      alert(err.response?.data?.message || "Error");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this state?")) return;

    await axios.delete(
      "/api/Admin/e-commerce/location-managemanet/states/delete",
      {
        data: { id },
      }
    );

    fetchStates();
  };

  const handleEdit = (state) => {
    setEditId(state.id);
    setName(state.name);
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-xl font-semibold">States</h1>
      </div>

      <div className="flex gap-4">
        <select
          className="border p-2 rounded"
          value={countryId}
          onChange={(e) => setCountryId(e.target.value)}
        >
          <option value="">Select Country</option>
          {countries.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        <input
          type="text"
          placeholder="State name"
          className="border p-2 rounded"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <button
          onClick={handleSubmit}
          disabled={loading}
          className="bg-black text-white px-4 rounded"
        >
          {editId ? "Update" : "Add"}
        </button>
      </div>

      {/* ===== TABLE ===== */}
      <table className="w-full border">
        <thead className="bg-gray-100">
          <tr>
            <th className="border p-2 text-left">State</th>
            <th className="border p-2">Status</th>
            <th className="border p-2">Actions</th>
          </tr>
        </thead>
        <tbody>
          {states.map((s) => (
            <tr key={s.id}>
              <td className="border p-2">{s.name}</td>
              <td className="border p-2 text-center">
                {s.isActive ? "Active" : "Inactive"}
              </td>
              <td className="border p-2 flex gap-2 justify-center">
                <button className="text-blue-600" onClick={() => handleEdit(s)}>
                  Edit
                </button>
                <button
                  className="text-red-600"
                  onClick={() => handleDelete(s.id)}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}

          {states.length === 0 && (
            <tr>
              <td colSpan="3" className="text-center p-4">
                No states found
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default StatesPage;
