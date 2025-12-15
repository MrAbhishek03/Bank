import React, { useState, useEffect, useMemo } from 'react';
import axios from "axios"
import { useAuth } from '../store/auth';
import { motion, AnimatePresence } from 'framer-motion'; 
import { 
    User, Banknote, Mail, Phone, MapPin, 
    ArrowRight, Clock, Zap, Shield, 
    DollarSign, TrendingUp, CreditCard, ThumbsUp, Key, Calendar, ClipboardList
} from 'lucide-react';



// API Endpoints
const API_CONFIG = {
    CUSTOMER_DETAILS: '/customer/details/',
};

// ======================================
// 🧱 MOCK DATA STRUCTURES (Updated to match backend response)
// ======================================

const MOCK_BANK_INFO = [
    { icon: Zap, title: "Digital Banking", description: "Manage finances 24/7 with our seamless mobile and web experience." },
    { icon: Shield, title: "Layered Security", description: "Advanced encryption and multi-factor authentication protect your assets." },
    { icon: TrendingUp, title: "Future Vision", description: "Our goal is to be the most trusted and innovative financial partner globally." },
];

const LOAN_FEATURES = [
    { icon: ThumbsUp, title: "Easy Application", description: "Start your application online in just a few clicks." },
    { icon: Key, title: "Low Rates Guaranteed", description: "Get the most competitive interest rates for your financial goals." },
    { icon: Clock, title: "Rapid Decisions", description: "Receive an initial response in under an hour during business days." },
];

const MOCK_WIDGET_DATA = {
    AVAILABLE_CREDIT: 50000.00,
    DAILY_LIMIT: 10000.00,
};


// ======================================
// ⚙️ UI COMPONENTS & HELPERS
// ======================================

/**
 * Main styled card wrapper with Glassmorphism effect.
 */
const GlassCard = ({ children, className = '', animate = true }) => {
    const cardVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
    };

    return (
        <motion.div
            variants={animate ? cardVariants : {}}
            className={`
                bg-white/5 backdrop-blur-md rounded-2xl p-6 shadow-xl 
                border border-white/10 transition-shadow duration-300
                hover:shadow-blue-500/30 ${className}
            `}
        >
            {children}
        </motion.div>
    );
};

/**
 * Loading Skeleton for Data Fetching.
 */
const SkeletonCard = ({ rows = 1 }) => (
    <GlassCard animate={false} className="animate-pulse space-y-4">
        {Array.from({ length: rows }).map((_, i) => (
            <div key={i} className={`h-4 bg-slate-700/50 rounded ${i === 0 ? 'w-3/4' : 'w-full'}`}></div>
        ))}
    </GlassCard>
);

/**
 * Animated Widget for Dashboard Summary.
 */
const DashboardWidget = ({ icon: Icon, title, value, unit = '', color = 'text-blue-400' }) => {
    return (
        <GlassCard className="flex flex-col space-y-3">
            <div className="flex items-center justify-between">
                <span className={`p-2 rounded-full bg-blue-500/20 ${color}`}>
                    <Icon className="w-5 h-5" />
                </span>
                <p className="text-sm font-medium text-slate-400">{title}</p>
            </div>
            <motion.h3 
                className="text-3xl font-extrabold text-white"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
            >
                {/* Ensure numeric formatting for balance/currency values */}
                {unit}{typeof value === 'number' ? value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : value}
            </motion.h3>
        </GlassCard>
    );
};

/**
 * Simple utility for displaying a data point.
 */
const DetailItem = ({ icon: Icon, label, value, isBold = false }) => (
    <div className="flex items-center space-x-3">
        <Icon className="w-4 h-4 text-blue-400" />
        <p className="text-sm text-slate-400 w-32">{label}:</p>
        <p className={`text-sm ${isBold ? 'font-bold text-white' : 'text-slate-300'}`}>{value}</p>
    </div>
);

/**
 * Section to promote loan features.
 */
