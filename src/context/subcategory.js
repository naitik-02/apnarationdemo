"use client";
import React, { createContext, useContext, useState, useEffect } from "react";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const SubcategoryContext = createContext();

export const useSubcategoryContext = () => useContext(SubcategoryContext);

export const SubcategoryProvider = ({ children }) => {
  const [subcategories, setSubcategories] = useState([]);
  const [btnLoading, setBtnLoading] = useState(false);
  const [loading, setLoading] = useState(false);

  const fetchSubcategories = async () => {
    setLoading(true);
    const { data } = await axios.get("/api/User/subcategory/");
    setSubcategories(data?.subcategories || []);
    setLoading(false);
  };

  const createSubcategory = async (subcategoryData) => {
    try {
      setBtnLoading(true);
      const { data } = await axios.post(
        "/api/Admin/subcategory/add/",
        subcategoryData,
        { withCredentials: true },
      );
      toast.success(data?.message);
      fetchSubcategories();
      setBtnLoading(false);
    } catch (error) {
      toast.error(error.response?.data?.error || "Subcategory creation failed");
      setBtnLoading(false);
    }
  };

  const deleteSubcategory = async (id) => {
    try {
      setBtnLoading(true);
      const { data } = await axios.delete(`/api/Admin/subcategory/delete/`, {
        data: { id },
        withCredentials: true,
      });
      toast.success(data?.message);
      fetchSubcategories();

      setBtnLoading(false);
    } catch (error) {
      toast.error(
        error.response?.data?.error || "Failed to delete subcategory",
      );
      setBtnLoading(false);
    }
  };

  const UpdateSubcategory = async (id, formData) => {
    try {
      setBtnLoading(true);

      const { data } = await axios.patch(
        `/api/Admin/subcategory/update/${id}`,
        formData,
        { withCredentials: true },
      );

      toast.success(data?.message || "Subcategory updated successfully");

      fetchSubcategories();
      setBtnLoading(false);
    } catch (error) {
      toast.error(
        error?.response?.data?.message || "Failed to update subcategory",
      );
      setBtnLoading(false);
    }
  };

  // useEffect(() => {
  
  //     fetchSubcategories();
 
  // }, []);

  return (
    <SubcategoryContext.Provider
      value={{
        subcategories,
        fetchSubcategories,
        createSubcategory,
        deleteSubcategory,
        UpdateSubcategory,
        btnLoading,
        loading,
      }}
    >
      {children}
    </SubcategoryContext.Provider>
  );
};
