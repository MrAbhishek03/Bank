import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { ArrowLeftRight, DollarSign, Loader2, CheckCircle, XCircle, Banknote } from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../store/auth';
// --- MOCK AUTH HOOK (to fulfill requirement: import { useAuth } from "./store/auth";) ---
// In a real application, this would be defined in a separate file and manage user authentication state.

// -----------------------------------------------------------------------------------

// --- CONFIGURATION ---
const GET_ACCOUNTS_API = 'http://127.0.0.1:8000/teller/account-details/';
const TRANSFER_API = 'http://127.0.0.1:8000/teller/transfer-amount/';

// ---------------------

/**
 * Helper component for styled, floating-label input fields.
 */
const FloatingLabelInput = ({
    id,
    label,
    type = "text",
    value,
    onChange,
    icon: Icon,
    error,
    min,
    max,
    disabled,
    ...rest  // <-- THIS WAS MISSING!
}) => {
    const inputClasses = `
    w-full pt-6 pb-2 px-3 text-white text-base
    bg-slate-700/50 border-2 rounded-lg
    focus:outline-none focus:ring-2 transition duration-300
    ${error ? "border-red-500 focus:ring-red-500" : "border-transparent focus:border-blue-400 focus:ring-blue-400"}
    ${disabled ? "opacity-50 cursor-not-allowed" : ""}
    appearance-none
  `;

    const labelClasses = `
    absolute top-1 left-3 text-sm transition-all duration-300 pointer-events-none
    ${error ? "text-red-300" : "text-slate-300"}
    ${value || type === "date" ? "top-1 text-xs" : "top-4 text-base"}
  `;

    return (
        <div className="relative mb-6">
            <div className="flex items-center">
                {Icon && (
                    <Icon className="w-5 h-5 text-blue-300 absolute left-3 top-1/2 -translate-y-1/2 mt-2" />
                )}

                {/* IMPORTANT — FORWARD ALL PROPS */}
                <input
                    id={id}
                    type={type}
                    value={value}
                    onChange={onChange}
                    min={min}
                    max={max}
                    disabled={disabled}
                    {...rest}  // <-- FIX HERE!
                    className={inputClasses + (Icon ? " pl-10" : "")}
                    placeholder=" "
                />

                <label htmlFor={id} className={labelClasses + (Icon ? " pl-10" : "")}>
                    {label}
                </label>
            </div>

            {error && (
                <p className="text-red-400 text-xs mt-1 absolute -bottom-5 left-0">
                    {error}
                </p>
            )}
        </div>
    );
};

/**
 * Helper component for styled Dropdown Select fields.
 */
const DropdownSelect = ({ id, label, value, onChange, options, icon: Icon, error, disabled, loading, placeholder }) => {
    const selectClasses = `
        w-full pt-6 pb-2 px-3 text-white text-base
        bg-slate-700/50 border-2 rounded-lg pr-8
        focus:outline-none focus:ring-2 transition duration-300
        ${error ? 'border-red-500 focus:ring-red-500' : 'border-transparent focus:border-blue-400 focus:ring-blue-400'}
        ${Icon ? ' pl-10' : ''}
        ${!value ? 'text-slate-400' : 'text-white'}
        ${disabled || loading ? 'opacity-50 cursor-not-allowed' : ''}
        appearance-none
    `;
    const labelClasses = `
        absolute top-1 left-3 text-xs transition-all duration-300 pointer-events-none text-slate-300
        ${Icon ? ' pl-10' : ''}
    `;

    return (
        <div className="relative mb-6">
            <div className="flex items-center">
                {Icon && <Icon className="w-5 h-5 text-blue-300 absolute left-3 top-1/2 -translate-y-1/2 mt-2" />}
                <select
                    id={id}
                    name={id}
                    value={value || ''}
                    onChange={onChange}
                    className={selectClasses}
                    disabled={disabled || loading}
                >
                    <option value="" disabled className="bg-slate-800 text-slate-400">{placeholder}</option>
                    {options.map(option => (
                        <option
                            key={option.account_number}
                            value={option.account_number}
                            className="bg-slate-800 text-white"
                        >
                            {`${option.account_number} (${option.user_name})`}
                        </option>
                    ))}
                </select>
                <label htmlFor={id} className={labelClasses}>
                    {label}
                </label>
                {(loading || options.length === 0) && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 mt-2">
                        {loading ? <Loader2 className="w-5 h-5 animate-spin text-blue-300" /> : <XCircle className="w-5 h-5 text-red-400" />}
                    </div>
                )}
            </div>
            {error && <p className="text-red-400 text-xs mt-1 absolute -bottom-5 left-0">{error}</p>}
        </div>
    );
};


