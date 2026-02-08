"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { acceptInvite } from "../../../../services/inviteServices";
import { CheckCircle, XCircle, Loader2, Mail } from "lucide-react";

export default function AcceptInvitePage() {
    const [status, setStatus] = useState("loading");
    const [message, setMessage] = useState("");
    const searchParams = useSearchParams();
    const router = useRouter();
    const token = searchParams.get("token");

    useEffect(() => {
        const handleAcceptInvite = async () => {
            if (!token) {
                setStatus("error");
                setMessage("Invalid invitation link. Token is missing.");
                return;
            }

            try {
                const response = await acceptInvite(token);
                setStatus("success");
                setMessage(response.message || "You have successfully joined the board!");
                setTimeout(() => {
                    router.push("/boards");
                }, 3000);
            } catch (error) {
                setStatus("error");
                setMessage(error.response?.data?.error || "Failed to accept invitation. The link may be invalid or expired.");
            }
        };
        handleAcceptInvite();
    }, [token, router]);

    return (
        <div className="min-h-screen  flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8">
                {status === "loading" && (
                    <div className="text-center">
                        <div className="flex justify-center mb-6">
                            <Loader2 className="w-16 h-16 text-primary-600 animate-spin" />
                        </div>
                        <h2 className="text-2xl font-bold text-gray-800 mb-2">
                            Processing Invitation
                        </h2>
                        <p className="text-gray-600">
                            Please wait while we add you to the board...
                        </p>
                    </div>
                )}

                {status === "success" && (
                    <div className="text-center">
                        <div className="flex justify-center mb-6">
                            <CheckCircle className="w-16 h-16 text-green-500" />
                        </div>
                        <h2 className="text-2xl font-bold text-gray-800 mb-2">
                            Success!
                        </h2>
                        <p className="text-gray-600 mb-6">
                            {message}
                        </p>
                        <p className="text-sm text-gray-500">
                            Redirecting you to your boards...
                        </p>
                        <div className="mt-6">
                            <button
                                onClick={() => router.push("/boards")}
                                className="px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors font-medium"
                            >
                                Go to Boards Now
                            </button>
                        </div>
                    </div>
                )}

                {status === "error" && (
                    <div className="text-center">
                        <div className="flex justify-center mb-6">
                            <XCircle className="w-16 h-16 text-red-500" />
                        </div>
                        <h2 className="text-2xl font-bold text-gray-800 mb-2">
                            Oops! Something went wrong
                        </h2>
                        <p className="text-gray-600 mb-6">
                            {message}
                        </p>
                        <div className="flex flex-col gap-3">
                            <button
                                onClick={() => router.push("/boards")}
                                className="px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors font-medium"
                            >
                                Go to My Boards
                            </button>
                            <button
                                onClick={() => router.push("/")}
                                className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                            >
                                Back to Home
                            </button>
                        </div>
                    </div>
                )}

                <div className="mt-8 pt-6 border-t border-gray-200">
                    <div className="flex items-center justify-center gap-2 text-sm text-gray-500">
                        <Mail size={16} />
                        <span>Board Invitation</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
