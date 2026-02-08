"use client";

import React, { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useRouter } from "next/navigation";
import { getProfile } from "../services/authServices";
import { saveProfile } from "../store/slices/authSlice";

export const AuthWrapper = ({ children }) => {
    const { user, loading } = useSelector((state) => state.auth);
    const dispatch = useDispatch();
    const router = useRouter();
    const [isChecking, setIsChecking] = useState(true);

    useEffect(() => {
        const checkAuth = async () => {
            const token = localStorage.getItem("token");

            if (!token) {
                router.replace("/login");
                return;
            }

            if (!user && token) {
                try {
                    const userProfile = await getProfile();

                    dispatch(saveProfile({ user: userProfile }));
                } catch (error) {

                    localStorage.removeItem("token");
                    router.replace("/login");
                    return;
                }
            }

            setIsChecking(false);
        };

        checkAuth();
    }, [dispatch, router, user]);

    if (loading || isChecking) {
        return (
            <div className="flex-1 flex min-h-screen">


                <div className="w-64 bg-white rounded-xl shadow-sm p-4 space-y-3">
                    {[1, 2, 3, 4, 5].map((i) => (
                        <div key={i} className="flex items-center gap-3 p-3 rounded-lg">
                            <div className="w-5 h-5 bg-gray-200 rounded animate-pulse"></div>
                            <div className="flex-1 h-4 bg-gray-200 rounded animate-pulse"></div>
                        </div>
                    ))}
                </div>

                <div className="flex-1 px-6 gap-6">

                    <div className="bg-white shadow-sm px-6 py-4 flex justify-between items-center">
                        <div className="flex gap-2 items-center">
                            <div className="w-8 h-8 rounded-full bg-gray-200 animate-pulse"></div>
                            <div className="w-32 h-5 bg-gray-200 rounded animate-pulse"></div>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-full bg-gray-200 animate-pulse"></div>
                            <div className="w-10 h-10 rounded-full bg-gray-200 animate-pulse"></div>
                            <div className="w-40 h-12 bg-gray-200 rounded-xl animate-pulse"></div>
                        </div>
                    </div>


                    <div className="flex-1 space-y-6">
                        <div className="w-64 h-14 bg-gray-200 rounded animate-pulse"></div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
                                <div key={i} className="bg-white rounded-xl shadow-sm p-4 space-y-3">
                                    <div className="h-6 bg-gray-200 rounded animate-pulse"></div>
                                    <div className="h-4 bg-gray-200 rounded animate-pulse w-3/4"></div>
                                    <div className="h-4 bg-gray-200 rounded animate-pulse w-1/2"></div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return <>{children}</>;
};
