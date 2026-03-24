"use client";

import { useEffect, useState } from "react";
import axios from "axios";

const CountriesPage = () => {
  const [countries, setCountries] = useState([]);
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchCountries = async () => {
    const res = await axios.get(
      "/api/Admin/e-commerce/location-managemanet/countries"
    );
    setCountries(res.data);
  };

  useEffect(() => {
    fetchCountries();
  }, []);

  const handleSubmit = async () => {
    if (!name) return alert("Country name is required");

    setLoading(true);

    try {
      if (editId) {
        await axios.patch(
          "/api/Admin/e-commerce/location-managemanet/countries/update",
          {
            id: editId,
            name,
            code,
          }
        );
      } else {
        await axios.post(
          "/api/Admin/e-commerce/location-managemanet/countries/add",
          {
            name,
            code,
          }
        );
      }

      setName("");
      setCode("");
      setEditId(null);
      fetchCountries();
    } catch (err) {
      alert(err.response?.data?.message || "Error");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this country?")) return;

    await axios.delete(
      "/api/Admin/e-commerce/location-managemanet/countries/delete",
      {
        data: { id },
      }
    );

    fetchCountries();
  };

  const handleEdit = (country) => {
    setEditId(country.id);
    setName(country.name);
    setCode(country.code || "");
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-xl font-semibold">Countries</h1>
      </div>

      <div className="flex gap-4 items-center">
        <input
          type="text"
          placeholder="Country name"
          className="border p-2 rounded w-60"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <input
          type="text"
          placeholder="Country code (IN)"
          className="border p-2 rounded w-40"
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
        />

        <button
          onClick={handleSubmit}
          disabled={loading}
          className="bg-black text-white px-4 py-2 rounded"
        >
          {editId ? "Update" : "Add"}
        </button>
      </div>

      {/* ===== TABLE ===== */}
      <table className="w-full border">
        <thead className="bg-gray-100">
          <tr>
            <th className="border p-2 text-left">Country</th>
            <th className="border p-2">Code</th>
            <th className="border p-2">Status</th>
            <th className="border p-2">Actions</th>
          </tr>
        </thead>
        <tbody>
          {countries.map((c) => (
            <tr key={c.id}>
              <td className="border p-2">{c.name}</td>
              <td className="border p-2 text-center">{c.code || "-"}</td>
              <td className="border p-2 text-center">
                {c.isActive ? "Active" : "Inactive"}
              </td>
              <td className="border p-2 flex gap-3 justify-center">
                <button className="text-blue-600" onClick={() => handleEdit(c)}>
                  Edit
                </button>
                <button
                  className="text-red-600"
                  onClick={() => handleDelete(c.id)}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}

          {countries.length === 0 && (
            <tr>
              <td colSpan="4" className="text-center p-4">
                No countries found
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default CountriesPage;
