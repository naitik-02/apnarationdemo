"use client";

import { useEffect, useState } from "react";
import axios from "axios";

const PostOfficesPage = () => {
  const [countries, setCountries] = useState([]);
  const [states, setStates] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [postOffices, setPostOffices] = useState([]);

  const [countryId, setCountryId] = useState("");
  const [stateId, setStateId] = useState("");
  const [districtId, setDistrictId] = useState("");
  const [name, setName] = useState("");

  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchCountries = async () => {
    const res = await axios.get(
      "/api/Admin/e-commerce/location-managemanet/countries"
    );
    setCountries(res.data);
  };

  const fetchStates = async (selectedCountryId) => {
    if (!selectedCountryId) return;

    const res = await axios.get(
      `/api/Admin/e-commerce/location-managemanet/states/fetch?countryId=${selectedCountryId}`
    );
    setStates(res.data);
  };

  const fetchDistricts = async (selectedStateId) => {
    if (!selectedStateId) return;

    const res = await axios.get(
      `/api/Admin/e-commerce/location-managemanet/districts/fetch?stateId=${selectedStateId}`
    );
    setDistricts(res.data);
  };

  const fetchPostOffices = async (selectedDistrictId) => {
    if (!selectedDistrictId) return;

    const res = await axios.get(
      `/api/Admin/e-commerce/location-managemanet/postoffices/fetch?districtId=${selectedDistrictId}`
    );
    setPostOffices(res.data);
  };

  useEffect(() => {
    fetchCountries();
  }, []);

  useEffect(() => {
    if (countryId) {
      fetchStates(countryId);
      setStateId("");
      setDistrictId("");
      setDistricts([]);
      setPostOffices([]);
    }
  }, [countryId]);

  useEffect(() => {
    if (stateId) {
      fetchDistricts(stateId);
      setDistrictId("");
      setPostOffices([]);
    }
  }, [stateId]);

  useEffect(() => {
    if (districtId) {
      fetchPostOffices(districtId);
    } else {
      setPostOffices([]);
    }
  }, [districtId]);

  /* ================= CREATE / UPDATE ================= */
  const handleSubmit = async () => {
    if (!countryId || !stateId || !districtId || !name) {
      return alert("All fields are required");
    }

    setLoading(true);

    try {
      if (editId) {
        await axios.patch(
          "/api/Admin/e-commerce/location-managemanet/postoffices/update",
          {
            id: editId,
            name,
          }
        );
      } else {
        await axios.post(
          "/api/Admin/e-commerce/location-managemanet/postoffices/add",
          {
            districtId,
            name,
          }
        );
      }

      setName("");
      setEditId(null);
      fetchPostOffices(districtId);
    } catch (err) {
      alert(err.response?.data?.message || "Error");
    } finally {
      setLoading(false);
    }
  };

  /* ================= DELETE ================= */
  const handleDelete = async (id) => {
    if (!confirm("Delete this post office?")) return;

    await axios.delete(
      "/api/Admin/e-commerce/location-managemanet/post-offices/delete",
      {
        data: { id },
      }
    );

    fetchPostOffices(districtId);
  };

  /* ================= EDIT ================= */
  const handleEdit = (po) => {
    setEditId(po.id);
    setName(po.name);
  };

  return (
    <div className="p-6 space-y-6">
      {/* ===== HEADER ===== */}
      <h1 className="text-xl font-semibold">Post Offices</h1>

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

        {/* District */}
        <select
          className="border p-2 rounded"
          value={districtId}
          onChange={(e) => setDistrictId(e.target.value)}
          disabled={!stateId}
        >
          <option value="">Select District</option>
          {districts.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </select>

        {/* Post Office Name */}
        <input
          type="text"
          placeholder="Post office name"
          className="border p-2 rounded"
          value={name}
          onChange={(e) => setName(e.target.value)}
          disabled={!districtId}
        />

        {/* Button */}
        <button
          onClick={handleSubmit}
          disabled={loading || !districtId}
          className="bg-black text-white px-4 rounded"
        >
          {editId ? "Update" : "Add"}
        </button>
      </div>

      {/* ===== TABLE ===== */}
      <table className="w-full border">
        <thead className="bg-gray-100">
          <tr>
            <th className="border p-2 text-left">Post Office</th>
            <th className="border p-2">Status</th>
            <th className="border p-2">Actions</th>
          </tr>
        </thead>
        <tbody>
          {postOffices.map((po) => (
            <tr key={po.id}>
              <td className="border p-2">{po.name}</td>
              <td className="border p-2 text-center">
                {po.isActive ? "Active" : "Inactive"}
              </td>
              <td className="border p-2 flex gap-2 justify-center">
                <button
                  className="text-blue-600"
                  onClick={() => handleEdit(po)}
                >
                  Edit
                </button>
                <button
                  className="text-red-600"
                  onClick={() => handleDelete(po.id)}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}

          {postOffices.length === 0 && districtId && (
            <tr>
              <td colSpan="3" className="text-center p-4">
                No post offices found
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default PostOfficesPage;
