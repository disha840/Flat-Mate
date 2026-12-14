

"use client";

import { useCallback, useEffect, useState } from "react";
import api from "@/axios/api";

const emptyForm = {
  title: "",
  description: "",
  assignedTo: "",
  rotation: [],
  frequency: "once",
  dueDate: "",
};

const getId = (value) => {
  if (!value) return "";

  return String(
    typeof value === "object" ? value._id : value
  );
};

const getDateValue = (date) => {
  if (!date) return "";

  const d = new Date(date);
  const offset = d.getTimezoneOffset();

  return new Date(d.getTime() - offset * 60000)
    .toISOString()
    .slice(0, 16);
};

export default function ChoresPage() {
  const [chores, setChores] = useState([]);
  const [members, setMembers] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [completing, setCompleting] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [showCompleteModal, setShowCompleteModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const [editingChore, setEditingChore] = useState(null);
  const [selectedChore, setSelectedChore] = useState(null);
  const [form, setForm] = useState(emptyForm);

  // GET ALL CHORES
  const fetchChores = useCallback(async (silent = false) => {
    try {
      const res = await api.get("/chores/all-chores");

      setChores(res.data.chores || []);
    } catch (err) {
      if (!silent) {
        setError(
          err.response?.data?.message || "Unable to load chores."
        );
      }

      console.error("Unable to fetch chores:", err);
    }
  }, []);

  // GET HOUSEHOLD MEMBERS
  const fetchMembers = useCallback(async () => {
    try {
      const res = await api.get("/balance/get-balance");

      setMembers(
        (res.data.members || [])
          .map((item) => item.user)
          .filter(Boolean)
      );
    } catch (err) {
      console.error("Unable to load household members:", err);
    }
  }, []);

  // GET CURRENT USER
  const fetchCurrentUser = useCallback(async () => {
    try {
      const res = await api.get("/user/check-auth");

      setCurrentUser(res.data.user || res.data);
    } catch (err) {
      console.error("Unable to load current user:", err);
    }
  }, []);

  // LOAD PAGE DATA
  const loadPage = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      await Promise.all([
        fetchChores(),
        fetchMembers(),
        fetchCurrentUser(),
      ]);
    } finally {
      setLoading(false);
    }
  }, [fetchChores, fetchMembers, fetchCurrentUser]);

  // INITIAL PAGE LOAD
  useEffect(() => {
    loadPage();
  }, [loadPage]);

  // AUTOMATICALLY REFRESH CHORES EVERY 5 SECONDS
  useEffect(() => {
    const interval = setInterval(() => {
      fetchChores(true);
    }, 5000);

    return () => clearInterval(interval);
  }, [fetchChores]);

  // OPEN ADD MODAL
  const openAddModal = () => {
    setEditingChore(null);
    setForm(emptyForm);
    setError("");
    setShowModal(true);
  };

  // OPEN EDIT MODAL
  const openEditModal = (chore) => {
    setEditingChore(chore);

    setForm({
      title: chore.title || "",
      description: chore.description || "",
      assignedTo: getId(chore.assignedTo),
      rotation: (chore.rotation || []).map(getId),
      frequency: chore.frequency || "once",
      dueDate: getDateValue(chore.dueDate),
    });

    setError("");
    setShowModal(true);
  };

  // CLOSE ADD / EDIT MODAL
  const closeModal = () => {
    if (saving) return;

    setShowModal(false);
    setEditingChore(null);
    setForm(emptyForm);
  };

  // HANDLE INPUT CHANGE
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // HANDLE ROTATION MEMBERS
  const handleRotationChange = (e) => {
    const selected = Array.from(
      e.target.selectedOptions,
      (option) => option.value
    );

    setForm((prev) => ({
      ...prev,
      rotation: selected,
      assignedTo: selected.length > 0
        ? selected[0]
        : prev.assignedTo,
    }));
  };

  // ADD / UPDATE CHORE
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.title.trim()) {
      setError("Please enter a chore title.");
      return;
    }

    if (!form.dueDate) {
      setError("Please select a due date.");
      return;
    }

    // Recurring chores require at least 2 rotation members
    if (
      form.frequency !== "once" &&
      form.rotation.length < 2
    ) {
      setError(
        "Please select at least two members for chore rotation."
      );
      return;
    }

    // First rotation member must be the initial assignee
    if (
      form.rotation.length > 0 &&
      form.assignedTo !== form.rotation[0]
    ) {
      setError(
        "The assigned member must be the first member in rotation."
      );
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const payload = {
        title: form.title.trim(),
        description: form.description,
        assignedTo: form.assignedTo || null,
        rotation: form.rotation,
        frequency: form.frequency,
        dueDate: new Date(form.dueDate).toISOString(),
      };

      if (editingChore) {
        await api.patch(
          `/chores/${editingChore._id}/update-chore`,
          payload
        );

        setSuccess("Chore updated successfully.");
      } else {
        await api.post("/chores/add-chore", payload);

        setSuccess("Chore created successfully.");
      }

      setShowModal(false);
      setEditingChore(null);
      setForm(emptyForm);

      await fetchChores();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to save chore."
      );
    } finally {
      setSaving(false);
    }
  };

  // OPEN COMPLETE MODAL
  const openCompleteModal = (chore) => {
    setSelectedChore(chore);
    setError("");
    setShowCompleteModal(true);
  };

  // CLOSE COMPLETE MODAL
  const closeCompleteModal = () => {
    if (completing) return;

    setShowCompleteModal(false);
    setSelectedChore(null);
  };

  // COMPLETE CHORE API
  const handleComplete = async () => {
    if (!selectedChore || completing) return;

    try {
      setCompleting(true);
      setError("");
      setSuccess("");

      const choreId = selectedChore._id;

      const res = await api.patch(
        `/chores/${choreId}/complete`,
        {}
      );

      if (!res.data.success || !res.data.chore) {
        throw new Error(
          res.data.message || "Unable to complete chore."
        );
      }

      // FETCH LATEST CHORES AFTER COMPLETION
      await fetchChores();

      setSuccess(
        res.data.message || "Chore completed successfully."
      );

      setShowCompleteModal(false);
      setSelectedChore(null);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to complete chore."
      );
    } finally {
      setCompleting(false);
    }
  };

  // OPEN DELETE MODAL
  const openDeleteModal = (chore) => {
    setSelectedChore(chore);
    setError("");
    setShowDeleteModal(true);
  };

  // DELETE CHORE API
  const handleDelete = async () => {
    if (!selectedChore || deleting) return;

    try {
      setDeleting(true);
      setError("");
      setSuccess("");

      const choreId = selectedChore._id;

      await api.delete(`/chores/${choreId}/chore`);

      setChores((prev) =>
        prev.filter((chore) => chore._id !== choreId)
      );

      setSuccess("Chore deleted successfully.");
      setShowDeleteModal(false);
      setSelectedChore(null);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to delete chore."
      );
    } finally {
      setDeleting(false);
    }
  };

  // STATUS COLORS
  const getStatusStyle = (status) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-700";

      case "overdue":
        return "bg-red-100 text-red-700";

      default:
        return "bg-amber-100 text-amber-700";
    }
  };

  // ASSIGNED MEMBER NAME
  const getAssigneeName = (chore) => {
    if (!chore.assignedTo) return "Unassigned";

    if (typeof chore.assignedTo === "object") {
      return chore.assignedTo.name || "Unknown member";
    }

    return (
      members.find(
        (member) => getId(member) === getId(chore.assignedTo)
      )?.name || "Assigned member"
    );
  };

  const currentUserId = getId(
    currentUser?._id || currentUser?.id
  );

  // CHECK ASSIGNED USER
  const isAssignedToMe = (chore) => {
    return (
      currentUserId &&
      getId(chore.assignedTo) === currentUserId
    );
  };

  // COUNTS
  const pendingCount = chores.filter(
    (chore) => chore.status === "pending"
  ).length;

  const overdueCount = chores.filter(
    (chore) => chore.status === "overdue"
  ).length;

  const completedCount = chores.filter(
    (chore) => chore.status === "completed"
  ).length;

  // LOADING
  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[#DDF2E7] border-t-[#176B50]" />

          <p className="mt-3 text-sm text-gray-500">
            Loading chores...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F6F8F6] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">

        {/* HEADER */}
        <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-800 sm:text-3xl">
              Household Chores
            </h1>

            <p className="mt-1 text-sm text-gray-500">
              Manage tasks and keep your household organized.
            </p>
          </div>

          <button
            onClick={openAddModal}
            className="rounded-xl bg-[#176B50] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#12563F]"
          >
            + Add Chore
          </button>
        </div>

        {/* ERROR MESSAGE */}
        {error && (
          <div className="mb-5 flex items-center justify-between rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <span>{error}</span>

            <button onClick={() => setError("")}>
              ✕
            </button>
          </div>
        )}

        {/* SUCCESS MESSAGE */}
        {success && (
          <div className="mb-5 flex items-center justify-between rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
            <span>{success}</span>

            <button onClick={() => setSuccess("")}>
              ✕
            </button>
          </div>
        )}

        {/* SUMMARY CARDS */}
        <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Pending</p>
            <h2 className="mt-2 text-3xl font-bold text-amber-600">
              {pendingCount}
            </h2>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Overdue</p>
            <h2 className="mt-2 text-3xl font-bold text-red-600">
              {overdueCount}
            </h2>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Completed</p>
            <h2 className="mt-2 text-3xl font-bold text-green-600">
              {completedCount}
            </h2>
          </div>
        </div>

        {/* ALL CHORES */}
        <div className="rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-gray-100 px-5 py-5">
            <div>
              <h2 className="text-lg font-bold text-gray-800">
                All Chores
              </h2>

              <p className="mt-1 text-xs text-gray-500">
                {chores.length} tasks in your household
              </p>
            </div>

            <button
              onClick={loadPage}
              className="rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-600 hover:bg-gray-50"
            >
              ↻ Refresh
            </button>
          </div>

          {/* EMPTY STATE */}
          {chores.length === 0 ? (
            <div className="px-5 py-16 text-center">
              <div className="mb-3 text-4xl">🧹</div>

              <h3 className="font-semibold text-gray-800">
                No chores yet
              </h3>

              <p className="mt-1 text-sm text-gray-500">
                Create your first household chore.
              </p>

              <button
                onClick={openAddModal}
                className="mt-5 rounded-lg bg-[#176B50] px-4 py-2 text-sm font-semibold text-white hover:bg-[#12563F]"
              >
                Create your first chore
              </button>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {chores.map((chore) => (
                <div
                  key={chore._id}
                  className="flex flex-col gap-4 px-5 py-5 transition hover:bg-gray-50/70 md:flex-row md:items-center md:justify-between"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-gray-800">
                        {chore.title}
                      </h3>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${getStatusStyle(
                          chore.status
                        )}`}
                      >
                        {chore.status}
                      </span>
                    </div>

                    {chore.description && (
                      <p className="mt-2 text-sm text-gray-500">
                        {chore.description}
                      </p>
                    )}

                    <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-gray-500">
                      <span>
                        <strong className="text-gray-700">
                          Assigned:
                        </strong>{" "}
                        {getAssigneeName(chore)}
                      </span>

                      <span>
                        <strong className="text-gray-700">
                          Due:
                        </strong>{" "}
                        {chore.dueDate
                          ? new Date(chore.dueDate).toLocaleDateString()
                          : "Not set"}
                      </span>

                      <span>
                        <strong className="text-gray-700">
                          Frequency:
                        </strong>{" "}
                        <span className="capitalize">
                          {chore.frequency}
                        </span>
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {chore.status !== "completed" &&
                      isAssignedToMe(chore) && (
                        <button
                          onClick={() => openCompleteModal(chore)}
                          className="rounded-lg bg-[#DDF2E7] px-4 py-2 text-sm font-semibold text-[#176B50] hover:bg-[#c9e9d8]"
                        >
                          Mark Complete
                        </button>
                      )}

                    <button
                      onClick={() => openEditModal(chore)}
                      className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100"
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => openDeleteModal(chore)}
                      className="rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ADD / EDIT MODAL */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 px-4 py-6">
          <div className="my-auto w-full max-w-xl rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-gray-800">
                  {editingChore ? "Edit Chore" : "Add New Chore"}
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Add task details and assign it to a member.
                </p>
              </div>

              <button
                onClick={closeModal}
                disabled={saving}
                className="text-xl text-gray-400 hover:text-gray-700"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Chore Title *
                </label>

                <input
                  type="text"
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="e.g. Clean Kitchen"
                  required
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#176B50]"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Description
                </label>

                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  rows={3}
                  placeholder="Enter chore details..."
                  className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#176B50]"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Rotation Members
                </label>

                <select
                  multiple
                  value={form.rotation}
                  onChange={handleRotationChange}
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#176B50]"
                >
                  {members.map((member) => (
                    <option key={member._id} value={member._id}>
                      {member.name} ({member.email})
                    </option>
                  ))}
                </select>

                <p className="mt-1 text-xs text-gray-400">
                  Hold Ctrl (Windows) or Command (Mac) to select multiple members.
                  The first selected member will be assigned first.
                </p>

                {form.rotation.length > 0 && (
                  <p className="mt-2 text-sm font-medium text-[#176B50]">
                    Rotation order:{" "}
                    {form.rotation
                      .map(
                        (id) =>
                          members.find(
                            (member) => getId(member) === id
                          )?.name || "Unknown"
                      )
                      .join(" → ")}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Assign To
                </label>

                <select
                  name="assignedTo"
                  value={form.assignedTo}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#176B50]"
                >
                  <option value="">Unassigned</option>

                  {members.map((member) => (
                    <option key={member._id} value={member._id}>
                      {member.name} ({member.email})
                    </option>
                  ))}
                </select>

                <p className="mt-1 text-xs text-gray-400">
                  For recurring chores, select the first member in the rotation above.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Frequency
                  </label>

                  <select
                    name="frequency"
                    value={form.frequency}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#176B50]"
                  >
                    <option value="once">One Time</option>
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Due Date *
                  </label>

                  <input
                    type="datetime-local"
                    name="dueDate"
                    value={form.dueDate}
                    onChange={handleChange}
                    required
                    className="w-full rounded-xl border border-gray-200 px-3 py-3 text-sm outline-none focus:border-[#176B50]"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-[#176B50] px-5 py-3 text-sm font-semibold text-white hover:bg-[#12563F] disabled:opacity-60"
                >
                  {saving
                    ? "Saving..."
                    : editingChore
                    ? "Update Chore"
                    : "Create Chore"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* COMPLETE CONFIRMATION MODAL */}
      {showCompleteModal && selectedChore && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#DDF2E7] text-2xl text-[#176B50]">
              ✓
            </div>

            <h2 className="text-xl font-bold text-gray-800">
              Complete this chore?
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Are you sure you have completed{" "}
              <strong className="text-gray-800">
                {selectedChore.title}
              </strong>
              ?
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={closeCompleteModal}
                disabled={completing}
                className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-60"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleComplete}
                disabled={completing}
                className="rounded-xl bg-[#176B50] px-5 py-3 text-sm font-semibold text-white hover:bg-[#12563F] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {completing ? "Completing..." : "Yes, Complete"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {showDeleteModal && selectedChore && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-2xl text-red-600">
              !
            </div>

            <h2 className="text-xl font-bold text-gray-800">
              Delete this chore?
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Are you sure you want to delete{" "}
              <strong className="text-gray-800">
                {selectedChore.title}
              </strong>
              ? This action cannot be undone.
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  if (deleting) return;

                  setShowDeleteModal(false);
                  setSelectedChore(null);
                }}
                disabled={deleting}
                className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                className="rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
              >
                {deleting ? "Deleting..." : "Yes, Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
