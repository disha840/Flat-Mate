

"use client";

import { useCallback, useEffect, useState } from "react";
import api from "@/axios/api";
import { useHousehold } from "../../context/householdContext";

import {
  Plus,
  RefreshCw,
  CheckCircle2,
  Clock3,
  AlertCircle,
  ClipboardList,
  Users,
  CalendarDays,
  Repeat,
  Pencil,
  Trash2,
  X,
  LoaderCircle,
  ShieldCheck,
  Sparkles,
  Check,
  CircleCheck,
  AlertTriangle,
  UserRound,
  ListChecks,
} from "lucide-react";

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
  const { hasPermission, householdLoading } = useHousehold();

  // PERMISSIONS
  const canViewChores = hasPermission("chores:view");
  const canCreateChore = hasPermission("chores:create");
  const canUpdateChore = hasPermission("chores:update");
  const canDeleteChore = hasPermission("chores:delete");
  const canAssignChore = hasPermission("chores:assign");
  const canCompleteChore = hasPermission("chores:complete");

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
  const fetchChores = useCallback(async () => {
    try {
      const res = await api.get("/chores/all-chores");
      setChores(res.data.chores || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load chores."
      );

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
    if (!canViewChores) return;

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
  }, [
    canViewChores,
    fetchChores,
    fetchMembers,
    fetchCurrentUser,
  ]);

  // INITIAL PAGE LOAD
  useEffect(() => {
    if (householdLoading) return;

    if (!canViewChores) {
      setLoading(false);
      return;
    }

    loadPage();
  }, [householdLoading, canViewChores, loadPage]);

  // CURRENT USER ID
  const currentUserId = getId(
    currentUser?._id || currentUser?.id
  );

  // CHECK IF CHORE IS ASSIGNED TO LOGGED-IN USER
  const isAssignedToMe = (chore) => {
    return (
      !!currentUserId &&
      getId(chore.assignedTo) === currentUserId
    );
  };

  // OPEN ADD MODAL
  const openAddModal = () => {
    if (!canCreateChore) return;

    setEditingChore(null);
    setForm(emptyForm);
    setError("");
    setShowModal(true);
  };

  // OPEN EDIT MODAL
  const openEditModal = (chore) => {
    if (!canUpdateChore) return;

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
    if (!canAssignChore) return;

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

    if (editingChore && !canUpdateChore) return;
    if (!editingChore && !canCreateChore) return;

    if (!form.title.trim()) {
      setError("Please enter a chore title.");
      return;
    }

    if (!form.dueDate) {
      setError("Please select a due date.");
      return;
    }

    if (
      form.frequency !== "once" &&
      form.rotation.length < 2
    ) {
      setError(
        "Please select at least two members for chore rotation."
      );
      return;
    }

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
        assignedTo: canAssignChore
          ? form.assignedTo || null
          : editingChore
            ? getId(editingChore.assignedTo) || null
            : null,
        rotation: canAssignChore
          ? form.rotation
          : editingChore
            ? (editingChore.rotation || []).map(getId)
            : [],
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
    if (
      !canCompleteChore ||
      !isAssignedToMe(chore) ||
      chore.status === "completed"
    ) return;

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
    if (
      !canCompleteChore ||
      !selectedChore ||
      !isAssignedToMe(selectedChore) ||
      completing
    ) return;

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
    if (!canDeleteChore) return;

    setSelectedChore(chore);
    setError("");
    setShowDeleteModal(true);
  };

  // DELETE CHORE API
  const handleDelete = async () => {
    if (!canDeleteChore || !selectedChore || deleting) return;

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

  // STATUS STYLES
  const getStatusStyle = (status) => {
    switch (status) {
      case "completed":
        return "bg-[#EAF4EC] text-[#176B50]";

      case "overdue":
        return "bg-[#FFF0EC] text-[#B46C59]";

      default:
        return "bg-[#FBF2E2] text-[#A77B32]";
    }
  };

  // STATUS ICON
  const getStatusIcon = (status) => {
    switch (status) {
      case "completed":
        return <CheckCircle2 size={13} />;

      case "overdue":
        return <AlertCircle size={13} />;

      default:
        return <Clock3 size={13} />;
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

  // HOUSEHOLD LOADING
  if (householdLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex items-center gap-3 text-[#64736B]">
          <LoaderCircle className="h-5 w-5 animate-spin text-[#176B50]" />
          <span className="text-sm font-medium">
            Loading household...
          </span>
        </div>
      </div>
    );
  }

  // ACCESS DENIED
  if (!canViewChores) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <div className="max-w-md rounded-3xl border border-[#E8EAE3] bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F1F0E9]">
            <ShieldCheck className="h-7 w-7 text-[#8B948C]" />
          </div>

          <h2 className="mt-5 text-xl font-bold text-[#20382F]">
            Access Denied
          </h2>

          <p className="mt-2 text-sm leading-6 text-[#7A857D]">
            You do not have permission to view household chores.
          </p>
        </div>
      </div>
    );
  }

  // LOADING
  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex items-center gap-3 text-[#64736B]">
          <LoaderCircle className="h-5 w-5 animate-spin text-[#176B50]" />
          <span className="text-sm font-medium">
            Loading chores...
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen space-y-7 bg-[#F6F7F3] p-4 md:p-7 lg:p-8">

      {/* HEADER */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E2EEE5]">
              <ClipboardList className="h-5 w-5 text-[#176B50]" />
            </div>

            <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#8B968D]">
              Household management
            </span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-[#20382F] md:text-3xl">
            Household Chores
          </h1>

          <p className="mt-1.5 text-sm text-[#7B877F]">
            Keep your home organized and tasks on track.
          </p>
        </div>

        {canCreateChore && (
          <button
            onClick={openAddModal}
            className="inline-flex w-fit items-center justify-center gap-2 rounded-xl bg-[#176B50] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#12563F]"
          >
            <Plus size={18} />
            Add Chore
          </button>
        )}
      </div>

      {/* ERROR MESSAGE */}
      {error && (
        <div className="flex items-start justify-between gap-3 rounded-2xl border border-[#F0D8D2] bg-[#FFF4F1] px-4 py-3.5 text-sm text-[#B46C59]">
          <div className="flex items-center gap-2">
            <AlertCircle size={17} className="shrink-0" />
            <span>{error}</span>
          </div>

          <button
            onClick={() => setError("")}
            className="rounded-lg p-1 transition hover:bg-[#FCE5DF]"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* SUCCESS MESSAGE */}
      {success && (
        <div className="flex items-start justify-between gap-3 rounded-2xl border border-[#CDE4D2] bg-[#EAF5EC] px-4 py-3.5 text-sm text-[#176B50]">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={17} className="shrink-0" />
            <span className="font-medium">{success}</span>
          </div>

          <button
            onClick={() => setSuccess("")}
            className="rounded-lg p-1 transition hover:bg-[#D8EBDD]"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* SUMMARY CARDS */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

        {/* PENDING */}
        <div className="rounded-3xl border border-[#EEE7D9] bg-[#FFFCF6] p-5 shadow-[0_3px_15px_rgba(30,50,35,0.025)]">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-[#A77B32]">
                Pending Tasks
              </p>

              <h2 className="mt-2 text-3xl font-bold text-[#A77B32]">
                {pendingCount}
              </h2>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F8EFD9]">
              <Clock3 className="h-6 w-6 text-[#B58A42]" />
            </div>
          </div>

          <p className="mt-4 text-xs text-[#A99470]">
            Tasks waiting to be completed
          </p>
        </div>

        {/* OVERDUE */}
        <div className="rounded-3xl border border-[#F0DDD5] bg-[#FFF9F5] p-5 shadow-[0_3px_15px_rgba(30,50,35,0.025)]">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-[#A56D5B]">
                Overdue Tasks
              </p>

              <h2 className="mt-2 text-3xl font-bold text-[#A56D5B]">
                {overdueCount}
              </h2>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F5E5DE]">
              <AlertCircle className="h-6 w-6 text-[#A56D5B]" />
            </div>
          </div>

          <p className="mt-4 text-xs text-[#B18B7E]">
            Tasks that need your attention
          </p>
        </div>

        {/* COMPLETED */}
        <div className="rounded-3xl border border-[#D8E9D9] bg-[#F5FAF4] p-5 shadow-[0_3px_15px_rgba(30,50,35,0.025)]">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-[#176B50]">
                Completed Tasks
              </p>

              <h2 className="mt-2 text-3xl font-bold text-[#176B50]">
                {completedCount}
              </h2>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E2F0E3]">
              <CheckCircle2 className="h-6 w-6 text-[#176B50]" />
            </div>
          </div>

          <p className="mt-4 text-xs text-[#72937A]">
            Successfully completed tasks
          </p>
        </div>
      </div>

      {/* ALL CHORES */}
      <section className="overflow-hidden rounded-3xl border border-[#E8EAE3] bg-white shadow-[0_3px_15px_rgba(30,50,35,0.025)]">

        {/* SECTION HEADER */}
        <div className="flex flex-col justify-between gap-3 border-b border-[#EEF0EA] px-5 py-5 sm:flex-row sm:items-center md:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAF2EB]">
              <ListChecks className="h-5 w-5 text-[#176B50]" />
            </div>

            <div>
              <h2 className="font-bold text-[#20382F]">
                All Chores
              </h2>

              <p className="mt-0.5 text-xs text-[#929B93]">
                {chores.length} tasks in your household
              </p>
            </div>
          </div>

          <button
            onClick={loadPage}
            className="inline-flex w-fit items-center gap-2 rounded-xl border border-[#E5E9E1] bg-white px-4 py-2.5 text-sm font-semibold text-[#52645A] transition hover:border-[#B7D1C0] hover:bg-[#F7FAF6]"
          >
            <RefreshCw size={15} />
            Refresh
          </button>
        </div>

        {/* EMPTY STATE */}
        {chores.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-5 py-14 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#EFF4ED]">
              <ClipboardList className="h-8 w-8 text-[#176B50]" />
            </div>

            <h3 className="mt-4 font-semibold text-[#20382F]">
              No chores yet
            </h3>

            <p className="mt-1 max-w-sm text-sm text-[#929B93]">
              Create your first household chore and start organizing your daily tasks.
            </p>

            {canCreateChore && (
              <button
                onClick={openAddModal}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#176B50] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#12563F]"
              >
                <Plus size={17} />
                Create First Chore
              </button>
            )}
          </div>
        ) : (
          <div className="divide-y divide-[#EEF0EA]">
            {chores.map((chore) => (
              <div
                key={chore._id}
                className="flex flex-col gap-4 px-5 py-5 transition hover:bg-[#FCFDFB] md:flex-row md:items-center md:justify-between md:px-6"
              >
                {/* CHORE DETAILS */}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold text-[#20382F]">
                      {chore.title}
                    </h3>

                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold capitalize ${getStatusStyle(
                        chore.status
                      )}`}
                    >
                      {getStatusIcon(chore.status)}
                      {chore.status}
                    </span>
                  </div>

                  {chore.description && (
                    <p className="mt-2 text-sm leading-6 text-[#7B877F]">
                      {chore.description}
                    </p>
                  )}

                  <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
                    <span className="inline-flex items-center gap-1.5 text-xs text-[#89938B]">
                      <UserRound size={14} className="text-[#176B50]" />
                      {getAssigneeName(chore)}
                    </span>

                    <span className="inline-flex items-center gap-1.5 text-xs text-[#89938B]">
                      <CalendarDays size={14} className="text-[#176B50]" />
                      {chore.dueDate
                        ? new Date(chore.dueDate).toLocaleDateString()
                        : "Not set"}
                    </span>

                    <span className="inline-flex items-center gap-1.5 text-xs capitalize text-[#89938B]">
                      <Repeat size={14} className="text-[#176B50]" />
                      {chore.frequency}
                    </span>
                  </div>
                </div>

                {/* ACTION BUTTONS */}
                <div className="flex flex-wrap items-center gap-2">

                  {/* ONLY ASSIGNED MEMBER CAN COMPLETE */}
                  {chore.status !== "completed" &&
                    canCompleteChore &&
                    isAssignedToMe(chore) && (
                      <button
                        onClick={() => openCompleteModal(chore)}
                        className="inline-flex items-center gap-2 rounded-xl bg-[#EAF4EC] px-3.5 py-2.5 text-sm font-semibold text-[#176B50] transition hover:bg-[#DCEEDD]"
                      >
                        <Check size={16} />
                        Complete
                      </button>
                    )}

                  {canUpdateChore && (
                    <button
                      onClick={() => openEditModal(chore)}
                      className="inline-flex items-center gap-2 rounded-xl border border-[#E5E9E1] bg-white px-3.5 py-2.5 text-sm font-semibold text-[#52645A] transition hover:border-[#C7D8C8] hover:bg-[#F5F8F3]"
                    >
                      <Pencil size={15} />
                      Edit
                    </button>
                  )}

                  {canDeleteChore && (
                    <button
                      onClick={() => openDeleteModal(chore)}
                      className="inline-flex items-center gap-2 rounded-xl border border-[#F0D8D2] bg-white px-3.5 py-2.5 text-sm font-semibold text-[#B46C59] transition hover:bg-[#FFF4F1]"
                    >
                      <Trash2 size={15} />
                      Delete
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ADD / EDIT MODAL */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#17251D]/50 p-4 backdrop-blur-sm">
          <div className="my-auto w-full max-w-xl overflow-hidden rounded-3xl border border-[#E8EAE3] bg-[#FEFFFC] shadow-2xl">

            {/* MODAL HEADER */}
            <div className="flex items-center justify-between border-b border-[#EEF0EA] px-6 py-5">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EAF2EB]">
                  {editingChore ? (
                    <Pencil className="h-5 w-5 text-[#176B50]" />
                  ) : (
                    <Plus className="h-5 w-5 text-[#176B50]" />
                  )}
                </div>

                <div>
                  <h2 className="text-lg font-bold text-[#20382F]">
                    {editingChore ? "Edit Chore" : "Add New Chore"}
                  </h2>

                  <p className="mt-0.5 text-xs text-[#929B93]">
                    Add task details and assign household members.
                  </p>
                </div>
              </div>

              <button
                onClick={closeModal}
                disabled={saving}
                className="rounded-xl p-2 text-[#929B93] transition hover:bg-[#F0F2EC] hover:text-[#20382F] disabled:opacity-50"
              >
                <X size={19} />
              </button>
            </div>

            {/* MODAL FORM */}
            <form
              onSubmit={handleSubmit}
              className="max-h-[75vh] space-y-5 overflow-y-auto p-6"
            >
              {/* TITLE */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#394A3F]">
                  Chore Title <span className="text-[#B46C59]">*</span>
                </label>

                <input
                  type="text"
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="e.g. Clean Kitchen"
                  required
                  className="w-full rounded-xl border border-[#E2E7DF] bg-white px-4 py-3 text-sm text-[#20382F] outline-none transition placeholder:text-[#B0B8B0] focus:border-[#176B50] focus:ring-4 focus:ring-[#176B50]/10"
                />
              </div>

              {/* DESCRIPTION */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#394A3F]">
                  Description
                </label>

                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  rows={3}
                  placeholder="Enter chore details..."
                  className="w-full resize-none rounded-xl border border-[#E2E7DF] bg-white px-4 py-3 text-sm text-[#20382F] outline-none transition placeholder:text-[#B0B8B0] focus:border-[#176B50] focus:ring-4 focus:ring-[#176B50]/10"
                />
              </div>

              {/* ASSIGNMENT */}
              {canAssignChore && (
                <>
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#394A3F]">
                      <span className="inline-flex items-center gap-2">
                        <Users size={15} className="text-[#176B50]" />
                        Rotation Members
                      </span>
                    </label>

                    <select
                      multiple
                      value={form.rotation}
                      onChange={handleRotationChange}
                      className="min-h-32 w-full rounded-xl border border-[#E2E7DF] bg-white px-4 py-3 text-sm text-[#394A3F] outline-none transition focus:border-[#176B50] focus:ring-4 focus:ring-[#176B50]/10"
                    >
                      {members.map((member) => (
                        <option key={member._id} value={member._id}>
                          {member.name} ({member.email})
                        </option>
                      ))}
                    </select>

                    <p className="mt-2 text-xs leading-5 text-[#929B93]">
                      Hold Ctrl (Windows) or Command (Mac) to select multiple members. The first selected member will be assigned first.
                    </p>

                    {form.rotation.length > 0 && (
                      <div className="mt-3 rounded-xl border border-[#D5E8D8] bg-[#EDF6EE] p-3">
                        <p className="mb-1 text-xs font-semibold text-[#176B50]">
                          Rotation Order
                        </p>

                        <p className="text-sm font-medium text-[#426B50]">
                          {form.rotation
                            .map(
                              (id) =>
                                members.find(
                                  (member) => getId(member) === id
                                )?.name || "Unknown"
                            )
                            .join(" → ")}
                        </p>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#394A3F]">
                      <span className="inline-flex items-center gap-2">
                        <UserRound size={15} className="text-[#176B50]" />
                        Assign To
                      </span>
                    </label>

                    <select
                      name="assignedTo"
                      value={form.assignedTo}
                      onChange={handleChange}
                      className="w-full rounded-xl border border-[#E2E7DF] bg-white px-4 py-3 text-sm text-[#394A3F] outline-none transition focus:border-[#176B50] focus:ring-4 focus:ring-[#176B50]/10"
                    >
                      <option value="">Unassigned</option>

                      {members.map((member) => (
                        <option key={member._id} value={member._id}>
                          {member.name} ({member.email})
                        </option>
                      ))}
                    </select>

                    <p className="mt-1.5 text-xs text-[#929B93]">
                      For recurring chores, select the first member in the rotation above.
                    </p>
                  </div>
                </>
              )}

              {/* FREQUENCY AND DUE DATE */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#394A3F]">
                    <span className="inline-flex items-center gap-2">
                      <Repeat size={15} className="text-[#176B50]" />
                      Frequency
                    </span>
                  </label>

                  <select
                    name="frequency"
                    value={form.frequency}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-[#E2E7DF] bg-white px-4 py-3 text-sm text-[#394A3F] outline-none transition focus:border-[#176B50] focus:ring-4 focus:ring-[#176B50]/10"
                  >
                    <option value="once">One Time</option>
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#394A3F]">
                    <span className="inline-flex items-center gap-2">
                      <CalendarDays size={15} className="text-[#176B50]" />
                      Due Date <span className="text-[#B46C59]">*</span>
                    </span>
                  </label>

                  <input
                    type="datetime-local"
                    name="dueDate"
                    value={form.dueDate}
                    onChange={handleChange}
                    required
                    className="w-full rounded-xl border border-[#E2E7DF] bg-white px-3 py-3 text-sm text-[#394A3F] outline-none transition focus:border-[#176B50] focus:ring-4 focus:ring-[#176B50]/10"
                  />
                </div>
              </div>

              {/* FORM BUTTONS */}
              <div className="flex justify-end gap-3 border-t border-[#EEF0EA] pt-5">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#E1E5DE] bg-white px-5 py-3 text-sm font-semibold text-[#66736A] transition hover:bg-[#F5F6F2] disabled:opacity-50"
                >
                  <X size={16} />
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#176B50] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#12563F] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? (
                    <LoaderCircle size={17} className="animate-spin" />
                  ) : (
                    <Check size={17} />
                  )}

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
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-[#17251D]/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl border border-[#E8EAE3] bg-[#FEFFFC] p-6 shadow-2xl">

            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EAF4EC]">
              <CheckCircle2 className="h-6 w-6 text-[#176B50]" />
            </div>

            <h2 className="mt-5 text-xl font-bold text-[#20382F]">
              Complete this chore?
            </h2>

            <p className="mt-2 text-sm leading-6 text-[#7B877F]">
              Are you sure you have completed{" "}
              <strong className="text-[#20382F]">
                {selectedChore.title}
              </strong>
              ?
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={closeCompleteModal}
                disabled={completing}
                className="inline-flex items-center gap-2 rounded-xl border border-[#E1E5DE] px-4 py-3 text-sm font-semibold text-[#66736A] transition hover:bg-[#F5F6F2] disabled:opacity-50"
              >
                <X size={16} />
                Cancel
              </button>

              <button
                type="button"
                onClick={handleComplete}
                disabled={completing}
                className="inline-flex items-center gap-2 rounded-xl bg-[#176B50] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#12563F] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {completing ? (
                  <LoaderCircle size={16} className="animate-spin" />
                ) : (
                  <Check size={16} />
                )}

                {completing ? "Completing..." : "Yes, Complete"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {showDeleteModal && selectedChore && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-[#17251D]/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl border border-[#E8EAE3] bg-[#FEFFFC] p-6 shadow-2xl">

            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFF0EC]">
              <Trash2 className="h-6 w-6 text-[#B46C59]" />
            </div>

            <h2 className="mt-5 text-xl font-bold text-[#20382F]">
              Delete this chore?
            </h2>

            <p className="mt-2 text-sm leading-6 text-[#7B877F]">
              Are you sure you want to delete{" "}
              <strong className="text-[#20382F]">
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
                className="inline-flex items-center gap-2 rounded-xl border border-[#E1E5DE] px-4 py-3 text-sm font-semibold text-[#66736A] transition hover:bg-[#F5F6F2] disabled:opacity-50"
              >
                <X size={16} />
                Cancel
              </button>

              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                className="inline-flex items-center gap-2 rounded-xl bg-[#B46C59] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#9D5948] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {deleting ? (
                  <LoaderCircle size={16} className="animate-spin" />
                ) : (
                  <Trash2 size={16} />
                )}

                {deleting ? "Deleting..." : "Yes, Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
