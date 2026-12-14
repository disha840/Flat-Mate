
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F6F8F6] px-4">
      <div className="text-center max-w-md">

        <h1 className="text-8xl font-bold text-[#176B50]">
          404
        </h1>

        <h2 className="text-2xl font-semibold text-gray-800 mt-4">
          Page Not Found
        </h2>

        <p className="text-gray-500 mt-3">
          Oops! The page you're looking for doesn't exist
          or may have been moved.
        </p>

        <Link
          href="/"
          className="inline-block mt-7 px-6 py-3 bg-[#176B50] text-white rounded-xl font-medium hover:bg-[#12563F] transition"
        >
          Back to Home
        </Link>

      </div>
    </div>
  );
}
