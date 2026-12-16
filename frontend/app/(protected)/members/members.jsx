

"use client";

import { useState, useEffect, useCallback } from "react";
import api from "@/axios/api";
import { useHousehold } from "../../context/householdContext";

import {
  Users,
  UserPlus,
  Search,
  ShieldCheck,
  Mail,
  X,
  Send,
  LoaderCircle,
  LockKeyhole,
  CheckCircle2,
  AlertCircle,
  Crown,
  RefreshCw,
} from "lucide-react";

export default function MembersPage() {
  const {
    hasPermission,
    householdLoading,
  } = useHousehold();

  const canViewMembers = hasPermission("members:view");
  const canAddMembers = hasPermission("members:add");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [memberName, setMemberName] = useState("");
  const [memberEmail, setMemberEmail] = useState("");
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [members, setMembers] = useState([]);

  // Fetch household members
  const fetchMembers = useCallback(async () => {
    try {
      setFetchLoading(true);
      setError("");

      const { data } = await api.get("/households/members");

      if (data.success) {
        setMembers(data.members || []);
      }
    } catch (error) {
      console.log("Fetch members error:", error);

      setError(
        error.response?.data?.message ||
        "Unable to fetch household members."
      );
    } finally {
      setFetchLoading(false);
    }
  }, []);

  // Fetch members only if permission exists
  useEffect(() => {
    if (householdLoading) return;

    if (canViewMembers) {
      fetchMembers();
    } else {
      setMembers([]);
      setFetchLoading(false);
    }
  }, [householdLoading, canViewMembers, fetchMembers]);

  // Search members
  const filteredMembers = members.filter((member) =>
    `${member.name} ${member.email}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  // Close modal
  const handleCloseModal = () => {
    if (loading) return;

    setIsModalOpen(false);
    setMemberName("");
    setMemberEmail("");
    setError("");
  };

  // Open invitation modal
  const handleOpenModal = () => {
    if (!canAddMembers) return;

    setError("");
    setSuccess("");
    setIsModalOpen(true);
  };

  // Send invitation
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!canAddMembers) {
      setError("You don't have permission to invite members.");
      return;
    }

    setError("");
    setSuccess("");

    if (!memberName.trim() || !memberEmail.trim()) {
      setError("Please fill all required fields.");
      return;
    }

    try {
      setLoading(true);

      const { data } = await api.post(
        "/invitation/invitation-send",
        {
          name: memberName.trim(),
          email: memberEmail.trim().toLowerCase(),
        },
        {
          withCredentials: true,
        }
      );

      if (data.success) {
        setSuccess(
          data.message || "Invitation sent successfully!"
        );

        setMemberName("");
        setMemberEmail("");
        setIsModalOpen(false);
      }
    } catch (error) {
      console.log("Send invitation error:", error);

      setError(
        error.response?.data?.message ||
        "Unable to send invitation. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // Household loading
  if (householdLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-[#F6F8F6] text-[#176B50]">
        <LoaderCircle className="mr-3 h-5 w-5 animate-spin" />
        Loading household...
      </div>
    );
  }

  // View permission check
  if (!canViewMembers) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-[#F6F8F6] p-5">
        <div className="w-full max-w-md rounded-2xl border border-gray-100 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#DDF2E7] text-[#176B50]">
            <LockKeyhole size={30} />
          </div>

          <h2 className="text-xl font-bold text-[#1F2937]">
            Access Denied
          </h2>

          <p className="mt-3 text-sm leading-6 text-gray-500">
            You don't have permission to view household members.
            Please contact your household admin.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F6F8F6] p-5 text-[#1F2937] sm:p-8">

      {/* Header */}
      <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#176B50]">
            <Users size={16} />
            HOUSEHOLD MANAGEMENT
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-[#1F2937]">
            Members
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Manage your household members and invitations.
          </p>
        </div>

        {canAddMembers && (
          <button
            onClick={handleOpenModal}
            className="flex items-center justify-center gap-2 rounded-xl bg-[#176B50] px-5 py-3 font-semibold text-white shadow-md shadow-[#176B50]/15 transition hover:bg-[#12563F] active:scale-[0.98]"
          >
            <UserPlus size={18} />
            Add Member
          </button>
        )}
      </div>

      {/* Success Message */}
      {success && (
        <div className="mb-6 flex items-center gap-3 rounded-xl border border-green-200 bg-[#DDF2E7] p-4 text-sm text-[#176B50]">
          <CheckCircle2 size={19} className="shrink-0" />
          {success}
        </div>
      )}

      {/* Error Message */}
      {error && members.length > 0 && (
        <div className="mb-6 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
          <AlertCircle size={19} className="shrink-0" />
          {error}
        </div>
      )}

      {/* Stats */}
      <div className="mb-7 grid grid-cols-1 gap-5 sm:grid-cols-2">

        {/* Total Members */}
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition hover:border-[#B9DCC9]">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">
                Total Members
              </p>

              <h2 className="mt-3 text-3xl font-bold text-[#176B50]">
                {members.length}
              </h2>

              <p className="mt-1 text-xs text-gray-400">
                People in your household
              </p>
            </div>

            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#DDF2E7] text-[#176B50]">
              <Users size={25} />
            </div>
          </div>
        </div>

        {/* Household Admins */}
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition hover:border-[#B9DCC9]">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">
                Household Admins
              </p>

              <h2 className="mt-3 text-3xl font-bold text-[#176B50]">
                {
                  members.filter(
                    (m) => m.role?.toLowerCase() === "admin"
                  ).length
                }
              </h2>

              <p className="mt-1 text-xs text-gray-400">
                Members with admin role
              </p>
            </div>

            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FFF4D8] text-[#B88625]">
              <ShieldCheck size={25} />
            </div>
          </div>
        </div>

      </div>

      {/* Members List */}
      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">

        {/* List Header */}
        <div className="flex flex-col gap-4 border-b border-gray-100 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">

          <div>
            <h2 className="flex items-center gap-2 text-lg font-semibold text-[#1F2937]">
              <Users size={19} className="text-[#176B50]" />
              Household Members
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              People who are part of your household.
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search
              size={17}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              placeholder="Search members..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-10 pr-4 text-sm text-[#1F2937] outline-none placeholder:text-gray-400 transition focus:border-[#176B50] focus:ring-2 focus:ring-[#176B50]/10"
            />
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left">

            <thead className="bg-[#F6F8F6] text-xs uppercase tracking-wider text-gray-500">
              <tr>
                <th className="px-6 py-4 font-semibold">Member</th>
                <th className="px-6 py-4 font-semibold">Email</th>
                <th className="px-6 py-4 font-semibold">Role</th>
                <th className="px-6 py-4 font-semibold">Status</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">

              {fetchLoading ? (
                <tr>
                  <td colSpan="4" className="py-14 text-center">
                    <div className="flex items-center justify-center gap-3 text-sm text-gray-500">
                      <LoaderCircle size={19} className="animate-spin text-[#176B50]" />
                      Loading members...
                    </div>
                  </td>
                </tr>
              ) : error && members.length === 0 ? (
                <tr>
                  <td colSpan="4" className="py-14 text-center text-sm text-red-500">
                    {error}
                  </td>
                </tr>
              ) : filteredMembers.length > 0 ? (

                filteredMembers.map((member) => (
                  <tr
                    key={member._id}
                    className="transition hover:bg-[#F6F8F6]"
                  >

                    {/* Member */}
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-3">

                        <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#B9DCC9] bg-[#DDF2E7] font-semibold text-[#176B50]">
                          {member.avatar ? (
                            <img
                              src={member.avatar}
                              alt={member.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            member.name?.charAt(0).toUpperCase()
                          )}
                        </div>

                        <span className="whitespace-nowrap font-medium text-[#1F2937]">
                          {member.name}
                        </span>

                      </div>
                    </td>

                    {/* Email */}
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-2 text-sm text-gray-500">
                        <Mail size={15} className="shrink-0 text-[#176B50]" />
                        {member.email}
                      </div>
                    </td>

                    {/* Role */}
                    <td className="px-6 py-5">
                      {member.role?.toLowerCase() === "admin" ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F0DDA9] bg-[#FFF8E7] px-3 py-1.5 text-xs font-semibold text-[#9A6A12]">
                          <Crown size={13} />
                          Admin
                        </span>
                      ) : (
                        <span className="inline-flex items-center rounded-full border border-gray-200 bg-gray-50 px-3 py-1.5 text-xs font-medium text-gray-600">
                          Member
                        </span>
                      )}
                    </td>

                    {/* Status */}
                    <td className="px-6 py-5">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-green-200 bg-[#DDF2E7] px-3 py-1.5 text-xs font-semibold text-[#176B50]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#176B50]" />
                        Active
                      </span>
                    </td>

                  </tr>
                ))

              ) : (
                <tr>
                  <td colSpan="4" className="py-14 text-center">
                    <div className="flex flex-col items-center">
                      <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#DDF2E7] text-[#176B50]">
                        <Users size={25} />
                      </div>

                      <p className="font-medium text-[#1F2937]">
                        {search
                          ? "No members found."
                          : "No household members yet."}
                      </p>

                      <p className="mt-1 text-sm text-gray-500">
                        {search
                          ? "Try searching with another name or email."
                          : "Your household members will appear here."}
                      </p>
                    </div>
                  </td>
                </tr>
              )}

            </tbody>
          </table>
        </div>
      </div>

      {/* Add Member Modal */}
      {isModalOpen && canAddMembers && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
          onClick={handleCloseModal}
        >

          <div
            className="w-full max-w-md overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >

            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-gray-100 p-6">

              <div>
                <h2 className="text-xl font-bold text-[#176B50]">
                  Add New Member
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Invite someone to your household.
                </p>
              </div>

              <button
                onClick={handleCloseModal}
                disabled={loading}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-gray-500 transition hover:bg-gray-100 hover:text-[#176B50] disabled:opacity-50"
                aria-label="Close modal"
              >
                <X size={19} />
              </button>

            </div>

            {/* Modal Form */}
            <form
              onSubmit={handleSubmit}
              className="space-y-5 p-6"
            >

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Member Name
                </label>

                <input
                  type="text"
                  placeholder="Enter member name"
                  value={memberName}
                  onChange={(e) => setMemberName(e.target.value)}
                  required
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-[#1F2937] outline-none placeholder:text-gray-400 transition focus:border-[#176B50] focus:ring-2 focus:ring-[#176B50]/10"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Email Address
                </label>

                <input
                  type="email"
                  placeholder="Enter member email"
                  value={memberEmail}
                  onChange={(e) => setMemberEmail(e.target.value)}
                  required
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-[#1F2937] outline-none placeholder:text-gray-400 transition focus:border-[#176B50] focus:ring-2 focus:ring-[#176B50]/10"
                />
              </div>

              {error && (
                <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600">
                  <AlertCircle size={17} className="shrink-0" />
                  {error}
                </div>
              )}

              <div className="flex gap-3 rounded-xl border border-[#D5EBDD] bg-[#F0F8F3] p-4">
                <Mail size={19} className="mt-0.5 shrink-0 text-[#176B50]" />

                <p className="text-sm leading-6 text-gray-600">
                  An invitation will be sent to this email address so
                  the person can join your household.
                </p>
              </div>

              {/* Buttons */}
              <div className="flex gap-3 pt-2">

                <button
                  type="button"
                  onClick={handleCloseModal}
                  disabled={loading}
                  className="flex-1 rounded-xl border border-gray-200 py-3 font-medium text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={loading}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#176B50] py-3 font-semibold text-white transition hover:bg-[#12563F] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <LoaderCircle size={17} className="animate-spin" />
                      Sending...
                    </>
                  ) : (
                    <>
                      <Send size={17} />
                      Send Invitation
                    </>
                  )}
                </button>

              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
