
import ProtectedRoute from "../protected/protectedRoute";
import { Suspense } from "react";
import Sidebar from "./sidepannel/sidebar";

export default function ProtectedLayout({ children }) {
  return (
    <ProtectedRoute>
      <div className="flex h-[calc(100vh-64px)] overflow-hidden bg-[#F6F8F6]">

        {/* Fixed Sidebar */}
        <aside className="fixed left-0 top-16 z-40 h-[calc(100vh-64px)] w-64 overflow-hidden">
          <Sidebar />
        </aside>

        {/* Main Content */}
        <main className="ml-64 min-w-0 flex-1 h-full overflow-y-auto overflow-x-hidden">
          {children}
        </main>

      </div>
    </ProtectedRoute>
  );
}


