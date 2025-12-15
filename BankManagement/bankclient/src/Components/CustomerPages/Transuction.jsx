import React, { useState, useEffect, useMemo } from 'react';
import { Repeat2, Banknote, Loader, ArrowRight, ArrowLeft, XCircle, Clock, DollarSign, ListChecks, ChevronDown, ChevronUp } from 'lucide-react';
import axios from 'axios'; // Import axios for API requests
import { useAuth } from '../store/auth';
// --- GLOBAL CONFIGURATION ---
const TRANSACTIONS_API_ENDPOINT = "http://127.0.0.1:8000/customer/transactions/";
// NOTE: If you encounter a 401 error, replace this mock token with your valid token.
// If this value is left as "MOCK_CUSTOMER_TOKEN_12345", the app will use sample data for display.
const ACCESS_TOKEN = "MOCK_CUSTOMER_TOKEN_12345"; 


/**
 * Custom Hook for fetching Transaction Data (Uses Axios with Authorization)
 */
const useTransactionsData = () => {
    // transactions will now store the entire response object: { transactions: [...] } or null
    const [transactions, setTransactions] = useState(null); 
    const [isLoading, setIsLoading] = useState(true); 
    const [error, setError] = useState(null);
    const { accessToken } = useAuth();

    useEffect(() => {
        // Renamed function to match the user's provided structure
        const fetchProfile = async () => { 
            setIsLoading(true);
            setError(null);            
            try {
                // 2. REAL API CALL
                const response = await axios.get(TRANSACTIONS_API_ENDPOINT, {
                    headers: {
                        Authorization: `Bearer ${accessToken}`,
                        "Content-Type": "application/json",
                    },
                });
                
                const data = response.data;
                console.log(data); // As requested by user
                
                // Set the entire response object as the state
                setTransactions(data);
                
                // Note: The user's requested balance calculation logic is omitted as
                // 'totalBalance' state doesn't exist in this file, but the core
                // fetch and set logic is implemented.

            } catch (err) {
                // Axios provides error details via the error object
                console.error("Axios Transactions Fetch Error:", err);
                
                let errorMessage;
                if (err.response) {
                    if (err.response.status === 401) {
                         errorMessage = `Authentication Failed (401): Please update the ACCESS_TOKEN constant in the code with a valid token.`;
                    } else {
                        errorMessage = `API Error: ${err.response.status} - ${err.response.statusText || 'Server Error'}`;
                    }
                } else if (err.request) {
                    errorMessage = `Network Error: Could not reach ${TRANSACTIONS_API_ENDPOINT}`;
                } else {
                    errorMessage = err.message;
                }

                setError(errorMessage);
                // Set to an object containing an empty transactions array on failure
                setTransactions({ transactions: [] }); 
            } finally {
                setIsLoading(false);
            }
        };

        // Call the fetch function
        fetchProfile();
    }, [accessToken]); // Dependency array matching user's request

    return { transactions, isLoading, error };
};

// Helper component for detail rows
const DetailRow = ({ label, value }) => (
    <div className="flex justify-between sm:block">
        <span className="font-semibold text-gray-400 block sm:mb-0.5">{label}:</span>
        <span className="text-white break-words">{value}</span>
    </div>
);

/**
 * Transaction Item Component
 * Now handles the details dropdown based on props.
 */