const LoanFeaturesSection = () => (
    <GlassCard className="p-6 md:p-8 flex flex-col items-center text-center space-y-6">
        <h2 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-400">
            Need Funds? Explore Our Loan Options
        </h2>
        <p className="text-slate-300 max-w-2xl">
            Whether you're planning for college, buying your first car, or investing in a new project, BankX has a loan solution designed for you.
        </p>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full">
            {LOAN_FEATURES.map((feature, index) => (
                <motion.div
                    key={index}
                    className="p-4 bg-white/5 rounded-xl border border-blue-400/20"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.3 + index * 0.1, duration: 0.4 }}
                >
                    <feature.icon className="w-8 h-8 mx-auto text-blue-300 mb-3" />
                    <h4 className="font-bold text-white mb-1">{feature.title}</h4>
                    <p className="text-xs text-slate-400">{feature.description}</p>
                </motion.div>
            ))}
        </div>

        <motion.a
            href="/apply-loan" // Placeholder URL for loan application page
            className="mt-6 inline-flex items-center space-x-2 px-8 py-3 rounded-full font-bold text-white shadow-xl transition-all duration-300 
                       bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400
                       transform hover:scale-105 active:scale-95"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
        >
            <span>Apply for a Loan Now</span>
            <ArrowRight className="w-5 h-5" />
        </motion.a>
    </GlassCard>
);


// ======================================
// 📊 MAIN DASHBOARD COMPONENT
// ======================================

