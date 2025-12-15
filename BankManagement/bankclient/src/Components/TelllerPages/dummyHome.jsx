import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { DollarSign,IndianRupee, Briefcase, User, ClipboardCheck, Home, Banknote, ShieldCheck, Zap, Wallet, Repeat2, Bell, Loader, TrendingUp, MessageSquare, Phone, MapPin } from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../store/auth';
 


const useCustomerData = () => {
    const [profileData, setProfileData] = useState(null);
    const [totalBalance, setTotalBalance] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const {accessToken}=useAuth();


    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const response = await axios.get(
                    "http://127.0.0.1:8000/customer/profile/",
                    {
                        headers: {
                            Authorization: `Bearer ${accessToken}`,
                            "Content-Type": "application/json",
                        },
                    }
                );

                const data = response.data;
                
                setProfileData(data);
                

                // Calculate total balance from ACTIVE accounts only
                const activeAccounts = data.accounts?.filter(
                    (acc) => acc.status === "ACTIVE"
                ) || [];

                const balanceSum = activeAccounts.reduce(
                    (sum, acc) => sum + parseFloat(acc.balance),
                    0
                );

                setTotalBalance(balanceSum);

            } catch (err) {
                console.error("Axios Error:", err);
                setError(err.message);
            } finally {
                setIsLoading(false);
            }
        };

        fetchProfile();
    }, [accessToken]);

    // Determine the role/state based on fetched data
    const role = profileData && profileData.full_name ? 'Customer' : 'Unknown';
    

    return { profileData, totalBalance, isLoading, error, role };
};


// --- Framer Motion Animation Variants ---
const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            staggerChildren: 0.1,
            delayChildren: 0.3,
        },
    },
};

const itemVariants = {
    hidden: { opacity: 0, y: 50, scale: 0.95 },
    visible: { opacity: 1, y: 0, scale: 1, transition: { type: 'spring', stiffness: 100 } },
};

const heroTitleVariants = {
    hidden: { opacity: 0, y: -20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: 'easeOut' } },
};

const glowVariants = {
    animate: {
        scale: [1, 1.05, 1],
        rotate: [0, 5, -5, 0],
        transition: {
            duration: 8,
            repeat: Infinity,
            ease: 'easeInOut',
        },
    },
};

// --- Static Data for Structure ---
const quickActions = [
    { icon: Repeat2, title: "Instant Transfer", description: "Send funds quickly to any account.", color: "text-green-400" },
    { icon: Banknote, title: "Pay Utility Bills", description: "Manage and pay all your bills in one place.", color: "text-yellow-400" },
    { icon: ClipboardCheck, title: "View Statements", description: "Download or view monthly account statements.", color: "text-blue-400" },
    { icon: User, title: "Update Profile", description: "Manage personal details and security settings.", color: "text-fuchsia-400" },
];

const alerts = [
    { message: "Your monthly statement is ready for download.", type: "Info", icon: ClipboardCheck },
    { message: "Complete KYC verification to increase daily limit.", type: "Warning", icon: ShieldCheck },
    { message: "New 'Goal Savings' feature launched!", type: "Success", icon: TrendingUp },
];


/**
 * Glassmorphism Card Component
 */
const GlassCard = ({ children, className = "" }) => (
    <motion.div
        className={`bg-white/10 backdrop-blur-xl border border-white/20 p-6 rounded-3xl shadow-2xl transition-all duration-300 hover:shadow-indigo-500/30 ${className}`}
        variants={itemVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.3 }}
    >
        {children}
    </motion.div>
);

/**
 * Main Customer Dashboard Component
 */
