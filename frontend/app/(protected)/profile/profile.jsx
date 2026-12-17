
"use client";

import { useAuth } from "../../context/authcontext";

export default function ProfilePage() {
  const { user } = useAuth();

  return (
    <main className="min-h-screen bg-[#F6F8F6] px-5 py-12">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-3xl font-bold text-[#176B50]">
          My Profile
        </h1>

        <p className="mt-2 text-gray-500">
          Manage your personal information.
        </p>

        <div className="mt-8 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-4">
            <img
              src={user?.avatar || "/default-avatar.png"}
              alt="Profile"
              className="h-20 w-20 rounded-full object-cover"
            />

            <div>
              <h2 className="text-xl font-bold text-gray-800">
                {user?.name}
              </h2>

              <p className="text-sm text-gray-500">
                {user?.email}
              </p>
            </div>
          </div>

          <div className="mt-8 space-y-5">
            <div>
              <p className="text-sm text-gray-500">Full Name</p>
              <p className="mt-1 font-semibold text-gray-800">
                {user?.name || "Not provided"}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Email Address</p>
              <p className="mt-1 font-semibold text-gray-800">
                {user?.email || "Not provided"}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Phone Number</p>
              <p className="mt-1 font-semibold text-gray-800">
                {user?.phone || "Not provided"}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">UPI ID</p>
              <p className="mt-1 font-semibold text-gray-800">
                {user?.upiId || "Not provided"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
