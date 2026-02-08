"use client";

import { useState } from "react";
import { Mail, KeyRound, Loader2, Github } from "lucide-react";
import { getCode, getToken } from "../../../services/authServices";


export default function AuthPage() {
    const [isSignUp, setIsSignUp] = useState(false);
    const [step, setStep] = useState(1);
    const [email, setEmail] = useState("");
    const [verificationCode, setVerificationCode] = useState("");
    const [isLoading, setIsLoading] = useState(false);


    const handleSendCode = async () => {
        if (!email) return;

        setIsLoading(true);

        const res = await getCode(email);

        if (res) {
            setStep(2);
        }
        setTimeout(() => {
            setIsLoading(false);
        }, 600);
    };

    const handleVerify = async () => {
        if (!verificationCode) return;
        setIsLoading(true);
        const res = await getToken(email, verificationCode);
        if (res) {

            setTimeout(() => {
                window.location.href = "/boards";
            }, 600);

        }
        setTimeout(() => {
            setIsLoading(false);
        }, 600);
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter') {
            if (step === 1) {
                handleSendCode();
            } else {
                handleVerify();
            }
        }
    };

    const resetForm = () => {
        setStep(1);
        setEmail("");
        setVerificationCode("");
    };

    const toggleMode = () => {
        setIsSignUp(!isSignUp);
        resetForm();
    };

    const handleGitHubLogin = async () => {
        window.location.href = "http://localhost:5000/api/auth/github";

    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4">
            <div className="w-full max-w-6xl grid md:grid-cols-2 gap-8 items-center">

                <div className="hidden md:flex flex-col justify-center space-y-6 p-12">
                    <div className="space-y-4">
                        <div className="w-16 h-16 bg-primary-800 rounded-2xl flex items-center justify-center">
                            <span className="text-3xl font-bold text-white">N</span>
                        </div>
                        <h1 className="text-4xl font-bold text-gray-900">
                            {isSignUp ? "Join Us Today!" : "Welcome Back!"}
                        </h1>
                        <p className="text-lg text-gray-600">
                            {isSignUp
                                ? " Lorem ipsum, dolor sit amet consectetur adipisicing elit. Velit sapiente, natus soluta."
                                : "nemo asperiores perferendis odio dolores ducimus, quas ea dolorum accusantium at obcaecati numquam eveniet tempore corporis ipsum. Distinctio?."
                            }

                        </p>
                    </div>

                    <div className="space-y-3 pt-6">
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                                <span className="text-blue-600">✓</span>
                            </div>
                            <span className="text-gray-700">Lorem ipsum, dolor sit</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                                <span className="text-purple-600">✓</span>
                            </div>
                            <span className="text-gray-700">Lorem ipsum, dolor sit</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center">
                                <span className="text-indigo-600">✓</span>
                            </div>
                            <span className="text-gray-700">Lorem ipsum, dolor sit</span>
                        </div>
                    </div>
                </div>


                <div className="bg-white shadow-2xl rounded-2xl p-8 md:p-12">
                    <div className="mb-6">
                        <h2 className="text-3xl font-bold text-gray-900 mb-2">
                            {isSignUp ? "Create Account" : "Sign In"}
                        </h2>
                        <p className="text-gray-600">
                            {step === 1
                                ? `Enter your email to ${isSignUp ? "get started" : "receive a verification code"}`
                                : "Enter the verification code sent to your email"
                            }
                        </p>
                    </div>

                    <div className="space-y-6">

                        {step === 1 && (
                            <>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Email Address
                                    </label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                            <Mail className="h-5 w-5 text-gray-400" />
                                        </div>
                                        <input
                                            type="email"
                                            placeholder="you@example.com"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            onKeyPress={handleKeyPress}
                                            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition"
                                            disabled={isLoading}
                                        />
                                    </div>
                                </div>

                                <button
                                    onClick={handleSendCode}
                                    disabled={!email || isLoading}
                                    className="w-full bg-primary-800 text-white py-3 rounded-lg font-semibold hover:bg-primary-900 transform hover:scale-[1.02] transition-all duration-200 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2"
                                >
                                    {isLoading ? (
                                        <>
                                            <Loader2 className="w-5 h-5 animate-spin" />
                                            Sending code...
                                        </>
                                    ) : (
                                        <>
                                            Continue

                                        </>
                                    )}
                                </button>
                            </>
                        )}


                        {step === 2 && (
                            <>
                                <div className="bg-primary-50 border border-primary-200 rounded-lg p-4">
                                    <p className="text-sm text-primary-800">
                                        We've sent a verification code to <strong>{email}</strong>
                                    </p>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Verification Code
                                    </label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                            <KeyRound className="h-5 w-5 text-gray-400" />
                                        </div>
                                        <input
                                            type="text"
                                            placeholder="Enter 6-digit code"
                                            value={verificationCode}
                                            onChange={(e) => setVerificationCode(e.target.value)}
                                            onKeyPress={handleKeyPress}
                                            maxLength={6}
                                            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-600 focus:border-transparent outline-none transition text-center text-2xl tracking-widest font-mono"
                                            disabled={isLoading}
                                        />
                                    </div>
                                </div>

                                <button
                                    onClick={handleVerify}
                                    disabled={verificationCode.length !== 6 || isLoading}
                                    className="w-full bg-primary-800 text-white py-3 rounded-lg font-semibold hover:bg-primary-900 transform hover:scale-[1.02] transition-all duration-200 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2"
                                >
                                    {isLoading ? (
                                        <>
                                            <Loader2 className="w-5 h-5 animate-spin" />
                                            Verifying...
                                        </>
                                    ) : (
                                        <>
                                            {isSignUp ? "Create Account" : "Sign In"}

                                        </>
                                    )}
                                </button>

                                <div className="flex items-center justify-between text-sm">
                                    <button
                                        onClick={resetForm}
                                        className="text-gray-600 hover:text-gray-900"
                                    >
                                        ← Back
                                    </button>
                                    <button
                                        onClick={handleSendCode}
                                        className="text-primary-600 hover:text-primary-700 font-medium"
                                    >
                                        Resend
                                    </button>
                                </div>
                            </>
                        )}


                        {step === 1 && (
                            <>
                                <div className="relative my-6">
                                    <div className="absolute inset-0 flex items-center">
                                        <div className="w-full border-t border-gray-300"></div>
                                    </div>
                                    <div className="relative flex justify-center text-sm">
                                        <span className="px-4 bg-white text-gray-500">Or continue with</span>
                                    </div>
                                </div>


                                <button
                                    onClick={handleGitHubLogin}
                                    className="w-full flex items-center justify-center gap-3 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
                                >
                                    <Github className="w-5 h-5" />
                                    <span className="text-sm font-medium text-gray-700">Continue with GitHub</span>
                                </button>
                            </>
                        )}


                        <p className="text-center text-sm text-gray-600 mt-6">
                            {isSignUp ? "Already have an account? " : "Don't have an account?"}{" "}
                            <button
                                onClick={toggleMode}
                                className="text-primary-600 hover:text-primary-700 font-semibold"
                            >
                                {isSignUp ? "Sign in" : "Sign up"}
                            </button>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
