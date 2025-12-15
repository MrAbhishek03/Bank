import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { Link, useNavigate } from "react-router-dom";
import axios from 'axios'
import { useAuth } from '../store/auth';
import {
    Landmark, User, DollarSign,
    ChevronDown, Loader2, CheckCircle, XCircle,
    AlertCircle, CreditCard
} from 'lucide-react';



// ======================================
// 2. UI COMPONENTS
// ======================================

const InputGroup = ({ label, icon: Icon, error, children, className = '' }) => (
    <div className={`space-y-2 ${className}`}>
        <label className="text-sm font-medium text-slate-300 flex items-center gap-2">
            {Icon && <Icon className="w-4 h-4 text-cyan-400" />}
            {label}
        </label>
        <div className="relative group">
            {children}
            {/* Neon outline effect on focus */}
            <div className="absolute inset-0 rounded-xl bg-cyan-500/10 blur opacity-0 group-focus-within:opacity-100 transition-opacity duration-300 pointer-events-none" />
        </div>
        {error && (
            <motion.p
                initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }}
                className="text-xs text-red-400 flex items-center gap-1 mt-1"
            >
                <AlertCircle className="w-3 h-3" /> {error}
            </motion.p>
        )}
    </div>
);

const StyledInput = (props) => (
    <input
        {...props}
        className={`
            w-full bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-3 
            text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 
            transition-all duration-300
            disabled:opacity-50 disabled:cursor-not-allowed
            ${props.className}
        `}
    />
);

// --- Balance Card Component (Fixed Overlap) ---
const BalanceCard = ({ account }) => {
    const balance = parseFloat(account.balance);
    // Use maximum fraction digits 2 for consistent display
    const formattedBalance = isNaN(balance) ? 'N/A' : balance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

    return (
        <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.4 }}
            className="p-6 bg-slate-800/60 backdrop-blur-xl rounded-2xl border border-cyan-500/30 shadow-2xl shadow-cyan-500/10 min-h-[200px] flex flex-col justify-center"
        >
            <div className="flex justify-between items-start sm:items-center">
                <div className="flex flex-col mb-4 sm:mb-0 min-w-0 flex-grow max-w-[60%] pr-4">
                    <p className="text-xl font-semibold text-white flex items-center gap-2 truncate">
                        <User className="w-5 h-5 text-cyan-400 flex-shrink-0" />
                        <span className="truncate">{account.user_name}</span>
                    </p>
                    {/* Removed ml-7 to prevent horizontal overflow/overlap */}
                    <p className="text-sm font-mono text-slate-400 mt-1 flex items-center gap-2">
                        <CreditCard className="w-4 h-4 text-slate-500 flex-shrink-0 ml-1" />
                        <span className="truncate">{account.account_number}</span>
                    </p>
                </div>

                {/* RIGHT SIDE: Available Balance 
                  - flex-shrink-0 ensures it stays anchored right and doesn't compress.
                */}
                <div className="flex flex-col items-end min-w-0 flex-shrink-0">
                    <p className="text-xs text-slate-400 uppercase tracking-widest whitespace-nowrap">Available Balance</p>
                    <p className="mt-1 text-3xl sm:text-4xl lg:text-3xl xl:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 to-blue-400 leading-none">
                        <span className="text-xl align-top mr-1">₹</span>
                        {/* Ensure the number does not break */}
                        <span className="whitespace-nowrap">{formattedBalance}</span>
                    </p>
                    {/* Subtle glowing shadow effect */}
                    <div className="h-1 bg-cyan-400/50 blur-lg mt-1 w-full max-w-[180px]" />
                </div>
            </div>
        </motion.div>
    );
};

