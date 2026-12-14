
"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import socket from "../../lib/socket";

const Balance = () => {
  const [balanceData, setBalanceData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Pending cash request states
  const [pendingRequests, setPendingRequests] = useState([]);
  const [requestLoading, setRequestLoading] = useState(false);
  const [requestError, setRequestError] = useState("");
  const [processingId, setProcessingId] = useState(null);

  // Cash settlement modal states
  const [showCashModal, setShowCashModal] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [amount, setAmount] = useState("");
  const [paymentProof, setPaymentProof] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [cashError, setCashError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Fetch balances
  const fetchBalances = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(
        "http://localhost:4000/balance/get-balance",
        { withCredentials: true }
      );

      setBalanceData(response.data);
    } catch (error) {
      setError(
        error.response?.data?.message ||
        "Failed to fetch balances"
      );
    } finally {
      setLoading(false);
    }
  };

  // Fetch pending cash requests
  const fetchPendingRequests = async () => {
    try {
      setRequestLoading(true);
      setRequestError("");

      const response = await axios.get(
        "http://localhost:4000/settlement/pending-requests",
        {
          withCredentials: true,
        }
      );

      setPendingRequests(
        response.data.pendingRequests || []
      );
    } catch (error) {
      setRequestError(
        error.response?.data?.message ||
        "Failed to fetch pending requests"
      );
    } finally {
      setRequestLoading(false);
    }
  };

  // // Initial API calls + Socket.IO listener
  // useEffect(() => {
  //   fetchBalances();
  //   fetchPendingRequests();

  //   // Listen for new settlement requests
  //   const handleNewSettlementRequest = (data) => {
  //     console.log(
  //       "New settlement request received:",
  //       data
  //     );

  //     // Fetch latest pending requests from database
  //     fetchPendingRequests();
  //   };

  //   // Register listener before connecting
  //   socket.on(
  //     "newSettlementRequest",
  //     handleNewSettlementRequest
  //   );

  //   // Connect only if not already connected
  //   if (!socket.connected) {
  //     socket.connect();
  //   }

  //   return () => {
  //     socket.off(
  //       "newSettlementRequest",
  //       handleNewSettlementRequest
  //     );
  //   };
  // }, []);
  useEffect(() => {
  fetchBalances();
  fetchPendingRequests();

  const handleNewSettlementRequest = (data) => {
    console.log(" New settlement request received:", data);
    fetchPendingRequests();
  };

  socket.on("newSettlementRequest", handleNewSettlementRequest);

  if (!socket.connected) {
    socket.connect();
  }

  return () => {
    socket.off("newSettlementRequest", handleNewSettlementRequest);
  };
}, []);







  // Format amount (paise to rupees)
  const formatAmount = (amount) => {
    return `₹${(amount / 100).toFixed(2)}`;
  };

  // Open cash settlement modal
  const openCashModal = (transaction) => {
    setSelectedTransaction(transaction);

    setAmount(
      (transaction.amount / 100).toFixed(2)
    );

    setPaymentProof(null);
    setCashError("");
    setSuccessMessage("");

    setShowCashModal(true);
  };

  // Close modal
  const closeCashModal = () => {
    if (submitting) return;

    setShowCashModal(false);
    setSelectedTransaction(null);
    setAmount("");
    setPaymentProof(null);
    setCashError("");
  };

  // Create cash settlement
  const handleCashSettlement = async (e) => {
    e.preventDefault();

    try {
      setCashError("");

      if (!selectedTransaction) return;

      const amountInPaise = Math.round(
        Number(amount) * 100
      );

      if (
        !amount ||
        !Number.isSafeInteger(amountInPaise) ||
        amountInPaise <= 0
      ) {
        setCashError("Please enter a valid amount.");
        return;
      }

      if (
        amountInPaise > selectedTransaction.amount
      ) {
        setCashError(
          `Maximum payable amount is ${formatAmount(
            selectedTransaction.amount
          )}`
        );
        return;
      }

      if (!paymentProof) {
        setCashError(
          "Please upload payment proof image."
        );
        return;
      }

      const formData = new FormData();

      formData.append(
        "toUser",
        selectedTransaction.toUser._id
      );

      formData.append(
        "amount",
        amountInPaise
      );

      formData.append(
        "paymentProof",
        paymentProof
      );

      setSubmitting(true);

      const response = await axios.post(
        "http://localhost:4000/settlement/cash-settlement",
        formData,
        {
          withCredentials: true,
        }
      );

      setSuccessMessage(
        response.data.message ||
        "Cash settlement request sent successfully!"
      );

      setShowCashModal(false);
      setSelectedTransaction(null);
      setAmount("");
      setPaymentProof(null);

      // Refresh sender's balance
      await fetchBalances();

    } catch (error) {
      setCashError(
        error.response?.data?.message ||
        "Failed to send cash settlement request."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Accept cash settlement request
  const handleAcceptRequest = async (settlementId) => {
    try {
      setProcessingId(settlementId);

      const response = await axios.patch(
        `http://localhost:4000/settlement/${settlementId}/accept`,
        {},
        {
          withCredentials: true,
        }
      );

      setSuccessMessage(
        response.data.message ||
        "Payment accepted successfully!"
      );

      // Refresh pending requests and balances
      await Promise.all([
        fetchPendingRequests(),
        fetchBalances(),
      ]);

    } catch (error) {
      alert(
        error.response?.data?.message ||
        "Failed to accept payment."
      );
    } finally {
      setProcessingId(null);
    }
  };

  // Reject cash settlement request
  const handleRejectRequest = async (settlementId) => {
    try {
      setProcessingId(settlementId);

      const response = await axios.patch(
        `http://localhost:4000/settlement/${settlementId}/reject`,
        {},
        {
          withCredentials: true,
        }
      );

      setSuccessMessage(
        response.data.message ||
        "Payment request rejected."
      );

      // Remove rejected request from pending list
      await fetchPendingRequests();

    } catch (error) {
      alert(
        error.response?.data?.message ||
        "Failed to reject payment."
      );
    } finally {
      setProcessingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-gray-500">
          Loading balances...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 text-center">
        <p className="text-red-500">{error}</p>

        <button
          onClick={fetchBalances}
          className="mt-4 rounded-lg bg-[#176B50] px-5 py-2 text-white"
        >
          Retry
        </button>
      </div>
    );
  }

  const members = balanceData?.members || [];
  const transactions = balanceData?.transactions || [];
  const myBalance = balanceData?.myBalance;

  const youOwe = myBalance?.netBalance < 0
    ? Math.abs(myBalance.netBalance)
    : 0;

  const youWillGet = myBalance?.netBalance > 0
    ? myBalance.netBalance
    : 0;

  const myId = myBalance?.user?._id;

  const myTransactions = transactions.filter(
    (transaction) =>
      transaction.fromUser._id === myId ||
      transaction.toUser._id === myId
  );

  return (
    <div className="space-y-6 p-4 md:p-6">

      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-800">
          Balances
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Track who owes whom in your household.
        </p>
      </div>

      {/* Success Message */}
      {successMessage && (
        <div className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          {successMessage}
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

        <div className="rounded-xl border border-green-100 bg-green-50 p-5">
          <p className="text-sm font-medium text-green-700">
            You will get
          </p>

          <h2 className="mt-2 text-3xl font-bold text-green-700">
            {formatAmount(youWillGet)}
          </h2>
        </div>

        <div className="rounded-xl border border-red-100 bg-red-50 p-5">
          <p className="text-sm font-medium text-red-700">
            You owe
          </p>

          <h2 className="mt-2 text-3xl font-bold text-red-700">
            {formatAmount(youOwe)}
          </h2>
        </div>

      </div>

      {/* My Overview */}
      <div className="rounded-xl border border-gray-200 bg-white p-5">

        <h2 className="font-semibold text-gray-800">
          My Overview
        </h2>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">

          <div>
            <p className="text-sm text-gray-500">
              Total Paid
            </p>

            <p className="mt-1 text-lg font-semibold">
              {formatAmount(myBalance?.totalPaid || 0)}
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-500">
              My Expense Share
            </p>

            <p className="mt-1 text-lg font-semibold">
              {formatAmount(myBalance?.totalShare || 0)}
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-500">
              Net Balance
            </p>

            <p
              className={`mt-1 text-lg font-semibold ${
                myBalance?.netBalance >= 0
                  ? "text-green-600"
                  : "text-red-600"
              }`}
            >
              {formatAmount(
                Math.abs(myBalance?.netBalance || 0)
              )}
            </p>
          </div>

        </div>
      </div>

      {/* Pending Cash Requests */}
      <div className="rounded-xl border border-gray-200 bg-white p-5">

        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-semibold text-gray-800">
            Pending Cash Requests
          </h2>

          <span className="rounded-full bg-yellow-100 px-3 py-1 text-xs font-semibold text-yellow-700">
            {pendingRequests.length} Pending
          </span>
        </div>

        {requestError && (
          <div className="mt-3 text-sm text-red-500">
            {requestError}

            <button
              onClick={fetchPendingRequests}
              className="ml-2 font-semibold underline"
            >
              Retry
            </button>
          </div>
        )}

        {requestLoading ? (

          <p className="py-8 text-center text-sm text-gray-500">
            Loading pending requests...
          </p>

        ) : pendingRequests.length === 0 ? (

          <div className="py-8 text-center">
            <p className="font-medium text-gray-600">
              No pending cash requests
            </p>

            <p className="mt-1 text-sm text-gray-400">
              New payment requests will appear here.
            </p>
          </div>

        ) : (

          <div className="mt-4 space-y-4">

            {pendingRequests.map((request) => (

              <div
                key={request._id}
                className="rounded-xl border border-yellow-200 bg-yellow-50/40 p-4"
              >

                <div className="flex flex-col justify-between gap-4 sm:flex-row">

                  {/* Request Details */}
                  <div>

                    <p className="font-semibold text-gray-800">
                      {request.fromUser?.name || "Unknown User"}
                    </p>

                    <p className="mt-1 text-sm text-gray-500">
                      Sent you a cash payment request.
                    </p>

                    <p className="mt-3 text-2xl font-bold text-[#176B50]">
                      {formatAmount(request.amount)}
                    </p>

                    <span className="mt-2 inline-block rounded-full bg-yellow-100 px-3 py-1 text-xs font-semibold text-yellow-700">
                      Pending
                    </span>

                  </div>

                  {/* Actions */}
                  <div className="flex flex-col gap-2 sm:min-w-40">

                    {request.paymentProof?.url && (
                      <a
                        href={request.paymentProof.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-lg border border-[#176B50] px-4 py-2 text-center text-sm font-medium text-[#176B50] hover:bg-green-50"
                      >
                        View Payment Proof
                      </a>
                    )}

                    <button
                      onClick={() =>
                        handleAcceptRequest(request._id)
                      }
                      disabled={processingId === request._id}
                      className="rounded-lg bg-[#176B50] px-4 py-2 text-sm font-medium text-white hover:bg-[#12563f] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {processingId === request._id
                        ? "Processing..."
                        : "Accept"}
                    </button>

                    <button
                      onClick={() =>
                        handleRejectRequest(request._id)
                      }
                      disabled={processingId === request._id}
                      className="rounded-lg border border-red-300 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Reject
                    </button>

                  </div>

                </div>

              </div>

            ))}

          </div>

        )}

      </div>

      {/* Suggested Settlements */}
      <div className="rounded-xl border border-gray-200 bg-white p-5">

        <h2 className="font-semibold text-gray-800">
          Suggested Settlements
        </h2>

        <p className="mt-1 text-sm text-gray-500">
          Payments assigned using debt simplification.
        </p>

        {myTransactions.length === 0 ? (

          <div className="py-10 text-center">
            <p className="font-medium text-green-600">
              All settled up!
            </p>

            <p className="mt-1 text-sm text-gray-500">
              You have no pending payments.
            </p>
          </div>

        ) : (

          <div className="mt-4 space-y-3">

            {myTransactions.map((transaction, index) => {

              const isPayer =
                transaction.fromUser._id === myId;

              const person = isPayer
                ? transaction.toUser
                : transaction.fromUser;

              return (
                <div
                  key={transaction._id || index}
                  className="flex flex-col justify-between gap-3 rounded-lg border border-gray-100 p-4 sm:flex-row sm:items-center"
                >

                  <div>
                    <p className="font-semibold text-gray-800">
                      {isPayer
                        ? `Pay ${person.name}`
                        : `${person.name} pays you`}
                    </p>

                    <p className="mt-1 text-xs text-gray-500">
                      {isPayer
                        ? "You need to pay"
                        : "You will receive"}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">

                    <p
                      className={`text-lg font-bold ${
                        isPayer
                          ? "text-red-600"
                          : "text-green-600"
                      }`}
                    >
                      {formatAmount(transaction.amount)}
                    </p>

                    {isPayer && (

                      <div className="flex flex-wrap gap-2">

                        <button
                          onClick={() =>
                            openCashModal(transaction)
                          }
                          className="rounded-lg bg-[#176B50] px-4 py-2 text-sm font-medium text-white hover:bg-[#12563f]"
                        >
                          Pay by Cash
                        </button>

                        <button
                          onClick={() => {
                            alert(
                              "Online payment functionality will be added later."
                            );
                          }}
                          className="rounded-lg border border-[#176B50] px-4 py-2 text-sm font-medium text-[#176B50] hover:bg-green-50"
                        >
                          Pay Online
                        </button>

                      </div>

                    )}

                  </div>
                </div>
              );
            })}

          </div>

        )}
      </div>

      {/* All Members */}
      <div className="rounded-xl border border-gray-200 bg-white p-5">

        <h2 className="font-semibold text-gray-800">
          All Members
        </h2>

        <div className="mt-4 divide-y divide-gray-100">

          {members.map((member) => (

            <div
              key={member.user._id}
              className="flex items-center justify-between gap-3 py-4"
            >

              <div>
                <p className="font-medium text-gray-800">
                  {member.user.name}

                  {member.user._id === myId && (
                    <span className="ml-2 text-xs text-[#176B50]">
                      (You)
                    </span>
                  )}
                </p>

                <p className="text-xs text-gray-500">
                  Paid: {formatAmount(member.totalPaid)}
                </p>
              </div>

              <div className="text-right">

                <p
                  className={`font-semibold ${
                    member.netBalance >= 0
                      ? "text-green-600"
                      : "text-red-600"
                  }`}
                >
                  {member.netBalance > 0
                    ? `+${formatAmount(member.netBalance)}`
                    : formatAmount(member.netBalance)}
                </p>

                <p className="text-xs text-gray-500">
                  {member.netBalance > 0
                    ? "Gets money"
                    : member.netBalance < 0
                    ? "Owes money"
                    : "Settled"}
                </p>

              </div>

            </div>

          ))}

        </div>
      </div>

      {/* Cash Settlement Modal */}
      {showCashModal && selectedTransaction && (

        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">

          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">

            <div className="mb-5 flex items-center justify-between">

              <div>
                <h2 className="text-xl font-bold text-gray-800">
                  Cash Settlement
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Send payment confirmation to{" "}
                  {selectedTransaction.toUser.name}.
                </p>
              </div>

              <button
                onClick={closeCashModal}
                disabled={submitting}
                className="text-2xl text-gray-400 hover:text-gray-700"
              >
                &times;
              </button>

            </div>

            <form
              onSubmit={handleCashSettlement}
              className="space-y-4"
            >

              {/* Receiver */}
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Paying To
                </label>

                <input
                  type="text"
                  value={selectedTransaction.toUser.name}
                  readOnly
                  className="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-600"
                />
              </div>

              {/* Maximum Amount */}
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Maximum Payable Amount
                </label>

                <input
                  type="text"
                  value={formatAmount(selectedTransaction.amount)}
                  readOnly
                  className="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm font-semibold text-gray-700"
                />
              </div>

              {/* Amount */}
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Payment Amount (₹)
                </label>

                <input
                  type="number"
                  min="0.01"
                  max={(selectedTransaction.amount / 100).toFixed(2)}
                  step="0.01"
                  value={amount}
                  onChange={(e) =>
                    setAmount(e.target.value)
                  }
                  placeholder="Enter amount"
                  required
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-[#176B50]"
                />
              </div>

              {/* Payment Proof */}
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Payment Proof Image
                </label>

                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => {
                    setPaymentProof(
                      e.target.files?.[0] || null
                    );
                    setCashError("");
                  }}
                  required
                  className="w-full rounded-lg border border-gray-300 p-3 text-sm file:mr-3 file:rounded-md file:border-0 file:bg-green-50 file:px-3 file:py-2 file:text-[#176B50]"
                />

                <p className="mt-1 text-xs text-gray-500">
                  Upload JPEG, PNG or WebP image (Max 5 MB).
                </p>

                {paymentProof && (
                  <p className="mt-2 text-xs text-green-600">
                    Selected: {paymentProof.name}
                  </p>
                )}
              </div>

              {/* Error */}
              {cashError && (
                <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                  {cashError}
                </div>
              )}

              {/* Buttons */}
              <div className="flex gap-3 pt-2">

                <button
                  type="button"
                  onClick={closeCashModal}
                  disabled={submitting}
                  className="w-1/2 rounded-lg border border-gray-300 px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-1/2 rounded-lg bg-[#176B50] px-4 py-3 text-sm font-medium text-white hover:bg-[#12563f] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? "Sending..." : "Pay"}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

    </div>
  );
};

export default Balance;