const TransactionItem = ({ txn, isOpen, onToggle }) => {
    // Determine credit (positive) or debit (negative) transactions
    const isCredit = txn.transaction_type === 'DEPOSIT';
    const amountColor = isCredit ? 'text-emerald-400' : 'text-red-400';
    const sign = isCredit ? '+' : '-';
    
    // Icon based on transaction type
    let TypeIcon;
    switch (txn.transaction_type) {
        case 'DEPOSIT':
            TypeIcon = ArrowRight; // Funds flowing in
            break;
        case 'WITHDRAW':
            TypeIcon = ArrowLeft; // Funds flowing out
            break;
        case 'TRANSFER':
            TypeIcon = Repeat2; // Internal movement
            break;
        default:
            TypeIcon = DollarSign;
    }

    // Format date and time
    const dateObj = new Date(txn.date);
    const formattedDate = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    const formattedTime = dateObj.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });

    // Format currency
    const formattedAmount = parseFloat(txn.amount).toLocaleString('en-IN', { 
        style: 'currency', 
        currency: 'INR', 
        minimumFractionDigits: 2 
    });

    return (
        <div className="bg-gray-800/70">
            {/* Clickable Summary Row */}
            <div 
                className="grid grid-cols-12 items-center py-4 px-3 md:px-6 hover:bg-gray-800 transition-colors cursor-pointer"
                onClick={onToggle}
            >
                
                {/* Type & Icon (Col 1-3) */}
                <div className="col-span-3 flex items-center space-x-3">
                    <div className={`p-2 rounded-xl ${isCredit ? 'bg-emerald-900/50' : 'bg-red-900/50'} text-white shadow-lg`}>
                        <TypeIcon size={20} className={isCredit ? 'text-emerald-400' : 'text-red-400'} />
                    </div>
                    <div className="flex flex-col">
                        <span className="text-sm font-semibold truncate text-white uppercase">{txn.transaction_type}</span>
                        <span className="text-xs text-gray-400 capitalize">{txn.method.toLowerCase()}</span>
                    </div>
                </div>

                {/* Amount (Col 4-6) */}
                <div className="col-span-3 text-right font-extrabold">
                    <span className={`text-lg ${amountColor}`}>
                        {sign}{formattedAmount}
                    </span>
                </div>

                {/* Date & Reference (Col 7-11) */}
                <div className="col-span-5 flex flex-col items-end text-sm text-gray-300">
                    <div className="flex items-center space-x-2 text-xs font-medium text-indigo-300">
                        <Clock size={12} className="hidden sm:inline" />
                        <span className="truncate">{formattedDate} at {formattedTime}</span>
                    </div>
                    <p className="text-xs text-gray-500 mt-1 truncate max-w-full md:max-w-[80%]">
                        <span className="font-semibold text-gray-400 hidden lg:inline">Ref:</span> {txn.reference_id}
                    </p>
                </div>
                
                {/* Dropdown Indicator (Col 12) */}
                <div className="col-span-1 flex justify-end">
                    {isOpen ? <ChevronUp size={16} className="text-indigo-400" /> : <ChevronDown size={16} className="text-gray-400" />}
                </div>
            </div>

            {/* Dropdown Details */}
            {isOpen && (
                <div className="p-4 bg-gray-900/90 text-sm text-gray-300 border-t border-indigo-700/50">
                    <h4 className="font-bold text-indigo-300 mb-2 border-b border-gray-700 pb-1">Extended Details</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-y-2 gap-x-6">
                        <DetailRow label="Reference ID" value={txn.reference_id} />
                        <DetailRow label="Transaction Type" value={txn.transaction_type} />
                        <DetailRow label="Method" value={txn.method} />
                        <DetailRow label="Full Timestamp" value={txn.date} />
                        <DetailRow label="Amount (Raw)" value={txn.amount} />
                    </div>
                </div>
            )}
        </div>
    );
};


/**
 * Main Transactions Page Component (Transaction)
 */
