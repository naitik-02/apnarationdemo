"use client";
import AddAddress from "@/components/(user)/AddAddress";
import Loading from "@/components/loading";
import { useAddressContext } from "@/context/address";
import { Edit, Plus, Trash2, User, Phone, MapPin } from "lucide-react";
import React, { useEffect, useState } from "react";

const AddressesPage = () => {
  const {
    addresses,
    setDefaultAddress,
    addAddress,
    updateAddress,
    setAddresses,
    deleteAddress,
    fetchAddresses,
    loading,
  } = useAddressContext();

  const [showAddressModal, setShowAddressModal] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);

  useEffect(() => {
    const cached = localStorage.getItem("user_myAddresses");
    if (cached) {
      setAddresses(JSON.parse(cached));
    } else {
      fetchAddresses();
    }
  }, []);

  const [formData, setFormData] = useState({
    type: "Home",
    name: "",
    phone: "",
    floor: "",
    flat: "",
    addressLine: "",
    landmark: "",
    location: { type: "Point", coordinates: [0, 0] },
    isDefault: false,
  });

  const handleDeleteAddress = (id) => deleteAddress(id);

  const handleEditAddress = (address) => {
    setEditingAddress(address);
    setFormData(address);
    setShowAddressModal(true);
  };

  const handleAddNewAddress = () => {
    setEditingAddress(null);
    setFormData({
      type: "Home",
      name: "",
      phone: "",
      floor: "",
      flat: "",
      addressLine: "",
      landmark: "",
      location: { type: "Point", coordinates: [0, 0] },
      isDefault: false,
    });
    setShowAddressModal(true);
  };

  if (loading) return <Loading />;

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <div>
          <p className="text-sm text-gray-500">
            {addresses.length} saved {addresses.length === 1 ? "address" : "addresses"}
          </p>
        </div>
        <button
          onClick={handleAddNewAddress}
          className="flex items-center gap-1.5 bg-green-600 hover:bg-green-700 active:bg-green-800 text-white text-sm font-medium px-4 py-2 rounded-sm transition-colors"
        >
          <Plus size={15} />
          Add New
        </button>
      </div>

      {/* Empty State */}
      {addresses.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="w-12 h-12 rounded-sm bg-gray-100 flex items-center justify-center mb-3">
            <MapPin size={22} className="text-gray-400" />
          </div>
          <p className="text-sm font-medium text-gray-700 mb-1">No addresses yet</p>
          <p className="text-xs text-gray-400">Add a delivery address to get started.</p>
        </div>
      )}

      {/* Address Cards */}
      <div className="space-y-3">
        {addresses.map((address) => (
          <div
            key={address.id}
            className={`bg-white border rounded-sm p-4 transition-shadow hover:shadow-sm ${
              address.isDefault ? "border-green-300" : "border-gray-200"
            }`}
          >
            {/* Top Row: Type badge + actions */}
            <div className="flex items-start justify-between gap-3">
              {/* Badges */}
              <div className="flex items-center gap-2 flex-wrap">
                <span className="bg-gray-100 text-gray-700 text-xs font-medium px-2.5 py-1 rounded-sm">
                  {address.type}
                </span>
                {address.isDefault && (
                  <span className="bg-green-100 text-green-700 text-xs font-medium px-2.5 py-1 rounded-sm">
                    Default
                  </span>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-1 shrink-0">
                {!address.isDefault && (
                  <button
                    onClick={() => setDefaultAddress(address.id)}
                    className="text-xs text-green-700 border border-green-300 hover:bg-green-50 active:bg-green-100 px-2.5 py-1 rounded-sm transition-colors"
                  >
                    Set Default
                  </button>
                )}
                <button
                  onClick={() => handleEditAddress(address)}
                  className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-sm transition-colors"
                  title="Edit"
                >
                  <Edit size={15} />
                </button>
                <button
                  onClick={() => handleDeleteAddress(address.id)}
                  className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-sm transition-colors"
                  title="Delete"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>

            {/* Address Details */}
            <div className="mt-3 space-y-1">
              <p className="text-sm font-medium text-gray-800 leading-snug">
                {address.addressLine}
                {address.flat && `, Flat ${address.flat}`}
                {address.floor && `, Floor ${address.floor}`}
              </p>
              {address.landmark && (
                <p className="text-xs text-gray-500">{address.landmark}</p>
              )}
            </div>

            {/* Contact Info */}
            <div className="mt-3 pt-3 border-t border-gray-100 flex flex-wrap gap-x-4 gap-y-1">
              <span className="flex items-center gap-1.5 text-xs text-gray-500">
                <User size={12} className="text-gray-400" />
                {address.name}
              </span>
              <span className="flex items-center gap-1.5 text-xs text-gray-500">
                <Phone size={12} className="text-gray-400" />
                {address.phone}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {showAddressModal && (
        <AddAddress
          addAddress={addAddress}
          updateAddress={updateAddress}
          editingAddress={editingAddress}
          addresses={addresses}
          setShowAddressModal={setShowAddressModal}
        />
      )}
    </div>
  );
};

export default AddressesPage;