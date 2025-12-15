import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    User, Mail, Phone, Calendar, ClipboardList,
    Banknote, CreditCard, Clock, CheckCircle, XCircle, Info
} from 'lucide-react';
import axios from 'axios'
import { useAuth } from '../store/auth'


/**
 * Main Card Wrapper with a modern, clean look.
 */
const InfoCard = ({ title, children, icon: Icon, className = '' }) => (
    <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className={`
            bg-white/5 backdrop-blur-md rounded-2xl p-6 shadow-xl 
            border border-white/10 ${className}
        `}
    >
        <h2 className="text-xl font-bold text-blue-400 mb-6 border-b border-blue-400/30 pb-2 flex items-center space-x-3">
            <Icon className="w-6 h-6" />
            <span>{title}</span>
        </h2>
        {children}
    </motion.div>
);

/**
 * Individual Detail Item for consistent layout.
 */
const DetailItem = ({ icon: Icon, label, value, isBold = false, color = 'text-slate-300' }) => (
    <motion.div
        className="flex items-center space-x-4 p-3 bg-white/5 rounded-lg border-l-4 border-blue-500/50"
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3 }}
    >
        <Icon className="w-5 h-5 text-blue-300 flex-shrink-0" />
        <div className="flex flex-col sm:flex-row sm:justify-between sm:w-full">
            <p className="text-sm font-medium text-slate-400 min-w-[120px]">{label}</p>
            <p className={`text-sm ${isBold ? 'font-semibold text-white' : color} break-words text-right`}>{value}</p>
        </div>
    </motion.div>
);

/**
 * Account specific card detail.
 */
const AccountCard = ({ account }) => {
    const isPrimary = account.account_type === 'SAVINGS';
    const statusIcon = account.status === 'ACTIVE' ? CheckCircle : XCircle;
    const statusColor = account.status === 'ACTIVE' ? 'text-green-400' : 'text-red-400';

    // Format creation date
    const formattedDate = new Date(account.created_at).toLocaleDateString('en-US', {
        year: 'numeric', month: 'short', day: 'numeric'
    });

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
            className={`
                p-5 rounded-xl border-2 transition-all duration-300
                ${isPrimary ? 'border-blue-500 bg-blue-900/20' : 'border-slate-700 bg-slate-800/50'}
            `}
        >
            <div className="flex justify-between items-start mb-4">
                <h3 className={`text-xl font-bold ${isPrimary ? 'text-cyan-300' : 'text-white'}`}>
                    {account.account_type} Account
                </h3>
                {isPrimary && (
                    <span className="text-xs font-semibold px-3 py-1 bg-cyan-600/50 text-white rounded-full">
                        Primary
                    </span>
                )}
            </div>

            <div className="space-y-3">
                <DetailItem
                    icon={Banknote}
                    label="Current Balance"
                    value={`₹${parseFloat(account.balance).toLocaleString('en-US', { minimumFractionDigits: 2 })}`}
                    isBold
                />
                <DetailItem
                    icon={CreditCard}
                    label="Account Number"
                    value={account.account_number}
                />
                <DetailItem
                    icon={statusIcon}
                    label="Status"
                    value={account.status}
                    color={statusColor}
                />
                <DetailItem
                    icon={Clock}
                    label="Opened On"
                    value={formattedDate}
                />
            </div>
        </motion.div>
    );
};

// ======================================
// 📊 MAIN ACCOUNT SUMMARY COMPONENT
// ======================================

