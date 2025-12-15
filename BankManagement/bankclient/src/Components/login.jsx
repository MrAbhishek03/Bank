import React, { useState } from 'react';
import { User, Lock, Mail, CreditCard, ChevronRight } from 'lucide-react';
import { useAuth } from './store/auth';
import toast from 'react-hot-toast';
import axios from "axios"
import { Link, useNavigate } from "react-router-dom";

// Custom CSS-in-JS for a subtle neon glow effect on the welcome text
const neonGlowStyle = {
    textShadow: '0 0 5px #a78bfa, 0 0 10px #6366f1, 0 0 15px #3b82f6',
};

export default function Login() {
    const navigate = useNavigate();
    const { storeTokens, setUserData } = useAuth();
    const [data, setData] = useState({ email: "", password: "" });
    const [rememberMe, setRememberMe] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleChange = (e) => {
        const { name, value } = e.target;
        setData(prevData => ({ ...prevData, [name]: value }));
    };


    const inputHandle = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const res = await axios.post(
                "http://127.0.0.1:8000/api/token/",
                data
            );
            console.log("Login Response:", res.data);
            toast.success("Login Successful",{position:"top-right"});

            storeTokens(res.data.access, res.data.refresh);
            setUserData(res.data.user);
            localStorage.setItem("user", JSON.stringify(res.data.user));
            console.log(res.data.user.role, typeof (res.data.user.role))
            if (res.data.user.role === "TELLER") {
                navigate("/Teller/dashboard");
            }
            else if (res.data.user.role === "MANAGER") {
                navigate("/manager/dashboard");
            }
            else if (res.data.user.role === "CUSTOMER") {
                navigate("/customer/dashboard");
            }
            else {
                navigate("/home");
            }
        } catch (err) {
            const errorMessage =
                err.response?.data?.detail ||
                err.response?.data?.error ||
                err.message ||
                "Login failed";

            setError(errorMessage);
            toast.error(errorMessage);
            console.error("Login Error:", err);
        } finally {
            setLoading(false);
        }
    };


    return (
        // Main container: Dark mode background, min-height screen, center content
        <div className="min-h-screen bg-gray-900 flex items-center justify-center p-4">

            {/* Login Card Container: Split screen on large devices, single column on small */}
            <div className="w-full max-w-5xl bg-gray-800 rounded-xl shadow-2xl overflow-hidden 
                    lg:grid lg:grid-cols-2 lg:h-[600px] border border-gray-700/50">

                {/* --- LEFT SIDE: LOGIN FORM --- */}
                <div className="flex flex-col justify-center p-8 sm:p-12">

                    <div className="text-center mb-10">
                        <CreditCard className="mx-auto h-10 w-10 text-violet-500" />
                        <h1 className="mt-4 text-3xl font-bold text-gray-50">
                            Sign In to SecureBank
                        </h1>
                        <p className="mt-2 text-sm text-gray-400">
                            Access your accounts and manage your finances.
                        </p>
                    </div>

                    <form onSubmit={inputHandle} className="space-y-6">

                        {/* Username Input */}
                        <div className="relative">
                            <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-500" />
                            <input
                                id="username"
                                name="email"
                                type="text"
                                required
                                placeholder="Username or Email"
                                value={data.email}
                                onChange={handleChange}
                                className="w-full pl-10 pr-4 py-3 bg-gray-700 text-gray-50 placeholder-gray-400 border border-gray-600 rounded-lg focus:ring-violet-500 focus:border-violet-500 focus:outline-none transition duration-150"
                            />
                        </div>

                        {/* Password Input */}
                        <div className="relative">
                            <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-500" />
                            <input
                                id="password"
                                name="password"
                                type="password"
                                required
                                placeholder="Password"
                                value={data.password}
                                onChange={handleChange}
                                className="w-full pl-10 pr-4 py-3 bg-gray-700 text-gray-50 placeholder-gray-400 border border-gray-600 rounded-lg focus:ring-violet-500 focus:border-violet-500 focus:outline-none transition duration-150"
                            />
                        </div>

                        {/* Remember Me / Forgot Password */}
                        <div className="flex items-center justify-between text-sm">
                            <div className="flex items-center">
                                <input
                                    id="remember-me"
                                    name="remember-me"
                                    type="checkbox"
                                    checked={rememberMe}
                                    onChange={(e) => setRememberMe(e.target.checked)}
                                    className="h-4 w-4 text-violet-600 bg-gray-700 border-gray-600 rounded focus:ring-violet-500"
                                />
                                <label htmlFor="remember-me" className="ml-2 font-medium text-gray-400">
                                    Remember me
                                </label>
                            </div>

                            <a href="#" className="font-medium text-violet-400 hover:text-violet-300 transition duration-150">
                                Forgot password?
                            </a>
                        </div>

                        {/* Login Button (Vibrant Gradient) */}
                        <button
                            type="submit"
                            className="w-full flex items-center justify-center px-4 py-3 border border-transparent text-lg font-semibold rounded-lg text-white 
                         bg-gradient-to-r from-violet-600 to-blue-500 
                         hover:from-violet-500 hover:to-blue-400 
                         focus:outline-none focus:ring-4 focus:ring-violet-500 focus:ring-opacity-50 transition duration-300 shadow-lg shadow-violet-800/50"
                        >
                            Log in
                            <ChevronRight className="ml-2 h-5 w-5" />
                        </button>

                        <p className="text-center text-sm text-gray-400 pt-4">
                            Don't have an account?
                            <a href="#" className="ml-1 font-medium text-blue-400 hover:text-blue-300 transition duration-150">
                                Register Now
                            </a>
                        </p>
                    </form>

                </div>

                {/* --- RIGHT SIDE: WELCOME PANEL (Hidden on mobile) --- */}
                <div className="hidden lg:flex lg:flex-col lg:justify-center lg:items-center p-12 text-center 
                        bg-gradient-to-br from-violet-900 via-indigo-900 to-blue-900">

                    <Mail className="h-20 w-20 text-blue-300 mb-8 animate-pulse" />

                    <h2 className="text-5xl font-extrabold text-white leading-tight" style={neonGlowStyle}>
                        Welcome to <br />Secure Bank
                    </h2>

                    <p className="mt-6 text-xl text-blue-200/90 font-light max-w-md">
                        Your trusted partner in finance. Log in now to manage your wealth securely and efficiently.
                    </p>

                    <div className="mt-10 space-y-3">
                        <div className="text-sm font-medium text-gray-200/70">
                            Security Tip: Always check the URL.
                        </div>
                        <div className="text-xs text-gray-400/50">
                            SecureBank &copy; 2024
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
};

