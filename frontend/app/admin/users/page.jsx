

"use client";

import { useCallback, useEffect, useState } from "react";
import api from "@/axios/api";

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  const [selectedUser, setSelectedUser] = useState(null);

  const [showDetails, setShowDetails] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [showDelete, setShowDelete] = useState(false);

  const [viewLoading, setViewLoading] = useState(false);
  const [updateLoading, setUpdateLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const [formError, setFormError] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    upiId: "",
    platformRole: "user",
    accountStatus: "active",
    suspendedReason: "",
  });

  // FETCH ALL USERS
  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const res = await api.get("/admin-user/all-users");

      setUsers(res.data.users || []);
    } catch (error) {
      console.error("Fetch Users Error:", error);

      setError(
        error.response?.data?.message || "Failed to fetch users"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  // SEARCH USERS
  const filteredUsers = users.filter((user) => {
    const value = search.trim().toLowerCase();

    return (
      user.name?.toLowerCase().includes(value) ||
      user.email?.toLowerCase().includes(value) ||
      user.phone?.toLowerCase().includes(value)
    );
  });

  // VIEW USER
  const handleViewUser = async (id) => {
    try {
      setViewLoading(true);

      const res = await api.get(`/admin-user/user/${id}`);

      setSelectedUser(res.data.user);
      setShowDetails(true);
    } catch (error) {
      alert(
        error.response?.data?.message || "Unable to fetch user details"
      );
    } finally {
      setViewLoading(false);
    }
  };

  // OPEN EDIT MODAL
  const handleEditUser = (user) => {
    setSelectedUser(user);

    setFormError("");

    setFormData({
      name: user.name || "",
      email: user.email || "",
      phone: user.phone || "",
      upiId: user.upiId || "",
      platformRole: user.platformRole || "user",
      accountStatus: user.accountStatus || "active",
      suspendedReason: user.suspendedReason || "",
    });

    setShowEdit(true);
  };

  // UPDATE USER
  const handleUpdateUser = async (e) => {
    e.preventDefault();

    if (!selectedUser) return;

    try {
      setUpdateLoading(true);
      setFormError("");

      const payload = {
        ...formData,
        name: formData.name.trim(),
        email: formData.email.trim().toLowerCase(),
      };

      const res = await api.put(
        `/admin-user/user/${selectedUser._id}`,
        payload
      );

      setUsers((prev) =>
        prev.map((user) =>
          user._id === selectedUser._id
            ? res.data.user
            : user
        )
      );

      setShowEdit(false);
      setSelectedUser(null);

      alert("User updated successfully");
    } catch (error) {
      console.error("Update User Error:", error);

      setFormError(
        error.response?.data?.message || "Failed to update user"
      );
    } finally {
      setUpdateLoading(false);
    }
  };

  // DELETE USER
  const handleDeleteUser = async () => {
    if (!selectedUser || deleteLoading) return;

    try {
      setDeleteLoading(true);

      await api.delete(
        `/admin-user/user/${selectedUser._id}`
      );

      setUsers((prev) =>
        prev.filter((user) => user._id !== selectedUser._id)
      );

      setShowDelete(false);
      setSelectedUser(null);

      alert("User deleted successfully");
    } catch (error) {
      console.error("Delete User Error:", error);

      alert(
        error.response?.data?.message || "Failed to delete user"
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

    setSelectedUser(null);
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
            SUPER ADMIN / USERS
          </p>

          <h1 className="mt-2 text-3xl font-bold text-[#1F2937]">
            Users Management
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Manage all registered FlatMate users.
          </p>
        </div>

        <button
          onClick={fetchUsers}
          disabled={loading}
          className="rounded-xl bg-[#176B50] px-5 py-3 font-medium text-white transition hover:bg-[#12563F] disabled:opacity-50"
        >
          {loading ? "Refreshing..." : "↻ Refresh Users"}
        </button>
      </div>

      {/* STAT CARDS */}
      <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-3">

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Total Users</p>
          <h2 className="mt-2 text-3xl font-bold text-[#176B50]">
            {users.length}
          </h2>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Active Users</p>
          <h2 className="mt-2 text-3xl font-bold text-green-600">
            {users.filter((u) => u.accountStatus === "active").length}
          </h2>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Suspended Users</p>
          <h2 className="mt-2 text-3xl font-bold text-red-500">
            {users.filter((u) => u.accountStatus === "suspended").length}
          </h2>
        </div>

      </div>

      {/* SEARCH */}
      <div className="mb-5 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
        <input
          type="text"
          placeholder="Search by name, email or phone..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none transition focus:border-[#176B50] focus:ring-2 focus:ring-[#176B50]/10"
        />
      </div>

      {/* USERS TABLE */}
      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">

        <div className="flex items-center justify-between border-b border-gray-100 p-5">
          <h2 className="text-lg font-bold text-gray-800">
            All Registered Users
          </h2>

          <span className="rounded-full bg-[#DDF2E7] px-3 py-1 text-sm font-semibold text-[#176B50]">
            {filteredUsers.length} Users
          </span>
        </div>

        {loading ? (
          <div className="p-12 text-center text-gray-500">
            Loading users...
          </div>
        ) : error ? (
          <div className="p-12 text-center">
            <p className="text-red-500">{error}</p>

            <button
              onClick={fetchUsers}
              className="mt-4 rounded-lg bg-[#176B50] px-4 py-2 text-white"
            >
              Try Again
            </button>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="p-12 text-center text-gray-500">
            No users found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">

              <thead className="bg-gray-50 text-sm text-gray-500">
                <tr>
                  <th className="px-5 py-4">User</th>
                  <th className="px-5 py-4">Phone</th>
                  <th className="px-5 py-4">Role</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Household</th>
                  <th className="px-5 py-4">Joined</th>
                  <th className="px-5 py-4">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredUsers.map((user) => (
                  <tr key={user._id} className="transition hover:bg-gray-50">

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#DDF2E7] font-bold text-[#176B50]">
                          {user.avatar ? (
                            <img
                              src={user.avatar}
                              alt={user.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            user.name?.charAt(0)?.toUpperCase()
                          )}
                        </div>

                        <div>
                          <p className="font-semibold text-gray-800">
                            {user.name}
                          </p>

                          <p className="text-xs text-gray-500">
                            {user.email}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-600">
                      {user.phone || "N/A"}
                    </td>

                    <td className="px-5 py-4">
                      <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                        {user.platformRole}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          user.accountStatus === "active"
                            ? "bg-green-50 text-green-700"
                            : "bg-red-50 text-red-600"
                        }`}
                      >
                        {user.accountStatus}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-600">
                      {user.lastActiveHousehold?.name || "No household"}
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-600">
                      {formatDate(user.createdAt)}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">

                        <button
                          onClick={() => handleViewUser(user._id)}
                          disabled={viewLoading}
                          className="rounded-lg bg-blue-50 px-3 py-2 text-sm text-blue-700 hover:bg-blue-100 disabled:opacity-50"
                        >
                          View
                        </button>

                        <button
                          onClick={() => handleEditUser(user)}
                          className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-700 hover:bg-amber-100"
                        >
                          Edit
                        </button>

                        <button
                          onClick={() => {
                            setSelectedUser(user);
                            setShowDelete(true);
                          }}
                          disabled={user.platformRole === "superadmin"}
                          className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600 hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-40"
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

      {/* VIEW USER MODAL */}
      {showDetails && selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">

            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-800">
                User Information
              </h2>

              <button
                onClick={closeModals}
                className="text-2xl text-gray-400"
              >
                ×
              </button>
            </div>

            <div className="mb-6 flex flex-col items-center">
              <div className="h-20 w-20 overflow-hidden rounded-full bg-[#DDF2E7]">
                {selectedUser.avatar ? (
                  <img
                    src={selectedUser.avatar}
                    alt={selectedUser.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-3xl font-bold text-[#176B50]">
                    {selectedUser.name?.charAt(0)?.toUpperCase()}
                  </div>
                )}
              </div>

              <h3 className="mt-3 text-xl font-bold text-gray-800">
                {selectedUser.name}
              </h3>

              <p className="text-sm text-gray-500">
                {selectedUser.email}
              </p>
            </div>

            <div className="space-y-4">
              {[
                ["Phone", selectedUser.phone],
                ["UPI ID", selectedUser.upiId],
                ["Platform Role", selectedUser.platformRole],
                ["Account Status", selectedUser.accountStatus],
                ["Suspended Reason", selectedUser.suspendedReason],
                ["Household", selectedUser.lastActiveHousehold?.name],
                ["House Code", selectedUser.lastActiveHousehold?.houseCode],
                ["Last Login", formatDate(selectedUser.lastLoginAt)],
                ["Registered On", formatDate(selectedUser.createdAt)],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="flex justify-between gap-4 border-b border-gray-100 pb-3"
                >
                  <span className="text-sm text-gray-500">{label}</span>

                  <span className="break-all text-right text-sm font-medium text-gray-800">
                    {value || "N/A"}
                  </span>
                </div>
              ))}
            </div>

            <button
              onClick={closeModals}
              className="mt-6 w-full rounded-xl bg-[#176B50] py-3 font-semibold text-white hover:bg-[#12563F]"
            >
              Close
            </button>

          </div>
        </div>
      )}

      {/* EDIT USER MODAL */}
      {showEdit && selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">

            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-800">
                Edit User
              </h2>

              <button
                onClick={closeModals}
                className="text-2xl text-gray-400"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleUpdateUser} className="space-y-4">

              {[
                { label: "Full Name", name: "name" },
                { label: "Email", name: "email", type: "email" },
                { label: "Phone", name: "phone" },
                { label: "UPI ID", name: "upiId" },
              ].map((field) => (
                <div key={field.name}>
                  <label className="mb-1 block text-sm font-medium text-gray-600">
                    {field.label}
                  </label>

                  <input
                    type={field.type || "text"}
                    value={formData[field.name]}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        [field.name]: e.target.value,
                      }))
                    }
                    required={["name", "email"].includes(field.name)}
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-[#176B50]"
                  />
                </div>
              ))}

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-600">
                  Platform Role
                </label>

                <select
                  value={formData.platformRole}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      platformRole: e.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-gray-200 px-4 py-3"
                >
                  <option value="user">User</option>
                  <option value="superadmin">Super Admin</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-600">
                  Account Status
                </label>

                <select
                  value={formData.accountStatus}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      accountStatus: e.target.value,
                      suspendedReason:
                        e.target.value === "active"
                          ? ""
                          : prev.suspendedReason,
                    }))
                  }
                  className="w-full rounded-xl border border-gray-200 px-4 py-3"
                >
                  <option value="active">Active</option>
                  <option value="suspended">Suspended</option>
                </select>
              </div>

              {formData.accountStatus === "suspended" && (
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-600">
                    Suspension Reason
                  </label>

                  <textarea
                    value={formData.suspendedReason}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        suspendedReason: e.target.value,
                      }))
                    }
                    rows={3}
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-[#176B50]"
                    placeholder="Enter reason for suspension"
                  />
                </div>
              )}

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
      {showDelete && selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">

            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-2xl text-red-600">
              !
            </div>

            <h2 className="text-xl font-bold text-gray-800">
              Delete User?
            </h2>

            <p className="mt-3 text-sm leading-6 text-gray-500">
              Are you sure you want to delete{" "}
              <strong className="text-gray-800">
                {selectedUser.name}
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
                onClick={handleDeleteUser}
                disabled={deleteLoading}
                className="w-1/2 rounded-xl bg-red-600 py-3 font-semibold text-white hover:bg-red-700 disabled:opacity-50"
              >
                {deleteLoading ? "Deleting..." : "Delete User"}
              </button>

            </div>

          </div>
        </div>
      )}

    </div>
  );
}
