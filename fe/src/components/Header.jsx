"use client";

import React, { useState, useEffect, useRef } from "react";
import { Bell, ChevronDown, LogOut, Check, X, Clock } from "lucide-react";
import Avatar from "./ui/Avatar";
import { useSelector, useDispatch } from "react-redux";
import { logout as logoutAction } from "../store/slices/authSlice";
import { useRouter } from "next/navigation";
import { formatTimestamp } from "../utils/helpers";
import { db } from "../config/firebase";
import { collection, query, where, onSnapshot, orderBy, limit } from "firebase/firestore";
import { readNotification } from "../services/notificationServices";


export default function Header() {

    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [isNotificationOpen, setIsNotificationOpen] = useState(false);
    const [isScrolled, setIsScrolled] = useState(false);
    const [notifications, setNotifications] = useState([]);
    const [loadingNotifications, setLoadingNotifications] = useState(false);
    const notificationRef = useRef(null);
    const dispatch = useDispatch();
    const router = useRouter();
    const { user } = useSelector((state) => state.auth);

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 20);
        };

        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);


    useEffect(() => {
        if (!user?.id) return;

        setLoadingNotifications(true);

        const q = query(
            collection(db, "notifications"),
            where("userId", "==", user.id),
            orderBy("createdAt", "desc"),
            limit(5)
        );

        const unsubscribe = onSnapshot(
            q,
            (snapshot) => {
                const invites = snapshot.docs.map((doc) => ({
                    id: doc.id,
                    ...doc.data(),
                }));
                setNotifications(invites);
                setLoadingNotifications(false);
            },
            (error) => {
                console.error("Failed to load notifications:", error);
                setLoadingNotifications(false);
            }
        );

        return () => unsubscribe();
    }, [user?.uid]);


    useEffect(() => {
        const handleClickOutside = (event) => {
            if (notificationRef.current && !notificationRef.current.contains(event.target)) {
                setIsNotificationOpen(false);
            }
        };

        if (isNotificationOpen) {
            document.addEventListener("mousedown", handleClickOutside);
        }

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [isNotificationOpen]);




    const formatEmail = (email) => {
        if (!email) return "User";
        const atIndex = email.indexOf("@");
        return atIndex !== -1 ? email.substring(0, atIndex) : email;
    }

    const isUnReadNoti = notifications.some(noti => !noti.isRead);

    const handleUpdateNoti = async (notiId) => {
        try {
            await readNotification(notiId);
        } catch (err) {
            console.error("Failed to update notification:", err);
        }
    }

    return (
        <header className={`text-primary-900 flex justify-between items-center px-6  sticky top-0 z-10 transition-all duration-300 ${isScrolled ? "bg-primary-700 shadow-sm" : "bg-transparent"}`}>
            <div className="flex gap-2 items-center">
                <div className="w-8 h-8 rounded-full bg-primary-300 flex items-center justify-center text-white font-bold">
                    N
                </div>
                <div className={`${isScrolled ? "text-white" : "text-primary-700"}`}>Company Name</div>
            </div>

            <div className="flex items-center gap-4">

                <div
                    className="relative"
                    ref={notificationRef}
                >
                    <button
                        onClick={() => setIsNotificationOpen(!isNotificationOpen)}
                        className={`p-2 rounded-xl transition-all duration-300 relative ${isScrolled
                            ? "hover:bg-white/10 text-white"
                            : "hover:bg-primary-100 text-primary-900"
                            }`}>
                        <Bell />
                        {isUnReadNoti && (
                            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
                        )}
                    </button>

                    {isNotificationOpen && (
                        <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-lg border border-gray-200 py-2 z-50 max-h-96 overflow-y-auto">
                            <div className="px-4 py-2 border-b border-gray-200">
                                <h3 className="font-semibold text-gray-900">Notifications</h3>
                            </div>

                            {loadingNotifications ? (
                                <div className="px-4 py-8 text-center text-gray-500">
                                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500 mx-auto"></div>
                                </div>
                            ) : notifications.length === 0 ? (
                                <div className="px-4 py-8 text-center text-gray-500">
                                    No new notifications
                                </div>
                            ) : (
                                <div className="divide-y divide-gray-100">
                                    {notifications.map((noti) => {

                                        return (
                                            <div onClick={() => handleUpdateNoti(noti.id)}
                                                key={noti.id} className="px-4 py-3 hover:bg-gray-50">
                                                <div className="flex items-start justify-between gap-2">
                                                    <div className={`flex-col items-center gap-3 ${noti.isRead ? "opacity-60" : ""}`}>

                                                        <p className="text-sm font-medium text-gray-900">
                                                            {noti.title}
                                                        </p>
                                                        <p className="text-xs text-gray-600 mt-1">
                                                            {noti.message}
                                                        </p>
                                                        <p className="text-xs text-gray-400 mt-1 flex items-center gap-1">
                                                            <Clock className="w-3 h-3" />  {formatTimestamp(noti.createdAt)}
                                                        </p>
                                                    </div>

                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    )}
                </div>

                <div className="relative">
                    <button
                        onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                        className={`flex items-center gap-3 p-2 rounded-xl transition-all duration-300 ${isScrolled
                            ? "hover:bg-white/10"
                            : "hover:bg-primary-50"
                            }`}
                    >
                        <div className="w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center text-gray-700 font-bold overflow-hidden">
                            <Avatar imageUrl={user?.avatar || null} name={user?.email || "User"} size="md" />
                        </div>
                        <div className="text-left">
                            <div className={`text-xs transition-colors ${isScrolled ? "text-white/70" : "text-gray-500"}`}>Welcome</div>
                            <div className={`text-sm font-semibold transition-colors ${isScrolled ? "text-white" : "text-gray-900"}`}>{formatEmail(user?.email) || "User"}</div>
                        </div>
                        <ChevronDown
                            className={`w-4 h-4 transition-all duration-200 ${isDropdownOpen ? "rotate-180" : ""
                                } ${isScrolled ? "text-white" : "text-gray-900"}`}
                        />
                    </button>


                    {isDropdownOpen && (
                        <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-gray-200 py-2 z-50">
                            <button
                                onClick={() => {
                                    dispatch(logoutAction());
                                    router.push("/login");
                                    localStorage.removeItem("token");
                                    setIsDropdownOpen(false);
                                }}
                                className="w-full px-4 py-2 text-left hover:bg-gray-100 flex items-center gap-2 text-gray-700"
                            >
                                <LogOut className="w-4 h-4" />
                                Exit
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
}
