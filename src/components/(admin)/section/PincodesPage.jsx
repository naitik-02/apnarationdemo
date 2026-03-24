"use client";

import { useEffect, useState } from "react";
import axios from "axios";

const PincodesPage = () => {
  const [countries, setCountries] = useState([]);
  const [states, setStates] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [postOffices, setPostOffices] = useState([]);
  const [pincodes, setPincodes] = useState([]);

  const [countryId, setCountryId] = useState("");
  const [stateId, setStateId] = useState("");
  const [districtId, setDistrictId] = useState("");
  const [postOfficeId, setPostOfficeId] = useState("");
  const [code, setCode] = useState("");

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
      `/api/Admin/e-commerce/location-managemanet/states/fetch?countryId=${selectedCountryId}`
    );
    setStates(res.data);
  };

  /* ================= FETCH DISTRICTS ================= */
  const fetchDistricts = async (selectedStateId) => {
    if (!selectedStateId) return;

    const res = await axios.get(
      `/api/Admin/e-commerce/location-managemanet/districts/fetch?stateId=${selectedStateId}`
    );
    setDistricts(res.data);
  };

  /* ================= FETCH POST OFFICES ================= */
  const fetchPostOffices = async (selectedDistrictId) => {
    if (!selectedDistrictId) return;

    const res = await axios.get(
      `/api/Admin/e-commerce/location-managemanet/postoffices/fetch?districtId=${selectedDistrictId}`
    );
    setPostOffices(res.data);
  };

  /* ================= FETCH PINCODES ================= */
  const fetchPincodes = async (selectedPostOfficeId) => {
    if (!selectedPostOfficeId) return;

    const res = await axios.get(
      `/api/Admin/e-commerce/location-managemanet/pincodes/fetch?postOfficeId=${selectedPostOfficeId}`
    );
    setPincodes(res.data);
  };

  /* ================= USE EFFECTS ================= */
  useEffect(() => {
    fetchCountries();
  }, []);

  useEffect(() => {
    if (countryId) {
      fetchStates(countryId);
      setStateId("");
      setDistrictId("");
      setPostOfficeId("");
      setDistricts([]);
      setPostOffices([]);
      setPincodes([]);
    }
  }, [countryId]);

  useEffect(() => {
    if (stateId) {
      fetchDistricts(stateId);
      setDistrictId("");
      setPostOfficeId("");
      setPostOffices([]);
      setPincodes([]);
    }
  }, [stateId]);

  useEffect(() => {
    if (districtId) {
      fetchPostOffices(districtId);
      setPostOfficeId("");
      setPincodes([]);
    }
  }, [districtId]);

  useEffect(() => {
    if (postOfficeId) {
      fetchPincodes(postOfficeId);
    } else {
      setPincodes([]);
    }
  }, [postOfficeId]);

  /* ================= CREATE / UPDATE ================= */
  const handleSubmit = async () => {
    if (
      !countryId ||
      !stateId ||
      !districtId ||
      !postOfficeId ||
      !code
    ) {
      return alert("All fields are required");
    }

    // 6-digit validation
    if (!/^[0-9]{6}$/.test(code)) {
      return alert("Pincode must be 6 digits");
    }

    setLoading(true);

    try {
      if (editId) {
        await axios.patch(
          "/api/Admin/e-commerce/location-managemanet/pincodes/update",
          {
            id: editId,
            code,
          }
        );
      } else {
        await axios.post(
          "/api/Admin/e-commerce/location-managemanet/pincodes/add",
          {
            postOfficeId,
            code,
          }
        );
      }

      setCode("");
      setEditId(null);
      fetchPincodes(postOfficeId);
    } catch (err) {
      alert(err.response?.data?.message || "Error");
    } finally {
      setLoading(false);
    }
  };

  /* ================= DELETE ================= */
  const handleDelete = async (id) => {
    if (!confirm("Delete this pincode?")) return;

    await axios.delete(
      "/api/Admin/e-commerce/location-managemanet/pincodes/delete",
      {
        data: { id },
      }
    );

    fetchPincodes(postOfficeId);
  };

  /* ================= EDIT ================= */
  const handleEdit = (pincode) => {
    setEditId(pincode.id);
    setCode(pincode.code);
  };

  return (
    <div className="p-6 space-y-6">
      {/* ===== HEADER ===== */}
      <h1 className="text-xl font-semibold">Pincodes</h1>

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

        {/* Post Office */}
        <select
          className="border p-2 rounded"
          value={postOfficeId}
          onChange={(e) => setPostOfficeId(e.target.value)}
          disabled={!districtId}
        >
          <option value="">Select Post Office</option>
          {postOffices.map((po) => (
            <option key={po.id} value={po.id}>
              {po.name}
            </option>
          ))}
        </select>

        {/* Pincode */}
        <input
          type="text"
          placeholder="Pincode"
          className="border p-2 rounded w-32"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          disabled={!postOfficeId}
        />

        {/* Button */}
        <button
          onClick={handleSubmit}
          disabled={loading || !postOfficeId}
          className="bg-black text-white px-4 rounded"
        >
          {editId ? "Update" : "Add"}
        </button>
      </div>

      {/* ===== TABLE ===== */}
      <table className="w-full border">
        <thead className="bg-gray-100">
          <tr>
            <th className="border p-2 text-left">Pincode</th>
            <th className="border p-2">Status</th>
            <th className="border p-2">Actions</th>
          </tr>
        </thead>
        <tbody>
          {pincodes.map((p) => (
            <tr key={p.id}>
              <td className="border p-2">{p.code}</td>
              <td className="border p-2 text-center">
                {p.isActive ? "Active" : "Inactive"}
              </td>
              <td className="border p-2 flex gap-2 justify-center">
                <button
                  className="text-blue-600"
                  onClick={() => handleEdit(p)}
                >
                  Edit
                </button>
                <button
                  className="text-red-600"
                  onClick={() => handleDelete(p.id)}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}

          {pincodes.length === 0 && postOfficeId && (
            <tr>
              <td colSpan="3" className="text-center p-4">
                No pincodes found
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default PincodesPage;
