"use client";

import React, { useState, useEffect } from "react";
import { Edit, Save, X, MapPin, Navigation } from "lucide-react";
import axios from "axios";

const Location = ({
  formData,
  editMode,
  setEditMode,
  seller,
  handleInputChange,
  handleEdit,
  handleSave,
  handleCancel,
  btnLoading,
}) => {
  const [locationLoading, setLocationLoading] = useState(false);

  const [states, setStates] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [postOffices, setPostOffices] = useState([]);
  const [pincodes, setPincodes] = useState([]);

  const fetchStates = async () => {
    try {
      const res = await axios.get(
        "/api/Admin/e-commerce/location-managemanet/states"
      );
      setStates(res.data);
    } catch (err) {
      console.error("Error fetching states:", err);
    }
  };

  const fetchDistricts = async (stateId) => {
    if (!stateId) return;
    try {
      const res = await axios.get(
        `/api/Admin/e-commerce/location-managemanet/districts/fetch?stateId=${stateId}`
      );
      setDistricts(res.data);
    } catch (err) {
      console.error("Error fetching districts:", err);
    }
  };

  const fetchPostOffices = async (districtId) => {
    if (!districtId) return;
    try {
      const res = await axios.get(
        `/api/Admin/e-commerce/location-managemanet/postoffices/fetch?districtId=${districtId}`
      );
      setPostOffices(res.data);
    } catch (err) {
      console.error("Error fetching post offices:", err);
    }
  };

  const fetchPincodes = async (postOfficeId) => {
    if (!postOfficeId) return;
    try {
      const res = await axios.get(
        `/api/Admin/e-commerce/location-managemanet/pincodes/fetch?postOfficeId=${postOfficeId}`
      );
      setPincodes(res.data);
    } catch (err) {
      console.error("Error fetching pincodes:", err);
    }
  };

  useEffect(() => {
    if (editMode.location) {
      fetchStates();
    }
  }, [editMode.location]);

  const handleStateChange = (stateId, value) => {
    handleInputChange("stateId", stateId);
    handleInputChange("state", value);
    setDistricts([]);
    setPostOffices([]);
    setPincodes([]);
    if (stateId) {
      fetchDistricts(stateId);
    }
  };

  const handleDistrictChange = (districtId, value) => {
    handleInputChange("districtId", districtId);
    handleInputChange("district", value);
    setPostOffices([]);
    setPincodes([]);
    if (districtId) {
      fetchPostOffices(districtId);
    }
  };

  // Handle post office change
  const handlePostOfficeChange = (postOfficeId, value) => {
    handleInputChange("postOfficeId", postOfficeId);
    handleInputChange("postoffice", value);
    setPincodes([]);
    if (postOfficeId) {
      fetchPincodes(postOfficeId);
    }
  };

  const handlePincodeChange = (pincodeId, value) => {
    handleInputChange("pincodeId", pincodeId);
    handleInputChange("pincode", value);
  };

  const handleFetchLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by this browser.");
      return;
    }

    setLocationLoading(true);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;

        handleInputChange("latitude", latitude.toString());
        handleInputChange("longitude", longitude.toString());

        setLocationLoading(false);

        alert(
          `Location fetched successfully!\nLatitude: ${latitude}\nLongitude: ${longitude}`
        );
      },
      (error) => {
        setLocationLoading(false);
        let errorMessage = "Unable to fetch location. ";

        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage += "Location access denied by user.";
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage += "Location information is unavailable.";
            break;
          case error.TIMEOUT:
            errorMessage += "Location request timed out.";
            break;
          default:
            errorMessage += "An unknown error occurred.";
            break;
        }

        alert(errorMessage);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold text-gray-900">
          Location Details
        </h2>
        {!editMode.location ? (
          <button
            onClick={() => handleEdit("location")}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Edit className="w-4 h-4" />
            <span>Edit</span>
          </button>
        ) : (
          <div className="flex space-x-2">
            <button
              onClick={() => handleSave("location")}
              disabled={btnLoading}
              className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{btnLoading ? "Saving..." : "Save"}</span>
            </button>
            <button
              onClick={() => handleCancel("location")}
              className="flex items-center space-x-2 px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
            >
              <X className="w-4 h-4" />
              <span>Cancel</span>
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <MapPin className="w-4 h-4 inline mr-2" />
            Store Address
          </label>
          {editMode.location ? (
            <textarea
              value={formData.storeAddress}
              onChange={(e) =>
                handleInputChange("storeAddress", e.target.value)
              }
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Enter complete store address"
            />
          ) : (
            <p className="text-gray-900 py-2">
              {seller.storeAddress || "Not provided"}
            </p>
          )}
        </div>

        {/* State */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            State
          </label>
          {editMode.location ? (
            <select
              value={formData.stateId || ""}
              onChange={(e) =>
                handleStateChange(
                  e.target.value,
                  e.target.options[e.target.selectedIndex].text
                )
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Select State</option>
              {states.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          ) : (
            <p className="text-gray-900 py-2">
              {seller.state || "Not provided"}
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            District
          </label>
          {editMode.location ? (
            <select
              value={formData.districtId || ""}
              onChange={(e) =>
                handleDistrictChange(
                  e.target.value,
                  e.target.options[e.target.selectedIndex].text
                )
              }
              disabled={!formData.stateId}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100"
            >
              <option value="">Select District</option>
              {districts.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          ) : (
            <p className="text-gray-900 py-2">
              {seller.district || "Not provided"}
            </p>
          )}
        </div>

        {/* Post Office */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Post Office
          </label>
          {editMode.location ? (
            <select
              value={formData.postOfficeId || ""}
              onChange={(e) =>
                handlePostOfficeChange(
                  e.target.value,
                  e.target.options[e.target.selectedIndex].text
                )
              }
              disabled={!formData.districtId}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100"
            >
              <option value="">Select Post Office</option>
              {postOffices.map((po) => (
                <option key={po.id} value={po.id}>
                  {po.name}
                </option>
              ))}
            </select>
          ) : (
            <p className="text-gray-900 py-2">
              {seller.postoffice || "Not provided"}
            </p>
          )}
        </div>

        {/* Pincode */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Pincode
          </label>
          {editMode.location ? (
            <select
              value={formData.pincodeId || ""}
              onChange={(e) =>
                handlePincodeChange(
                  e.target.value,
                  e.target.options[e.target.selectedIndex].text
                )
              }
              disabled={!formData.postOfficeId}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100"
            >
              <option value="">Select Pincode</option>
              {pincodes.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.code}
                </option>
              ))}
            </select>
          ) : (
            <p className="text-gray-900 py-2">
              {seller.pincode || "Not provided"}
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Latitude
          </label>
          {editMode.location ? (
            <input
              type="text"
              value={formData.latitude}
              onChange={(e) => handleInputChange("latitude", e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Enter latitude"
              readOnly={locationLoading}
            />
          ) : (
            <p className="text-gray-900 py-2">
              {formData.latitude || "Not provided"}
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Longitude
          </label>
          {editMode.location ? (
            <input
              type="text"
              value={formData.longitude}
              onChange={(e) => handleInputChange("longitude", e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Enter longitude"
              readOnly={locationLoading}
            />
          ) : (
            <p className="text-gray-900 py-2">
              {formData.longitude || "Not provided"}
            </p>
          )}
        </div>

        {/* Fetch Location Button - Only show in edit mode */}
        {editMode.location && (
          <div className="md:col-span-2">
            <button
              onClick={handleFetchLocation}
              disabled={locationLoading}
              className="flex items-center space-x-2 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors disabled:opacity-50"
            >
              <Navigation className="w-4 h-4" />
              <span>
                {locationLoading
                  ? "Fetching Location..."
                  : "Fetch Current Location"}
              </span>
            </button>
            <p className="text-sm text-gray-500 mt-2">
              Click to automatically get your current GPS coordinates
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Location;
