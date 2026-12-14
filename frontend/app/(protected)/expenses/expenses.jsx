
"use client";

import { useEffect, useMemo, useState } from "react";
import api from "@/axios/api";

const categories = [
  "rent",
  "electricity",
  "water",
  "internet",
  "grocery",
  "food",
  "cleaning",
  "maintenance",
  "other",
];

const formatMoney = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format((amount || 0) / 100);

export default function ExpensesPage() {
  const [expenses, setExpenses] = useState([]);
  const [members, setMembers] = useState([]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Expense form
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("grocery");
  const [date, setDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [notes, setNotes] = useState("");
  const [paidBy, setPaidBy] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("upi");
  const [splitType, setSplitType] = useState("equal");

  // Selected members and their exact shares
  const [selectedMembers, setSelectedMembers] = useState([]);
  const [shares, setShares] = useState({});

  // Fetch expenses and household members
  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const [expenseResponse, memberResponse] = await Promise.all([
        api.get("/expense/get-expenses"),
        api.get("/expense/gethousehole-members"),
      ]);

      setExpenses(expenseResponse.data.expenses || []);

      const fetchedMembers = memberResponse.data.members || [];

      setMembers(
        fetchedMembers
          .filter((item) => item.user)
          .map((item) => ({
            ...item.user,
            role: item.role,
          }))
      );
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load expenses"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Calculate total expenses
  const totalExpenses = useMemo(() => {
    return expenses.reduce(
      (total, expense) => total + expense.amount,
      0
    );
  }, [expenses]);

  // Calculate exact split total in paise
  const exactSplitTotal = useMemo(() => {
    return selectedMembers.reduce((total, id) => {
      const value = Number(shares[id]);

      if (!Number.isFinite(value) || value < 0) {
        return total;
      }

      return total + Math.round(value * 100);
    }, 0);
  }, [selectedMembers, shares]);

  const totalAmountInPaise = Math.round(Number(amount) * 100);

  const remainingAmount =
    totalAmountInPaise - exactSplitTotal;

  // Reset form
  const resetForm = () => {
    setTitle("");
    setAmount("");
    setCategory("grocery");
    setDate(new Date().toISOString().split("T")[0]);
    setNotes("");
    setPaidBy("");
    setPaymentMethod("upi");
    setSplitType("equal");
    setSelectedMembers([]);
    setShares({});
    setError("");
  };

  // Open modal
  const openModal = () => {
    resetForm();
    setShowModal(true);
  };

  // Select or exclude a member
  const toggleMember = (memberId) => {
    setSelectedMembers((previous) => {
      if (previous.includes(memberId)) {
        return previous.filter((id) => id !== memberId);
      }

      return [...previous, memberId];
    });
  };

  // Update exact amount
  const updateShare = (memberId, value) => {
    setShares((previous) => ({
      ...previous,
      [memberId]: value,
    }));
  };

  // Create expense
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!title.trim() || !amount || !paidBy) {
      setError("Please fill all required fields");
      return;
    }

    if (selectedMembers.length === 0) {
      setError("Please select at least one member");
      return;
    }

    if (
      !Number.isSafeInteger(totalAmountInPaise) ||
      totalAmountInPaise <= 0
    ) {
      setError("Please enter a valid amount");
      return;
    }

    let splits = [];

    if (splitType === "equal") {
      splits = selectedMembers.map((id) => ({
        user: id,
      }));
    } else {
      const invalidShare = selectedMembers.some((id) => {
        const value = shares[id];

        return (
          value === undefined ||
          value === "" ||
          !Number.isFinite(Number(value)) ||
          Number(value) < 0
        );
      });

      if (invalidShare) {
        setError(
          "Please enter a valid amount for every selected member"
        );
        return;
      }

      if (exactSplitTotal !== totalAmountInPaise) {
        setError(
          "The split amounts must equal the total bill amount"
        );
        return;
      }

      splits = selectedMembers.map((id) => ({
        user: id,
        amount: Number(shares[id]),
      }));
    }

    try {
      setSubmitting(true);

      const payload = {
        title: title.trim(),
        amount: Number(amount),
        category,
        date,
        notes,
        paidBy,
        paymentMethod,
        splitType,
        splits,
      };

      const response = await api.post(
        "/expense/create-expense",
        payload
      );

      setExpenses((previous) => [
        response.data.expense,
        ...previous,
      ]);

      setSuccess("Expense added successfully!");
      setShowModal(false);
      resetForm();
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to create expense"
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-[#176B50]">
        Loading expenses...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F6F8F6] p-4 sm:p-6 lg:p-8">
      {/* Page Header */}
      <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-[#1F2937] sm:text-3xl">
            Expenses
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Track and split your household expenses easily.
          </p>
        </div>

        <button
          onClick={openModal}
          className="rounded-xl bg-[#176B50] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#12543E]"
        >
          + Add Expense
        </button>
      </div>

      {/* Error / Success */}
      {error && !showModal && (
        <div className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-600">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-4 rounded-xl bg-green-50 p-3 text-sm text-green-700">
          {success}
        </div>
      )}

      {/* Summary Cards */}
      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">
            Total Household Expenses
          </p>
          <h2 className="mt-2 text-2xl font-bold text-[#176B50]">
            {formatMoney(totalExpenses)}
          </h2>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">
            Total Transactions
          </p>
          <h2 className="mt-2 text-2xl font-bold text-[#1F2937]">
            {expenses.length}
          </h2>
        </div>
      </div>

      {/* Expense History */}
      <div className="rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="border-b border-gray-100 p-5">
          <h2 className="text-lg font-bold text-[#1F2937]">
            Recent Expenses
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            All expenses in your selected household.
          </p>
        </div>

        {expenses.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <div className="mb-3 text-4xl">🧾</div>
            <h3 className="font-semibold text-[#1F2937]">
              No expenses yet
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              Start by adding your first household expense.
            </p>
            <button
              onClick={openModal}
              className="mt-5 rounded-xl bg-[#176B50] px-5 py-2.5 text-sm font-semibold text-white"
            >
              Add Your First Expense
            </button>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {expenses.map((expense) => (
              <div
                key={expense._id}
                className="p-5 transition hover:bg-gray-50"
              >
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                  <div className="flex gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#DDF2E7] text-xl">
                      {expense.category === "grocery"
                        ? "🛒"
                        : expense.category === "electricity"
                        ? "⚡"
                        : expense.category === "rent"
                        ? "🏠"
                        : expense.category === "food"
                        ? "🍕"
                        : "🧾"}
                    </div>

                    <div>
                      <h3 className="font-semibold text-[#1F2937]">
                        {expense.title}
                      </h3>

                      <p className="mt-1 text-xs capitalize text-gray-500">
                        {expense.category} ·{" "}
                        {new Date(expense.date).toLocaleDateString("en-IN")}
                      </p>

                      <p className="mt-2 text-sm text-gray-600">
                        Paid by{" "}
                        <span className="font-semibold text-[#176B50]">
                          {expense.paidBy?.name || "Unknown"}
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="sm:text-right">
                    <h3 className="text-lg font-bold text-[#1F2937]">
                      {formatMoney(expense.amount)}
                    </h3>
                    <span className="mt-1 inline-block rounded-full bg-[#DDF2E7] px-3 py-1 text-xs font-medium capitalize text-[#176B50]">
                      {expense.splitType} split
                    </span>
                  </div>
                </div>

                {/* Member Shares */}
                <div className="mt-4 rounded-xl bg-[#F6F8F6] p-3">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Expense Split
                  </p>

                  <div className="flex flex-wrap gap-2">
                    {expense.splits?.map((split, index) => (
                      <div
                        key={split._id || index}
                        className="rounded-lg border border-gray-100 bg-white px-3 py-2 text-xs text-gray-600"
                      >
                        {split.user?.name || "Member"}:{" "}
                        <span className="font-semibold text-[#176B50]">
                          {formatMoney(split.amount)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ADD EXPENSE MODAL */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-5">
          <div className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-gray-100 p-5">
              <div>
                <h2 className="text-xl font-bold text-[#1F2937]">
                  Add New Expense
                </h2>
                <p className="mt-1 text-xs text-gray-500">
                  Enter bill details and split between members.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="rounded-lg px-3 py-2 text-xl text-gray-500 hover:bg-gray-100"
              >
                ×
              </button>
            </div>

            {/* Modal Form */}
            <form
              onSubmit={handleSubmit}
              className="overflow-y-auto p-5"
            >
              {error && (
                <div className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-600">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {/* Title */}
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    Expense Title *
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Monthly Grocery"
                    required
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#176B50]"
                  />
                </div>

                {/* Amount */}
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    Total Amount (₹) *
                  </label>
                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="1200"
                    required
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#176B50]"
                  />
                </div>

                {/* Category */}
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    Category *
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm capitalize outline-none focus:border-[#176B50]"
                  >
                    {categories.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Date */}
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    Expense Date
                  </label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#176B50]"
                  />
                </div>

                {/* Payment Method */}
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    Payment Method *
                  </label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#176B50]"
                  >
                    <option value="upi">UPI</option>
                    <option value="cash">Cash</option>
                    <option value="bank">Bank Transfer</option>
                    <option value="card">Card</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                {/* Paid By */}
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    Paid By *
                  </label>
                  <select
                    value={paidBy}
                    onChange={(e) => setPaidBy(e.target.value)}
                    required
                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#176B50]"
                  >
                    <option value="">Select who paid</option>
                    {members.map((member) => (
                      <option key={member._id} value={member._id}>
                        {member.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Notes */}
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    Notes (Optional)
                  </label>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Add some details..."
                    rows={2}
                    className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#176B50]"
                  />
                </div>
              </div>

              {/* SPLIT SECTION */}
              <div className="mt-6 border-t border-gray-100 pt-5">
                <h3 className="font-bold text-[#1F2937]">
                  Split Expense
                </h3>

                <p className="mt-1 text-xs text-gray-500">
                  Select the household members who will share this expense.
                </p>

                {/* Split Type */}
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setSplitType("equal")}
                    className={`rounded-xl border p-3 text-sm font-semibold transition ${
                      splitType === "equal"
                        ? "border-[#176B50] bg-[#DDF2E7] text-[#176B50]"
                        : "border-gray-200 text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    Equal Split
                    <p className="mt-1 text-xs font-normal">
                      Divide equally
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSplitType("exact")}
                    className={`rounded-xl border p-3 text-sm font-semibold transition ${
                      splitType === "exact"
                        ? "border-[#176B50] bg-[#DDF2E7] text-[#176B50]"
                        : "border-gray-200 text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    Exact Split
                    <p className="mt-1 text-xs font-normal">
                      Custom amounts
                    </p>
                  </button>
                </div>

                {/* Members */}
                <div className="mt-4 space-y-3">
                  {members.map((member) => {
                    const selected = selectedMembers.includes(member._id);

                    return (
                      <div
                        key={member._id}
                        className={`rounded-xl border p-3 transition ${
                          selected
                            ? "border-[#176B50] bg-[#F7FCF9]"
                            : "border-gray-200 bg-white"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <input
                            type="checkbox"
                            checked={selected}
                            onChange={() => toggleMember(member._id)}
                            className="h-4 w-4 accent-[#176B50]"
                          />

                          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#DDF2E7] font-semibold text-[#176B50]">
                            {member.name?.charAt(0)?.toUpperCase()}
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-semibold text-[#1F2937]">
                              {member.name}
                            </p>
                            <p className="text-xs text-gray-500">
                              {selected ? "Included" : "Excluded"}
                            </p>
                          </div>

                          {selected && splitType === "equal" && amount && (
                            <span className="text-sm font-semibold text-[#176B50]">
                              {formatMoney(
                                Math.floor(
                                  totalAmountInPaise /
                                    selectedMembers.length
                                ) +
                                  (selectedMembers.indexOf(member._id) <
                                  totalAmountInPaise % selectedMembers.length
                                    ? 1
                                    : 0)
                              )}
                            </span>
                          )}

                          {selected && splitType === "exact" && (
                            <div className="w-28">
                              <input
                                type="number"
                                min="0"
                                step="0.01"
                                placeholder="Amount ₹"
                                value={shares[member._id] ?? ""}
                                onChange={(e) =>
                                  updateShare(member._id, e.target.value)
                                }
                                className="w-full rounded-lg border border-gray-200 px-2 py-2 text-sm outline-none focus:border-[#176B50]"
                              />
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}

                  {members.length === 0 && (
                    <p className="rounded-xl bg-gray-50 p-4 text-sm text-gray-500">
                      No active household members found.
                    </p>
                  )}
                </div>

                {/* Split Summary */}
                {selectedMembers.length > 0 && (
                  <div className="mt-4 rounded-xl bg-[#F6F8F6] p-4">
                    {splitType === "equal" ? (
                      <>
                        <p className="text-sm text-gray-600">
                          {selectedMembers.length} members selected
                        </p>
                        <p className="mt-1 text-sm font-semibold text-[#176B50]">
                          Total: {formatMoney(totalAmountInPaise)}
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                          Amounts are divided equally, with any paise
                          remainder distributed automatically.
                        </p>
                      </>
                    ) : (
                      <>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-500">
                            Entered Amount
                          </span>
                          <span className="font-bold text-[#1F2937]">
                            {formatMoney(exactSplitTotal)}
                          </span>
                        </div>

                        <div className="mt-2 flex justify-between text-sm">
                          <span className="text-gray-500">
                            Remaining Amount
                          </span>
                          <span
                            className={`font-bold ${
                              remainingAmount === 0
                                ? "text-green-600"
                                : remainingAmount < 0
                                ? "text-red-600"
                                : "text-orange-600"
                            }`}
                          >
                            {formatMoney(remainingAmount)}
                          </span>
                        </div>

                        <p className="mt-2 text-xs text-gray-500">
                          All selected members' amounts must equal the
                          total bill amount.
                        </p>
                      </>
                    )}
                  </div>
                )}
              </div>

              {/* Submit */}
              <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={
                    submitting ||
                    members.length === 0 ||
                    selectedMembers.length === 0 ||
                    !title.trim() ||
                    !amount ||
                    !paidBy ||
                    (splitType === "exact" &&
                      exactSplitTotal !== totalAmountInPaise)
                  }
                  className="rounded-xl bg-[#176B50] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#12543E] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {submitting ? "Saving..." : "Save Expense"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
