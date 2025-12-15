import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { Link, useNavigate } from "react-router-dom";
import {
    Banknote, Calendar, Percent, Clock,
    CheckCircle, XCircle, AlertCircle, Loader2,
    ArrowRight, ChevronDown
} from 'lucide-react';
import axios from 'axios'
import { useAuth } from '../store/auth';
// ======================================
// 🔐 MOCK AUTH & CONFIG
// ======================================



// Helper to format date as YYYY-MM-DD
const formatDate = (date) => {
    // Ensure date is valid and format to YYYY-MM-DD
    if (!date || isNaN(date.getTime())) return '';
    return date.toISOString().split('T')[0];
};

// Calculates the 10-day delayed start date and the final end date
const useLoanDateCalculator = (termMonths) => {
    return useMemo(() => {
        // 1. Calculate Start Date (10 days from today)
        const today = new Date();
        const startDate = new Date(today.getTime() + 10 * 24 * 60 * 60 * 1000);
        const startDateString = formatDate(startDate);

        let endDateString = '';

        if (termMonths && termMonths > 0) {
            // 2. Calculate End Date (Start Date + termMonths)
            const endDate = new Date(startDate);
            // setMonth automatically handles year overflow
            endDate.setMonth(endDate.getMonth() + parseInt(termMonths, 10));
            endDateString = formatDate(endDate);
        }

        return { startDate, startDateString, endDateString };
    }, [termMonths]);
};




// Mock Interest Rates based on Loan Type
const LOAN_TYPES = [
    { id: 'PERSONAL', label: 'Personal Loan', rate: 11.5 },
    { id: 'HOME', label: 'Home Loan', rate: 8.4 },
    { id: 'AUTO', label: 'Auto Loan', rate: 9.2 },
    { id: 'EDUCATION', label: 'Education Loan', rate: 7.5 },
];

// Function to generate term options (6 to 72 months, stepping by 6)
const generateTermOptions = () => {
    const options = [];
    for (let i = 6; i <= 72; i += 6) {
        options.push(i);
    }
    return options;
};
const TERM_OPTIONS = generateTermOptions();


// ======================================
// ⚙️ UI COMPONENTS
// ======================================

