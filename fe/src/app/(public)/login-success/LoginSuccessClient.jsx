"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useDispatch } from "react-redux";
import { saveProfile } from "../../../store/slices/authSlice";
import { getProfile } from "../../../services/authServices";
import { Loader2 } from "lucide-react";

export default function LoginSuccessClient() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const dispatch = useDispatch();

    useEffect(() => {
        const handleLogin = async () => {
            const token = searchParams.get("token");

            if (!token) {
                router.replace("/login");
                return;
            }

            try {
                localStorage.setItem("token", token);
                const userProfile = await getProfile();
                dispatch(saveProfile({ user: userProfile }));
                setTimeout(() => {
                    router.replace("/boards");
                }, 500);
            } catch (error) {
                console.error("Login failed:", error);
                localStorage.removeItem("token");
                router.replace("/login");
            }
        };

        handleLogin();
    }, [searchParams, router, dispatch]);

    return (
        <div className="min-h-screen flex items-center justify-center flex-1">
            <div className="text-center space-y-4">
                <Loader2 className="w-12 h-12 animate-spin text-primary-800 mx-auto" />
                <h2 className="text-xl font-semibold text-gray-900">Logging you in...</h2>
                <p className="text-gray-600">Please wait while we complete your authentication.</p>
            </div>
        </div>
    );
}
