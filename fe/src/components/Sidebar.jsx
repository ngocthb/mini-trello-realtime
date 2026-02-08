"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Layout, LayoutDashboard, PanelLeftOpen, PanelRightOpen, SquareChartGantt, UserRoundCog } from "lucide-react";

export default function Sidebar({ isCollapsed, setIsCollapsed }) {
    const pathname = usePathname();

    const menu = [
        // { name: "Home", path: "/home", icon: <LayoutDashboard className="w-5 h-5" /> },
        { name: "Boards", path: "/boards", icon: <SquareChartGantt className="w-5 h-5" /> },
        { name: "Profile", path: "/profile", icon: <UserRoundCog className="w-5 h-5" /> },
    ];

    return (
        <aside className={`bg-primary-700 shadow-md fixed top-0 left-0 h-screen overflow-y-auto transition-all duration-300 ${isCollapsed ? 'w-20' : 'w-64'}`}>


            <div className="flex justify-end p-3 border-b-white/20 border-b">
                <button
                    onClick={() => setIsCollapsed(!isCollapsed)}
                    className="p-2 rounded-lg hover:bg-white/50 transition"
                    title={isCollapsed ? "Mở rộng" : "Thu gọn"}
                >
                    {isCollapsed ? <PanelRightOpen color="#ffff" /> : <PanelLeftOpen color="#ffff" />}
                </button>
            </div>
            <nav className="flex flex-col p-4 gap-2">
                {menu.map((item) => (
                    <Link
                        key={item.path}
                        href={item.path}
                        className={`p-3 rounded-lg hover:bg-primary-100 transition flex items-center gap-3 ${pathname === item.path ? "bg-primary-200 font-semibold" : ""
                            }`}
                        title={isCollapsed ? item.name : ""}
                    >
                        {item.icon}
                        {!isCollapsed && <span>{item.name}</span>}
                    </Link>
                ))}
            </nav>
        </aside>
    );
}
