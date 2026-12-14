
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import api from "@/axios/api";
import { useAuth } from "../../../context/authcontext";

// Apne actual component paths ke according imports adjust kar lena.
import Login from "../../../components/log-in";
import Register from "../../../components/register";

export default function AcceptInvitationPage() {
  const { token } = useParams();
  const router = useRouter();

  const { user, authLoading } = useAuth();

  const [invitation, setInvitation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [accepting, setAccepting] = useState(false);

  const [showLogin, setShowLogin] = useState(false);
  const [showRegister, setShowRegister] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const isAuthenticated = !!user;

  // Verify invitation token
  useEffect(() => {
    const verifyInvitation = async () => {
      try {
        setLoading(true);
        setError("");

        const { data } = await api.get(
          `/invitation/verify/${token}`,
          { withCredentials: true }
        );

        if (data.success) {
          setInvitation(data.invitation);
        } else {
          setError(data.message || "Invalid invitation.");
        }
      } catch (error) {
        console.log("Invitation verification error:", error);

        setError(
          error.response?.data?.message ||
          "This invitation is invalid or has expired."
        );
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      verifyInvitation();
    }
  }, [token]);

  // Accept invitation
  const handleAcceptInvitation = async () => {
    try {
      setAccepting(true);
      setError("");

      const { data } = await api.post(
        "/invitation/accept",
        { token },
        { withCredentials: true }
      );

      if (data.success) {
        setSuccess(
          data.message || "Invitation accepted successfully!"
        );

        setTimeout(() => {
          router.replace("/dashboard");
        }, 1500);
      }
    } catch (error) {
      console.log("Accept invitation error:", error);

      if (error.response?.status === 401) {
        setError("Please login to accept this invitation.");
        return;
      }

      setError(
        error.response?.data?.message ||
        "Unable to accept invitation. Please try again."
      );
    } finally {
      setAccepting(false);
    }
  };

  // Login / Signup successful
  const handleAuthSuccess = () => {
    setShowLogin(false);
    setShowRegister(false);
  };

  // Loading
  if (loading || authLoading) {
    return (
      <div className="min-h-screen bg-[#F6F8F6] flex items-center justify-center p-5">
        <div className="bg-white p-8 rounded-2xl shadow-sm text-center max-w-md w-full">
          <div className="w-10 h-10 border-4 border-[#DDF2E7] border-t-[#176B50] rounded-full animate-spin mx-auto mb-4" />

          <h2 className="text-lg font-semibold text-gray-800">
            Verifying Invitation
          </h2>

          <p className="text-sm text-gray-500 mt-2">
            Please wait while we verify your invitation.
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="min-h-screen bg-[#F6F8F6] flex items-center justify-center p-5">
        <div className="bg-white max-w-md w-full rounded-2xl shadow-sm border border-gray-100 p-7 sm:p-9 text-center">

          {/* Logo */}
          <div className="w-16 h-16 rounded-2xl bg-[#DDF2E7] text-[#176B50] flex items-center justify-center text-3xl font-bold mx-auto mb-5">
            F
          </div>

          {/* Invalid Invitation */}
          {!invitation ? (
            <>
              <h1 className="text-2xl font-bold text-gray-800">
                Invitation Unavailable
              </h1>

              <p className="text-sm text-red-600 mt-3">
                {error || "This invitation is invalid or has expired."}
              </p>

              <button
                onClick={() => router.push("/")}
                className="mt-7 w-full bg-[#176B50] text-white py-3 rounded-xl font-medium hover:bg-[#12563F] transition"
              >
                Go to Home
              </button>
            </>
          ) : (
            <>
              <h1 className="text-2xl font-bold text-[#176B50]">
                You're Invited!
              </h1>

              <p className="text-gray-500 text-sm mt-2">
                You have received an invitation to join a household on FlatMate.
              </p>

              {/* Invitation Details */}
              <div className="bg-[#F6F8F6] rounded-xl p-5 mt-7 text-left space-y-4">
                <div>
                  <p className="text-xs text-gray-500">
                    Invited Member
                  </p>
                  <p className="font-semibold text-gray-800 mt-1">
                    {invitation.name || "Member"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">
                    Email Address
                  </p>
                  <p className="font-medium text-gray-800 mt-1 break-all">
                    {invitation.email}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">
                    Household
                  </p>
                  <p className="font-semibold text-[#176B50] mt-1">
                    {invitation.householdName || "Your invited household"}
                  </p>
                </div>
              </div>

              {/* Success */}
              {success && (
                <div className="bg-[#DDF2E7] text-[#176B50] p-3 rounded-xl text-sm mt-5">
                  {success}
                </div>
              )}

              {/* Error */}
              {error && (
                <div className="bg-red-50 text-red-600 p-3 rounded-xl text-sm mt-5">
                  {error}
                </div>
              )}

              {/* Not Logged In */}
              {!isAuthenticated ? (
                <div className="mt-6 space-y-3">
                  <p className="text-sm text-gray-600">
                    Please login or create an account using the invited email address to accept this invitation.
                  </p>

                  <button
                    onClick={() => {
                      setError("");
                      setShowLogin(true);
                    }}
                    className="w-full bg-[#176B50] text-white py-3 rounded-xl font-medium hover:bg-[#12563F] transition"
                  >
                    Login to Accept
                  </button>

                  <button
                    onClick={() => {
                      setError("");
                      setShowRegister(true);
                    }}
                    className="w-full border border-[#176B50] text-[#176B50] py-3 rounded-xl font-medium hover:bg-[#DDF2E7] transition"
                  >
                    Create Account
                  </button>
                </div>
              ) : (
                <>
                  <button
                    onClick={handleAcceptInvitation}
                    disabled={accepting || !!success}
                    className="w-full mt-6 bg-[#176B50] text-white py-3 rounded-xl font-medium hover:bg-[#12563F] transition disabled:opacity-60"
                  >
                    {accepting ? "Accepting..." : "Accept Invitation"}
                  </button>

                  <p className="text-xs text-gray-400 mt-5">
                    By accepting, you agree to join this household on FlatMate.
                  </p>
                </>
              )}
            </>
          )}
        </div>
      </div>

      {/* Login Modal */}
      {showLogin && (
        <Login
          onClose={() => setShowLogin(false)}
          onSuccess={handleAuthSuccess}
        />
      )}

      {/* Register Modal */}
      {showRegister && (
        <Register
          onClose={() => setShowRegister(false)}
          onSuccess={handleAuthSuccess}
        />
      )}
    </>
  );
}
