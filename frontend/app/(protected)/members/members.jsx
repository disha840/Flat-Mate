

"use client";

import { useState, useEffect, useCallback } from "react";
import api from "@/axios/api";

export default function MembersPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [memberName, setMemberName] = useState("");
  const [memberEmail, setMemberEmail] = useState("");
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [members, setMembers] = useState([]);

  // Fetch current household members
  const fetchMembers = useCallback(async () => {
    try {
      setFetchLoading(true);

      const { data } = await api.get("/households/members");

      if (data.success) {
        setMembers(data.members);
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

  useEffect(() => {
    fetchMembers();
  }, [fetchMembers]);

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

  // Send invitation
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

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

  return (
    <div className="min-h-screen bg-[#F6F8F6] p-5 sm:p-8">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-[#176B50]">
            Members
          </h1>

          <p className="text-sm text-gray-500 mt-1">
            Manage your household members and invitations.
          </p>
        </div>

        <button
          onClick={() => {
            setError("");
            setSuccess("");
            setIsModalOpen(true);
          }}
          className="flex items-center justify-center gap-2 bg-[#176B50] text-white px-5 py-3 rounded-xl hover:bg-[#12563F] transition font-medium"
        >
          <span className="text-lg">+</span>
          Add Member
        </button>
      </div>

      {/* Success Message */}
      {success && (
        <div className="mb-5 p-4 rounded-xl bg-[#DDF2E7] text-[#176B50] text-sm">
          {success}
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-7">

        <div className="bg-white rounded-2xl p-5 border border-gray-100">
          <p className="text-sm text-gray-500">
            Total Members
          </p>

          <h2 className="text-2xl font-bold text-[#176B50] mt-2">
            {members.length}
          </h2>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-gray-100">
          <p className="text-sm text-gray-500">
            Household Admins
          </p>

          <h2 className="text-2xl font-bold text-[#176B50] mt-2">
            {
              members.filter(
                (m) => m.role?.toLowerCase() === "admin"
              ).length
            }
          </h2>
        </div>

      </div>

      {/* Members List */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">

        <div className="p-5 sm:p-6 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">

          <div>
            <h2 className="font-semibold text-gray-800 text-lg">
              Household Members
            </h2>

            <p className="text-sm text-gray-500 mt-1">
              People who are part of your household.
            </p>
          </div>

          <input
            type="text"
            placeholder="Search members..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full sm:w-64 px-4 py-2.5 border border-gray-200 rounded-xl outline-none focus:border-[#176B50] text-sm"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">

            <thead className="bg-[#F6F8F6] text-gray-500 text-sm">
              <tr>
                <th className="px-6 py-4 font-medium">
                  Member
                </th>

                <th className="px-6 py-4 font-medium">
                  Email
                </th>

                <th className="px-6 py-4 font-medium">
                  Role
                </th>

                <th className="px-6 py-4 font-medium">
                  Status
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">

              {fetchLoading ? (
                <tr>
                  <td
                    colSpan="4"
                    className="text-center py-10 text-gray-500 text-sm"
                  >
                    Loading members...
                  </td>
                </tr>
              ) : error && members.length === 0 ? (
                <tr>
                  <td
                    colSpan="4"
                    className="text-center py-10 text-red-500 text-sm"
                  >
                    {error}
                  </td>
                </tr>
              ) : filteredMembers.length > 0 ? (

                filteredMembers.map((member) => (
                  <tr
                    key={member._id}
                    className="hover:bg-[#F6F8F6]"
                  >

                    {/* Member */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">

                        <div className="w-10 h-10 rounded-full bg-[#DDF2E7] text-[#176B50] flex items-center justify-center font-semibold overflow-hidden">
                          {member.avatar ? (
                            <img
                              src={member.avatar}
                              alt={member.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            member.name?.charAt(0).toUpperCase()
                          )}
                        </div>

                        <span className="font-medium text-gray-800 whitespace-nowrap">
                          {member.name}
                        </span>

                      </div>
                    </td>

                    {/* Email */}
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {member.email}
                    </td>

                    {/* Role */}
                    <td className="px-6 py-4">
                      <span className="text-sm font-medium text-gray-700">
                        {member.role}
                      </span>
                    </td>

                    {/* Status */}
                    <td className="px-6 py-4">
                      <span className="px-3 py-1 rounded-full bg-[#DDF2E7] text-[#176B50] text-xs font-medium">
                        Active
                      </span>
                    </td>

                  </tr>
                ))

              ) : (
                <tr>
                  <td
                    colSpan="4"
                    className="text-center py-10 text-gray-500 text-sm"
                  >
                    {search
                      ? "No members found."
                      : "No household members yet."}
                  </td>
                </tr>
              )}

            </tbody>
          </table>
        </div>
      </div>

      {/* Add Member Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={handleCloseModal}
        >

          <div
            className="bg-white w-full max-w-md rounded-2xl shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >

            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-100">

              <div>
                <h2 className="text-xl font-bold text-[#176B50]">
                  Add New Member
                </h2>

                <p className="text-sm text-gray-500 mt-1">
                  Invite someone to your household.
                </p>
              </div>

              <button
                onClick={handleCloseModal}
                disabled={loading}
                className="w-9 h-9 rounded-lg hover:bg-gray-100 text-gray-500 text-xl"
                aria-label="Close modal"
              >
                ×
              </button>

            </div>

            {/* Modal Form */}
            <form
              onSubmit={handleSubmit}
              className="p-6 space-y-5"
            >

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Member Name
                </label>

                <input
                  type="text"
                  placeholder="Enter member name"
                  value={memberName}
                  onChange={(e) => setMemberName(e.target.value)}
                  required
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl outline-none focus:border-[#176B50] text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address
                </label>

                <input
                  type="email"
                  placeholder="Enter member email"
                  value={memberEmail}
                  onChange={(e) => setMemberEmail(e.target.value)}
                  required
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl outline-none focus:border-[#176B50] text-sm"
                />
              </div>

              {error && (
                <div className="bg-red-50 text-red-600 p-3 rounded-xl text-sm">
                  {error}
                </div>
              )}

              <div className="bg-[#F6F8F6] rounded-xl p-4">
                <p className="text-sm text-gray-600">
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
                  className="flex-1 py-3 rounded-xl border border-gray-200 text-gray-600 font-medium hover:bg-gray-50 transition disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-[#176B50] text-white font-medium hover:bg-[#12563F] transition disabled:opacity-60"
                >
                  {loading ? "Sending..." : "Send Invitation"}
                </button>

              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