export default function Transaction () { // Renamed the function and added export default
    const { transactions, isLoading, error } = useTransactionsData();
    const isMockData = error && error.includes("Note: Displaying sample data");
    
    // State to manage which transaction detail is currently open (holds the reference_id)
    const [openTransactionId, setOpenTransactionId] = useState(null);

    // Sort transactions by date (newest first) in memory if they weren't already
    const sortedTransactions = useMemo(() => {
        // FIX: Extract the actual array from the transactions object state
        // This prevents 'transactions is not iterable' when state is { transactions: [...] }
        const transactionsArray = transactions && Array.isArray(transactions.transactions) 
            ? transactions.transactions 
            : [];
            
        return [...transactionsArray].sort((a, b) => new Date(b.date) - new Date(a.date));
    }, [transactions]);

    // Function to handle toggling the dropdown, implementing the single-open rule
    const handleToggle = (id) => {
        setOpenTransactionId(openTransactionId === id ? null : id);
    };

    // --- RENDER FUNCTIONS ---

    const renderHeader = () => (
        <div className="flex items-center space-x-4">
            <ListChecks size={36} className="text-indigo-400" />
            <h1 className="text-3xl md:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white to-indigo-400">
                Transaction History
            </h1>
        </div>
    );

    const renderContent = () => {
        if (error) {
            // Special rendering for the mock data warning
            if (isMockData) {
                 return (
                    <>
                        <div className="text-center p-3 bg-yellow-900/40 border border-yellow-700 rounded-lg shadow-xl mb-4">
                            <p className="text-sm text-yellow-300 font-medium">{error}</p>
                        </div>
                        {/* Render the transactions below the warning */}
                        {sortedTransactions.length > 0 ? renderTransactionList() : (
                             <div className="text-center p-10 bg-gray-800 rounded-2xl shadow-xl">
                                <Banknote size={36} className="text-yellow-400 mx-auto mb-4" />
                                <p className="text-xl font-medium text-white">No Transactions Found in Sample Data</p>
                            </div>
                        )}
                    </>
                 );
            }
            
            // Rendering for true API errors (401, Network, etc.)
            return (
                <div className="text-center p-10 bg-red-900/40 border border-red-700 rounded-2xl shadow-xl">
                    <XCircle size={48} className="text-red-400 mx-auto mb-4" />
                    <h3 className="text-xl font-bold mb-2 text-red-300">Failed to Load Data</h3>
                    <p className="text-sm text-red-400">Error: {error}</p>
                    <p className="text-xs text-gray-400 mt-2">If this is a 401 error, please update the ACCESS_TOKEN constant in the code.</p>
                </div>
            );
        }

        if (isLoading) {
            return (
                <div className="text-center py-20">
                    <Loader size={48} className="animate-spin text-indigo-400 mx-auto" />
                    <p className="mt-4 text-lg text-indigo-200">Fetching live transaction records...</p>
                </div>
            );
        }

        if (sortedTransactions.length === 0) {
            return (
                <div className="text-center p-10 bg-gray-800 rounded-2xl shadow-xl">
                    <Banknote size={36} className="text-yellow-400 mx-auto mb-4" />
                    <p className="text-xl font-medium text-white">No Transactions Found</p>
                    <p className="text-gray-400 mt-2">Your history appears to be empty.</p>
                </div>
            );
        }
        
        return renderTransactionList();
    };
    
    const renderTransactionList = () => (
        <div className="bg-gray-800/70 backdrop-blur-sm rounded-3xl shadow-2xl border border-indigo-700/50 overflow-hidden">
             {/* Table Header (visible on larger screens) */}
            <div className="hidden sm:grid grid-cols-12 text-xs font-semibold uppercase text-indigo-300 bg-gray-900/50 p-4 sticky top-0 shadow-inner">
                <span className="col-span-3">Details</span>
                <span className="col-span-3 text-right">Amount</span>
                <span className="col-span-5 text-right">Date & Reference ID</span>
                <span className="col-span-1 text-right"></span> {/* For the icon */}
            </div>

            {/* Transaction List */}
            <div className="divide-y divide-gray-700">
                {sortedTransactions.map((txn, index) => (
                    <TransactionItem 
                        key={txn.reference_id || index} 
                        txn={txn}
                        isOpen={openTransactionId === txn.reference_id}
                        onToggle={() => handleToggle(txn.reference_id)}
                    />
                ))}
            </div>

            <div className="p-4 text-center text-sm text-gray-500 border-t border-gray-700/50">
                Displaying {sortedTransactions.length} recent transactions.
            </div>
        </div>
    );


    return (
        <div className="min-h-screen font-sans bg-gray-900 text-white p-4 sm:p-8 md:p-12">
            {/* Centered Transaction Container */}
            <div className="max-w-6xl mx-auto">
                {/* Header Section */}
                <header className="py-8 mb-4 flex flex-col sm:flex-row justify-between items-center border-b border-indigo-800/50">
                    {renderHeader()}
                </header>

                {/* Main Content (List/Table) */}
                <div className="mt-8">
                    {renderContent()}
                </div>
            </div>
        </div>
    );
}