// --- Account Search Input (Modified to show list on Focus) ---
const AccountSearchInput = ({ accounts, selectedAccount, onSelect, error, isLoading }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [isFocused, setIsFocused] = useState(false); // New state to track focus

    const filteredAccounts = useMemo(() => {
        // Show all accounts if focused and no search term, otherwise filter by term
        if (!isFocused && !searchTerm) return [];

        const term = searchTerm.toLowerCase();

        return accounts.filter(acc =>
            // If search term is empty but focused, show all accounts
            !term ||
            acc.account_number.toLowerCase().includes(term) ||
            acc.user_name.toLowerCase().includes(term)
        ).slice(0, 5);
    }, [accounts, searchTerm, isFocused]); // Dependency on isFocused is key

    // Use selected account's number if present, otherwise use search term
    const inputValue = selectedAccount ? selectedAccount.account_number : searchTerm;

    const handleSelect = (account) => {
        onSelect(account);
        setSearchTerm(account.account_number);
        setIsFocused(false); // Hide results after selection
    };

    // Clear selected account and search term when user starts typing over a selection
    const handleInputChange = (e) => {
        const value = e.target.value;
        setSearchTerm(value);
        if (selectedAccount && value !== selectedAccount.account_number) {
            onSelect(null); // Deselect account
        }
    }

    // Delay blur to allow click event on list item to register
    const handleBlur = () => {
        setTimeout(() => setIsFocused(false), 200);
    }

    // Show account list on focus
    const handleFocus = () => {
        setIsFocused(true);
        // If an account is already selected, clear the selection upon focus 
        // if the current value is not the selected account number (e.g., user is editing)
        if (selectedAccount && searchTerm !== selectedAccount.account_number) {
            onSelect(null);
        }
    }

    return (
        <InputGroup label="Search Customer Account (Number or Name)" icon={Landmark} error={error}>
            <div className="relative">
                <StyledInput
                    type="text"
                    placeholder="Click here to search or view all accounts..."
                    value={inputValue}
                    onChange={handleInputChange}
                    onFocus={handleFocus} // New: show on focus
                    onBlur={handleBlur}   // New: hide on blur
                    disabled={isLoading}
                    className="focus:ring-1 focus:ring-cyan-500 pr-10"
                />

                <AnimatePresence>
                    {isFocused && filteredAccounts.length > 0 && (
                        <motion.ul
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.2 }}
                            // Prevent list from closing when clicking on the list itself
                            onMouseDown={(e) => e.preventDefault()}
                            className="absolute top-full mt-2 w-full bg-slate-800/95 backdrop-blur-md border border-slate-700 rounded-xl shadow-xl z-20 max-h-60 overflow-y-auto"
                        >
                            {filteredAccounts.map((account) => (
                                <motion.li
                                    key={account.account_number}
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -10 }}
                                    transition={{ duration: 0.1 }}
                                    className={`px-4 py-3 cursor-pointer text-sm transition-colors duration-150 flex justify-between items-center hover:bg-slate-700 text-slate-200`}
                                    onClick={() => handleSelect(account)}
                                >
                                    <span className="font-mono text-cyan-300">{account.account_number}</span>
                                    <span className="text-slate-400 text-xs ml-4">{account.user_name}</span>
                                </motion.li>
                            ))}
                        </motion.ul>
                    )}
                </AnimatePresence>
            </div>
        </InputGroup>
    );
};


// ======================================
// 3. MAIN WITHDRAWAL COMPONENT
// ======================================