export default function DummyHome() {
    // Use the custom hook to fetch dynamic data (simulating axios)
    const { profileData, totalBalance, isLoading, error } = useCustomerData();

    // Determine the name to display
    const customerName = profileData?.full_name || "Customer";

    // Format the total balance in Indian Rupees (INR)
    const formattedTotalBalance = totalBalance.toLocaleString('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 2 });
    
    // Helper for smooth scrolling to sections
    const scrollToSection = (id) => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    };

    if (error) {
        return (
             <div className="min-h-screen font-sans bg-gray-900 text-white flex items-center justify-center p-8">
                <div className="text-center p-6 bg-red-900/50 border border-red-700 rounded-xl">
                    <h2 className="text-xl font-bold mb-2">Error Loading Data</h2>
                    <p className="text-sm text-red-300">Could not connect to the backend API: {error}</p>
                    <p className="text-sm text-gray-300 mt-2">Displaying fallback data or try refreshing.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen font-sans bg-gray-900 text-white overflow-x-hidden relative">
            
            {/* Background Animated Blobs */}
            <motion.div 
                className="absolute top-0 left-0 w-96 h-96 bg-green-500/30 rounded-full mix-blend-multiply filter blur-3xl opacity-50 z-0" 
                variants={glowVariants} animate="animate"
            />
            <motion.div 
                className="absolute bottom-1/4 right-0 w-80 h-80 bg-fuchsia-500/30 rounded-full mix-blend-multiply filter blur-3xl opacity-50 z-0" 
                variants={glowVariants} animate="animate"
            />
            
            {/* 1. Main Content Area: Adjusted pt-8 for spacing without navbar */}
            <main className="pt-8 relative z-10">
                
                {/* === A. DASHBOARD WELCOME/QUICK BALANCE === */}
                <motion.section 
                    id="dashboard" 
                    className="flex items-center justify-center min-h-[30vh] bg-gradient-to-br from-gray-900 to-indigo-900 py-12 px-4"
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
                >
                    <div className="max-w-7xl mx-auto w-full">
                             <div className="grid md:grid-cols-3 gap-8 items-center">
                                <div className="md:col-span-2 text-center md:text-left">
                                    <motion.h1 
                                        className="text-4xl md:text-5xl font-extrabold leading-tight mb-2 text-transparent bg-clip-text bg-gradient-to-r from-green-300 to-white"
                                        variants={heroTitleVariants}
                                    >
                                        Hello, {customerName}!
                                    </motion.h1>
                                    <motion.p 
                                        className="text-xl text-indigo-200 mb-6"
                                        variants={itemVariants}
                                    >
                                        Welcome back to your personalized financial hub. 
                                    </motion.p>
                                </div>

                                {/* Quick Balance Card */}
                                <motion.div
                                    className="md:col-span-1 p-6 bg-white/10 backdrop-blur-lg rounded-3xl shadow-xl border border-white/20 text-center"
                                    variants={itemVariants}
                                >
                                    <p className="text-sm uppercase tracking-wider text-gray-300 mb-1">Total Available Balance</p>
                                    <div className="flex items-center justify-center space-x-2">
                                        <DollarSign size={32} className="text-green-400" />
                                        <p className="text-4xl font-bold text-green-300">{formattedTotalBalance}</p>
                                    </div>
                                    <motion.button
                                        onClick={() => scrollToSection('accounts')}
                                        className="mt-4 text-sm font-medium text-indigo-300 hover:text-indigo-400 transition-colors"
                                        whileHover={{ scale: 1.05 }}
                                    >
                                        View all accounts
                                    </motion.button>
                                </motion.div>
                            </div>
                        {/* )} */}
                    </div>
                </motion.section>

                {/* === B. QUICK ACTIONS (TRANSFER, PAY, STATEMENTS) === */}
                <section id="actions" className="py-20 px-4 bg-gray-900/90">
                    <div className="max-w-7xl mx-auto">
                        <motion.h2 
                            className="text-3xl md:text-4xl font-extrabold text-center mb-12 text-indigo-400"
                            variants={heroTitleVariants}
                            initial="hidden"
                            whileInView="visible"
                            viewport={{ once: true }}
                        >
                            Quick Actions
                        </motion.h2>
                        
                        <motion.div 
                            className="grid md:grid-cols-2 lg:grid-cols-4 gap-8"
                            variants={containerVariants}
                            initial="hidden"
                            whileInView="visible"
                            viewport={{ once: true, amount: 0.2 }}
                        >
                            {quickActions.map((action, index) => (
                                <motion.a 
                                    key={index}
                                    href="#"
                                    className="flex flex-col items-center text-center p-6 bg-gray-800 rounded-xl transition-all duration-300 hover:bg-gray-700/50 hover:shadow-2xl group cursor-pointer"
                                    variants={itemVariants}
                                    whileHover={{ y: -5 }}
                                >
                                    <action.icon size={40} className={`${action.color} mb-3 transition-transform duration-300 group-hover:scale-110`} />
                                    <h3 className="text-lg font-bold mb-1 text-white">{action.title}</h3>
                                    <p className="text-gray-400 text-sm">{action.description}</p>
                                </motion.a>
                            ))}
                        </motion.div>
                    </div>
                </section>

                {/* === C. ACCOUNT SUMMARY SECTION (Dynamic Data) === */}
                <section id="accounts" className="py-20 px-4 bg-gray-800">
                    <div className="max-w-7xl mx-auto">
                        <motion.h2 
                            className="text-3xl md:text-4xl font-extrabold text-center mb-12 text-fuchsia-400"
                            variants={heroTitleVariants}
                            initial="hidden"
                            whileInView="visible"
                            viewport={{ once: true }}
                        >
                            Your Accounts Overview
                        </motion.h2>

                        {isLoading ? (
                            <div className="text-center py-10">
                                <Loader size={48} className="animate-spin text-fuchsia-400 mx-auto" />
                                <p className="mt-4 text-lg text-fuchsia-200">Fetching account details...</p>
                            </div>
                        ) : profileData?.accounts?.length === 0 ? (
                            <motion.div 
                                className="text-center p-10 bg-gray-700/50 rounded-xl"
                                variants={itemVariants}
                                initial="hidden"
                                whileInView="visible"
                                viewport={{ once: true, amount: 0.2 }}
                            >
                                <Wallet size={32} className="text-yellow-400 mx-auto mb-4" />
                                <p className="text-xl font-medium text-white">No active accounts found.</p>
                                <p className="text-gray-400 mt-2">Please contact support or open a new account to begin banking.</p>
                            </motion.div>
                        ) : (
                             <motion.div 
                                className="grid lg:grid-cols-3 gap-8"
                                variants={containerVariants}
                                initial="hidden"
                                whileInView="visible"
                                viewport={{ once: true, amount: 0.2 }}
                            >
                                {profileData.accounts.map((account, index) => {
                                    const formattedBalance = parseFloat(account.balance).toLocaleString('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 2 });
                                    // Simple color cycling for visual appeal
                                    const colorClasses = ['bg-indigo-700', 'bg-fuchsia-700', 'bg-green-700'];
                                    const accountColor = colorClasses[index % colorClasses.length];
                                    const lastFour = account.account_number.slice(-4);
                                    
                                    return (
                                        <motion.div 
                                            key={index} 
                                            className={`relative p-8 rounded-3xl overflow-hidden shadow-2xl transition-all duration-300 hover:scale-[1.02] border border-white/10 ${accountColor}`}
                                            variants={itemVariants}
                                        >
                                            <div className="text-right text-sm font-light mb-4">
                                                <p>{account.status} | **** {lastFour}</p>
                                            </div>
                                            {/* FIX: Removed extra closing bracket '}' which caused the JSX error */}
                                            <h3 className="text-2xl font-bold mb-4 text-white">{account.account_type} Account</h3>
                                            
                                            <p className="text-sm uppercase tracking-wider text-gray-300">Current Balance</p>
                                            <p className="text-4xl font-extrabold text-white mb-6">{formattedBalance}</p>
                                            
                                            <p className="text-xs uppercase tracking-wider text-gray-300">Created At</p>
                                            {/* Format date string for better display */}
                                            <p className="text-base text-white/90">{new Date(account.created_at).toLocaleDateString()}</p>

                                            <motion.a 
                                                href="#" 
                                                className="mt-6 inline-flex items-center text-sm font-medium text-white/80 hover:text-white transition-colors border-b border-white/50"
                                                whileHover={{ x: 5 }}
                                            >
                                                Full Details <TrendingUp size={16} className="ml-2" />
                                            </motion.a>
                                        </motion.div>
                                    );
                                })}
                            </motion.div>
                        )}
                    </div>
                </section>

                {/* === D. ALERTS AND TIPS SECTION === */}
                <section id="alerts" className="py-20 px-4 bg-gray-900/90">
                    <div className="max-w-7xl mx-auto">
                        <motion.h2 
                            className="text-3xl md:text-4xl font-extrabold text-center mb-12 text-green-400"
                            variants={heroTitleVariants}
                            initial="hidden"
                            whileInView="visible"
                            viewport={{ once: true }}
                        >
                            Important Alerts & Tips
                        </motion.h2>
                        
                        <motion.div 
                            className="max-w-3xl mx-auto space-y-4"
                            variants={containerVariants}
                            initial="hidden"
                            whileInView="visible"
                            viewport={{ once: true, amount: 0.2 }}
                        >
                            {alerts.map((alert, index) => (
                                <GlassCard key={index} className="p-4 flex items-center justify-between transition-all duration-300 hover:border-green-400">
                                    <div className="flex items-center space-x-4">
                                        <alert.icon size={24} className={alert.type === 'Warning' ? 'text-yellow-400' : alert.type === 'Success' ? 'text-green-400' : 'text-blue-400'} />
                                        <p className="text-lg text-white">{alert.message}</p>
                                    </div>
                                    <motion.button 
                                        className="text-xs font-bold py-1 px-3 rounded-full bg-indigo-600 hover:bg-indigo-700 transition-colors"
                                        whileHover={{ scale: 1.05 }}
                                    >
                                        View
                                    </motion.button>
                                </GlassCard>
                            ))}
                        </motion.div>
                    </div>
                </section>

                {/* === E. FOOTER SECTION === */}
                <footer id="footer" className="bg-gray-950/90 border-t border-indigo-900/50 pt-16 pb-8 px-4">
                    <div className="max-w-7xl mx-auto grid md:grid-cols-4 gap-12 text-gray-300">
                        
                        {/* Column 1: Logo & Mission */}
                        <div>
                            <div className="flex items-center space-x-2 text-2xl font-bold text-indigo-400 mb-4">
                                <Banknote size={24} />
                                <span>DigitalBank</span>
                            </div>
                            <p className="text-sm">
                                Empowering your financial journey with transparent, secure, and smart banking solutions.
                            </p>
                        </div>

                        {/* Column 2: Quick Links */}
                        <div>
                            <h4 className="text-xl font-bold text-white mb-4">Support</h4>
                            <ul className="space-y-2 text-sm">
                                <li><a href="#accounts" className="hover:text-indigo-400 transition-colors">Account Help</a></li>
                                <li><a href="/teller/fundtransfer" className="hover:text-indigo-400 transition-colors">Transfer FAQ</a></li>
                                <li><a href="/privacy" className="hover:text-indigo-400 transition-colors">Privacy Policy</a></li>
                                <li><a href="/security" className="hover:text-indigo-400 transition-colors">Security Center</a></li>
                            </ul>
                        </div>

                        {/* Column 3: Contact Info */}
                        <div>
                            <h4 className="text-xl font-bold text-white mb-4">Contact Us</h4>
                            <ul className="space-y-3 text-sm">
                                <li className="flex items-center">
                                    <MessageSquare size={16} className="mr-3 text-indigo-400" />
                                    support@digitalbank.com
                                </li>
                                <li className="flex items-center">
                                    <Phone size={16} className="mr-3 text-indigo-400" />
                                    +91 98765 43210
                                </li>
                                <li className="flex items-start">
                                    <MapPin size={16} className="mr-3 mt-1 text-indigo-400" />
                                    Corporate Towers, New Delhi, India
                                </li>
                            </ul>
                        </div>
                        
                        {/* Column 4: Social/Disclaimer */}
                         <div>
                            <h4 className="text-xl font-bold text-white mb-4">Follow Us</h4>
                            <div className="flex space-x-4">
                                <motion.a href="#" whileHover={{ scale: 1.2 }} className="text-indigo-400 hover:text-indigo-300 transition-colors" aria-label="Facebook">
                                    <User size={24} />
                                </motion.a>
                                <motion.a href="#" whileHover={{ scale: 1.2 }} className="text-indigo-400 hover:text-indigo-300 transition-colors" aria-label="Twitter">
                                    <Briefcase size={24} />
                                </motion.a>
                                <motion.a href="#" whileHover={{ scale: 1.2 }} className="text-indigo-400 hover:text-indigo-300 transition-colors" aria-label="LinkedIn">
                                    <Zap size={24} />
                                </motion.a>
                            </div>
                        </div>

                    </div>
                    
                    {/* Copyright */}
                    <div className="text-center border-t border-indigo-900/50 mt-12 pt-6 text-sm text-gray-500">
                        &copy; {new Date().getFullYear()} DigitalBank. All rights reserved.
                    </div>
                </footer>
            </main>
        </div>
    );
};

