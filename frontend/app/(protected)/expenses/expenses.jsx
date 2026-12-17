
// "use client";

// import { useEffect, useMemo, useState } from "react";
// import { useHousehold } from "../../context/householdContext";
// import api from "@/axios/api";

// import {
//   Wallet,
//   Plus,
//   X,
//   CalendarDays,
//   CreditCard,
//   Banknote,
//   Smartphone,
//   ArrowLeftRight,
//   Users,
//   CheckCircle2,
//   Circle,
//   Receipt,
//   Home,
//   Zap,
//   Droplets,
//   Wifi,
//   ShoppingBasket,
//   Utensils,
//   Sparkles,
//   Wrench,
//   MoreHorizontal,
//   TrendingUp,
//   ChevronRight,
//   LoaderCircle,
//   LockKeyhole,
//   FileText,
// } from "lucide-react";

// const categories = [
//   "rent",
//   "electricity",
//   "water",
//   "internet",
//   "grocery",
//   "food",
//   "cleaning",
//   "maintenance",
//   "other",
// ];

// const categoryConfig = {
//   rent: {
//     icon: Home,
//     bg: "bg-[#E8DED1]",
//     color: "text-[#80644D]",
//   },
//   electricity: {
//     icon: Zap,
//     bg: "bg-[#F8EBD2]",
//     color: "text-[#B17A31]",
//   },
//   water: {
//     icon: Droplets,
//     bg: "bg-[#DFE6E4]",
//     color: "text-[#526C67]",
//   },
//   internet: {
//     icon: Wifi,
//     bg: "bg-[#E5E2F0]",
//     color: "text-[#75669C]",
//   },
//   grocery: {
//     icon: ShoppingBasket,
//     bg: "bg-[#DFE9D7]",
//     color: "text-[#526B50]",
//   },
//   food: {
//     icon: Utensils,
//     bg: "bg-[#F5E2D9]",
//     color: "text-[#A66D52]",
//   },
//   cleaning: {
//     icon: Sparkles,
//     bg: "bg-[#DFE6E4]",
//     color: "text-[#526C67]",
//   },
//   maintenance: {
//     icon: Wrench,
//     bg: "bg-[#E8DED1]",
//     color: "text-[#80644D]",
//   },
//   other: {
//     icon: Receipt,
//     bg: "bg-[#E8E5DF]",
//     color: "text-[#716B60]",
//   },
// };

// const paymentIcons = {
//   upi: Smartphone,
//   cash: Banknote,
//   bank: CreditCard,
//   card: CreditCard,
//   other: Wallet,
// };

// const formatMoney = (amount) =>
//   new Intl.NumberFormat("en-IN", {
//     style: "currency",
//     currency: "INR",
//     maximumFractionDigits: 2,
//   }).format((amount || 0) / 100);

// export default function ExpensesPage() {
//   const { hasPermission, householdLoading } = useHousehold();

//   const canViewExpenses = hasPermission("expense:view");
//   const canCreateExpense = hasPermission("expense:create");

//   const [expenses, setExpenses] = useState([]);
//   const [members, setMembers] = useState([]);

//   const [loading, setLoading] = useState(true);
//   const [submitting, setSubmitting] = useState(false);
//   const [showModal, setShowModal] = useState(false);
//   const [error, setError] = useState("");
//   const [success, setSuccess] = useState("");

//   // Expense form
//   const [title, setTitle] = useState("");
//   const [amount, setAmount] = useState("");
//   const [category, setCategory] = useState("grocery");
//   const [date, setDate] = useState(
//     new Date().toISOString().split("T")[0]
//   );
//   const [notes, setNotes] = useState("");
//   const [paidBy, setPaidBy] = useState("");
//   const [paymentMethod, setPaymentMethod] = useState("upi");
//   const [splitType, setSplitType] = useState("equal");

//   // Selected members and exact shares
//   const [selectedMembers, setSelectedMembers] = useState([]);
//   const [shares, setShares] = useState({});

//   // Fetch expenses and members
//   const fetchData = async () => {
//     try {
//       setLoading(true);
//       setError("");

//       const [expenseResponse, memberResponse] = await Promise.all([
//         api.get("/expense/get-expenses"),
//         api.get("/expense/gethousehole-members"),
//       ]);

//       setExpenses(expenseResponse.data.expenses || []);

//       const fetchedMembers = memberResponse.data.members || [];

//       setMembers(
//         fetchedMembers
//           .filter((item) => item.user)
//           .map((item) => ({
//             ...item.user,
//             role: item.role,
//           }))
//       );
//     } catch (err) {
//       setError(
//         err.response?.data?.message || "Unable to load expenses"
//       );
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     if (householdLoading) return;

//     if (canViewExpenses) {
//       fetchData();
//     } else {
//       setLoading(false);
//       setExpenses([]);
//       setMembers([]);
//     }
//   }, [householdLoading, canViewExpenses]);

//   // Calculate total expenses
//   const totalExpenses = useMemo(
//     () =>
//       expenses.reduce(
//         (total, expense) => total + (expense.amount || 0),
//         0
//       ),
//     [expenses]
//   );

//   // Calculate exact split total in paise
//   const exactSplitTotal = useMemo(() => {
//     return selectedMembers.reduce((total, id) => {
//       const value = Number(shares[id]);

//       if (!Number.isFinite(value) || value < 0) {
//         return total;
//       }

//       return total + Math.round(value * 100);
//     }, 0);
//   }, [selectedMembers, shares]);

//   const totalAmountInPaise = Math.round(Number(amount) * 100);
//   const remainingAmount = totalAmountInPaise - exactSplitTotal;

//   // Reset form
//   const resetForm = () => {
//     setTitle("");
//     setAmount("");
//     setCategory("grocery");
//     setDate(new Date().toISOString().split("T")[0]);
//     setNotes("");
//     setPaidBy("");
//     setPaymentMethod("upi");
//     setSplitType("equal");
//     setSelectedMembers([]);
//     setShares({});
//     setError("");
//   };

//   // Open modal
//   const openModal = () => {
//     if (!canCreateExpense) return;

//     resetForm();
//     setShowModal(true);
//   };

//   // Select or exclude member
//   const toggleMember = (memberId) => {
//     setSelectedMembers((previous) => {
//       if (previous.includes(memberId)) {
//         return previous.filter((id) => id !== memberId);
//       }

//       return [...previous, memberId];
//     });
//   };

//   // Update exact amount
//   const updateShare = (memberId, value) => {
//     setShares((previous) => ({
//       ...previous,
//       [memberId]: value,
//     }));
//   };

//   // Create expense
//   const handleSubmit = async (e) => {
//     e.preventDefault();

//     if (!canCreateExpense) {
//       setError("You don't have permission to create expenses.");
//       return;
//     }

//     setError("");
//     setSuccess("");

//     if (!title.trim() || !amount || !paidBy) {
//       setError("Please fill all required fields");
//       return;
//     }

//     if (selectedMembers.length === 0) {
//       setError("Please select at least one member");
//       return;
//     }

//     if (
//       !Number.isSafeInteger(totalAmountInPaise) ||
//       totalAmountInPaise <= 0
//     ) {
//       setError("Please enter a valid amount");
//       return;
//     }

//     let splits = [];

//     if (splitType === "equal") {
//       splits = selectedMembers.map((id) => ({
//         user: id,
//       }));
//     } else {
//       const invalidShare = selectedMembers.some((id) => {
//         const value = shares[id];