const InputGroup = ({ label, error, children, icon: Icon, className = '' }) => (
    <div className={`space-y-2 ${className}`}>
        <label className="text-sm font-medium text-slate-300 flex items-center gap-2">
            {Icon && <Icon className="w-4 h-4 text-blue-400" />}
            {label}
        </label>
        <div className="relative group">
            {children}
            {/* Focus glow effect */}
            <div className="absolute inset-0 rounded-xl bg-blue-500/20 blur opacity-0 group-focus-within:opacity-100 transition-opacity duration-300 pointer-events-none" />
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
            text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 
            focus:ring-1 focus:ring-blue-500 transition-all duration-300
            disabled:opacity-50 disabled:cursor-not-allowed
            ${props.className}
        `}
    />
);

const StyledSelect = (props) => (
    <div className="relative">
        <select
            {...props}
            className={`
                w-full bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-3 
                text-white focus:outline-none focus:border-blue-500 appearance-none
                focus:ring-1 focus:ring-blue-500 transition-all duration-300
                disabled:opacity-50
                ${props.className}
            `}
        />
        <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5 pointer-events-none" />
    </div>
);

// Component to display a single loan request item in the history list



const LoanHistoryItem = ({ loan }) => {
    const statusMap = {
        PENDING: { icon: Clock, color: 'text-yellow-400', bg: 'bg-yellow-800/20' },
        APPROVED: { icon: CheckCircle, color: 'text-green-400', bg: 'bg-green-800/20' },
        REJECTED: { icon: XCircle, color: 'text-red-400', bg: 'bg-red-800/20' },
    };
    // fallback if status doesn't exist
    const defaultStatus = { icon: Clock, color: 'text-gray-400', bg: 'bg-gray-700/20' };
    const { icon: Icon, color, bg } = statusMap[loan.status] || defaultStatus || {};

    // Formatting amounts safely
    const principal = parseFloat(loan.principal_amount);
    const rate = parseFloat(loan.interest_rate);

    return (
        <motion.div
            initial={{ x: -10, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.3 }}
            className="p-4 bg-slate-800 rounded-xl flex flex-col items-start justify-between border border-slate-700 hover:border-blue-500 transition-colors duration-300"
        >
            <div className="w-full flex justify-between items-start mb-2">
                <p className="text-xl font-semibold text-white">
                    {loan.loan_type}
                </p>
                <div className={`flex items-center space-x-2 px-3 py-1 rounded-full text-sm font-medium ${color} ${bg} flex-shrink-0`}>
                    <Icon className="w-4 h-4" />
                    <span>{loan.status}</span>
                </div>
            </div>

            <div className="w-full grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-y-3 gap-x-4 text-sm text-slate-400">
                <div className="flex flex-col">
                    <span className="text-xs text-slate-500 uppercase">Amount</span>
                    <span className="font-medium text-lg text-cyan-300">
                        ${!isNaN(principal) ? principal.toLocaleString('en-US', { minimumFractionDigits: 2 }) : 'N/A'}
                    </span>
                </div>
                <div className="flex flex-col">
                    <span className="text-xs text-slate-500 uppercase">Rate</span>
                    <span className="font-medium">{!isNaN(rate) ? rate.toFixed(2) : 'N/A'}%</span>
                </div>
                <div className="flex flex-col">
                    <span className="text-xs text-slate-500 uppercase">Start Date</span>
                    <span className="font-medium">{loan.start_date}</span>
                </div>
                <div className="flex flex-col">
                    <span className="text-xs text-slate-500 uppercase">End Date</span>
                    <span className="font-medium">{loan.end_date}</span>
                </div>
                <div className="flex flex-col col-span-2 sm:col-span-1">
                    <span className="text-xs text-slate-500 uppercase">Account Ref.</span>
                    <span className="font-medium truncate">{loan.account}</span>
                </div>
            </div>
        </motion.div>
    );
};


// Component to display the history list
const LoanHistory = ({ loans, isLoading }) => {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="w-full mt-12"
        >
            <h2 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-400 mb-6 border-b border-white/10 pb-2">
                Your Recent Loan Requests ({loans.length})
            </h2>

            {isLoading ? (
                <div className="text-center p-6 text-slate-400 flex justify-center items-center bg-white/5 rounded-xl">
                    <Loader2 className="w-5 h-5 animate-spin mr-2" /> Loading history...
                </div>
            ) : loans.length === 0 ? (
                <div className="text-center p-6 text-slate-400 bg-white/5 rounded-xl">
                    You have no previous loan requests.
                </div>
            ) : (
                <div className="space-y-4">
                    {loans.map(loan => (
                        // Ensure loan data is spread correctly for key
                        <LoanHistoryItem key={loan.id} loan={loan} />
                    ))}
                </div>
            )}
        </motion.div>
    );
};

// ======================================
// 📝 MAIN COMPONENT
// ======================================

export default function LoanRequestPage() {
    const { accessToken } = useAuth();
    const navigate = useNavigate();

    // State
    const [requestedLoans, setRequestedLoans] = useState([]);
    const [loadingData, setLoadingData] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [submitStatus, setSubmitStatus] = useState(null); // 'success' | 'error' | null

    const [formData, setFormData] = useState({
        loan_type: '',
        principal_amount: '',
        term_months: 6, // Default term
    });

    const [errors, setErrors] = useState({});

    // Calculate start and end dates based on term_months
    const { startDateString, endDateString } = useLoanDateCalculator(formData.term_months);

    // --- 1. Fetch Loan History on Mount ---
    useEffect(() => {
        const fetchData = async () => {
            setLoadingData(true);
            try {
                const response = await axios.get("http://127.0.0.1:8000/customer/loan-amount/", {
                    headers: {
                        Authorization: `Bearer ${accessToken}`,
                    },
                });

                // Backend returns real customer data
                setRequestedLoans(response.data);
                console.log(requestedLoans)

            } catch (err) {
                console.error(`❌ Error fetching data from :`, err);

                // If backend fails
                setRequestedLoans(null);
            } finally {
                setLoadingData(false);
            }

        };
        fetchData();
    }, []);

    // --- 2. Handle Input Changes ---
    const handleChange = (e) => {
        const { name, value } = e.target;

        let updatedData = { ...formData, [name]: value };

        // Auto-update interest rate if loan type changes
        if (name === 'loan_type') {
            const selectedType = LOAN_TYPES.find(t => t.label === value);
            // We use the full label as the value, and update rate display if needed, 
            // but the rate is not part of formData state anymore since it's derived.
        }

        setFormData(updatedData);

        // Clear error for this field
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: null }));
        }
    };

    // --- 3. Validation ---
    const validate = () => {
        const newErrors = {};

        if (!formData.loan_type) newErrors.loan_type = "Loan type is required.";

        const amount = parseFloat(formData.principal_amount);
        if (!formData.principal_amount || isNaN(amount) || amount <= 0) {
            newErrors.principal_amount = "Enter a valid amount greater than 0.";
        } else if (amount < 1000) {
            newErrors.principal_amount = "Minimum loan amount is 1,000.";
        }

        if (!formData.term_months || isNaN(parseInt(formData.term_months, 10))) {
            newErrors.term_months = "Loan term must be selected.";
        }

        // Check if dates are calculated (should always be true if term_months is set)
        if (!startDateString || !endDateString) {
            newErrors.term_months = "Could not calculate loan dates. Please select a valid term.";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    // --- 4. Submit Handler ---
    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitStatus(null);

        if (!validate()) return;

        setSubmitting(true);

        // Find the interest rate based on the selected loan type label
        const selectedLoan = LOAN_TYPES.find(t => t.label === formData.loan_type);
        const interestRateString = selectedLoan ? selectedLoan.rate.toFixed(2) : 'N/A';
        const principalAmountString = parseFloat(formData.principal_amount).toFixed(2);

        const payload = {
            loan_type: formData.loan_type, // e.g., "Home Loan"
            principal_amount: principalAmountString, // String with 2 decimal places
            interest_rate: interestRateString, // String with 2 decimal places
            start_date: startDateString, // Calculated 10 days out
            end_date: endDateString, // Calculated from start date + term
            account: "3116001700033066" // Mock account, as input was removed
        };

        try {
            const response = await axios.post(
                "http://127.0.0.1:8000/customer/loan-request/", payload,
                
                {
                    headers: {
                        Authorization: `Bearer ${accessToken}`,
                        "Content-Type": "application/json",
                    },
                }
            );
            toast.success(response.data.message,{ position: 'top-right' });

            setSubmitStatus('success');
            return response.data;

        } catch (error) {
            setSubmitStatus('error');
            console.error("❌ Loan Request Failed:", error.response?.data || error);
            throw error;
        } finally {
            setSubmitting(false);
        }

    };

    // Get the derived interest rate for display only
    const derivedRate = useMemo(() => {
        const selectedType = LOAN_TYPES.find(t => t.label === formData.loan_type);
        return selectedType ? selectedType.rate.toFixed(2) : '—';
    }, [formData.loan_type]);


    // Determine term display text
    const termInMonths = parseInt(formData.term_months, 10);
    const termDisplay = termInMonths >= 12 ? `${termInMonths / 12} Year${termInMonths > 12 ? 's' : ''} (${termInMonths} months)` : `${termInMonths} months`;

    return (
        <div className="min-h-screen bg-slate-900 font-inter text-white p-4 sm:p-8 flex flex-col items-center">

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-3xl"
            >
                {/* Header */}
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-400 mb-2">
                        Quick Loan Application
                    </h1>
                    <p className="text-slate-400">Your application will be processed immediately after submission.</p>
                </div>

                {/* Main Card (Form) */}
                <div className="bg-white/5 backdrop-blur-xl rounded-3xl p-6 sm:p-10 shadow-2xl border border-white/10 relative overflow-hidden">

                    {/* Background decoration */}
                    <div className="absolute -top-20 -right-20 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl pointer-events-none"></div>
                    <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none"></div>

                    {submitStatus === 'success' ? (
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className="text-center py-10"
                        >
                            <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6 text-green-400">
                                <CheckCircle className="w-10 h-10" />
                            </div>
                            <h2 className="text-2xl font-bold text-white mb-2">Application Submitted!</h2>
                            <p className="text-slate-400 mb-8">Your request is now in **PENDING** status and viewable in the history below.</p>
                            <button
                                onClick={() => setSubmitStatus(null)}
                                className="px-6 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-white transition-colors font-medium"
                            >
                                Start New Application
                            </button>
                        </motion.div>
                    ) : (
                        <form onSubmit={handleSubmit} className="space-y-6 relative z-10">

                            {/* Loan Type & Interest Rate Row */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <InputGroup label="Loan Type" icon={Banknote} error={errors.loan_type}>
                                    <StyledSelect
                                        name="loan_type"
                                        value={formData.loan_type}
                                        onChange={handleChange}
                                    >
                                        <option value="">Select Loan Type</option>
                                        {LOAN_TYPES.map(type => (
                                            <option key={type.id} value={type.label}>{type.label}</option>
                                        ))}
                                    </StyledSelect>
                                </InputGroup>

                                <InputGroup label="Interest Rate (p.a.)" icon={Percent}>
                                    <StyledInput
                                        type="text"
                                        value={`${derivedRate} %`}
                                        readOnly
                                        className="bg-slate-900/50 text-slate-400 cursor-not-allowed border-slate-800"
                                    />
                                </InputGroup>
                            </div>

                            {/* Amount Input */}
                            <InputGroup label="Principal Amount Requested" icon={Banknote} error={errors.principal_amount}>
                                <div className="relative">
                                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-semibold">$</span>
                                    <StyledInput
                                        type="number"
                                        name="principal_amount"
                                        value={formData.principal_amount}
                                        onChange={handleChange}
                                        placeholder="Ex: 50000.00"
                                        className="pl-8"
                                        min="0"
                                    />
                                </div>
                            </InputGroup>

                            {/* Term & Dates Row */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

                                <InputGroup label="Loan Term" icon={Clock} error={errors.term_months}>
                                    <StyledSelect
                                        name="term_months"
                                        value={formData.term_months}
                                        onChange={handleChange}
                                    >
                                        {TERM_OPTIONS.map(months => (
                                            <option key={months} value={months}>
                                                {months} months ({Math.floor(months / 12)} Yrs)
                                            </option>
                                        ))}
                                    </StyledSelect>
                                    <p className="text-xs text-slate-500 mt-1">{termDisplay}</p>
                                </InputGroup>

                                <InputGroup label="Start Date (10 days from now)" icon={Calendar}>
                                    <StyledInput
                                        type="text"
                                        value={startDateString || 'Calculating...'}
                                        readOnly
                                        className="bg-slate-900/50 text-slate-400 cursor-not-allowed border-slate-800"
                                    />
                                </InputGroup>

                                <InputGroup label="Estimated End Date" icon={Calendar}>
                                    <StyledInput
                                        type="text"
                                        value={endDateString || 'Select term to calculate'}
                                        readOnly
                                        className="bg-slate-900/50 text-slate-400 cursor-not-allowed border-slate-800"
                                    />
                                </InputGroup>
                            </div>

                            {/* Error Alert for Submission */}
                            {submitStatus === 'error' && (
                                <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm flex items-center gap-2">
                                    <XCircle className="w-5 h-5" />
                                    Submission failed. Please check inputs and ensure a loan type is selected.
                                </div>
                            )}

                            {/* Submit Button */}
                            <motion.button
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                type="submit"
                                disabled={submitting || loadingData || !startDateString || !endDateString}
                                className={`
                                    w-full py-4 rounded-xl font-bold text-lg text-white shadow-lg 
                                    bg-gradient-to-r from-blue-600 to-cyan-500 
                                    hover:shadow-blue-500/25 transition-all duration-300
                                    flex items-center justify-center gap-2
                                    ${(submitting || loadingData || !startDateString || !endDateString) ? 'opacity-70 cursor-not-allowed' : ''}
                                `}
                            >
                                {submitting ? (
                                    <>
                                        <Loader2 className="w-5 h-5 animate-spin" />
                                        Processing Request...
                                    </>
                                ) : (
                                    <>
                                        Confirm & Submit Application
                                        <ArrowRight className="w-5 h-5" />
                                    </>
                                )}
                            </motion.button>

                        </form>
                    )}
                </div>

                {/* Loan History Section */}
                <LoanHistory loans={requestedLoans} isLoading={loadingData} />

                {/* Footer Info */}
                <p className="text-center text-slate-500 text-xs mt-6">
                    Start Date is automatically set to 10 days from today to allow for processing time.
                </p>
            </motion.div>
        </div>
    );
};