export default function CustomerDashboard() {
    const { accessToken } = useAuth();
    
    // State for raw customer data from backend
    const [customerDetails, setCustomerDetails] = useState(null);
    const [detailsLoading, setDetailsLoading] = useState(true);

    /**
     * General function to fetch data with Authorization header.
     */
    const fetchDataWithAuth = async (url, setData, setLoading) => {
        setLoading(true);
        try {
            const response = await axios.get("http://127.0.0.1:8000/customer/profile/", {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                },
            });

            // Backend returns real customer data
            setCustomerDetails(response.data);

        } catch (error) {
            console.error(`❌ Error fetching data from ${url}:`, error);

            // If backend fails
            setCustomerDetails(null);
        } finally {
            setLoading(false);
        }
    };


    // Effect to fetch Customer Details on component mount
    useEffect(() => {
        if (accessToken) {
            fetchDataWithAuth(API_CONFIG.CUSTOMER_DETAILS, setCustomerDetails, setDetailsLoading);
        } else {
            // Use mock data if token is unavailable
            // setCustomerDetails(MOCK_CUSTOMER_DETAILS);
            // setDetailsLoading(false);
            console.warn("Authentication token missing. Using mock data.");
        }
    }, [accessToken]);


    /**
     * Processed Data: Extracts and calculates required values from the nested backend structure.
     */
    const processedData = useMemo(() => {
        if (!customerDetails) return { totalBalance: 0, primaryAccount: {}, name: 'Customer' };
        
        // 1. Calculate total balance from all accounts (parsing balance string to float)
        const totalBalance = customerDetails.accounts.reduce((sum, account) => {
            // Use parseFloat, convert from string to number
            return sum + parseFloat(account.balance || '0');
        }, 0);

        // 2. Extract primary account details (using the first one for display)
        const primaryAccount = customerDetails.accounts[0] || {};

        return {
            totalBalance: totalBalance,
            accountNumber: primaryAccount.account_number,
            name: customerDetails.full_name,
            email: customerDetails.email,
            phone: customerDetails.phone_number,
            dob: customerDetails.date_of_birth,
            nationalId: customerDetails.national_id,
        };
    }, [customerDetails]);


    // Framer Motion configuration for the main layout transition
    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                delayChildren: 0.1,
                staggerChildren: 0.15,
            },
        },
    };

    return (
        <div className="min-h-screen bg-slate-900 font-inter text-white p-4 sm:p-8">
            
            {/* Top Bar / Header */}
            <header className="flex justify-between items-center mb-10 pb-4 border-b border-blue-600/50">
                <h1 className="text-3xl sm:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-400">
                   SecureBank Customer Dashboard
                </h1>
                <div className="hidden sm:flex items-center space-x-2 text-slate-300">
                    <User className="w-5 h-5" />
                    <span>Welcome, {processedData.name || 'Customer'}</span>
                </div>
            </header>

            {/* Main Content Grid */}
            <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="grid grid-cols-1 lg:grid-cols-4 gap-6"
            >
                {/* ------------------------------------------- */}
                {/* COLUMN 1: WIDGETS & BANK INFO (lg:col-span-1) */}
                {/* ------------------------------------------- */}
                <div className="space-y-6 lg:col-span-1">
                    <h2 className="text-xl font-semibold text-blue-300">Quick View</h2>
                    
                    {/* Dashboard Widgets */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-6">
                        <AnimatePresence mode="wait">
                            {detailsLoading ? (
                                <SkeletonCard rows={2} />
                            ) : (
                                <DashboardWidget 
                                    icon={Banknote}
                                    title="Total Balance"
                                    value={processedData.totalBalance}
                                    unit="$"
                                    color="text-green-400"
                                />
                            )}
                        </AnimatePresence>
                        <DashboardWidget 
                            icon={CreditCard}
                            title="Available Credit"
                            value={MOCK_WIDGET_DATA.AVAILABLE_CREDIT}
                            unit="$"
                            color="text-yellow-400"
                        />
                        <DashboardWidget 
                            icon={DollarSign}
                            title="Daily Limit"
                            value={MOCK_WIDGET_DATA.DAILY_LIMIT}
                            unit="$"
                            color="text-red-400"
                        />
                    </div>

                    <h2 className="text-xl font-semibold text-blue-300 pt-4 border-t border-white/5">Bank Vision</h2>
                    {/* Bank Information Cards */}
                    <div className="space-y-4">
                        {MOCK_BANK_INFO.map((item, index) => (
                            <GlassCard key={index} className="p-4 flex items-start space-x-4">
                                <item.icon className="w-5 h-5 text-blue-400 flex-shrink-0" />
                                <div>
                                    <h4 className="font-bold text-white">{item.title}</h4>
                                    <p className="text-xs text-slate-400 mt-1">{item.description}</p>
                                </div>
                            </GlassCard>
                        ))}
                    </div>
                </div>

                {/* ------------------------------------------- */}
                {/* COLUMN 2: CUSTOMER & LOAN FEATURES (lg:col-span-3) */}
                {/* ------------------------------------------- */}
                <div className="space-y-8 lg:col-span-3">

                    {/* Customer Details Section */}
                    <h2 className="text-2xl font-semibold text-blue-300">Your Account Overview</h2>
                    <GlassCard className="p-6 md:p-8">
                        {detailsLoading ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <SkeletonCard rows={2} />
                                <SkeletonCard rows={2} />
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-4">
                                <h3 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-white md:col-span-2 lg:col-span-3 mb-2">
                                    {processedData.name}
                                </h3>
                                
                                <DetailItem icon={Banknote} label="Current Balance" value={`$${processedData.totalBalance.toLocaleString()}`} isBold />
                                <DetailItem icon={CreditCard} label="Account Number" value={processedData.accountNumber || 'N/A'} />
                                <DetailItem icon={Calendar} label="Date of Birth" value={processedData.dob || 'N/A'} />

                                <DetailItem icon={Mail} label="Email Address" value={processedData.email} />
                                <DetailItem icon={Phone} label="Phone Number" value={processedData.phone} />
                                <DetailItem icon={ClipboardList} label="National ID" value={processedData.nationalId || 'N/A'} />
                            </div>
                        )}
                    </GlassCard>

                    {/* Loan Features Section (Replaces Loan Information) */}
                    <h2 className="text-2xl font-semibold text-blue-300 pt-4">Loan Opportunities</h2>
                    <LoanFeaturesSection />

                </div>
            </motion.div>
        </div>
    );
};