//         return (
//           value === undefined ||
//           value === "" ||
//           !Number.isFinite(Number(value)) ||
//           Number(value) < 0
//         );
//       });

//       if (invalidShare) {
//         setError(
//           "Please enter a valid amount for every selected member"
//         );
//         return;
//       }

//       if (exactSplitTotal !== totalAmountInPaise) {
//         setError(
//           "The split amounts must equal the total bill amount"
//         );
//         return;
//       }

//       splits = selectedMembers.map((id) => ({
//         user: id,
//         amount: Number(shares[id]),
//       }));
//     }

//     try {
//       setSubmitting(true);

//       const payload = {
//         title: title.trim(),
//         amount: Number(amount),
//         category,
//         date,
//         notes,
//         paidBy,
//         paymentMethod,
//         splitType,
//         splits,
//       };

//       const response = await api.post(
//         "/expense/create-expense",
//         payload
//       );

//       setExpenses((previous) => [
//         response.data.expense,
//         ...previous,
//       ]);

//       setSuccess("Expense added successfully!");
//       setShowModal(false);
//       resetForm();
//     } catch (err) {
//       setError(
//         err.response?.data?.message || "Failed to create expense"
//       );
//     } finally {
//       setSubmitting(false);
//     }
//   };

//   // Reusable input styling
//   const inputClass =
//     "w-full rounded-xl border border-[#E5DED2] bg-[#FBFAF7] px-4 py-3 text-sm text-[#25312B] outline-none transition placeholder:text-[#A0A69F] focus:border-[#526B50] focus:bg-white focus:ring-2 focus:ring-[#DFE9D7]";

//   const labelClass =
//     "mb-2 block text-sm font-semibold text-[#39483F]";

//   // Household loading
//   if (householdLoading) {
//     return (
//       <div className="flex min-h-[60vh] items-center justify-center gap-3 bg-[#FBFAF7] text-[#526B50]">
//         <LoaderCircle className="animate-spin" size={20} />
//         <span className="text-sm font-medium">Loading household...</span>
//       </div>
//     );
//   }

//   // View permission check
//   if (!canViewExpenses) {
//     return (
//       <div className="flex min-h-[70vh] items-center justify-center bg-[#FBFAF7] p-5">
//         <div className="w-full max-w-md rounded-3xl border border-[#E9E3D8] bg-white p-9 text-center shadow-sm">
//           <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#E8DED1] text-[#80644D]">
//             <LockKeyhole size={28} />
//           </div>

//           <h2 className="mt-5 text-2xl font-bold text-[#20382F]">
//             Access Denied
//           </h2>

//           <p className="mt-3 text-sm leading-7 text-[#747D75]">
//             You don't have permission to view household expenses.
//             Please contact your household admin.
//           </p>
//         </div>
//       </div>
//     );
//   }

//   // Data loading
//   if (loading) {
//     return (
//       <div className="flex min-h-[60vh] items-center justify-center gap-3 bg-[#FBFAF7] text-[#526B50]">
//         <LoaderCircle className="animate-spin" size={20} />
//         <span className="text-sm font-medium">Loading expenses...</span>
//       </div>
//     );
//   }

//   return (
//     <div className="min-h-screen bg-[#FBFAF7] p-4 sm:p-6 lg:p-8">

//       {/* Page Header */}
//       <div className="mx-auto max-w-7xl">

//         <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
//           <div>
//             <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[2px] text-[#A47B61]">
//               <Wallet size={15} />
//               Household Management
//             </div>

//             <h1 className="text-3xl font-bold tracking-tight text-[#20382F] sm:text-4xl">
//               Expenses
//             </h1>

//             <p className="mt-2 text-sm leading-6 text-[#747D75]">
//               Keep track of shared spending and make every split transparent.
//             </p>
//           </div>

//           {canCreateExpense && (
//             <button
//               onClick={openModal}
//               className="group inline-flex items-center justify-center gap-2.5 rounded-xl bg-[#20382F] px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#20382F]/10 transition duration-200 hover:-translate-y-0.5 hover:bg-[#304A3B]"
//             >
//               <Plus size={19} />
//               Add Expense
//             </button>
//           )}
//         </div>

//         {/* Error / Success */}
//         {error && !showModal && (
//           <div className="mb-5 flex items-center gap-3 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
//             <Circle size={8} className="fill-red-500 text-red-500" />
//             {error}
//           </div>
//         )}

//         {success && (
//           <div className="mb-5 flex items-center gap-3 rounded-xl border border-[#D6E8D5] bg-[#EDF5E9] p-4 text-sm font-medium text-[#526B50]">
//             <CheckCircle2 size={18} />
//             {success}
//           </div>
//         )}

//         {/* Summary Cards */}
//         <div className="mb-9 grid gap-5 sm:grid-cols-2">

//           {/* Total Expenses */}
//           <div className="relative overflow-hidden rounded-2xl bg-[#20382F] p-6 shadow-lg shadow-[#20382F]/10 sm:p-7">
//             <div className="absolute -right-8 -top-10 h-40 w-40 rounded-full border border-white/10" />
//             <div className="absolute -right-2 -top-3 h-28 w-28 rounded-full border border-white/10" />

//             <div className="relative flex items-start justify-between">
//               <div>
//                 <div className="flex items-center gap-2 text-sm font-medium text-white/70">
//                   <Wallet size={17} />
//                   Total Household Expenses
//                 </div>

//                 <h2 className="mt-5 text-3xl font-bold tracking-tight text-white sm:text-4xl">
//                   {formatMoney(totalExpenses)}
//                 </h2>

//                 <p className="mt-2 text-xs text-white/55">
//                   Combined household spending
//                 </p>
//               </div>

//               <div className="rounded-xl bg-white/10 p-3 text-[#E8DED1]">
//                 <TrendingUp size={24} />
//               </div>
//             </div>
//           </div>

//           {/* Total Transactions */}
//           <div className="rounded-2xl border border-[#E9E3D8] bg-white p-6 shadow-sm sm:p-7">
//             <div className="flex items-start justify-between">
//               <div>
//                 <div className="flex items-center gap-2 text-sm font-medium text-[#747D75]">
//                   <Receipt size={17} />
//                   Total Transactions
//                 </div>

//                 <h2 className="mt-5 text-3xl font-bold tracking-tight text-[#20382F] sm:text-4xl">
//                   {expenses.length.toString().padStart(2, "0")}
//                 </h2>

//                 <p className="mt-2 text-xs text-[#929A92]">
//                   Recorded household expenses
//                 </p>
//               </div>

//               <div className="rounded-xl bg-[#DFE9D7] p-3 text-[#526B50]">
//                 <FileText size={24} />
//               </div>
//             </div>
//           </div>
//         </div>

//         {/* Expense History */}
//         <div className="overflow-hidden rounded-2xl border border-[#E9E3D8] bg-white shadow-sm">

//           <div className="flex flex-col justify-between gap-3 border-b border-[#EAE5DC] p-5 sm:flex-row sm:items-center sm:p-6">
//             <div>
//               <div className="flex items-center gap-2">
//                 <h2 className="text-lg font-bold text-[#20382F]">
//                   Recent Expenses
//                 </h2>
//                 <span className="rounded-full bg-[#DFE9D7] px-2.5 py-1 text-[11px] font-bold text-[#526B50]">
//                   {expenses.length}
//                 </span>
//               </div>

//               <p className="mt-1 text-sm text-[#929A92]">
//                 A complete overview of your household spending.
//               </p>
//             </div>

