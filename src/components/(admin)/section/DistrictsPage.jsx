"use client";

import { useEffect, useState } from "react";
import axios from "axios";

const DistrictsPage = () => {
  const [countries, setCountries] = useState([]);
  const [states, setStates] = useState([]);
  const [districts, setDistricts] = useState([]);

  const [countryId, setCountryId] = useState("");
  const [stateId, setStateId] = useState("");
  const [name, setName] = useState("");

  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(false);

  /* ================= FETCH COUNTRIES ================= */
  const fetchCountries = async () => {
    const res = await axios.get(
      "/api/Admin/e-commerce/location-managemanet/countries"
    );
    setCountries(res.data);
  };

  /* ================= FETCH STATES ================= */
  const fetchStates = async (selectedCountryId) => {
    if (!selectedCountryId) return;

    const res = await axios.get(
      `/api/Admin/e-commerce/location-managemanet/states?countryId=${selectedCountryId}`
    );
    setStates(res.data);
  };

  /* ================= FETCH DISTRICTS ================= */
  const fetchDistricts = async (selectedStateId) => {
    if (!selectedStateId) return;

    const res = await axios.get(
      `/api/Admin/e-commerce/location-managemanet/districts?stateId=${selectedStateId}`
    );
    setDistricts(res.data);
  };

  /* ================= USE EFFECTS ================= */
  useEffect(() => {
    fetchCountries();
  }, []);

  useEffect(() => {
    if (countryId) {
      fetchStates(countryId);
      setStateId("");
      setDistricts([]);
    }
  }, [countryId]);

  useEffect(() => {
    if (stateId) {
      fetchDistricts(stateId);
    } else {
      setDistricts([]);
    }
  }, [stateId]);

  /* ================= CREATE / UPDATE ================= */
  const handleSubmit = async () => {
    if (!countryId || !stateId || !name) {
      return alert("All fields are required");
    }

    setLoading(true);

    try {
      if (editId) {
        await axios.patch(
          "/api/Admin/e-commerce/location-managemanet/districts/update",
          {
            id: editId,
            name,
          }
        );
      } else {
        await axios.post(
          "/api/Admin/e-commerce/location-managemanet/districts/add",
          {
            stateId,
            name,
          }
        );
      }

      setName("");
      setEditId(null);
      fetchDistricts(stateId);
    } catch (err) {
      alert(err.response?.data?.message || "Error");
    } finally {
      setLoading(false);
    }
  };

  /* ================= DELETE ================= */
  const handleDelete = async (id) => {
    if (!confirm("Delete this district?")) return;

    await axios.delete(
      "/api/Admin/e-commerce/location-managemanet/districts/delete",
      {
        data: { id },
      }
    );

    fetchDistricts(stateId);
  };

  /* ================= EDIT ================= */
  const handleEdit = (district) => {
    setEditId(district.id);
    setName(district.name);
  };

  return (
    <div className="p-6 space-y-6">
      {/* ===== HEADER ===== */}
      <h1 className="text-xl font-semibold">Districts</h1>

      {/* ===== FILTERS ===== */}
      <div className="flex gap-4 flex-wrap">
        {/* Country */}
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

        {/* State */}
        <select
          className="border p-2 rounded"
          value={stateId}
          onChange={(e) => setStateId(e.target.value)}
          disabled={!countryId}
        >
          <option value="">Select State</option>
          {states.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>

        {/* District Name */}
        <input
          type="text"
          placeholder="District name"
          className="border p-2 rounded"
          value={name}
          onChange={(e) => setName(e.target.value)}
          disabled={!stateId}
        />

        {/* Button */}
        <button
          onClick={handleSubmit}
          disabled={loading || !stateId}
          className="bg-black text-white px-4 rounded"
        >
          {editId ? "Update" : "Add"}
        </button>
      </div>

      {/* ===== TABLE ===== */}
      <table className="w-full border">
        <thead className="bg-gray-100">
          <tr>
            <th className="border p-2 text-left">District</th>
            <th className="border p-2">Status</th>
            <th className="border p-2">Actions</th>
          </tr>
        </thead>
        <tbody>
          {districts.map((d) => (
            <tr key={d.id}>
              <td className="border p-2">{d.name}</td>
              <td className="border p-2 text-center">
                {d.isActive ? "Active" : "Inactive"}
              </td>
              <td className="border p-2 flex gap-2 justify-center">
                <button
                  className="text-blue-600"
                  onClick={() => handleEdit(d)}
                >
                  Edit
                </button>
                <button
                  className="text-red-600"
                  onClick={() => handleDelete(d.id)}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}

          {districts.length === 0 && stateId && (
            <tr>
              <td colSpan="3" className="text-center p-4">
                No districts found
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default DistrictsPage;