const WithdrawPage = () => {
    const { accessToken } = useAuth()
    const navigate = useNavigate();

    // --- Initial state ensures no account is selected on load ---
    const [accounts, setAccounts] = useState([]);
    const [selectedAccount, setSelectedAccount] = useState(null); // Starts as null

    const [form, setForm] = useState({
        withdrawAmount: '',
        customerName: '',
    });
    const [errors, setErrors] = useState({});

    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // --- Data Fetching ---
    useEffect(() => {
        const fetchAccounts = async () => {
            setIsLoading(true);
            try {
                const response = await axios.get(
                    "http://127.0.0.1:8000/teller/account-details/ ",

                    {
                        headers: {
                            Authorization: `Bearer ${accessToken}`,
                            "Content-Type": "application/json",
                        },
                    }
                );
                setAccounts(response.data);

                // const response = await mockAxiosGet(`${BASE_URL}/account-details/`);
                setAccounts(response.data);
            } catch (error) {
                console.error("Failed to fetch accounts:", error);
                toast.success("Failed to load customer accounts.", { position: 'top-right' });
            } finally {
                setIsLoading(false);
            }
        };
        fetchAccounts();
    }, []);

    // --- Handlers & Validation ---

    const handleFormChange = (e) => {
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: value }));
        if (errors[name]) setErrors(prev => ({ ...prev, [name]: null }));
    };

    const handleAccountSelect = (account) => {
        setSelectedAccount(account);
        if (account) {
            setForm(prev => ({ ...prev, customerName: account.user_name }));
        } else {
            // If account is deselected (null) clear the name field
            setForm(prev => ({ ...prev, customerName: '' }));
        }
        if (errors.selectedAccount) setErrors(prev => ({ ...prev, selectedAccount: null }));
    };

    const validate = () => {
        const newErrors = {};
        let isValid = true;

        if (!selectedAccount) {
            newErrors.selectedAccount = "Please select a customer account to continue.";
            isValid = false;
        }

        const amount = parseFloat(form.withdrawAmount);
        const availableBalance = selectedAccount ? parseFloat(selectedAccount.balance) : 0;

        if (isNaN(amount) || amount <= 0) {
            newErrors.withdrawAmount = "Withdrawal amount must be a positive number.";
            isValid = false;
        } else if (amount > availableBalance) {
            newErrors.withdrawAmount = `Amount exceeds available balance ($${availableBalance.toLocaleString()}).`;
            isValid = false;
        }

        if (!form.customerName.trim()) {
            newErrors.customerName = "Customer Name is required.";
            isValid = false;
        } else if (selectedAccount && form.customerName.trim() !== selectedAccount.user_name) {
            newErrors.customerName = `Name must exactly match selected customer: ${selectedAccount.user_name}`;
            isValid = false;
        }

        setErrors(newErrors);
        return isValid;
    };

    
    // --- Submission ---
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validate()) {
            toast.error("Please correct the validation errors.", { position: 'top-right' });

            return;
        }

        if (!selectedAccount) return;

        setIsSubmitting(true);        

        const payload = {
            "account_number": selectedAccount.account_number,
            "amount": parseFloat(form.withdrawAmount),
            "name": form.customerName.trim()
        };

        try {
            const response = await axios.post(
                "http://127.0.0.1:8000/teller/Withdraw_Ammount/", payload,

                {
                    headers: {
                        Authorization: `Bearer ${accessToken}`,
                        "Content-Type": "application/json",
                    },
                }
            );
            toast.success(response.data.message, { position: 'top-right' });

            navigate(0)


        } catch (error) {
            toast.error("Withdrawal failed. " + (error.response?.data?.error || ''), { position: 'top-right' });
            console.error("❌ Loan Request Failed:", error.response?.data || error);
            // throw error;
        } finally {
            setIsSubmitting(false);
        }
        
    };

    // --- Render ---
    return (
        <div className="min-h-screen bg-slate-900 font-inter text-white p-4 sm:p-8 flex flex-col items-center">

            <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="w-full max-w-5xl"
            >
                {/* Header */}
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-400 mb-2">
                        SecureBank Teller Withdrawal Console
                    </h1>
                    <p className="text-slate-400">Process customer cash withdrawals securely and efficiently.</p>
                </div>

                {/* Main Content: Two-Column Layout on large screens */}
                <div className="grid grid-cols-1 lg:grid-cols-5 lg:gap-8">

                    {/* LEFT SIDE (Column 1-3): Search and Withdrawal Form */}
                    <div className="lg:col-span-3">
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.5 }}
                            className="bg-slate-800/60 backdrop-blur-xl rounded-2xl p-6 sm:p-8 shadow-2xl border border-white/10"
                        >
                            <h2 className="text-xl font-semibold text-cyan-400 mb-6 border-b border-slate-700 pb-2">
                                1. Account Selection & Details
                            </h2>

                            {/* Account Search Input */}
                            <div className="mb-6">
                                <AccountSearchInput
                                    accounts={accounts}
                                    selectedAccount={selectedAccount}
                                    onSelect={handleAccountSelect}
                                    error={errors.selectedAccount}
                                    isLoading={isLoading}
                                />
                            </div>

                            {/* Withdrawal Form */}
                            <form onSubmit={handleSubmit} className="space-y-6 pt-4 border-t border-slate-700">
                                <h2 className="text-xl font-semibold text-cyan-400 mb-6 pb-2">
                                    2. Transaction Input
                                </h2>

                                <InputGroup label="Customer Full Name (Required Match)" icon={User} error={errors.customerName}>
                                    <StyledInput
                                        type="text"
                                        name="customerName"
                                        value={form.customerName}
                                        onChange={handleFormChange}
                                        placeholder="Name is auto-filled upon selection"
                                        disabled={isSubmitting || !selectedAccount}
                                    />
                                </InputGroup>

                                <InputGroup label="Withdraw Amount (₹)" icon={DollarSign} error={errors.withdrawAmount}>
                                    <StyledInput
                                        type="number"
                                        name="withdrawAmount"
                                        value={form.withdrawAmount}
                                        onChange={handleFormChange}
                                        placeholder="0.00"
                                        min="0.01"
                                        step="any"
                                        disabled={isSubmitting || !selectedAccount}
                                    />
                                </InputGroup>

                                {/* Submit Button */}
                                <motion.button
                                    whileHover={{ scale: 1.01 }}
                                    whileTap={{ scale: 0.98 }}
                                    type="submit"
                                    disabled={isSubmitting || !selectedAccount || !form.withdrawAmount}
                                    className={`
                                        w-full py-3 rounded-xl font-bold text-lg text-white shadow-lg 
                                        bg-gradient-to-r from-blue-600 to-cyan-500 
                                        hover:shadow-cyan-500/30 transition-all duration-300
                                        flex items-center justify-center gap-2
                                        ${(!selectedAccount || isSubmitting || !form.withdrawAmount) ? 'opacity-70 cursor-not-allowed' : ''}
                                    `}
                                >
                                    {isSubmitting ? (
                                        <>
                                            <Loader2 className="w-5 h-5 animate-spin" />
                                            Submitting...
                                        </>
                                    ) : (
                                        "Process Withdrawal"
                                    )}
                                </motion.button>
                            </form>
                        </motion.div>
                    </div>

                    {/* RIGHT SIDE (Column 4-5): Balance Card */}
                    <div className="lg:col-span-2 mt-8 lg:mt-0">
                        <h2 className="text-xl font-semibold text-slate-400 mb-4 pb-2 lg:block hidden">
                            Customer Balance
                        </h2>
                        <AnimatePresence mode="wait">
                            {isLoading ? (
                                <motion.div
                                    key="loading"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    className="p-6 bg-slate-800/60 backdrop-blur-xl rounded-2xl border border-slate-700/50 flex justify-center items-center h-32"
                                >
                                    <Loader2 className="w-6 h-6 animate-spin text-cyan-400 mr-2" />
                                    <span className="text-slate-400">Fetching accounts...</span>
                                </motion.div>
                            ) : selectedAccount ? (
                                <BalanceCard key="balance" account={selectedAccount} />
                            ) : (
                                <motion.div
                                    key="placeholder"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    className="p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-xl text-yellow-400 text-sm flex items-center gap-2 min-h-[200px] justify-center"
                                >
                                    <AlertCircle className="w-5 h-5" />
                                    Select an account in the left panel to view balance details.
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>

                </div>

                {/* Disclaimer */}
                <p className="text-center text-slate-500 text-xs mt-12">
                    SecureBank Teller Application. All rights reserved.
                </p>
            </motion.div>

            {/* Toast Container (Mocking react-hot-toast) */}
            {/* <AnimatePresence>
                {toast && <ToastContainer toast={toast} dismiss={dismiss} />}
            </AnimatePresence> */}

        </div>
    );
};

export default WithdrawPage;