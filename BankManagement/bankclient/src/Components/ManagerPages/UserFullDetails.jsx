import React, { useState, useEffect, useCallback } from 'react';
import { User, Mail, Phone, Calendar, MapPin, DollarSign, CreditCard, Banknote, Clock, ArrowLeft, Zap, ClipboardList, TrendingUp, TrendingDown, RefreshCw, Edit2 } from 'lucide-react';
import { useParams } from "react-router-dom";
// ----------------------------------------------------------------------
// --- MOCK DEPENDENCIES (For single-file execution) ---
// In a real application, these would be imported from:
import axios from "axios";
import { Link } from "react-router-dom";
import { useAuth } from "../store/auth";
// ----------------------------------------------------------------------
// --- MOCK DEPENDENCIES (For single-file execution) ---
// ----------------------------------------------------------------------




// Mock user ID (Replace with actual parameter logic like useParams() in react-router-dom)
// This mock ID is configured for a user with all data complexities (multiple accounts, loans, transactions)
const MOCK_USER_ID = 4; 


// ----------------------------------------------------------------------
// --- END MOCK DEPENDENCIES ---
// ----------------------------------------------------------------------

// Currency formatter helper
const formatCurrency = (amount) => {
    // Ensures the amount is treated as a number before formatting
    const num = parseFloat(amount);
    return isNaN(num) ? 'N/A' : num.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
};

// **NEW** Address formatter helper to handle the nested object
const formatAddress = (address) => {
    if (!address) return null;
    // Filter out null/empty strings to create a clean, comma-separated address
    const parts = [address.street, address.city, address.state, address.postal_code, address.country]
        .filter(p => p && p.trim() !== '');
    return parts.length > 0 ? parts.join(', ') : null;
};

// Helper function for loan status badge styling
const getLoanStatusBadge = (status) => {
    const baseStyle = "px-3 py-1 text-xs font-semibold rounded-full capitalize";
    switch (status) {
        case 'APPROVED':
            return { style: `${baseStyle} bg-green-600/30 text-green-300 ring-1 ring-green-500`, text: 'Approved' };
        case 'PENDING':
            return { style: `${baseStyle} bg-yellow-600/30 text-yellow-300 ring-1 ring-yellow-500`, text: 'Pending' };
        case 'REJECTED':
            return { style: `${baseStyle} bg-red-600/30 text-red-300 ring-1 ring-red-500`, text: 'Rejected' };
        default:
            return { style: `${baseStyle} bg-gray-600/30 text-gray-300 ring-1 ring-gray-500`, text: 'Unknown' };
    }
};

// Helper function for transaction styling
const getTransactionStyle = (type) => {
    switch (type) {
        case 'WITHDRAW':
        case 'TRANSFER':
            return { icon: <TrendingDown className="w-5 h-5 text-red-400" />, color: 'text-red-400', sign: '-' };
        case 'DEPOSIT':
            return { icon: <TrendingUp className="w-5 h-5 text-green-400" />, color: 'text-green-400', sign: '+' };
        default:
            return { icon: <Zap className="w-5 h-5 text-gray-400" />, color: 'text-gray-400', sign: '' };
    }
};

// ----------------------------------------------------------------------
// ManagerUserFullDetails Component
// ----------------------------------------------------------------------

