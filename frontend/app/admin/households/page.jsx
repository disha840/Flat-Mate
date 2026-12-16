
"use client";

import { useCallback, useEffect, useState } from "react";
import api from "@/axios/api";

export default function HouseholdsPage() {
  const [households, setHouseholds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  const [selectedHouse, setSelectedHouse] = useState(null);

  const [showDetails, setShowDetails] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [showDelete, setShowDelete] = useState(false);

  const [viewLoading, setViewLoading] = useState(false);
  const [updateLoading, setUpdateLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const [formError, setFormError] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    address: "",
    currency: "INR",
    status: "active",
    archivedReason: "",
    settings: {
      allowMemberExpenseDelete: true,
      settlementConfirmationRequired: true,
    },
  });

  // FETCH HOUSEHOLDS
  const fetchHouseholds = useCallback(async (query = "") => {
    try {
      setLoading(true);
      setError("");

      let res;

      if (query) {
        res = await api.get("/households/search-house", {
          params: { q: query },
        });
      } else {
        res = await api.get("/households/get-all-house");
      }

      setHouseholds(res.data.households || []);
    } catch (error) {
      console.error("Fetch Households Error:", error);

      setError(
        error.response?.data?.message ||
          "Failed to fetch households"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // INITIAL FETCH + SEARCH
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchHouseholds(search.trim());
    }, search.trim() ? 400 : 0);

    return () => clearTimeout(timer);
  }, [search, fetchHouseholds]);

  // VIEW HOUSEHOLD
  const handleViewHouse = async (id) => {
    try {
      setViewLoading(true);

      const res = await api.get(`/households/getbyid/${id}`);

      setSelectedHouse(res.data.household);
      setShowDetails(true);
    } catch (error) {
      alert(
        error.response?.data?.message ||
          "Unable to fetch household details"
      );
    } finally {
      setViewLoading(false);
    }
  };

  // OPEN EDIT MODAL
  const handleEditHouse = (house) => {
    setSelectedHouse(house);
    setFormError("");

    setFormData({
      name: house.name || "",
      address: house.address || "",
      currency: house.currency || "INR",
      status: house.status || "active",
      archivedReason: house.archivedReason || "",
      settings: {
        allowMemberExpenseDelete:
          house.settings?.allowMemberExpenseDelete ?? true,
        settlementConfirmationRequired:
          house.settings?.settlementConfirmationRequired ?? true,
      },
    });

    setShowDetails(false);
    setShowEdit(true);
  };

  // UPDATE FORM DATA
  const handleFormChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // UPDATE SETTINGS
  const handleSettingChange = (e) => {
    const { name, checked } = e.target;

    setFormData((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        [name]: checked,
      },
    }));
  };

  // UPDATE HOUSEHOLD
  const handleUpdateHouse = async (e) => {
    e.preventDefault();

    if (!selectedHouse) return;

    try {
      setUpdateLoading(true);
      setFormError("");

      const payload = {
        ...formData,
        name: formData.name.trim(),
        address: formData.address.trim(),
      };

      const res = await api.put(
        `/households/updatehouse/${selectedHouse._id}`,
        payload
      );

      const updatedHouse = res.data.household;

      setHouseholds((prev) =>
        prev.map((house) =>
          house._id === selectedHouse._id
            ? updatedHouse || { ...house, ...payload }
            : house
        )
      );

      setShowEdit(false);
      setSelectedHouse(null);

      alert(res.data.message || "Household updated successfully");

      // Refresh current search results
      fetchHouseholds(search.trim());
    } catch (error) {
      console.error("Update Household Error:", error);

      setFormError(
        error.response?.data?.message ||
          "Failed to update household"
      );
    } finally {
      setUpdateLoading(false);
    }
  };

  // DELETE HOUSEHOLD
  const handleDeleteHouse = async () => {
    if (!selectedHouse || deleteLoading) return;

    try {
      setDeleteLoading(true);

      const res = await api.delete(
        `/households/deletehouse/${selectedHouse._id}`
      );

      setHouseholds((prev) =>
        prev.filter((house) => house._id !== selectedHouse._id)
      );

      setShowDelete(false);
      setSelectedHouse(null);

      alert(res.data.message || "Household deleted successfully");
    } catch (error) {
      console.error("Delete Household Error:", error);

      alert(
        error.response?.data?.message ||
          "Failed to delete household"
      );
    } finally {
      setDeleteLoading(false);
    }
  };

  // CLOSE MODALS
  const closeModals = () => {
    if (updateLoading || deleteLoading) return;

    setShowDetails(false);
    setShowEdit(false);
    setShowDelete(false);

    setSelectedHouse(null);
    setFormError("");
  };

  // FORMAT DATE
  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="min-h-screen bg-[#F6F8F6] p-4 md:p-8">

      {/* HEADER */}
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-[#176B50]">
            HOUSEHOLDS MANAGEMENT
          </p>

          <h1 className="mt-2 text-3xl font-bold text-[#1F2937]">
            Households Management
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Manage and monitor all registered households.
          </p>
        </div>

        <button
          onClick={() => fetchHouseholds(search.trim())}
          disabled={loading}
          className="rounded-xl bg-[#176B50] px-5 py-3 font-medium text-white transition hover:bg-[#12563F] disabled:opacity-50"
        >
          {loading ? "Refreshing..." : "↻ Refresh Households"}
        </button>
      </div>

      {/* STAT CARDS */}
      <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-3">

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Total Households</p>
          <h2 className="mt-2 text-3xl font-bold text-[#176B50]">
            {households.length}
          </h2>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Active Households</p>
          <h2 className="mt-2 text-3xl font-bold text-green-600">
            {
              households.filter(
                (house) => house.status === "active"
              ).length
            }
          </h2>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Archived Households</p>
          <h2 className="mt-2 text-3xl font-bold text-red-500">
            {
              households.filter(
                (house) => house.status === "archived"
              ).length
            }
          </h2>
        </div>

      </div>

      {/* SEARCH */}
      <div className="mb-5 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
        <input
          type="text"
          placeholder="Search by household name, address or house code..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none transition focus:border-[#176B50] focus:ring-2 focus:ring-[#176B50]/10"
        />
      </div>

      {/* HOUSEHOLDS TABLE */}
      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">

        <div className="flex items-center justify-between border-b border-gray-100 p-5">
          <h2 className="text-lg font-bold text-gray-800">
            All Registered Households
          </h2>

          <span className="rounded-full bg-[#DDF2E7] px-3 py-1 text-sm font-semibold text-[#176B50]">
            {households.length} Households
          </span>
        </div>

        {loading ? (
          <div className="p-12 text-center text-gray-500">
            Loading households...
          </div>
        ) : error ? (
          <div className="p-12 text-center">
            <p className="text-red-500">{error}</p>

            <button
              onClick={() => fetchHouseholds(search.trim())}
              className="mt-4 rounded-lg bg-[#176B50] px-4 py-2 text-white"
            >
              Try Again
            </button>
          </div>
        ) : households.length === 0 ? (
          <div className="p-12 text-center text-gray-500">
            No households found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px] text-left">

              <thead className="bg-gray-50 text-sm text-gray-500">
                <tr>
                  <th className="px-5 py-4">Household</th>
                  <th className="px-5 py-4">Owner</th>
                  <th className="px-5 py-4">House Code</th>
                  <th className="px-5 py-4">Currency</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Created</th>
                  <th className="px-5 py-4">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {households.map((house) => (
                  <tr
                    key={house._id}
                    className="transition hover:bg-gray-50"
                  >
                    <td className="px-5 py-4">
                      <p className="font-semibold text-gray-800">
                        {house.name}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        {house.address || "No address"}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <p className="font-medium text-gray-700">
                        {house.owner?.name || "Unknown"}
                      </p>
                      <p className="text-xs text-gray-500">
                        {house.owner?.email || ""}
                      </p>
                    </td>

                    <td className="px-5 py-4 font-mono text-xs text-gray-600">
                      {house.houseCode || "N/A"}
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-600">
                      {house.currency || "INR"}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          house.status === "active"
                            ? "bg-green-50 text-green-700"
                            : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {house.status || "N/A"}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-600">
                      {formatDate(house.createdAt)}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">

                        <button
                          onClick={() => handleViewHouse(house._id)}
                          disabled={viewLoading}
                          className="rounded-lg bg-blue-50 px-3 py-2 text-sm text-blue-700 hover:bg-blue-100 disabled:opacity-50"
                        >
                          View
                        </button>

                        <button
                          onClick={() => handleEditHouse(house)}
                          className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-700 hover:bg-amber-100"
                        >
                          Edit
                        </button>

                        <button
                          onClick={() => {
                            setSelectedHouse(house);
                            setShowDelete(true);
                          }}
                          disabled={deleteLoading}
                          className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600 hover:bg-red-100 disabled:opacity-50"
                        >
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

      {/* VIEW HOUSEHOLD MODAL */}
      {showDetails && selectedHouse && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">

            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-800">
                Household Information
              </h2>

              <button
                onClick={closeModals}
                className="text-2xl text-gray-400"
              >
                ×
              </button>
            </div>

            <div className="space-y-4">
              {[
                ["Household Name", selectedHouse.name],
                ["Address", selectedHouse.address],
                ["House Code", selectedHouse.houseCode],
                ["Currency", selectedHouse.currency],
                ["Status", selectedHouse.status],
                ["Owner", selectedHouse.owner?.name],
                ["Owner Email", selectedHouse.owner?.email],
                ["Created On", formatDate(selectedHouse.createdAt)],
                ["Archived Reason", selectedHouse.archivedReason],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="flex justify-between gap-4 border-b border-gray-100 pb-3"
                >
                  <span className="text-sm text-gray-500">
                    {label}
                  </span>

                  <span className="break-all text-right text-sm font-medium text-gray-800">
                    {value || "N/A"}
                  </span>
                </div>
              ))}

              <div className="border-b border-gray-100 pb-3">
                <h3 className="mb-3 font-semibold text-gray-800">
                  Household Settings
                </h3>

                <p className="mb-2 text-sm text-gray-600">
                  Allow Member Expense Delete:{" "}
                  {selectedHouse.settings?.allowMemberExpenseDelete
                    ? "Yes"
                    : "No"}
                </p>

                <p className="text-sm text-gray-600">
                  Settlement Confirmation Required:{" "}
                  {selectedHouse.settings?.settlementConfirmationRequired
                    ? "Yes"
                    : "No"}
                </p>
              </div>
            </div>

            <button
              onClick={() => handleEditHouse(selectedHouse)}
              className="mt-6 w-full rounded-xl bg-[#176B50] py-3 font-semibold text-white hover:bg-[#12563F]"
            >
              Edit Household
            </button>

          </div>
        </div>
      )}

      {/* EDIT HOUSEHOLD MODAL */}
      {showEdit && selectedHouse && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">

            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-800">
                Edit Household
              </h2>

              <button
                onClick={closeModals}
                className="text-2xl text-gray-400"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleUpdateHouse} className="space-y-4">

              {[
                { label: "Household Name", name: "name" },
                { label: "Address", name: "address" },
                { label: "Currency", name: "currency" },
              ].map((field) => (
                <div key={field.name}>
                  <label className="mb-1 block text-sm font-medium text-gray-600">
                    {field.label}
                  </label>

                  <input
                    type="text"
                    name={field.name}
                    value={formData[field.name]}
                    onChange={handleFormChange}
                    required={field.name === "name"}
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-[#176B50]"
                  />
                </div>
              ))}

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-600">
                  Status
                </label>

                <select
                  name="status"
                  value={formData.status}
                  onChange={(e) => {
                    const value = e.target.value;

                    setFormData((prev) => ({
                      ...prev,
                      status: value,
                      archivedReason:
                        value === "active" ? "" : prev.archivedReason,
                    }));
                  }}
                  className="w-full rounded-xl border border-gray-200 px-4 py-3"
                >
                  <option value="active">Active</option>
                  <option value="archived">Archived</option>
                </select>
              </div>

              {formData.status === "archived" && (
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-600">
                    Archived Reason
                  </label>

                  <textarea
                    name="archivedReason"
                    value={formData.archivedReason}
                    onChange={handleFormChange}
                    rows={3}
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-[#176B50]"
                    placeholder="Enter archive reason"
                  />
                </div>
              )}

              <div className="border-t pt-4">
                <h3 className="mb-3 font-semibold text-gray-800">
                  Household Settings
                </h3>

                <label className="mb-3 flex items-center gap-3 text-sm text-gray-600">
                  <input
                    type="checkbox"
                    name="allowMemberExpenseDelete"
                    checked={
                      formData.settings.allowMemberExpenseDelete
                    }
                    onChange={handleSettingChange}
                    className="accent-[#176B50]"
                  />

                  Allow members to delete expenses
                </label>

                <label className="flex items-center gap-3 text-sm text-gray-600">
                  <input
                    type="checkbox"
                    name="settlementConfirmationRequired"
                    checked={
                      formData.settings.settlementConfirmationRequired
                    }
                    onChange={handleSettingChange}
                    className="accent-[#176B50]"
                  />

                  Require settlement confirmation
                </label>
              </div>

              {formError && (
                <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                  {formError}
                </p>
              )}

              <div className="flex gap-3 pt-3">
                <button
                  type="button"
                  onClick={closeModals}
                  disabled={updateLoading}
                  className="w-1/2 rounded-xl border border-gray-200 py-3 font-semibold text-gray-600"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={updateLoading}
                  className="w-1/2 rounded-xl bg-[#176B50] py-3 font-semibold text-white hover:bg-[#12563F] disabled:opacity-50"
                >
                  {updateLoading ? "Saving..." : "Save Changes"}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {showDelete && selectedHouse && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">

            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-2xl text-red-600">
              !
            </div>

            <h2 className="text-xl font-bold text-gray-800">
              Delete Household?
            </h2>

            <p className="mt-3 text-sm leading-6 text-gray-500">
              Are you sure you want to permanently delete{" "}
              <strong className="text-gray-800">
                {selectedHouse.name}
              </strong>
              ? This action cannot be undone.
            </p>

            <div className="mt-6 flex gap-3">
              <button
                onClick={closeModals}
                disabled={deleteLoading}
                className="w-1/2 rounded-xl border border-gray-200 py-3 font-semibold text-gray-600"
              >
                Cancel
              </button>

              <button
                onClick={handleDeleteHouse}
                disabled={deleteLoading}
                className="w-1/2 rounded-xl bg-red-600 py-3 font-semibold text-white hover:bg-red-700 disabled:opacity-50"
              >
                {deleteLoading ? "Deleting..." : "Delete Household"}
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