//             <div className="flex items-center gap-2 text-xs font-medium text-[#A47B61]">
//               <CalendarDays size={15} />
//               All transactions
//             </div>
//           </div>

//           {expenses.length === 0 ? (
//             <div className="px-5 py-20 text-center">
//               <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F4F1E9] text-[#80644D]">
//                 <Receipt size={29} />
//               </div>

//               <h3 className="mt-5 text-lg font-bold text-[#20382F]">
//                 No expenses yet
//               </h3>

//               <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-[#929A92]">
//                 Your household expenses will appear here. Add your first
//                 expense to start tracking shared spending.
//               </p>

//               {canCreateExpense && (
//                 <button
//                   onClick={openModal}
//                   className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#20382F] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#304A3B]"
//                 >
//                   <Plus size={17} />
//                   Add Your First Expense
//                 </button>
//               )}
//             </div>
//           ) : (
//             <div className="divide-y divide-[#F0ECE5]">
//               {expenses.map((expense) => {
//                 const config =
//                   categoryConfig[expense.category] ||
//                   categoryConfig.other;

//                 const CategoryIcon = config.icon;

//                 return (
//                   <div
//                     key={expense._id}
//                     className="p-5 transition-colors duration-200 hover:bg-[#FBFAF7] sm:p-6"
//                   >
//                     {/* Expense Main Details */}
//                     <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

//                       <div className="flex min-w-0 items-center gap-4">
//                         <div
//                           className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${config.bg} ${config.color}`}
//                         >
//                           <CategoryIcon size={22} strokeWidth={1.9} />
//                         </div>

//                         <div className="min-w-0">
//                           <h3 className="truncate font-bold text-[#25312B]">
//                             {expense.title}
//                           </h3>

//                           <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#929A92]">
//                             <span className="capitalize">
//                               {expense.category}
//                             </span>

//                             <span>·</span>

//                             <span>
//                               {new Date(expense.date).toLocaleDateString(
//                                 "en-IN",
//                                 {
//                                   day: "numeric",
//                                   month: "short",
//                                   year: "numeric",
//                                 }
//                               )}
//                             </span>
//                           </div>

//                           <p className="mt-2 flex items-center gap-1.5 text-xs text-[#747D75]">
//                             <Users size={13} />
//                             Paid by
//                             <span className="font-semibold text-[#526B50]">
//                               {expense.paidBy?.name || "Unknown"}
//                             </span>
//                           </p>
//                         </div>
//                       </div>

//                       <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end sm:gap-2">
//                         <h3 className="text-xl font-bold tracking-tight text-[#20382F]">
//                           {formatMoney(expense.amount)}
//                         </h3>

//                         <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DFE9D7] px-3 py-1.5 text-[11px] font-bold capitalize text-[#526B50]">
//                           <ArrowLeftRight size={12} />
//                           {expense.splitType} split
//                         </span>
//                       </div>
//                     </div>

//                     {/* Member Shares */}
//                     <div className="mt-5 rounded-xl bg-[#F8F7F3] p-4">
//                       <div className="mb-3 flex items-center justify-between">
//                         <p className="text-[11px] font-bold uppercase tracking-[1.5px] text-[#8A928A]">
//                           Expense Split
//                         </p>

//                         <span className="text-xs font-medium text-[#A47B61]">
//                           {expense.splits?.length || 0} members
//                         </span>
//                       </div>

//                       <div className="flex flex-wrap gap-2">
//                         {expense.splits?.map((split, index) => (
//                           <div
//                             key={split._id || index}
//                             className="inline-flex items-center gap-2 rounded-lg border border-[#E9E3D8] bg-white px-3 py-2 text-xs"
//                           >
//                             <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#DFE9D7] text-[10px] font-bold text-[#526B50]">
//                               {split.user?.name?.charAt(0)?.toUpperCase() ||
//                                 "M"}
//                             </div>

//                             <span className="font-medium text-[#747D75]">
//                               {split.user?.name || "Member"}
//                             </span>

//                             <span className="font-bold text-[#20382F]">
//                               {formatMoney(split.amount)}
//                             </span>
//                           </div>
//                         ))}
//                       </div>
//                     </div>
//                   </div>
//                 );
//               })}
//             </div>
//           )}
//         </div>

//         <p className="mt-5 flex items-center justify-center gap-2 text-center text-xs text-[#A0A69F]">
//           <CheckCircle2 size={14} />
//           Your household expenses, organized in one place.
//         </p>
//       </div>

//       {/* ADD EXPENSE MODAL */}
//       {showModal && canCreateExpense && (
//         <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#17251E]/55 p-3 backdrop-blur-sm sm:p-5">

//           <div className="flex max-h-[94vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-[#E9E3D8] bg-[#FBFAF7] shadow-2xl">

//             {/* Modal Header */}
//             <div className="flex items-center justify-between border-b border-[#EAE5DC] bg-white p-5 sm:p-6">
//               <div>
//                 <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[1.5px] text-[#A47B61]">
//                   <Wallet size={15} />
//                   Household Expenses
//                 </div>

//                 <h2 className="mt-2 text-xl font-bold text-[#20382F]">
//                   Add New Expense
//                 </h2>

//                 <p className="mt-1 text-xs text-[#929A92]">
//                   Enter bill details and split between members.
//                 </p>
//               </div>

//               <button
//                 type="button"
//                 onClick={() => setShowModal(false)}
//                 className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F4F1E9] text-[#747D75] transition hover:bg-[#E8DED1] hover:text-[#20382F]"
//               >
//                 <X size={20} />
//               </button>
//             </div>

//             {/* Modal Form */}
//             <form
//               onSubmit={handleSubmit}
//               className="overflow-y-auto p-5 sm:p-6"
//             >
//               {error && (
//                 <div className="mb-5 rounded-xl border border-red-100 bg-red-50 p-3 text-sm text-red-600">
//                   {error}
//                 </div>
//               )}

//               {/* Basic Details */}
//               <div className="mb-5">
//                 <h3 className="text-sm font-bold text-[#20382F]">
//                   Basic Information
//                 </h3>
//                 <p className="mt-1 text-xs text-[#929A92]">
//                   Add the details of your household expense.
//                 </p>
//               </div>

//               <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

//                 {/* Title */}
//                 <div className="sm:col-span-2">
//                   <label className={labelClass}>
//                     Expense Title *
//                   </label>

//                   <input
//                     type="text"
//                     value={title}
//                     onChange={(e) => setTitle(e.target.value)}
//                     placeholder="e.g. Monthly Grocery"
//                     required
//                     className={inputClass}
//                   />
//                 </div>

//                 {/* Amount */}
//                 <div>
//                   <label className={labelClass}>
//                     Total Amount (₹) *
//                   </label>

//                   <div className="relative">
//                     <span className="absolute left-4 top-1/2 -translate-y-1/2 font-semibold text-[#A47B61]">
//                       ₹
//                     </span>

//                     <input
//                       type="number"
//                       min="0.01"
//                       step="0.01"
//                       value={amount}
//                       onChange={(e) => setAmount(e.target.value)}
//                       placeholder="1200"
//                       required
//                       className={`${inputClass} pl-9`}
//                     />
//                   </div>
//                 </div>

//                 {/* Category */}
//                 <div>
//                   <label className={labelClass}>
//                     Category *
//                   </label>

//                   <select
//                     value={category}
//                     onChange={(e) => setCategory(e.target.value)}
//                     className={`${inputClass} capitalize`}
//                   >
//                     {categories.map((item) => (
//                       <option key={item} value={item}>
//                         {item.charAt(0).toUpperCase() + item.slice(1)}
//                       </option>
//                     ))}
//                   </select>
//                 </div>

