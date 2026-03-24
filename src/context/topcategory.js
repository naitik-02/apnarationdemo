"use client";
import React, { createContext, useContext, useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";

const TopCategoriesContext = createContext();
export const useTopCategoriesContext = () => useContext(TopCategoriesContext);

export const TopCategoriesProvider = ({ children }) => {
  const [topCategories, setTopCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [btnLoading, setBtnLoading] = useState(false);
 
  const [topCategoriesLoading, setTopCategoriesLoading] = useState([]
  );

  const fetchTopCategories = async (force = false) => {
   
    try {
      setLoading(true);
      setTopCategoriesLoading(true);
     
      const { data } = await axios.get("/api/Admin/cms/top-categories/fetch");
      const categoriesData = data?.data || [];
     
      setTopCategories(categoriesData);
     
    } catch (error) {
      console.error("Fetch top categories failed:", error.message);
      if (force) {
        toast.error("Failed to fetch top categories");
      }
    } finally {
      setLoading(false);
      setTopCategoriesLoading(false);
    }
  };

  const addTopCategories = async (categoryIds) => {
    try {
      setBtnLoading(true);
      const { data } = await axios.post(
        "/api/Admin/cms/top-categories/add",
        { categoryIds },
        { withCredentials: true }
      );
     
      toast.success(data?.message || "Categories added successfully");
     
      await fetchTopCategories(true);
     
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to add categories");
    } finally {
      setBtnLoading(false);
    }
  };

  const updateTopCategories = async (categoryIds) => {
    try {
      setBtnLoading(true);
      const { data } = await axios.put(
        "/api/Admin/cms/top-categories/update",
        { categoryIds },
        { withCredentials: true }
      );
     
      toast.success(data?.message || "Top categories updated successfully");
     
      if (data?.data?.categories) {
        setTopCategories(data.data.categories);
      } else {
        await fetchTopCategories(true);
      }
     
    } catch (error) {
      toast.error(error.response?.data?.message || "Update failed");
    } finally {
      setBtnLoading(false);
    }
  };

  const removeTopCategory = async (categoryId) => {
    try {
      setBtnLoading(true);
      const { data } = await axios.delete(
        `/api/Admin/cms/top-categories/delete/${categoryId}`,
        { withCredentials: true }
      );
     
      toast.success(data?.message || "Category removed successfully");
     
      const updatedCategories = topCategories.filter(cat => cat._id !== categoryId);
      setTopCategories(updatedCategories);
     
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to remove category");
    } finally {
      setBtnLoading(false);
    }
  };

 




  return (
    <TopCategoriesContext.Provider
      value={{
        topCategories,
        fetchTopCategories,
        addTopCategories,
        updateTopCategories,
        removeTopCategory,
        loading,
        btnLoading,
        topCategoriesLoading,
      }}
    >
      {children}
    </TopCategoriesContext.Provider>
  );
};