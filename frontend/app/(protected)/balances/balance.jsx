
"use client";

import { useEffect, useState } from "react";
import api from "@/axios/api";
import socket from "../../lib/socket";
import { useHousehold } from "../../context/householdContext";

import {
  Wallet,
  ArrowUpRight,
  ArrowDownLeft,
  ReceiptText,
  Users,
  Clock3,
  CheckCircle2,
  XCircle,
  Eye,
  LoaderCircle,
  RefreshCw,
  X,
  Banknote,
  ShieldCheck,
  TrendingUp,
  TrendingDown,
  AlertCircle,
  CreditCard,
  CircleDollarSign,
} from "lucide-react";

const Balance = () => {
  const { hasPermission, householdLoading } = useHousehold();

  const canViewBalance = hasPermission("balance:view");
  const canCreateSettlement = hasPermission("settlement:create");

  const [balanceData, setBalanceData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [pendingRequests, setPendingRequests] = useState([]);
  const [requestLoading, setRequestLoading] = useState(false);
  const [requestError, setRequestError] = useState("");
  const [processingId, setProcessingId] = useState(null);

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

      const response = await api.get("/balance/get-balance");

      setBalanceData(response.data);
    } catch (error) {
      setError(
        error.response?.data?.message || "Failed to fetch balances"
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

      const response = await api.get("/settlement/pending-requests");

      setPendingRequests(response.data.pendingRequests || []);
    } catch (error) {
      setRequestError(
        error.response?.data?.message ||
          "Failed to fetch pending requests"
      );
    } finally {
      setRequestLoading(false);
    }
  };

  // Refresh all settlement-related data
  const refreshSettlementData = () => {
    fetchBalances();
    fetchPendingRequests();
  };

  // Initial API calls and Socket.IO listeners
  useEffect(() => {
    if (householdLoading || !canViewBalance) return;

    fetchBalances();
    fetchPendingRequests();

    const handleSettlementUpdate = () => {
      refreshSettlementData();
    };

    socket.on("newSettlementRequest", handleSettlementUpdate);
    socket.on("balanceUpdated", handleSettlementUpdate);

    return () => {
      socket.off("newSettlementRequest", handleSettlementUpdate);
      socket.off("balanceUpdated", handleSettlementUpdate);
    };
  }, [householdLoading, canViewBalance]);

  // Format paise into rupees
  const formatAmount = (value = 0) => {
    return `₹${(value / 100).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  // Open cash settlement modal
  const openCashModal = (transaction) => {
    if (!canCreateSettlement) return;

    setSelectedTransaction(transaction);
    setAmount((transaction.amount / 100).toFixed(2));
    setPaymentProof(null);
    setCashError("");
    setSuccessMessage("");
    setShowCashModal(true);
  };

  // Close cash modal
  const closeCashModal = () => {
    if (submitting) return;

    setShowCashModal(false);
    setSelectedTransaction(null);
    setAmount("");
    setPaymentProof(null);
    setCashError("");
  };

  // Validate payment proof
  const handleProofChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setCashError("Only JPEG, PNG and WebP images are allowed.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setCashError("Image size must be less than 5 MB.");
      e.target.value = "";
      return;
    }

    setPaymentProof(file);
    setCashError("");
  };

  // Create cash settlement
  const handleCashSettlement = async (e) => {
    e.preventDefault();

    if (!canCreateSettlement || submitting) return;

    setCashError("");
    setSuccessMessage("");

    if (!selectedTransaction) {
      setCashError("Transaction information is missing.");
      return;
    }

    const amountInPaise = Math.round(Number(amount) * 100);

    if (
      !amount ||
      !Number.isSafeInteger(amountInPaise) ||
      amountInPaise <= 0
    ) {
      setCashError("Please enter a valid amount.");
      return;
    }

    if (amountInPaise > selectedTransaction.amount) {
      setCashError(
        `Maximum payable amount is ${formatAmount(
          selectedTransaction.amount
        )}`
      );
      return;
    }

    if (!paymentProof) {
      setCashError("Please upload payment proof image.");
      return;
    }

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(paymentProof.type)) {
      setCashError("Only JPEG, PNG and WebP images are allowed.");
      return;
    }

    if (paymentProof.size > 5 * 1024 * 1024) {
      setCashError("Image size must be less than 5 MB.");
      return;
    }

    const receiverId =
      selectedTransaction.toUser?._id ||
      selectedTransaction.toUser;

    if (!receiverId) {
      setCashError("Receiver information is missing.");
      return;
    }

    const formData = new FormData();

    formData.append("toUser", String(receiverId));
    formData.append("amount", String(amountInPaise));
    formData.append("paymentProof", paymentProof);

    try {
      setSubmitting(true);

      // Do not manually set Content-Type.
      // Axios/browser will automatically add multipart boundary.
      const response = await api.post(
        "/settlement/cash-settlement",
        formData
      );

      setSuccessMessage(
        response.data.message ||
          "Cash settlement request sent successfully!"
      );

      setShowCashModal(false);
      setSelectedTransaction(null);
      setAmount("");
      setPaymentProof(null);

      await Promise.all([
        fetchBalances(),
        fetchPendingRequests(),
      ]);
    } catch (error) {
      console.error(
        "Cash settlement error:",
        error.response?.data || error
      );

      setCashError(
        error.response?.data?.message ||
          "Failed to send cash settlement request."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Accept cash settlement
  const handleAcceptRequest = async (settlementId) => {
    try {
      setProcessingId(settlementId);

      const response = await api.patch(
        `/settlement/${settlementId}/accept`,
        {}
      );

      setSuccessMessage(
        response.data.message || "Payment accepted successfully!"
      );

      await Promise.all([
        fetchPendingRequests(),
        fetchBalances(),
      ]);
    } catch (error) {
      alert(
        error.response?.data?.message || "Failed to accept payment."
      );
    } finally {
      setProcessingId(null);
    }
  };

  // Reject cash settlement
  const handleRejectRequest = async (settlementId) => {
    try {
      setProcessingId(settlementId);

      const response = await api.patch(
        `/settlement/${settlementId}/reject`,
        {}
      );

      setSuccessMessage(
        response.data.message || "Payment request rejected."
      );

      await Promise.all([
        fetchPendingRequests(),
        fetchBalances(),
      ]);
    } catch (error) {
      alert(
        error.response?.data?.message || "Failed to reject payment."
      );
    } finally {
      setProcessingId(null);
    }
  };

  // Loading household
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

  // Permission check
  if (!canViewBalance) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-6 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F1F0E9]">
          <ShieldCheck className="h-8 w-8 text-[#8B948C]" />
        </div>

        <h2 className="mt-5 text-xl font-bold text-[#20382F]">
          Access Denied
        </h2>

        <p className="mt-2 max-w-sm text-sm leading-6 text-[#7A857D]">
          You don't have permission to view household balances.
        </p>
      </div>
    );
  }

  // Loading balances
  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex items-center gap-3 text-[#64736B]">
          <LoaderCircle className="h-5 w-5 animate-spin text-[#176B50]" />
          <span className="text-sm font-medium">
            Loading your balances...
          </span>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-6 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50">
          <AlertCircle className="h-7 w-7 text-red-500" />
        </div>

        <p className="mt-4 text-sm font-medium text-[#20382F]">
          Something went wrong
        </p>

        <p className="mt-1 text-sm text-[#89938B]">{error}</p>

        <button
          onClick={refreshSettlementData}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#176B50] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#12563F]"
        >
          <RefreshCw size={15} />
          Try Again
        </button>
      </div>
    );
  }

  const members = balanceData?.members || [];
  const transactions = balanceData?.transactions || [];
  const myBalance = balanceData?.myBalance;

  const youOwe =
    myBalance?.netBalance < 0
      ? Math.abs(myBalance.netBalance)
      : 0;

  const youWillGet =
    myBalance?.netBalance > 0
      ? myBalance.netBalance
      : 0;

  const myId = myBalance?.user?._id;

  const myTransactions = transactions.filter(
    (transaction) =>
      transaction.fromUser?._id === myId ||
      transaction.toUser?._id === myId
  );

  return (
    <div className="min-h-screen space-y-7 bg-[#F6F7F3] p-4 md:p-7 lg:p-8">

      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E2EEE5]">
              <Wallet className="h-5 w-5 text-[#176B50]" />
            </div>

            <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#8B968D]">
              Household finances
            </span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-[#20382F] md:text-3xl">
            Balances
          </h1>

          <p className="mt-1.5 text-sm text-[#7B877F]">
            Keep track of shared expenses and settle up with your flatmates.
          </p>
        </div>

        <button
          onClick={refreshSettlementData}
          className="inline-flex w-fit items-center gap-2 rounded-xl border border-[#E5E9E1] bg-white px-4 py-2.5 text-sm font-semibold text-[#52645A] shadow-sm transition hover:border-[#B7D1C0] hover:bg-[#F7FAF6]"
        >
          <RefreshCw size={15} />
          Refresh
        </button>
      </div>

      {/* Success Message */}
      {successMessage && (
        <div className="flex items-start justify-between gap-3 rounded-2xl border border-[#CDE4D2] bg-[#EAF5EC] px-4 py-3.5 text-sm text-[#176B50]">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={18} className="shrink-0" />
            <span className="font-medium">{successMessage}</span>
          </div>

          <button
            onClick={() => setSuccessMessage("")}
            className="shrink-0 rounded-lg p-1 hover:bg-[#D8EBDD]"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Main Balance Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

        {/* You will get */}
        <div className="relative overflow-hidden rounded-3xl bg-[#176B50] p-6 text-white shadow-[0_8px_25px_rgba(23,107,80,0.12)] md:p-7">
          <div className="absolute -right-10 -top-12 h-44 w-44 rounded-full border-[28px] border-white/[0.06]" />
          <div className="absolute -bottom-16 right-24 h-36 w-36 rounded-full bg-white/[0.04]" />

          <div className="relative z-10 flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2 text-sm font-medium text-white/75">
                <ArrowDownLeft size={17} />
                You will receive
              </div>

              <h2 className="mt-4 text-3xl font-bold tracking-tight md:text-4xl">
                {formatAmount(youWillGet)}
              </h2>

              <p className="mt-2 text-xs text-white/65">
                Money your flatmates owe you
              </p>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15">
              <TrendingUp size={24} />
            </div>
          </div>

          <div className="relative z-10 mt-7 flex items-center gap-2 border-t border-white/15 pt-4 text-xs text-white/75">
            <CheckCircle2 size={15} />
            Your receivable balance
          </div>
        </div>

        {/* You owe */}
        <div className="relative overflow-hidden rounded-3xl border border-[#F0DDD5] bg-[#FFF9F5] p-6 shadow-[0_8px_25px_rgba(100,70,50,0.04)] md:p-7">
          <div className="absolute -right-10 -top-12 h-44 w-44 rounded-full border-[28px] border-[#D9A18B]/[0.08]" />

          <div className="relative z-10 flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2 text-sm font-medium text-[#A56D5B]">
                <ArrowUpRight size={17} />
                You need to pay
              </div>

              <h2 className="mt-4 text-3xl font-bold tracking-tight text-[#9D5E4D] md:text-4xl">
                {formatAmount(youOwe)}
              </h2>

              <p className="mt-2 text-xs text-[#B18B7E]">
                Your pending payments to flatmates
              </p>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F5E5DE]">
              <TrendingDown size={24} className="text-[#A56D5B]" />
            </div>
          </div>

          <div className="relative z-10 mt-7 flex items-center gap-2 border-t border-[#EEDFD8] pt-4 text-xs text-[#A98275]">
            <ReceiptText size={15} />
            Your payable balance
          </div>
        </div>
      </div>

      {/* My Overview */}
      <section className="overflow-hidden rounded-3xl border border-[#E8EAE3] bg-white shadow-[0_3px_15px_rgba(30,50,35,0.025)]">
        <div className="flex items-center gap-3 border-b border-[#EEF0EA] px-5 py-5 md:px-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EFF4ED]">
            <CircleDollarSign className="h-5 w-5 text-[#176B50]" />
          </div>

          <div>
            <h2 className="font-bold text-[#20382F]">My Overview</h2>
            <p className="mt-0.5 text-xs text-[#929B93]">
              Your personal expense summary
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 divide-y divide-[#EEF0EA] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          <div className="px-5 py-5 md:px-6">
            <p className="text-sm text-[#89938B]">Total Paid</p>
            <p className="mt-2 text-2xl font-bold text-[#20382F]">
              {formatAmount(myBalance?.totalPaid || 0)}
            </p>
            <p className="mt-1 text-xs text-[#A0A9A1]">
              Expenses paid by you
            </p>
          </div>

          <div className="px-5 py-5 md:px-6">
            <p className="text-sm text-[#89938B]">My Expense Share</p>
            <p className="mt-2 text-2xl font-bold text-[#20382F]">
              {formatAmount(myBalance?.totalShare || 0)}
            </p>
            <p className="mt-1 text-xs text-[#A0A9A1]">
              Your share of expenses
            </p>
          </div>

          <div className="px-5 py-5 md:px-6">
            <p className="text-sm text-[#89938B]">Net Balance</p>
            <p
              className={`mt-2 text-2xl font-bold ${
                myBalance?.netBalance >= 0
                  ? "text-[#176B50]"
                  : "text-[#B46C59]"
              }`}
            >
              {myBalance?.netBalance < 0 ? "-" : "+"}
              {formatAmount(Math.abs(myBalance?.netBalance || 0))}
            </p>
            <p className="mt-1 text-xs text-[#A0A9A1]">
              {myBalance?.netBalance > 0
                ? "You are owed money"
                : myBalance?.netBalance < 0
                ? "You owe money"
                : "Everything is settled"}
            </p>
          </div>
        </div>
      </section>

      {/* Pending Cash Requests */}
      <section className="overflow-hidden rounded-3xl border border-[#E8EAE3] bg-white shadow-[0_3px_15px_rgba(30,50,35,0.025)]">
        <div className="flex flex-col justify-between gap-3 border-b border-[#EEF0EA] px-5 py-5 sm:flex-row sm:items-center md:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FBF2E2]">
              <Clock3 className="h-5 w-5 text-[#B58A42]" />
            </div>

            <div>
              <h2 className="font-bold text-[#20382F]">
                Pending Cash Requests
              </h2>
              <p className="mt-0.5 text-xs text-[#929B93]">
                Review and confirm payments received
              </p>
            </div>
          </div>

          <span className="flex w-fit items-center gap-1.5 rounded-full bg-[#FBF2E2] px-3 py-1.5 text-xs font-bold text-[#A77B32]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#C99A43]" />
            {pendingRequests.length} Pending
          </span>
        </div>

        <div className="p-5 md:p-6">
          {requestError && (
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-600">
              <span>{requestError}</span>

              <button
                onClick={fetchPendingRequests}
                className="font-semibold underline"
              >
                Retry
              </button>
            </div>
          )}

          {requestLoading ? (
            <div className="flex items-center justify-center gap-2 py-10 text-sm text-[#929B93]">
              <LoaderCircle size={17} className="animate-spin text-[#176B50]" />
              Loading pending requests...
            </div>
          ) : pendingRequests.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EFF4ED]">
                <CheckCircle2 className="h-7 w-7 text-[#176B50]" />
              </div>

              <p className="mt-4 font-semibold text-[#20382F]">
                No pending requests
              </p>

              <p className="mt-1 text-sm text-[#929B93]">
                You're all caught up! New payment requests will appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {pendingRequests.map((request) => (
                <div
                  key={request._id}
                  className="rounded-2xl border border-[#F0E8D8] bg-[#FFFCF6] p-4 md:p-5"
                >
                  <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                    <div className="flex items-start gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F6EBD6] text-sm font-bold text-[#A77B32]">
                        {request.fromUser?.name?.charAt(0)?.toUpperCase() || "U"}
                      </div>

                      <div>
                        <p className="font-semibold text-[#20382F]">
                          {request.fromUser?.name || "Unknown User"}
                        </p>

                        <p className="mt-1 text-xs text-[#929B93]">
                          Sent you a cash payment request
                        </p>

                        <p className="mt-3 text-2xl font-bold text-[#176B50]">
                          {formatAmount(request.amount)}
                        </p>

                        <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-[#FBF0D9] px-2.5 py-1 text-[11px] font-bold text-[#A77B32]">
                          <Clock3 size={12} />
                          Awaiting confirmation
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2 sm:min-w-[175px]">
                      {request.paymentProof?.url && (
                        <a
                          href={request.paymentProof.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#DCE6DC] bg-white px-4 py-2.5 text-sm font-semibold text-[#176B50] transition hover:bg-[#F1F6F0]"
                        >
                          <Eye size={15} />
                          View Payment Proof
                        </a>
                      )}

                      <button
                        onClick={() => handleAcceptRequest(request._id)}
                        disabled={processingId === request._id}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#176B50] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#12563F] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {processingId === request._id ? (
                          <LoaderCircle size={16} className="animate-spin" />
                        ) : (
                          <CheckCircle2 size={16} />
                        )}
                        Accept Payment
                      </button>

                      <button
                        onClick={() => handleRejectRequest(request._id)}
                        disabled={processingId === request._id}
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#F0D8D2] bg-white px-4 py-2.5 text-sm font-semibold text-[#B46C59] transition hover:bg-[#FFF5F2] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <XCircle size={16} />
                        Reject
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Suggested Settlements */}
      <section className="overflow-hidden rounded-3xl border border-[#E8EAE3] bg-white shadow-[0_3px_15px_rgba(30,50,35,0.025)]">
        <div className="border-b border-[#EEF0EA] px-5 py-5 md:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAF2EB]">
              <ArrowUpRight className="h-5 w-5 text-[#176B50]" />
            </div>

            <div>
              <h2 className="font-bold text-[#20382F]">
                Suggested Settlements
              </h2>
              <p className="mt-0.5 text-xs text-[#929B93]">
                Simplified payments between household members
              </p>
            </div>
          </div>
        </div>

        <div className="p-5 md:p-6">
          {myTransactions.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EAF4EC]">
                <CheckCircle2 className="h-7 w-7 text-[#176B50]" />
              </div>

              <p className="mt-4 font-semibold text-[#20382F]">
                All settled up!
              </p>

              <p className="mt-1 text-sm text-[#929B93]">
                You have no pending payments right now.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {myTransactions.map((transaction, index) => {
                const isPayer = transaction.fromUser._id === myId;

                const person = isPayer
                  ? transaction.toUser
                  : transaction.fromUser;

                return (
                  <div
                    key={transaction._id || index}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-[#ECEFE8] bg-[#FCFDFB] p-4 transition hover:border-[#D5E4D7] sm:flex-row sm:items-center md:p-5"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                          isPayer
                            ? "bg-[#F8EAE4] text-[#AD6B56]"
                            : "bg-[#E8F2E9] text-[#176B50]"
                        }`}
                      >
                        {isPayer ? (
                          <ArrowUpRight size={20} />
                        ) : (
                          <ArrowDownLeft size={20} />
                        )}
                      </div>

                      <div>
                        <p className="font-semibold text-[#20382F]">
                          {isPayer
                            ? `Pay ${person.name}`
                            : `${person.name} pays you`}
                        </p>

                        <p className="mt-1 text-xs text-[#929B93]">
                          {isPayer
                            ? "You need to pay this amount"
                            : "You will receive this amount"}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
                      <p
                        className={`text-xl font-bold ${
                          isPayer ? "text-[#AD6B56]" : "text-[#176B50]"
                        }`}
                      >
                        {formatAmount(transaction.amount)}
                      </p>

                      {isPayer && canCreateSettlement && (
                        <div className="flex flex-wrap gap-2">
                          <button
                            onClick={() => openCashModal(transaction)}
                            className="inline-flex items-center gap-2 rounded-xl bg-[#176B50] px-3.5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#12563F] sm:text-sm"
                          >
                            <Banknote size={16} />
                            Pay by Cash
                          </button>

                          <button
                            onClick={() =>
                              alert(
                                "Online payment functionality will be added later."
                              )
                            }
                            className="inline-flex items-center gap-2 rounded-xl border border-[#DCE6DC] bg-white px-3.5 py-2.5 text-xs font-semibold text-[#176B50] transition hover:bg-[#F1F6F0] sm:text-sm"
                          >
                            <CreditCard size={16} />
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
      </section>

      {/* All Members */}
      <section className="overflow-hidden rounded-3xl border border-[#E8EAE3] bg-white shadow-[0_3px_15px_rgba(30,50,35,0.025)]">
        <div className="flex items-center justify-between border-b border-[#EEF0EA] px-5 py-5 md:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EFF1EB]">
              <Users className="h-5 w-5 text-[#66796B]" />
            </div>

            <div>
              <h2 className="font-bold text-[#20382F]">All Members</h2>
              <p className="mt-0.5 text-xs text-[#929B93]">
                Household-wise balance overview
              </p>
            </div>
          </div>

          <span className="rounded-full bg-[#EFF4ED] px-3 py-1.5 text-xs font-bold text-[#176B50]">
            {members.length} Members
          </span>
        </div>

        <div className="divide-y divide-[#EEF0EA] px-5 md:px-6">
          {members.map((member) => (
            <div
              key={member.user._id}
              className="flex items-center justify-between gap-3 py-4"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EAF1E9] text-sm font-bold text-[#176B50]">
                  {member.user.name?.charAt(0)?.toUpperCase() || "U"}
                </div>

                <div className="min-w-0">
                  <p className="truncate font-semibold text-[#20382F]">
                    {member.user.name}

                    {member.user._id === myId && (
                      <span className="ml-2 rounded-full bg-[#EAF4EC] px-2 py-0.5 text-[10px] font-bold text-[#176B50]">
                        YOU
                      </span>
                    )}
                  </p>

                  <p className="mt-1 text-xs text-[#929B93]">
                    Total paid: {formatAmount(member.totalPaid)}
                  </p>
                </div>
              </div>

              <div className="shrink-0 text-right">
                <p
                  className={`font-bold ${
                    member.netBalance > 0
                      ? "text-[#176B50]"
                      : member.netBalance < 0
                      ? "text-[#AD6B56]"
                      : "text-[#8B968D]"
                  }`}
                >
                  {member.netBalance > 0 ? "+" : ""}
                  {formatAmount(member.netBalance)}
                </p>

                <p className="mt-1 text-[11px] text-[#929B93]">
                  {member.netBalance > 0
                    ? "Gets money"
                    : member.netBalance < 0
                    ? "Owes money"
                    : "Settled"}
                </p>
              </div>
            </div>
          ))}

          {members.length === 0 && (
            <p className="py-8 text-center text-sm text-[#929B93]">
              No household members found.
            </p>
          )}
        </div>
      </section>

      {/* Cash Settlement Modal */}
      {showCashModal &&
        selectedTransaction &&
        canCreateSettlement && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#17251D]/50 p-4 backdrop-blur-sm"
            onClick={(e) => {
              if (e.target === e.currentTarget) closeCashModal();
            }}
          >
            <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-3xl border border-[#E8EAE3] bg-[#FEFFFC] p-5 shadow-2xl sm:p-7">

              {/* Modal Header */}
              <div className="mb-6 flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EAF2EB]">
                    <Banknote className="h-6 w-6 text-[#176B50]" />
                  </div>

                  <div>
                    <h2 className="text-lg font-bold text-[#20382F]">
                      Cash Settlement
                    </h2>

                    <p className="mt-0.5 text-xs text-[#929B93]">
                      Confirm your cash payment
                    </p>
                  </div>
                </div>

                <button
                  onClick={closeCashModal}
                  disabled={submitting}
                  className="rounded-xl p-2 text-[#929B93] transition hover:bg-[#F0F2EC] hover:text-[#20382F] disabled:opacity-50"
                >
                  <X size={19} />
                </button>
              </div>

              {/* Receiver Information */}
              <div className="mb-5 rounded-2xl bg-[#F1F5EF] p-4">
                <p className="text-xs font-medium text-[#89938B]">
                  Paying to
                </p>

                <p className="mt-1 font-semibold text-[#20382F]">
                  {selectedTransaction.toUser?.name || "Household member"}
                </p>

                <div className="mt-4 flex items-center justify-between border-t border-[#DEE7DC] pt-3">
                  <span className="text-xs text-[#89938B]">
                    Maximum payable
                  </span>

                  <span className="text-lg font-bold text-[#176B50]">
                    {formatAmount(selectedTransaction.amount)}
                  </span>
                </div>
              </div>

              <form onSubmit={handleCashSettlement} className="space-y-5">

                {/* Amount */}
                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#394A3F]">
                    Payment Amount
                  </label>

                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg font-semibold text-[#89938B]">
                      ₹
                    </span>

                    <input
                      type="number"
                      min="0.01"
                      max={(selectedTransaction.amount / 100).toFixed(2)}
                      step="0.01"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      placeholder="Enter amount"
                      required
                      className="w-full rounded-xl border border-[#E2E7DF] bg-white py-3 pl-10 pr-4 text-sm font-semibold text-[#20382F] outline-none transition placeholder:font-normal placeholder:text-[#B0B8B0] focus:border-[#176B50] focus:ring-4 focus:ring-[#176B50]/10"
                    />
                  </div>

                  <p className="mt-1.5 text-xs text-[#929B93]">
                    You can pay the full amount or a partial amount.
                  </p>
                </div>

                {/* Payment Proof */}
                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#394A3F]">
                    Payment Proof
                  </label>

                  <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#D6E2D5] bg-[#F8FAF6] px-4 py-6 text-center transition hover:border-[#176B50] hover:bg-[#F0F6EF]">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E5F0E5]">
                      <ReceiptText className="h-5 w-5 text-[#176B50]" />
                    </div>

                    <span className="mt-3 text-sm font-semibold text-[#394A3F]">
                      {paymentProof
                        ? "Change payment proof"
                        : "Upload payment screenshot"}
                    </span>

                    <span className="mt-1 text-xs text-[#929B93]">
                      JPEG, PNG or WebP · Max 5 MB
                    </span>

                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleProofChange}
                      required
                      className="hidden"
                    />
                  </label>

                  {paymentProof && (
                    <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-[#D5E8D8] bg-[#EDF6EE] px-3 py-2.5">
                      <div className="flex min-w-0 items-center gap-2">
                        <CheckCircle2
                          size={17}
                          className="shrink-0 text-[#176B50]"
                        />

                        <span className="truncate text-xs font-medium text-[#176B50]">
                          {paymentProof.name}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => setPaymentProof(null)}
                        className="shrink-0 rounded-lg p-1 text-[#78927C] hover:bg-[#DCEBDD]"
                      >
                        <X size={15} />
                      </button>
                    </div>
                  )}
                </div>

                {/* Error */}
                {cashError && (
                  <div className="flex items-start gap-2 rounded-xl border border-[#F0D8D2] bg-[#FFF4F1] p-3 text-sm text-[#B46C59]">
                    <AlertCircle size={17} className="mt-0.5 shrink-0" />
                    <span>{cashError}</span>
                  </div>
                )}

                {/* Info */}
                <div className="flex items-start gap-2 rounded-xl bg-[#F7F5EE] p-3 text-xs leading-5 text-[#8D8063]">
                  <ShieldCheck size={16} className="mt-0.5 shrink-0" />
                  The receiver will verify your payment proof before confirming the settlement.
                </div>

                {/* Buttons */}
                <div className="flex gap-3 pt-1">
                  <button
                    type="button"
                    onClick={closeCashModal}
                    disabled={submitting}
                    className="w-1/2 rounded-xl border border-[#E1E5DE] bg-white px-4 py-3 text-sm font-semibold text-[#66736A] transition hover:bg-[#F5F6F2] disabled:opacity-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex w-1/2 items-center justify-center gap-2 rounded-xl bg-[#176B50] px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#12563F] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {submitting ? (
                      <>
                        <LoaderCircle size={17} className="animate-spin" />
                        Sending...
                      </>
                    ) : (
                      <>
                        <Banknote size={17} />
                        Send Payment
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
};

export default Balance;