export default function ManagerUserFullDetails() {
    // For demonstration, you can change this ID (e.g., to 5) to test the 'No Accounts' scenario
    const { id } = useParams();
    const userId = id || MOCK_USER_ID;
    // const userId = MOCK_USER_ID; 
    const { accessToken } = useAuth();
    const [userDetails, setUserDetails] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchUserDetails = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            // Replaced axios with mockAxios. Using `MOCK_USER_ID` for the path.
            const response = await axios.get(`http://127.0.0.1:8000/manager/complete-user-details/${userId}/`, {
                headers: { Authorization: `Bearer ${accessToken}` }
            });

            if (!response.data || Object.keys(response.data).length === 0) {
                throw new Error("User data is empty or user ID is invalid.");
            }

            setUserDetails(response.data);
        } catch (err) {
            console.error("Failed to fetch user details:", err);
            setError(err.message || "Could not load user details. Check API/ID.");
        } finally {
            setIsLoading(false);
        }
    }, [userId, accessToken]);

    useEffect(() => {
        fetchUserDetails();
    }, [fetchUserDetails]);

    if (isLoading) {
        return (
            <div className="min-h-screen bg-gray-900 text-white p-4 sm:p-8 font-sans flex flex-col items-center justify-center">
                <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-purple-400"></div>
                <p className="mt-4 text-lg text-gray-400">Fetching comprehensive user data...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-gray-900 text-white p-4 sm:p-8 font-sans">
                <div className="p-8 bg-red-900/50 rounded-xl border border-red-700 text-white shadow-xl">
                    <h2 className="text-2xl font-bold mb-4">Data Fetch Error</h2>
                    <p>{error}</p>
                    <button onClick={fetchUserDetails} className="mt-4 px-4 py-2 bg-red-600 rounded-lg hover:bg-red-700 transition flex items-center">
                        <RefreshCw className="w-4 h-4 mr-2" /> Retry Fetch
                    </button>
                </div>
            </div>
        );
    }

    if (!userDetails) return null; 

    const { full_name, role, is_active, address, accounts } = userDetails;

    // Aggregate all loans and transactions from all accounts for centralized display
    const allLoans = accounts.flatMap(acc => acc.loans).filter(loan => loan);
    const allTransactions = accounts.flatMap(acc => acc.transactions).filter(tx => tx)
        .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)); // Sort by newest first

    // Pre-format the address string
    const formattedAddress = formatAddress(address);

    const UserInfoItem = ({ icon: Icon, label, value }) => (
        <div className="flex items-start space-x-3 p-3 bg-gray-800/40 rounded-lg transition duration-200 hover:bg-gray-700/50 hover:shadow-lg">
            <Icon className="w-5 h-5 text-purple-400 mt-1 flex-shrink-0" />
            <div className="flex flex-col">
                <span className="text-xs font-medium text-gray-400 uppercase">{label}</span>
                {/* Use the formatted address string or default message */}
                <span className="text-sm font-semibold text-white break-words">{value || "No address provided"}</span>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-gray-900 text-white p-4 sm:p-8 font-sans opacity-0 animate-fade-in-1s">
            
            {/* Header and Back Button */}
            <header className="mb-8 pt-4 flex justify-between items-center">
                <Link to="/manager/user-management" className="flex items-center space-x-2 text-lg text-purple-400 hover:text-purple-300 transition duration-300 transform hover:translate-x-[-4px]">
                    <ArrowLeft className="w-5 h-5" />
                    <span>Back to All Users</span>
                </Link>
                <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-teal-400 to-blue-500">
                    {full_name}
                </h1>
            </header>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                
                {/* 1. Profile Card (LG Column 1) */}
                <div className="lg:col-span-1 opacity-0 animate-slide-up bg-gray-800/50 p-6 rounded-2xl shadow-2xl border border-white/10 backdrop-blur-md">
                    <div className="text-center pb-4 border-b border-gray-700 mb-6 bg-gradient-to-r from-gray-700/50 to-gray-800/50 rounded-t-xl -m-6 p-6">
                        <User className="w-12 h-12 mx-auto text-teal-400 p-2 bg-gray-900 rounded-full mb-3" />
                        <h2 className="text-3xl font-bold text-white mb-1">{full_name}</h2>
                        <div className="flex justify-center space-x-3">
                            <span className="px-3 py-1 text-xs font-semibold rounded-full uppercase bg-blue-600/30 text-blue-300 ring-1 ring-blue-500">{role}</span>
                            <span className={`px-3 py-1 text-xs font-semibold rounded-full uppercase ${is_active ? 'bg-green-600/30 text-green-300 ring-1 ring-green-500' : 'bg-red-600/30 text-red-300 ring-1 ring-red-500'}`}>
                                {is_active ? 'Active' : 'Inactive'}
                            </span>
                        </div>
                    </div>
                    
                    <h3 className="text-xl font-semibold text-gray-300 mb-4 flex items-center"><ClipboardList className="w-5 h-5 mr-2" /> Basic Information</h3>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <UserInfoItem icon={Mail} label="Email" value={userDetails.email} />
                        <UserInfoItem icon={Phone} label="Phone Number" value={userDetails.phone_number} />
                        <UserInfoItem icon={Calendar} label="Date of Birth" value={userDetails.date_of_birth} />
                        <UserInfoItem icon={Zap} label="National ID" value={userDetails.national_id} />
                        <div className="sm:col-span-2">
                           {/* Using the pre-formatted address string */}
                           <UserInfoItem icon={MapPin} label="Address" value={formattedAddress} /> 
                        </div>
                    </div>
                    
                    <div className="mt-8 text-center">
                        <Link 
                            to={`/manager/edit-user/${userId}`} 
                            className="inline-flex items-center justify-center w-full px-6 py-3 bg-purple-600 text-white font-semibold rounded-xl shadow-lg hover:bg-purple-700 transition duration-300 transform hover:scale-[1.02]"
                        >
                            <Edit2 className="w-4 h-4 mr-2" /> Edit Profile Details
                        </Link>
                    </div>
                </div>

                {/* 2. Accounts, Loans, Transactions (LG Columns 2 & 3) */}
                <div className="lg:col-span-2 space-y-8">
                    
                    {/* 2a. Accounts Section */}
                    <section className="opacity-0 animate-slide-up delay-200">
                        <h2 className="text-3xl font-bold text-white mb-4">Accounts ({accounts.length})</h2>
                        {accounts.length === 0 ? (
                            <div className="p-8 bg-gray-800/50 rounded-xl border border-yellow-700/50 text-yellow-300 flex items-center space-x-3">
                                <DollarSign className="w-6 h-6" />
                                <p className="text-lg">This user currently has no bank accounts linked.</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {accounts.map((account) => (
                                    <div key={account.account_number} className="p-6 bg-gray-800/60 rounded-xl shadow-xl border border-white/10 transition duration-300 hover:scale-[1.01] hover:shadow-2xl">
                                        <div className="flex justify-between items-start mb-4 border-b border-gray-700 pb-3">
                                            <h3 className="text-xl font-bold text-teal-300 flex items-center"><CreditCard className="w-6 h-6 mr-2" /> {account.account_type}</h3>
                                            <span className={`px-3 py-1 text-xs font-semibold rounded-full uppercase ${account.status === 'ACTIVE' ? 'bg-green-600/30 text-green-300 ring-1 ring-green-500' : 'bg-red-600/30 text-red-300 ring-1 ring-red-500'}`}>{account.status}</span>
                                        </div>
                                        <div className="space-y-2 text-gray-300">
                                            <p><strong>A/C Number:</strong> <span className="text-white font-mono">{account.account_number}</span></p>
                                            <p className="text-2xl font-extrabold text-white">Balance: <span className="text-green-400">{formatCurrency(account.balance)}</span></p>
                                        </div>
                                        <div className="mt-4 text-right">
                                            <button className="px-4 py-2 text-sm bg-purple-500 rounded-lg hover:bg-purple-600 transition">View Account Activity</button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>

                    {/* 2b. Loans Section (Aggregated) */}
                    <section className="opacity-0 animate-slide-up delay-300">
                        <h2 className="text-3xl font-bold text-white mb-4 flex items-center"><Banknote className="w-6 h-6 mr-3" /> Loans ({allLoans.length})</h2>
                        {allLoans.length === 0 ? (
                            <p className="text-gray-400 p-4 bg-gray-800/50 rounded-xl border border-gray-700">No loan applications or active loans found across all accounts.</p>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {allLoans.map((loan) => {
                                    const loanStatus = getLoanStatusBadge(loan.status);
                                    return (
                                        <div key={loan.loan_id} className="p-6 bg-gray-800/60 rounded-xl shadow-xl border border-white/10 transition duration-300 hover:scale-[1.01] hover:shadow-2xl">
                                            <div className="flex justify-between items-start mb-3">
                                                <h3 className="text-xl font-semibold text-white">{loan.loan_type}</h3>
                                                <span className={loanStatus.style}>{loanStatus.text}</span>
                                            </div>
                                            <p className="text-2xl font-bold text-purple-400 mb-2">{formatCurrency(loan.principal_amount)} </p>
                                            <div className="text-sm text-gray-400 space-y-1">
                                                <p>Interest Rate: <span className="font-medium text-white">{loan.interest_rate}%</span></p>
                                                <p>Period: <span className="font-medium text-white">{loan.start_date} → {loan.end_date}</span></p>
                                                {loan.status !== 'PENDING' && (
                                                    <p>Approved on: <span className="font-medium text-white">{loan.approval_date ? new Date(loan.approval_date).toLocaleDateString() : 'N/A'}</span></p>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </section>
                    
                    {/* 2c. Transactions Section (Aggregated) */}
                    <section className="opacity-0 animate-slide-up delay-400">
                        <h2 className="text-3xl font-bold text-white mb-4 flex items-center"><Clock className="w-6 h-6 mr-3" /> Latest Transactions ({allTransactions.length})</h2>
                        <div className="bg-gray-800/50 rounded-xl shadow-2xl border border-white/10 overflow-hidden">
                            <table className="min-w-full divide-y divide-gray-700">
                                <thead className="bg-gray-700/50">
                                    <tr>
                                        {['ID', 'Time', 'Type', 'Amount', 'Method', 'From/To'].map(header => (
                                            <th key={header} scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                                                {header}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-800">
                                    {allTransactions.length === 0 ? (
                                        <tr><td colSpan="6" className="px-6 py-4 text-center text-gray-400">No transactions recorded across all accounts.</td></tr>
                                    ) : (
                                        allTransactions.map((tx, index) => {
                                            const { icon, color, sign } = getTransactionStyle(tx.transaction_type);
                                            return (
                                                <tr key={tx.transaction_id} className={`transition duration-150 hover:bg-gray-700/50 ${index % 2 === 0 ? 'bg-gray-800/10' : 'bg-gray-800/30'}`}>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">{tx.transaction_id}</td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-xs text-gray-400">{new Date(tx.timestamp).toLocaleString()}</td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium flex items-center space-x-2 text-white">
                                                        {icon}
                                                        <span>{tx.transaction_type}</span>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-bold">
                                                        <span className={color}>{sign} {formatCurrency(tx.amount).slice(1)}</span> {/* Remove leading $ for clarity with +/- sign */}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{tx.method}</td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-xs text-gray-400 max-w-xs overflow-hidden truncate">
                                                        {tx.sender_account ? `From: ${tx.sender_account.slice(-4)}` : 'Bank'} 
                                                        {' → '} 
                                                        {tx.receiver_account ? `To: ${tx.receiver_account.slice(-4)}` : 'Self'}
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </section>

                </div>
            </div>
            
            {/* Scroll-up helper button (Optional but good for UX) */}
            <div className="fixed bottom-6 right-6 z-40">
                <button
                    onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                    className="p-3 bg-purple-600 rounded-full shadow-lg text-white hover:bg-purple-700 transition duration-300 transform hover:scale-110"
                    aria-label="Scroll to top"
                >
                    <TrendingUp className="w-5 h-5 rotate-[-90deg]" />
                </button>
            </div>

            {/* Global CSS for fade-in/slide animations */}
            <style jsx="true">{`
                @keyframes fadeIn {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }
                @keyframes slideUp {
                    from { opacity: 0; transform: translateY(20px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                .animate-fade-in-1s {
                    animation: fadeIn 1s ease-out forwards;
                }
                .animate-slide-up {
                    animation: slideUp 0.6s ease-out forwards;
                }
                .delay-200 { animation-delay: 0.2s; }
                .delay-300 { animation-delay: 0.3s; }
                .delay-400 { animation-delay: 0.4s; }
            `}</style>
        </div>
    );
}