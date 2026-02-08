"use client";

import { AuthWrapper } from "../../wrapper/AuthWrapper.jsx";
import Header from "../../components/Header.jsx";
import Sidebar from "../../components/Sidebar.jsx";
import { useState } from "react";

export default function AdminLayout({ children }) {
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <AuthWrapper className="flex flex-col min-h-screen">
      <Sidebar isCollapsed={isCollapsed} setIsCollapsed={setIsCollapsed} />

      <main
        className={`h-screen overflow-hidden flex-1 transition-all duration-300 ${isCollapsed ? "ml-20" : "ml-64"}`}
      >
        <Header />
        <div className="pt-0">{children}</div>
      </main>
    </AuthWrapper>
  );
}