export default function AccountSummary() {
    const [customerData, setCustomerData] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const { accessToken } = useAuth()

    // Mock data fetching logic
    useEffect(() => {
        const fetchData = async () => {
            setIsLoading(true);
            try {
                const response = await axios.get("http://127.0.0.1:8000/customer/profile/", {
                    headers: {
                        Authorization: `Bearer ${accessToken}`,
                    },
                });

                // Backend returns real customer data
                setCustomerData(response.data);

            } catch (error) {
                console.error(`❌ Error fetching data from :`, error);

                // If backend fails
                setCustomerData(null);
            } finally {
                setIsLoading(false);
            }

        };

        fetchData();
    }, []);

    // Helper to calculate total balance across all accounts
    const totalBalance = customerData?.accounts.reduce((sum, account) => {
        return sum + parseFloat(account.balance || '0');
    }, 0) || 0;


    return (
        <div className="min-h-screen bg-slate-900 font-inter text-white p-4 sm:p-8">

            {/* Header */}
            <header className="mb-10 text-center">
                <h1 className="text-4xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-400">
                    Account Summary
                </h1>
                <p className="text-slate-400 mt-2 text-lg">Detailed view of your finances and profile information.</p>
            </header>

            <AnimatePresence mode="wait">
                {isLoading ? (
                    <motion.div key="loading" className="flex justify-center items-center h-64">
                        <LoaderIcon className="w-8 h-8 text-blue-400 animate-spin" />
                        <p className="ml-3 text-lg text-blue-300">Loading your details...</p>
                    </motion.div>
                ) : (
                    <motion.div
                        key="content"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.5 }}
                        className="grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-7xl mx-auto"
                    >
                        {/* Column 1 & 2: Main Content (Personal and Account) */}
                        <div className="lg:col-span-2 space-y-8">

                            {/* --- PERSONAL DETAILS --- */}
                            <InfoCard title="Personal Information" icon={User} className="shadow-lg shadow-cyan-500/10">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <DetailItem icon={User} label="Full Name" value={customerData.full_name} isBold />
                                    <DetailItem icon={Calendar} label="Date of Birth" value={customerData.date_of_birth} />
                                    <DetailItem icon={Mail} label="Email Address" value={customerData.email} />
                                    <DetailItem icon={Phone} label="Phone Number" value={customerData.phone_number} />
                                    <DetailItem icon={ClipboardList} label="National ID" value={customerData.national_id} />
                                </div>
                            </InfoCard>

                            {/* --- ACCOUNTS LIST --- */}
                            <InfoCard title="Bank Accounts" icon={Banknote} className="shadow-lg shadow-blue-500/10">
                                <div className="space-y-6">
                                    {customerData.accounts.map((account, index) => (
                                        <AccountCard key={index} account={account} />
                                    ))}
                                </div>
                            </InfoCard>

                        </div>

                        {/* Column 3: Summary Widget */}
                        <div className="lg:col-span-1 space-y-8">
                            <InfoCard title="Financial Summary" icon={Info} className="bg-gradient-to-br from-blue-900/80 to-slate-900/80 border-blue-400/50">
                                <div className="text-center space-y-6">
                                    <p className="text-slate-300 text-lg font-medium">Total Funds Across All Accounts</p>
                                    <motion.h3
                                        className="text-6xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-green-300 to-cyan-300"
                                        initial={{ scale: 0.8, opacity: 0 }}
                                        animate={{ scale: 1, opacity: 1 }}
                                        transition={{ delay: 0.5, type: "spring", stiffness: 100 }}
                                    >
                                        ₹{totalBalance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                    </motion.h3>
                                    <p className="text-xs text-slate-500 pt-4 border-t border-white/5">
                                        Note: Balances are calculated based on the latest data fetch.
                                    </p>
                                </div>
                            </InfoCard>

                            {/* Quick Links / Call to Action (Optional, for completeness) */}
                            <InfoCard title="Quick Actions" icon={ArrowRight} className="bg-slate-800/80">
                                <ul className="space-y-3 text-sm">
                                    <li>
                                        <a href="/transfer" className="flex items-center justify-between text-blue-300 hover:text-blue-200 transition-colors">
                                            <span>Transfer Funds</span>
                                            <ArrowRight className="w-4 h-4" />
                                        </a>
                                    </li>
                                    <li>
                                        <a href="/statements" className="flex items-center justify-between text-blue-300 hover:text-blue-200 transition-colors">
                                            <span>Download Statements</span>
                                            <ArrowRight className="w-4 h-4" />
                                        </a>
                                    </li>
                                </ul>
                            </InfoCard>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

// Simple icon for loading state
const LoaderIcon = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="M21 12a9 9 0 1 1-6.219-8.56" />
    </svg>
);
// Simple icon for ArrowRight (needed for quick actions)
const ArrowRight = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="M5 12h14" />
        <path d="m12 5 7 7-7 7" />
    </svg>
);