//                 {/* Date */}
//                 <div>
//                   <label className={labelClass}>
//                     Expense Date
//                   </label>

//                   <input
//                     type="date"
//                     value={date}
//                     onChange={(e) => setDate(e.target.value)}
//                     className={inputClass}
//                   />
//                 </div>

//                 {/* Payment Method */}
//                 <div>
//                   <label className={labelClass}>
//                     Payment Method *
//                   </label>

//                   <select
//                     value={paymentMethod}
//                     onChange={(e) => setPaymentMethod(e.target.value)}
//                     className={inputClass}
//                   >
//                     <option value="upi">UPI</option>
//                     <option value="cash">Cash</option>
//                     <option value="bank">Bank Transfer</option>
//                     <option value="card">Card</option>
//                     <option value="other">Other</option>
//                   </select>
//                 </div>

//                 {/* Paid By */}
//                 <div className="sm:col-span-2">
//                   <label className={labelClass}>
//                     Paid By *
//                   </label>

//                   <select
//                     value={paidBy}
//                     onChange={(e) => setPaidBy(e.target.value)}
//                     required
//                     className={inputClass}
//                   >
//                     <option value="">Select who paid</option>

//                     {members.map((member) => (
//                       <option key={member._id} value={member._id}>
//                         {member.name}
//                       </option>
//                     ))}
//                   </select>
//                 </div>

//                 {/* Notes */}
//                 <div className="sm:col-span-2">
//                   <label className={labelClass}>
//                     Notes (Optional)
//                   </label>

//                   <textarea
//                     value={notes}
//                     onChange={(e) => setNotes(e.target.value)}
//                     placeholder="Add some details about this expense..."
//                     rows={3}
//                     className={`${inputClass} resize-none`}
//                   />
//                 </div>
//               </div>

//               {/* SPLIT SECTION */}
//               <div className="mt-8 border-t border-[#E9E3D8] pt-6">

//                 <div className="flex items-center gap-3">
//                   <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#DFE9D7] text-[#526B50]">
//                     <Users size={20} />
//                   </div>

//                   <div>
//                     <h3 className="font-bold text-[#20382F]">
//                       Split Expense
//                     </h3>

//                     <p className="mt-1 text-xs text-[#929A92]">
//                       Choose who will share this expense.
//                     </p>
//                   </div>
//                 </div>

//                 {/* Split Type */}
//                 <div className="mt-5 grid grid-cols-2 gap-3">

//                   <button
//                     type="button"
//                     onClick={() => setSplitType("equal")}
//                     className={`rounded-xl border p-4 text-left transition ${
//                       splitType === "equal"
//                         ? "border-[#526B50] bg-[#EDF5E9] ring-1 ring-[#526B50]/20"
//                         : "border-[#E9E3D8] bg-white hover:bg-[#F8F7F3]"
//                     }`}
//                   >
//                     <div className="flex items-center justify-between">
//                       <span className={`text-sm font-bold ${
//                         splitType === "equal"
//                           ? "text-[#20382F]"
//                           : "text-[#747D75]"
//                       }`}>
//                         Equal Split
//                       </span>

//                       {splitType === "equal" ? (
//                         <CheckCircle2 size={18} className="text-[#526B50]" />
//                       ) : (
//                         <Circle size={18} className="text-[#C9C9C0]" />
//                       )}
//                     </div>

//                     <p className="mt-2 text-xs text-[#929A92]">
//                       Divide the bill equally.
//                     </p>
//                   </button>

//                   <button
//                     type="button"
//                     onClick={() => setSplitType("exact")}
//                     className={`rounded-xl border p-4 text-left transition ${
//                       splitType === "exact"
//                         ? "border-[#526B50] bg-[#EDF5E9] ring-1 ring-[#526B50]/20"
//                         : "border-[#E9E3D8] bg-white hover:bg-[#F8F7F3]"
//                     }`}
//                   >
//                     <div className="flex items-center justify-between">
//                       <span className={`text-sm font-bold ${
//                         splitType === "exact"
//                           ? "text-[#20382F]"
//                           : "text-[#747D75]"
//                       }`}>
//                         Exact Split
//                       </span>

//                       {splitType === "exact" ? (
//                         <CheckCircle2 size={18} className="text-[#526B50]" />
//                       ) : (
//                         <Circle size={18} className="text-[#C9C9C0]" />
//                       )}
//                     </div>

//                     <p className="mt-2 text-xs text-[#929A92]">
//                       Set custom amounts.
//                     </p>
//                   </button>
//                 </div>

//                 {/* Members */}
//                 <div className="mt-6">
//                   <div className="mb-3 flex items-center justify-between">
//                     <h4 className="text-sm font-bold text-[#39483F]">
//                       Household Members
//                     </h4>

//                     <span className="text-xs text-[#929A92]">
//                       {selectedMembers.length} selected
//                     </span>
//                   </div>

//                   <div className="space-y-3">
//                     {members.map((member) => {
//                       const selected = selectedMembers.includes(member._id);

//                       const equalShare =
//                         selected && splitType === "equal" && amount
//                           ? Math.floor(
//                               totalAmountInPaise /
//                                 selectedMembers.length
//                             ) +
//                             (selectedMembers.indexOf(member._id) <
//                             totalAmountInPaise % selectedMembers.length
//                               ? 1
//                               : 0)
//                           : 0;

//                       return (
//                         <div
//                           key={member._id}
//                           className={`rounded-xl border p-3 transition ${
//                             selected
//                               ? "border-[#B8CDB2] bg-[#F4F8F1]"
//                               : "border-[#E9E3D8] bg-white"
//                           }`}
//                         >
//                           <div className="flex items-center gap-3">

//                             <button
//                               type="button"
//                               onClick={() => toggleMember(member._id)}
//                               className="shrink-0"
//                             >
//                               {selected ? (
//                                 <CheckCircle2
//                                   size={20}
//                                   className="text-[#526B50]"
//                                 />
//                               ) : (
//                                 <Circle
//                                   size={20}
//                                   className="text-[#C5C9C0]"
//                                 />
//                               )}
//                             </button>

//                             <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#E8DED1] text-sm font-bold text-[#80644D]">
//                               {member.name?.charAt(0)?.toUpperCase()}
//                             </div>

//                             <div className="min-w-0 flex-1">
//                               <p className="text-sm font-semibold text-[#25312B]">
//                                 {member.name}
//                               </p>

//                               <p className="mt-0.5 text-xs text-[#929A92]">
//                                 {selected ? "Included in split" : "Not included"}
//                               </p>
//                             </div>

//                             {selected && splitType === "equal" && amount && (
//                               <span className="text-sm font-bold text-[#526B50]">
//                                 {formatMoney(equalShare)}
//                               </span>
//                             )}

//                             {selected && splitType === "exact" && (
//                               <div className="w-28">
//                                 <input
//                                   type="number"
//                                   min="0"
//                                   step="0.01"
//                                   placeholder="₹ Amount"
//                                   value={shares[member._id] ?? ""}
//                                   onChange={(e) =>
//                                     updateShare(member._id, e.target.value)
//                                   }
//                                   className="w-full rounded-lg border border-[#D9DFD4] bg-white px-2 py-2 text-sm outline-none focus:border-[#526B50]"
//                                 />
//                               </div>
//                             )}
//                           </div>
//                         </div>
//                       );
//                     })}