/**
 * Main Balance Transfer Component.
 */
export default function FundTransfer() {
    const { accessToken } = useAuth();

    const [accounts, setAccounts] = useState([]);
    const [formData, setFormData] = useState({
        sender_account: "",
        receiver_account: "",
        // store as string while typing to avoid blocking input
        amount: "",
    });

    const [errors, setErrors] = useState({});
    const [transferLoading, setTransferLoading] = useState(false);
    const [fetchLoading, setFetchLoading] = useState(true);
    const [submissionStatus, setSubmissionStatus] = useState(null); // 'success' | 'error' | null
    const [fetchError, setFetchError] = useState(null);

    // Utility: axios instance with auth header
    const axiosInstance = axios.create({
        headers: { Authorization: `Bearer ${accessToken}` },
    });

    // --- 1. Account Fetching (useEffect) with retries & exponential backoff ---
    useEffect(() => {
        let mounted = true;

        const fetchAccounts = async () => {
            setFetchLoading(true);
            setFetchError(null);

            const maxRetries = 3;
            let attempt = 0;
            while (attempt < maxRetries) {
                try {
                    const res = await axiosInstance.get(GET_ACCOUNTS_API);
                    // If API wraps accounts in an object, adjust accordingly.
                    // Try common shapes:
                    const data = res.data;
                    const accountsList = Array.isArray(data)
                        ? data
                        : data.accounts || data.results || [];
                    if (mounted) setAccounts(accountsList);
                    setFetchLoading(false);
                    return;
                } catch (err) {
                    attempt += 1;
                    const retryAfter = Math.pow(2, attempt - 1) * 1000; // 1s, 2s, 4s
                    console.error(`Fetch accounts attempt ${attempt} failed:`, err.message);
                    if (attempt >= maxRetries) {
                        setFetchError(err.message || "Failed to fetch accounts.");
                        setFetchLoading(false);
                        return;
                    }
                    // wait before retry
                    // eslint-disable-next-line no-await-in-loop
                    await new Promise((r) => setTimeout(r, retryAfter));
                }
            }
        };

        fetchAccounts();

        return () => { mounted = false; };
    }, [accessToken]); // re-run if token changes

    // --- 2. Validation Logic ---
    const validate = useCallback(() => {
        const newErrors = {};
        let isValid = true;
        const { sender_account, receiver_account, amount } = formData;

        // required
        if (!sender_account) {
            newErrors.sender_account = "Please select the sending account.";
            isValid = false;
        }
        if (!receiver_account) {
            newErrors.receiver_account = "Please select the receiving account.";
            isValid = false;
        }
        if (amount === "" || amount === null) {
            newErrors.amount = "Transfer amount is required.";
            isValid = false;
        }

        // different accounts
        if (sender_account && receiver_account && sender_account === receiver_account) {
            newErrors.receiver_account = "Sender and Receiver accounts must be different.";
            isValid = false;
        }

        // numeric checks
        const numAmount = Number(amount);
        if (Number.isNaN(numAmount)) {
            newErrors.amount = "Amount must be a number.";
            isValid = false;
        } else {
            if (numAmount <= 0) {
                newErrors.amount = "Amount must be greater than zero.";
                isValid = false;
            } else if (numAmount < 1000) {
                newErrors.amount = "Minimum transfer amount is $1,000.";
                isValid = false;
            }
        }

        // check sender balance (if available)
        if (sender_account && !Number.isNaN(numAmount)) {
            const sender = accounts.find((a) => a.account_number === sender_account);
            if (sender) {
                // convert sender.balance to number safely (string might come from API)
                const senderBalance = Number(sender.balance ?? sender.available_balance ?? 0);
                if (!Number.isNaN(senderBalance) && numAmount > senderBalance) {
                    newErrors.amount = `Insufficient balance. Available: $${senderBalance.toFixed(2)}`;
                    isValid = false;
                }
            }
        }

        setErrors(newErrors);
        return isValid;
    }, [formData, accounts]);

    // --- 3. Change Handler ---
    const handleChange = useCallback((e) => {
        const { name, value } = e.target;

        // clear existing error for the field
        setErrors((prev) => ({ ...prev, [name]: undefined }));

        // For amount, allow empty string, digits and decimal point.
        if (name === "amount") {
            // allow '', or digits and at most one dot. Prevent non-numeric characters.
            if (value === "" || /^[0-9]*\.?[0-9]*$/.test(value)) {
                setFormData((prev) => ({ ...prev, [name]: value }));
            } else {
                // ignore invalid character (prevents blocking other fields)
            }
        } else {
            setFormData((prev) => ({ ...prev, [name]: value }));
        }
    }, []);

    // helper: refetch accounts after success
    const refetchAccounts = async () => {
        try {
            const res = await axiosInstance.get(GET_ACCOUNTS_API);
            const data = res.data;
            const accountsList = Array.isArray(data) ? data : data.accounts || data.results || [];
            setAccounts(accountsList);
        } catch (err) {
            console.warn("Refetch accounts failed:", err.message);
        }
    };

    // --- 4. Submission Logic (axios with retries) ---
    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmissionStatus(null);
        setErrors({});
        setFetchError(null);

        if (!validate()) return;

        setTransferLoading(true);

        const payload = {
            sender_account: formData.sender_account,
            receiver_account: formData.receiver_account,
            amount: Number(formData.amount),
        };

        // retry loop
        const maxRetries = 3;
        let attempt = 0;
        let success = false;
        let lastError = null;

        while (attempt < maxRetries && !success) {
            try {
                const res = await axiosInstance.post(TRANSFER_API, payload, {
                    headers: { "Content-Type": "application/json" },
                });

                // assume 2xx success
                if (res.status >= 200 && res.status < 300) {
                    success = true;
                    setSubmissionStatus("success");
                    // clear form (keep accounts intact and refetch balances)
                    setFormData({ sender_account: "", receiver_account: "", amount: "" });
                    await refetchAccounts();
                    break;
                } else {
                    lastError = `Server responded with status ${res.status}`;
                    console.error(lastError, res.data);
                }
            } catch (err) {
                lastError = err?.response?.data?.detail || err.message || "Network or server error";
                console.error(`Transfer attempt ${attempt + 1} failed:`, lastError);
            }

            attempt += 1;
            if (!success && attempt < maxRetries) {
                // exponential backoff
                // eslint-disable-next-line no-await-in-loop
                await new Promise((r) => setTimeout(r, Math.pow(2, attempt - 1) * 1000));
            }
        }

        setTransferLoading(false);
        if (!success) {
            setSubmissionStatus("error");
            setErrors((prev) => ({ ...prev, _global: lastError || "Transfer failed." }));
        }
    };

    // --- UI helpers ---
    const containerStyle =
        "min-h-screen p-4 sm:p-8 flex justify-center items-start bg-slate-900 font-inter transition-colors duration-500";
    const cardStyle = `
    w-full max-w-xl bg-slate-800/80 backdrop-blur-md rounded-2xl p-6 sm:p-10
    shadow-[0_20px_50px_rgba(8,_112,_184,_0.7)] border border-slate-700/50
    transition-all duration-500 my-8
  `;

    // Status message UI
    const StatusMessage = ({ status }) => (
        <div
            className={`
      p-5 rounded-xl flex items-center space-x-3 transition-opacity duration-500
      ${status === "success"
                    ? "bg-green-600/20 border border-green-500 text-green-300"
                    : "bg-red-600/20 border border-red-500 text-red-300"}
    `}
        >
            {status === "success" ? <CheckCircle className="w-6 h-6" /> : <XCircle className="w-6 h-6" />}
            <p className="font-semibold">
                {status === "success"
                    ? "Transfer successful! The funds have been moved immediately."
                    : "Transfer failed. Check the amount, account numbers, and try again."}
            </p>
        </div>
    );

    return (
        <div className={containerStyle}>
            <div className={cardStyle}>
                <h1 className="text-3xl sm:text-4xl font-extrabold text-white mb-2 text-center">
                    Fund Transfer
                </h1>
                <p className="text-center text-blue-300 mb-8 sm:mb-12 text-lg">
                    Move money securely between bank accounts.
                </p>

                {/* Display initial fetch status or submission status */}
                {fetchLoading && (
                    <div className="mb-6 p-5 rounded-xl flex items-center justify-center space-x-3 bg-blue-600/20 border border-blue-500 text-blue-300">
                        <Loader2 className="w-5 h-5 animate-spin" />
                        <p>Loading available accounts...</p>
                    </div>
                )}

                {submissionStatus && !fetchLoading && <div className="mb-6"><StatusMessage status={submissionStatus} /></div>}

                <form onSubmit={handleSubmit} className="space-y-8">

                    <section>
                        <h2 className="text-2xl font-bold text-blue-400 mb-6 border-b border-blue-400/50 pb-2 flex items-center space-x-2">
                            <ArrowLeftRight className="w-6 h-6" /> <span>Transaction Details</span>
                        </h2>

                        {/* Sender Account Dropdown */}
                        <DropdownSelect
                            id="sender_account"
                            label="From Account (Sender)"
                            value={formData.sender_account}
                            onChange={handleChange}
                            options={accounts}
                            icon={Banknote}
                            error={errors.sender_account}
                            disabled={transferLoading}
                            loading={fetchLoading}
                            placeholder={fetchLoading ? "Fetching accounts..." : "Select sender account"}
                        />

                        {/* Receiver Account Dropdown */}
                        <DropdownSelect
                            id="receiver_account"
                            label="To Account (Receiver)"
                            value={formData.receiver_account}
                            onChange={handleChange}
                            options={accounts}
                            icon={Banknote}
                            error={errors.receiver_account}
                            disabled={transferLoading}
                            loading={fetchLoading}
                            placeholder={fetchLoading ? "Fetching accounts..." : "Select receiver account"}
                        />

                        {/* Amount Input */}
                        <FloatingLabelInput
                            id="amount"
                            label="Amount ($1,000 Minimum)"
                            value={formData.amount}
                            onChange={handleChange}
                            name="amount"
                            type="number"
                            icon={DollarSign}
                            error={errors.amount}
                            min="1000"
                            disabled={transferLoading}
                        />

                    </section>

                    {/* --- SUBMIT BUTTON --- */}
                    <div className="pt-6">
                        <button
                            type="submit"
                            disabled={transferLoading || fetchLoading || accounts.length === 0}
                            className={`
                w-full py-3 rounded-xl font-bold text-lg flex items-center justify-center space-x-3
                bg-gradient-to-r from-blue-600 to-blue-700 text-white 
                shadow-lg shadow-blue-500/50
                hover:from-blue-500 hover:to-blue-600 transition-all duration-300 transform
                ${(transferLoading || fetchLoading || accounts.length === 0)
                                    ? 'cursor-not-allowed opacity-70'
                                    : 'hover:scale-[1.01] active:scale-[0.99]'}
              `}
                        >
                            {transferLoading && <Loader2 className="w-5 h-5 animate-spin" />}
                            <span>
                                {fetchLoading ? 'Loading Accounts...' : transferLoading ? 'Transferring Funds...' : 'Execute Transfer'}
                            </span>
                        </button>
                    </div>

                </form>
            </div>
        </div>
    );
};

