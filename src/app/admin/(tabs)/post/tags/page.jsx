"use client";

import React, { useState } from "react";
import { Edit2, Trash2, Plus, X, Loader } from "lucide-react";
import { usePostTagContext } from "@/context/posttags";

const PostTagManagement = () => {
  const {
    postTags,
    createPostTag,
    updatePostTag,
    deletePostTag,
    loading,
    btnLoading,
  } = usePostTagContext();

  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    description: "",
  });

  const [editingTag, setEditingTag] = useState(null);
  const [isFormVisible, setIsFormVisible] = useState(false);

  const generateSlug = (name) => {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => {
      const updated = { ...prev, [name]: value };

      if (name === "name") {
        updated.slug = generateSlug(value);
      }

      return updated;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      alert("Name is required");
      return;
    }

    try {
      if (editingTag) {
        await updatePostTag(editingTag._id, formData);
      } else {
        await createPostTag(formData);
      }

      // Reset form
      setFormData({ name: "", slug: "", description: "" });
      setEditingTag(null);
      setIsFormVisible(false);
    } catch (error) {
      console.error("Error saving tag:", error);
    }
  };

  const handleEdit = (tag) => {
    setEditingTag(tag);
    setFormData({
      name: tag.name,
      slug: tag.slug,
      description: tag.description,
    });
    setIsFormVisible(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this tag?")) {
      await deletePostTag(id);
    }
  };

  const resetForm = () => {
    setFormData({ name: "", slug: "", description: "" });
    setEditingTag(null);
    setIsFormVisible(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Post Tag Management
          </h1>
          <p className="text-gray-600">Manage your blog post tags</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Form Section */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold text-gray-900">
                  {editingTag ? "Edit Tag" : "Add New Tag"}
                </h2>
                {!isFormVisible && !editingTag && (
                  <button
                    onClick={() => setIsFormVisible(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                    Add Tag
                  </button>
                )}
                {(isFormVisible || editingTag) && (
                  <button
                    onClick={resetForm}
                    className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 transition-colors"
                  >
                    <X className="w-4 h-4" />
                    Cancel
                  </button>
                )}
              </div>
            </div>

            {(isFormVisible || editingTag) && (
              <div className="p-6">
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div>
                    <label
                      htmlFor="name"
                      className="block text-sm font-medium text-gray-700 mb-2"
                    >
                      Tag Name *
                    </label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Enter tag name"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="slug"
                      className="block text-sm font-medium text-gray-700 mb-2"
                    >
                      Slug *
                    </label>
                    <input
                      type="text"
                      id="slug"
                      name="slug"
                      value={formData.slug}
                      onChange={handleInputChange}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="tag-slug"
                    />
                    <p className="mt-1 text-xs text-gray-500">
                      URL-friendly version of the name. Auto-generated from
                      name.
                    </p>
                  </div>

                  <div>
                    <label
                      htmlFor="description"
                      className="block text-sm font-medium text-gray-700 mb-2"
                    >
                      Description
                    </label>
                    <textarea
                      id="description"
                      name="description"
                      value={formData.description}
                      onChange={handleInputChange}
                      rows={4}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Enter tag description"
                    />
                  </div>

                  <div className="flex gap-3">
                    <button
                      type="submit"
                      disabled={btnLoading}
                      className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      {btnLoading && (
                        <Loader className="w-4 h-4 animate-spin" />
                      )}
                      {editingTag ? "Update Tag" : "Create Tag"}
                    </button>
                    <button
                      type="button"
                      onClick={resetForm}
                      className="px-6 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}

            {!isFormVisible && !editingTag && (
              <div className="p-6 text-center text-gray-500">
                <Plus className="w-12 h-12 mx-auto mb-3 text-gray-400" />
                <p>Click "Add Tag" to create a new post tag</p>
              </div>
            )}
          </div>

          {/* Tags Table Section */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">
                All Post Tags
              </h2>
            </div>

            <div className="p-6">
              {loading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader className="w-6 h-6 animate-spin text-blue-600" />
                  <span className="ml-2 text-gray-600">Loading tags...</span>
                </div>
              ) : postTags.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <p>No tags found. Create your first tag!</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-200">
                        <th className="text-left py-3 px-2 font-semibold text-gray-700">
                          Name
                        </th>
                        <th className="text-left py-3 px-2 font-semibold text-gray-700">
                          Slug
                        </th>
                        <th className="text-left py-3 px-2 font-semibold text-gray-700">
                          Description
                        </th>
                        <th className="text-left py-3 px-2 font-semibold text-gray-700">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {postTags.map((tag) => (
                        <tr
                          key={tag._id}
                          className="border-b border-gray-100 hover:bg-gray-50"
                        >
                          <td className="py-4 px-2">
                            <span className="font-medium text-gray-900">
                              {tag.name}
                            </span>
                          </td>
                          <td className="py-4 px-2">
                            <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-sm font-mono">
                              {tag.slug}
                            </span>
                          </td>
                          <td className="py-4 px-2">
                            <span className="text-gray-600 text-sm">
                              {tag.description || "No description"}
                            </span>
                          </td>
                          <td className="py-4 px-2">
                            <div className="flex gap-2">
                              <button
                                onClick={() => handleEdit(tag)}
                                disabled={btnLoading}
                                className="flex items-center gap-1 px-3 py-1 text-blue-600 hover:bg-blue-50 rounded transition-colors disabled:opacity-50"
                              >
                                <Edit2 className="w-4 h-4" />
                                Edit
                              </button>
                              <button
                                onClick={() => handleDelete(tag._id)}
                                disabled={btnLoading}
                                className="flex items-center gap-1 px-3 py-1 text-red-600 hover:bg-red-50 rounded transition-colors disabled:opacity-50"
                              >
                                <Trash2 className="w-4 h-4" />
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PostTagManagement;