//                     {members.length === 0 && (
//                       <div className="rounded-xl bg-[#F4F1E9] p-5 text-center text-sm text-[#929A92]">
//                         No active household members found.
//                       </div>
//                     )}
//                   </div>
//                 </div>

//                 {/* Split Summary */}
//                 {selectedMembers.length > 0 && (
//                   <div className="mt-5 rounded-xl border border-[#E9E3D8] bg-white p-4">

//                     {splitType === "equal" ? (
//                       <>
//                         <div className="flex justify-between text-sm">
//                           <span className="text-[#747D75]">
//                             Selected members
//                           </span>

//                           <span className="font-bold text-[#20382F]">
//                             {selectedMembers.length}
//                           </span>
//                         </div>

//                         <div className="mt-3 flex justify-between text-sm">
//                           <span className="text-[#747D75]">
//                             Total bill amount
//                           </span>

//                           <span className="font-bold text-[#526B50]">
//                             {formatMoney(totalAmountInPaise)}
//                           </span>
//                         </div>

//                         <p className="mt-3 border-t border-[#F0ECE5] pt-3 text-xs leading-5 text-[#929A92]">
//                           The amount is divided equally. Any remaining
//                           paise will be distributed automatically.
//                         </p>
//                       </>
//                     ) : (
//                       <>
//                         <div className="flex justify-between text-sm">
//                           <span className="text-[#747D75]">
//                             Entered Amount
//                           </span>

//                           <span className="font-bold text-[#20382F]">
//                             {formatMoney(exactSplitTotal)}
//                           </span>
//                         </div>

//                         <div className="mt-3 flex justify-between text-sm">
//                           <span className="text-[#747D75]">
//                             Remaining Amount
//                           </span>

//                           <span
//                             className={`font-bold ${
//                               remainingAmount === 0
//                                 ? "text-[#526B50]"
//                                 : remainingAmount < 0
//                                 ? "text-red-600"
//                                 : "text-[#B17A31]"
//                             }`}
//                           >
//                             {formatMoney(remainingAmount)}
//                           </span>
//                         </div>

//                         <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#F0ECE5]">
//                           <div
//                             className={`h-full rounded-full transition-all ${
//                               remainingAmount === 0
//                                 ? "bg-[#526B50]"
//                                 : remainingAmount < 0
//                                 ? "bg-red-400"
//                                 : "bg-[#C88768]"
//                             }`}
//                             style={{
//                               width: `${
//                                 totalAmountInPaise > 0
//                                   ? Math.min(
//                                       (exactSplitTotal /
//                                         totalAmountInPaise) *
//                                         100,
//                                       100
//                                     )
//                                   : 0
//                               }%`,
//                             }}
//                           />
//                         </div>

//                         <p className="mt-3 text-xs leading-5 text-[#929A92]">
//                           All selected members' amounts must equal the
//                           total bill amount.
//                         </p>
//                       </>
//                     )}
//                   </div>
//                 )}
//               </div>

//               {/* Submit */}
//               <div className="mt-7 flex flex-col-reverse gap-3 border-t border-[#E9E3D8] pt-5 sm:flex-row sm:justify-end">
//                 <button
//                   type="button"
//                   onClick={() => setShowModal(false)}
//                   className="rounded-xl border border-[#E5DED2] bg-white px-6 py-3 text-sm font-semibold text-[#747D75] transition hover:bg-[#F4F1E9]"
//                 >
//                   Cancel
//                 </button>

//                 <button
//                   type="submit"
//                   disabled={
//                     submitting ||
//                     members.length === 0 ||
//                     selectedMembers.length === 0 ||
//                     !title.trim() ||
//                     !amount ||
//                     !paidBy ||
//                     (splitType === "exact" &&
//                       exactSplitTotal !== totalAmountInPaise)
//                   }
//                   className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#20382F] px-7 py-3 text-sm font-semibold text-white shadow-md shadow-[#20382F]/10 transition hover:bg-[#304A3B] disabled:cursor-not-allowed disabled:opacity-50"
//                 >
//                   {submitting ? (
//                     <>
//                       <LoaderCircle size={17} className="animate-spin" />
//                       Saving...
//                     </>
//                   ) : (
//                     <>
//                       <Plus size={17} />
//                       Save Expense
//                     </>
//                   )}
//                 </button>
//               </div>
//             </form>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }



"use client";

import { useEffect, useMemo, useState } from "react";
import { useHousehold } from "../../context/householdContext";
import api from "@/axios/api";

import {
  Wallet,
  Plus,
  X,
  CalendarDays,
  CreditCard,
  Banknote,
  Smartphone,
  ArrowLeftRight,
  Users,
  CheckCircle2,
  Circle,
  Receipt,
  Home,
  Zap,
  Droplets,
  Wifi,
  ShoppingBasket,
  Utensils,
  Sparkles,
  Wrench,
  TrendingUp,
  LoaderCircle,
  LockKeyhole,
  FileText,
  Trash2,
} from "lucide-react";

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

const categoryConfig = {
  rent: {
    icon: Home,
    bg: "bg-[#E8DED1]",
    color: "text-[#80644D]",
  },
  electricity: {
    icon: Zap,
    bg: "bg-[#F8EBD2]",
    color: "text-[#B17A31]",
  },
  water: {
    icon: Droplets,
    bg: "bg-[#DFE6E4]",
    color: "text-[#526C67]",
  },
  internet: {
    icon: Wifi,
    bg: "bg-[#E5E2F0]",
    color: "text-[#75669C]",
  },
  grocery: {
    icon: ShoppingBasket,
    bg: "bg-[#DFE9D7]",
    color: "text-[#526B50]",
  },
  food: {
    icon: Utensils,
    bg: "bg-[#F5E2D9]",
    color: "text-[#A66D52]",
  },
  cleaning: {
    icon: Sparkles,
    bg: "bg-[#DFE6E4]",
    color: "text-[#526C67]",
  },
  maintenance: {
    icon: Wrench,
    bg: "bg-[#E8DED1]",
    color: "text-[#80644D]",
  },
  other: {
    icon: Receipt,
    bg: "bg-[#E8E5DF]",
    color: "text-[#716B60]",
  },
};

const formatMoney = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format((amount || 0) / 100);

export default function ExpensesPage() {
  const { hasPermission, householdLoading } = useHousehold();

  const canViewExpenses = hasPermission("expense:view");
  const canCreateExpense = hasPermission("expense:create");
  const canDeleteExpense = hasPermission("expense:delete");

  const [expenses, setExpenses] = useState([]);
  const [members, setMembers] = useState([]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deletingExpenseId, setDeletingExpenseId] = useState(null);

  const [showModal, setShowModal] = useState(false);
  const [expenseToDelete, setExpenseToDelete] = useState(null);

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

  // Selected members and exact shares
  const [selectedMembers, setSelectedMembers] = useState([]);
  const [shares, setShares] = useState({});

  // Fetch expenses and members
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
    if (householdLoading) return;

    if (canViewExpenses) {
      fetchData();
    } else {
      setLoading(false);
      setExpenses([]);
      setMembers([]);
    }
  }, [householdLoading, canViewExpenses]);

  // Calculate total expenses
  const totalExpenses = useMemo(
    () =>
      expenses.reduce(
        (total, expense) => total + (expense.amount || 0),
        0
      ),
    [expenses]
  );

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
  const remainingAmount = totalAmountInPaise - exactSplitTotal;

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

  // Open add expense modal
  const openModal = () => {
    if (!canCreateExpense) return;

    resetForm();
    setShowModal(true);
  };

  // Select or exclude member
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

  // Open delete confirmation modal
  const handleDeleteExpense = (expense) => {
    if (!canDeleteExpense) {
      setError("You don't have permission to delete expenses.");
      return;
    }

    setError("");
    setSuccess("");
    setExpenseToDelete(expense);
  };

  // Confirm deletion and call API
  const confirmDeleteExpense = async () => {
    if (!expenseToDelete || !canDeleteExpense) return;

    const expenseId = expenseToDelete._id;

    try {
      setDeletingExpenseId(expenseId);
      setError("");
      setSuccess("");

      const response = await api.delete(
        `/expense/delete-expense/${expenseId}`
      );

      if (response.data.success) {
        setExpenses((previous) =>
          previous.filter((expense) => expense._id !== expenseId)
        );

        setSuccess("Expense deleted successfully.");
        setExpenseToDelete(null);
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to delete expense"
      );
    } finally {
      setDeletingExpenseId(null);
    }
  };

  // Create expense
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!canCreateExpense) {
      setError("You don't have permission to create expenses.");
      return;
    }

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

  // Reusable input styling
  const inputClass =
    "w-full rounded-xl border border-[#E5DED2] bg-[#FBFAF7] px-4 py-3 text-sm text-[#25312B] outline-none transition placeholder:text-[#A0A69F] focus:border-[#526B50] focus:bg-white focus:ring-2 focus:ring-[#DFE9D7]";

  const labelClass =
    "mb-2 block text-sm font-semibold text-[#39483F]";

  // Household loading
  if (householdLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center gap-3 bg-[#FBFAF7] text-[#526B50]">
        <LoaderCircle className="animate-spin" size={20} />
        <span className="text-sm font-medium">
          Loading household...
        </span>
      </div>
    );
  }

  // View permission check
  if (!canViewExpenses) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-[#FBFAF7] p-5">
        <div className="w-full max-w-md rounded-3xl border border-[#E9E3D8] bg-white p-9 text-center shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#E8DED1] text-[#80644D]">
            <LockKeyhole size={28} />
          </div>

          <h2 className="mt-5 text-2xl font-bold text-[#20382F]">
            Access Denied
          </h2>

          <p className="mt-3 text-sm leading-7 text-[#747D75]">
            You don't have permission to view household expenses.
            Please contact your household admin.
          </p>
        </div>
      </div>
    );
  }

  // Data loading
  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center gap-3 bg-[#FBFAF7] text-[#526B50]">
        <LoaderCircle className="animate-spin" size={20} />
        <span className="text-sm font-medium">
          Loading expenses...
        </span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FBFAF7] p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">

        {/* Page Header */}
        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[2px] text-[#A47B61]">
              <Wallet size={15} />
              Household Management
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-[#20382F] sm:text-4xl">
              Expenses
            </h1>

            <p className="mt-2 text-sm leading-6 text-[#747D75]">
              Keep track of shared spending and make every split transparent.
            </p>
          </div>

          {canCreateExpense && (
            <button
              onClick={openModal}
              className="group inline-flex items-center justify-center gap-2.5 rounded-xl bg-[#20382F] px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#20382F]/10 transition duration-200 hover:-translate-y-0.5 hover:bg-[#304A3B]"
            >
              <Plus size={19} />
              Add Expense
            </button>
          )}
        </div>

        {/* Error / Success */}
        {error && !showModal && (
          <div className="mb-5 flex items-center gap-3 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
            <Circle size={8} className="fill-red-500 text-red-500" />
            {error}
          </div>
        )}

        {success && (
          <div className="mb-5 flex items-center gap-3 rounded-xl border border-[#D6E8D5] bg-[#EDF5E9] p-4 text-sm font-medium text-[#526B50]">
            <CheckCircle2 size={18} />
            {success}
          </div>
        )}

        {/* Summary Cards */}
        <div className="mb-9 grid gap-5 sm:grid-cols-2">

          {/* Total Expenses */}
          <div className="relative overflow-hidden rounded-2xl bg-[#20382F] p-6 shadow-lg shadow-[#20382F]/10 sm:p-7">
            <div className="absolute -right-8 -top-10 h-40 w-40 rounded-full border border-white/10" />
            <div className="absolute -right-2 -top-3 h-28 w-28 rounded-full border border-white/10" />

            <div className="relative flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2 text-sm font-medium text-white/70">
                  <Wallet size={17} />
                  Total Household Expenses
                </div>

                <h2 className="mt-5 text-3xl font-bold tracking-tight text-white sm:text-4xl">
                  {formatMoney(totalExpenses)}
                </h2>

                <p className="mt-2 text-xs text-white/55">
                  Combined household spending
                </p>
              </div>

              <div className="rounded-xl bg-white/10 p-3 text-[#E8DED1]">
                <TrendingUp size={24} />
              </div>
            </div>
          </div>

          {/* Total Transactions */}
          <div className="rounded-2xl border border-[#E9E3D8] bg-white p-6 shadow-sm sm:p-7">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2 text-sm font-medium text-[#747D75]">
                  <Receipt size={17} />
                  Total Transactions
                </div>

                <h2 className="mt-5 text-3xl font-bold tracking-tight text-[#20382F] sm:text-4xl">
                  {expenses.length.toString().padStart(2, "0")}
                </h2>

                <p className="mt-2 text-xs text-[#929A92]">
                  Recorded household expenses
                </p>
              </div>

              <div className="rounded-xl bg-[#DFE9D7] p-3 text-[#526B50]">
                <FileText size={24} />
              </div>
            </div>
          </div>
        </div>

        {/* Expense History */}
        <div className="overflow-hidden rounded-2xl border border-[#E9E3D8] bg-white shadow-sm">

          <div className="flex flex-col justify-between gap-3 border-b border-[#EAE5DC] p-5 sm:flex-row sm:items-center sm:p-6">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-[#20382F]">
                  Recent Expenses
                </h2>

                <span className="rounded-full bg-[#DFE9D7] px-2.5 py-1 text-[11px] font-bold text-[#526B50]">
                  {expenses.length}
                </span>
              </div>

              <p className="mt-1 text-sm text-[#929A92]">
                A complete overview of your household spending.
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs font-medium text-[#A47B61]">
              <CalendarDays size={15} />
              All transactions
            </div>
          </div>

          {expenses.length === 0 ? (
            <div className="px-5 py-20 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F4F1E9] text-[#80644D]">
                <Receipt size={29} />
              </div>

              <h3 className="mt-5 text-lg font-bold text-[#20382F]">
                No expenses yet
              </h3>

              <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-[#929A92]">
                Your household expenses will appear here. Add your first
                expense to start tracking shared spending.
              </p>

              {canCreateExpense && (
                <button
                  onClick={openModal}
                  className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#20382F] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#304A3B]"
                >
                  <Plus size={17} />
                  Add Your First Expense
                </button>
              )}
            </div>
          ) : (
            <div className="divide-y divide-[#F0ECE5]">
              {expenses.map((expense) => {
                const config =
                  categoryConfig[expense.category] ||
                  categoryConfig.other;

                const CategoryIcon = config.icon;

                return (
                  <div
                    key={expense._id}
                    className="p-5 transition-colors duration-200 hover:bg-[#FBFAF7] sm:p-6"
                  >
                    {/* Expense Main Details */}
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

                      <div className="flex min-w-0 items-center gap-4">
                        <div
                          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${config.bg} ${config.color}`}
                        >
                          <CategoryIcon size={22} strokeWidth={1.9} />
                        </div>

                        <div className="min-w-0">
                          <h3 className="truncate font-bold text-[#25312B]">
                            {expense.title}
                          </h3>

                          <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#929A92]">
                            <span className="capitalize">
                              {expense.category}
                            </span>

                            <span>·</span>

                            <span>
                              {new Date(expense.date).toLocaleDateString(
                                "en-IN",
                                {
                                  day: "numeric",
                                  month: "short",
                                  year: "numeric",
                                }
                              )}
                            </span>
                          </div>

                          <p className="mt-2 flex items-center gap-1.5 text-xs text-[#747D75]">
                            <Users size={13} />
                            Paid by
                            <span className="font-semibold text-[#526B50]">
                              {expense.paidBy?.name || "Unknown"}
                            </span>
                          </p>
                        </div>
                      </div>

                      {/* Amount, Split Type and Delete */}
                      <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end sm:gap-2">
                        <h3 className="text-xl font-bold tracking-tight text-[#20382F]">
                          {formatMoney(expense.amount)}
                        </h3>

                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DFE9D7] px-3 py-1.5 text-[11px] font-bold capitalize text-[#526B50]">
                            <ArrowLeftRight size={12} />
                            {expense.splitType} split
                          </span>

                          {canDeleteExpense && (
                            <button
                              type="button"
                              onClick={() =>
                                handleDeleteExpense(expense)
                              }
                              disabled={
                                deletingExpenseId === expense._id
                              }
                              className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              <Trash2 size={14} />
                              Delete
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Member Shares */}
                    <div className="mt-5 rounded-xl bg-[#F8F7F3] p-4">
                      <div className="mb-3 flex items-center justify-between">
                        <p className="text-[11px] font-bold uppercase tracking-[1.5px] text-[#8A928A]">
                          Expense Split
                        </p>

                        <span className="text-xs font-medium text-[#A47B61]">
                          {expense.splits?.length || 0} members
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {expense.splits?.map((split, index) => (
                          <div
                            key={split._id || index}
                            className="inline-flex items-center gap-2 rounded-lg border border-[#E9E3D8] bg-white px-3 py-2 text-xs"
                          >
                            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#DFE9D7] text-[10px] font-bold text-[#526B50]">
                              {split.user?.name?.charAt(0)?.toUpperCase() ||
                                "M"}
                            </div>

                            <span className="font-medium text-[#747D75]">
                              {split.user?.name || "Member"}
                            </span>

                            <span className="font-bold text-[#20382F]">
                              {formatMoney(split.amount)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <p className="mt-5 flex items-center justify-center gap-2 text-center text-xs text-[#A0A69F]">
          <CheckCircle2 size={14} />
          Your household expenses, organized in one place.
        </p>
      </div>

      {/* DELETE EXPENSE CONFIRMATION MODAL */}
      {expenseToDelete && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-[#17251E]/60 p-4 backdrop-blur-sm">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-expense-title"
            className="w-full max-w-md overflow-hidden rounded-3xl border border-[#E9E3D8] bg-[#FBFAF7] shadow-2xl"
          >
            <div className="p-6 sm:p-7">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
                <Trash2 size={25} />
              </div>

              <div className="mt-5 text-center">
                <h2
                  id="delete-expense-title"
                  className="text-xl font-bold text-[#20382F]"
                >
                  Delete this expense?
                </h2>

                <p className="mt-2 text-sm leading-6 text-[#747D75]">
                  Are you sure you want to delete{" "}
                  <span className="font-semibold text-[#20382F]">
                    {expenseToDelete.title}
                  </span>
                  ? This expense will be removed from the household expense
                  list.
                </p>
              </div>

              <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={() => setExpenseToDelete(null)}
                  disabled={deletingExpenseId === expenseToDelete._id}
                  className="flex-1 rounded-xl border border-[#E5DED2] bg-white px-5 py-3 text-sm font-semibold text-[#747D75] transition hover:bg-[#F4F1E9] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={confirmDeleteExpense}
                  disabled={deletingExpenseId === expenseToDelete._id}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {deletingExpenseId === expenseToDelete._id ? (
                    <>
                      <LoaderCircle size={16} className="animate-spin" />
                      Deleting...
                    </>
                  ) : (
                    <>
                      <Trash2 size={16} />
                      Delete Expense
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ADD EXPENSE MODAL */}
      {showModal && canCreateExpense && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#17251E]/55 p-3 backdrop-blur-sm sm:p-5">
          <div className="flex max-h-[94vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-[#E9E3D8] bg-[#FBFAF7] shadow-2xl">

            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-[#EAE5DC] bg-white p-5 sm:p-6">
              <div>
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[1.5px] text-[#A47B61]">
                  <Wallet size={15} />
                  Household Expenses
                </div>

                <h2 className="mt-2 text-xl font-bold text-[#20382F]">
                  Add New Expense
                </h2>

                <p className="mt-1 text-xs text-[#929A92]">
                  Enter bill details and split between members.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F4F1E9] text-[#747D75] transition hover:bg-[#E8DED1] hover:text-[#20382F]"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Form */}
            <form
              onSubmit={handleSubmit}
              className="overflow-y-auto p-5 sm:p-6"
            >
              {error && (
                <div className="mb-5 rounded-xl border border-red-100 bg-red-50 p-3 text-sm text-red-600">
                  {error}
                </div>
              )}

              {/* Basic Details */}
              <div className="mb-5">
                <h3 className="text-sm font-bold text-[#20382F]">
                  Basic Information
                </h3>

                <p className="mt-1 text-xs text-[#929A92]">
                  Add the details of your household expense.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                {/* Title */}
                <div className="sm:col-span-2">
                  <label className={labelClass}>
                    Expense Title *
                  </label>

                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Monthly Grocery"
                    required
                    className={inputClass}
                  />
                </div>

                {/* Amount */}
                <div>
                  <label className={labelClass}>
                    Total Amount (₹) *
                  </label>

                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 font-semibold text-[#A47B61]">
                      ₹
                    </span>

                    <input
                      type="number"
                      min="0.01"
                      step="0.01"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      placeholder="1200"
                      required
                      className={`${inputClass} pl-9`}
                    />
                  </div>
                </div>

                {/* Category */}
                <div>
                  <label className={labelClass}>
                    Category *
                  </label>

                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className={`${inputClass} capitalize`}
                  >
                    {categories.map((item) => (
                      <option key={item} value={item}>
                        {item.charAt(0).toUpperCase() + item.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Date */}
                <div>
                  <label className={labelClass}>
                    Expense Date
                  </label>

                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className={inputClass}
                  />
                </div>

                {/* Payment Method */}
                <div>
                  <label className={labelClass}>
                    Payment Method *
                  </label>

                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className={inputClass}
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
                  <label className={labelClass}>
                    Paid By *
                  </label>

                  <select
                    value={paidBy}
                    onChange={(e) => setPaidBy(e.target.value)}
                    required
                    className={inputClass}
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
                  <label className={labelClass}>
                    Notes (Optional)
                  </label>

                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Add some details about this expense..."
                    rows={3}
                    className={`${inputClass} resize-none`}
                  />
                </div>
              </div>

              {/* SPLIT SECTION */}
              <div className="mt-8 border-t border-[#E9E3D8] pt-6">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#DFE9D7] text-[#526B50]">
                    <Users size={20} />
                  </div>

                  <div>
                    <h3 className="font-bold text-[#20382F]">
                      Split Expense
                    </h3>

                    <p className="mt-1 text-xs text-[#929A92]">
                      Choose who will share this expense.
                    </p>
                  </div>
                </div>

                {/* Split Type */}
                <div className="mt-5 grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setSplitType("equal")}
                    className={`rounded-xl border p-4 text-left transition ${
                      splitType === "equal"
                        ? "border-[#526B50] bg-[#EDF5E9] ring-1 ring-[#526B50]/20"
                        : "border-[#E9E3D8] bg-white hover:bg-[#F8F7F3]"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`text-sm font-bold ${
                          splitType === "equal"
                            ? "text-[#20382F]"
                            : "text-[#747D75]"
                        }`}
                      >
                        Equal Split
                      </span>

                      {splitType === "equal" ? (
                        <CheckCircle2
                          size={18}
                          className="text-[#526B50]"
                        />
                      ) : (
                        <Circle size={18} className="text-[#C9C9C0]" />
                      )}
                    </div>

                    <p className="mt-2 text-xs text-[#929A92]">
                      Divide the bill equally.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSplitType("exact")}
                    className={`rounded-xl border p-4 text-left transition ${
                      splitType === "exact"
                        ? "border-[#526B50] bg-[#EDF5E9] ring-1 ring-[#526B50]/20"
                        : "border-[#E9E3D8] bg-white hover:bg-[#F8F7F3]"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`text-sm font-bold ${
                          splitType === "exact"
                            ? "text-[#20382F]"
                            : "text-[#747D75]"
                        }`}
                      >
                        Exact Split
                      </span>

                      {splitType === "exact" ? (
                        <CheckCircle2
                          size={18}
                          className="text-[#526B50]"
                        />
                      ) : (
                        <Circle size={18} className="text-[#C9C9C0]" />
                      )}
                    </div>

                    <p className="mt-2 text-xs text-[#929A92]">
                      Set custom amounts.
                    </p>
                  </button>
                </div>

                {/* Members */}
                <div className="mt-6">
                  <div className="mb-3 flex items-center justify-between">
                    <h4 className="text-sm font-bold text-[#39483F]">
                      Household Members
                    </h4>

                    <span className="text-xs text-[#929A92]">
                      {selectedMembers.length} selected
                    </span>
                  </div>

                  <div className="space-y-3">
                    {members.map((member) => {
                      const selected = selectedMembers.includes(member._id);

                      const equalShare =
                        selected && splitType === "equal" && amount
                          ? Math.floor(
                              totalAmountInPaise /
                                selectedMembers.length
                            ) +
                            (selectedMembers.indexOf(member._id) <
                            totalAmountInPaise % selectedMembers.length
                              ? 1
                              : 0)
                          : 0;

                      return (
                        <div
                          key={member._id}
                          className={`rounded-xl border p-3 transition ${
                            selected
                              ? "border-[#B8CDB2] bg-[#F4F8F1]"
                              : "border-[#E9E3D8] bg-white"
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => toggleMember(member._id)}
                              className="shrink-0"
                            >
                              {selected ? (
                                <CheckCircle2
                                  size={20}
                                  className="text-[#526B50]"
                                />
                              ) : (
                                <Circle
                                  size={20}
                                  className="text-[#C5C9C0]"
                                />
                              )}
                            </button>

                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#E8DED1] text-sm font-bold text-[#80644D]">
                              {member.name?.charAt(0)?.toUpperCase()}
                            </div>

                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-semibold text-[#25312B]">
                                {member.name}
                              </p>

                              <p className="mt-0.5 text-xs text-[#929A92]">
                                {selected
                                  ? "Included in split"
                                  : "Not included"}
                              </p>
                            </div>

                            {selected && splitType === "equal" && amount && (
                              <span className="text-sm font-bold text-[#526B50]">
                                {formatMoney(equalShare)}
                              </span>
                            )}

                            {selected && splitType === "exact" && (
                              <div className="w-28">
                                <input
                                  type="number"
                                  min="0"
                                  step="0.01"
                                  placeholder="₹ Amount"
                                  value={shares[member._id] ?? ""}
                                  onChange={(e) =>
                                    updateShare(member._id, e.target.value)
                                  }
                                  className="w-full rounded-lg border border-[#D9DFD4] bg-white px-2 py-2 text-sm outline-none focus:border-[#526B50]"
                                />
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}

                    {members.length === 0 && (
                      <div className="rounded-xl bg-[#F4F1E9] p-5 text-center text-sm text-[#929A92]">
                        No active household members found.
                      </div>
                    )}
                  </div>
                </div>

                {/* Split Summary */}
                {selectedMembers.length > 0 && (
                  <div className="mt-5 rounded-xl border border-[#E9E3D8] bg-white p-4">
                    {splitType === "equal" ? (
                      <>
                        <div className="flex justify-between text-sm">
                          <span className="text-[#747D75]">
                            Selected members
                          </span>

                          <span className="font-bold text-[#20382F]">
                            {selectedMembers.length}
                          </span>
                        </div>

                        <div className="mt-3 flex justify-between text-sm">
                          <span className="text-[#747D75]">
                            Total bill amount
                          </span>

                          <span className="font-bold text-[#526B50]">
                            {formatMoney(totalAmountInPaise)}
                          </span>
                        </div>

                        <p className="mt-3 border-t border-[#F0ECE5] pt-3 text-xs leading-5 text-[#929A92]">
                          The amount is divided equally. Any remaining
                          paise will be distributed automatically.
                        </p>
                      </>
                    ) : (
                      <>
                        <div className="flex justify-between text-sm">
                          <span className="text-[#747D75]">
                            Entered Amount
                          </span>

                          <span className="font-bold text-[#20382F]">
                            {formatMoney(exactSplitTotal)}
                          </span>
                        </div>

                        <div className="mt-3 flex justify-between text-sm">
                          <span className="text-[#747D75]">
                            Remaining Amount
                          </span>

                          <span
                            className={`font-bold ${
                              remainingAmount === 0
                                ? "text-[#526B50]"
                                : remainingAmount < 0
                                ? "text-red-600"
                                : "text-[#B17A31]"
                            }`}
                          >
                            {formatMoney(remainingAmount)}
                          </span>
                        </div>

                        <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#F0ECE5]">
                          <div
                            className={`h-full rounded-full transition-all ${
                              remainingAmount === 0
                                ? "bg-[#526B50]"
                                : remainingAmount < 0
                                ? "bg-red-400"
                                : "bg-[#C88768]"
                            }`}
                            style={{
                              width: `${
                                totalAmountInPaise > 0
                                  ? Math.min(
                                      (exactSplitTotal /
                                        totalAmountInPaise) *
                                        100,
                                      100
                                    )
                                  : 0
                              }%`,
                            }}
                          />
                        </div>

                        <p className="mt-3 text-xs leading-5 text-[#929A92]">
                          All selected members' amounts must equal the
                          total bill amount.
                        </p>
                      </>
                    )}
                  </div>
                )}
              </div>

              {/* Submit */}
              <div className="mt-7 flex flex-col-reverse gap-3 border-t border-[#E9E3D8] pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="rounded-xl border border-[#E5DED2] bg-white px-6 py-3 text-sm font-semibold text-[#747D75] transition hover:bg-[#F4F1E9]"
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
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#20382F] px-7 py-3 text-sm font-semibold text-white shadow-md shadow-[#20382F]/10 transition hover:bg-[#304A3B] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {submitting ? (
                    <>
                      <LoaderCircle size={17} className="animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Plus size={17} />
                      Save Expense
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