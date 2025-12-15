import React, { useState, useCallback, useMemo } from 'react';
import { Mail, Lock, User, Phone, Calendar, Globe, Building, DollarSign, CreditCard, MapPin, Loader2, CheckCircle, XCircle } from 'lucide-react';

// --- CONFIGURATION ---
const API_URL = 'http://127.0.0.1:8000/teller/create-account/';
const AUTH_TOKEN = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VyX2lkIjoxMjMsImV4cCI6MTcxNTkxMjMzNn0.S-H7hP_s9X5E_B0hQfW6L1Z4lX6g1Iq4'; // Placeholder Token
const ACCOUNT_TYPES = ['SAVINGS', 'CURRENT'];
const BRANCH_OPTIONS = [
  { id: 1, name: 'Main Branch - Downtown' },
  { id: 2, name: 'North End Branch - City Center' },
  { id: 3, name: 'South Bay Financial Hub' },
];

/**
 * Helper component for styled, floating-label input fields.
 */
const FloatingLabelInput = ({ id, label, type = 'text', value, onChange, icon: Icon, error, min, max }) => {
  const inputClasses = `
    w-full pt-6 pb-2 px-3 text-white text-base
    bg-slate-700/50 border-2 rounded-lg
    focus:outline-none focus:ring-2 transition duration-300
    ${error ? 'border-red-500 focus:ring-red-500' : 'border-transparent focus:border-blue-400 focus:ring-blue-400'}
    appearance-none
  `;
  const labelClasses = `
    absolute top-1 left-3 text-sm transition-all duration-300 pointer-events-none
    ${error ? 'text-red-300' : 'text-slate-300'}
    ${value ? 'top-1 text-xs' : 'top-4 text-base'}
  `;

  return (
    <div className="relative mb-6">
      <div className="flex items-center">
        {Icon && <Icon className="w-5 h-5 text-blue-300 absolute left-3 top-1/2 -translate-y-1/2 mt-2" />}
        <input
          id={id}
          type={type}
          value={value}
          onChange={onChange}
          className={inputClasses + (Icon ? ' pl-10' : '')}
          placeholder=" " // Important for floating label CSS trick
          min={min}
          max={max}
        />
        <label htmlFor={id} className={labelClasses + (Icon ? ' pl-10' : '')}>
          {label}
        </label>
      </div>
      {error && <p className="text-red-400 text-xs mt-1 absolute -bottom-5 left-0">{error}</p>}
    </div>
  );
};

/**
 * Main Account Creation Form Component.
 */
export default function AccountOpeningForm() {
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    password: '',
    phone_number: '',
    date_of_birth: '',
    national_id: '',
    account_number: '',
    account_type: ACCOUNT_TYPES[0],
    balance: 0,
    branch: BRANCH_OPTIONS[0].name,
    address: {
      street: '',
      city: '',
      state: '',
      postal_code: '',
      country: '',
    },
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [submissionStatus, setSubmissionStatus] = useState(null); // 'success', 'error', null

  const validate = useCallback(() => {
    let newErrors = {};
    let isValid = true;

    // Check required fields (omitting address for initial simplicity, though it's technically required)
    const requiredFields = [
      'full_name', 'email', 'password', 'phone_number', 'national_id',
      'account_number', 'balance', 'branch', 'date_of_birth'
    ];
    
    requiredFields.forEach(field => {
      if (!formData[field] && formData[field] !== 0) {
        newErrors[field] = 'This field is required.';
        isValid = false;
      }
    });

    // Email validation
    if (formData.email && !/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Invalid email format.';
      isValid = false;
    }

    // Password strength check
    if (formData.password && formData.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters long.';
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  }, [formData]);

  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    
    // Clear the error for the field being edited
    setErrors(prev => ({ ...prev, [name]: undefined }));

    if (name.includes('address.')) {
      const field = name.split('.')[1];
      setFormData(prev => ({
        ...prev,
        address: {
          ...prev.address,
          [field]: value,
        },
      }));
    } else if (name === 'balance') {
      // Ensure balance is a number
      const numValue = parseFloat(value);
      setFormData(prev => ({
        ...prev,
        [name]: isNaN(numValue) ? value : numValue,
      }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  }, []);

  const branchId = useMemo(() => {
    const selectedBranch = BRANCH_OPTIONS.find(b => b.name === formData.branch);
    // Default to ID 2 as per the requirement if not found
    return selectedBranch ? selectedBranch.id : 2; 
  }, [formData.branch]);


  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmissionStatus(null);
    setErrors({});
    
    if (!validate()) {
      return;
    }

    setLoading(true);

    // 1. Construct the final JSON payload
    const payload = {
      email: formData.email,
      account_number: formData.account_number,
      account_type: formData.account_type,
      balance: formData.balance,
      branch: branchId, 
      user: {
        email: formData.email,
        password: formData.password,
        phone_number: formData.phone_number,
        date_of_birth: formData.date_of_birth,
        national_id: formData.national_id,
        full_name: formData.full_name,
      },
      address: formData.address,
    };

    console.log("Submitting payload:", payload);

    // 2. API Call with Exponential Backoff
    const maxRetries = 3;
    let success = false;
    let finalError = 'An unknown error occurred.';

    for (let i = 0; i < maxRetries; i++) {
      try {
        const response = await fetch(API_URL, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${AUTH_TOKEN}`,
          },
          body: JSON.stringify(payload),
        });

        if (response.ok) {
          console.log('Account creation successful.');
          setSubmissionStatus('success');
          // Optionally reset form data here:
          // setFormData({...initialState}); 
          success = true;
          break;
        } else {
          const errorData = await response.json();
          finalError = `Submission failed: ${response.status} - ${errorData.detail || 'Server error'}`;
          console.error(finalError);
        }
      } catch (err) {
        finalError = `Network error or invalid request: ${err.message}`;
        console.error(finalError);
      }

      // If not successful, wait before retrying (exponential backoff)
      if (!success && i < maxRetries - 1) {
        const delay = Math.pow(2, i) * 1000;
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }

    setLoading(false);
    if (!success) {
      setSubmissionStatus('error');
      // For a real app, you might set a specific error message here
      console.error("Final submission failure:", finalError);
    }
  };


  // Base styles for the outer container and card
  const containerStyle = "min-h-screen p-4 sm:p-8 flex justify-center items-start bg-slate-900 font-inter transition-colors duration-500";
  const cardStyle = `
    w-full max-w-4xl bg-slate-800/80 backdrop-blur-md rounded-2xl p-6 sm:p-10
    shadow-[0_20px_50px_rgba(8,_112,_184,_0.7)] border border-slate-700/50
    transition-all duration-500 my-8
  `;

  // Status message UI
  const StatusMessage = ({ status }) => (
    <div className={`
      p-5 rounded-xl flex items-center space-x-3 transition-opacity duration-500
      ${status === 'success' ? 'bg-green-600/20 border border-green-500 text-green-300' : 'bg-red-600/20 border border-red-500 text-red-300'}
    `}>
      {status === 'success' ? <CheckCircle className="w-6 h-6" /> : <XCircle className="w-6 h-6" />}
      <p className="font-semibold">
        {status === 'success' 
          ? 'Account successfully created! Please check your email for confirmation details.'
          : 'Failed to create account. Please check the form data and try again.'}
      </p>
    </div>
  );

  return (
    <div className={containerStyle}>
      <div className={cardStyle}>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white mb-2 text-center">
          Open New Account
        </h1>
        <p className="text-center text-blue-300 mb-8 sm:mb-12 text-lg">
          Securely create a new banking profile.
        </p>

        {submissionStatus && <div className="mb-6"><StatusMessage status={submissionStatus} /></div>}

        <form onSubmit={handleSubmit} className="space-y-8">

          {/* --- USER DETAILS SECTION --- */}
          <section>
            <h2 className="text-2xl font-bold text-blue-400 mb-6 border-b border-blue-400/50 pb-2 flex items-center space-x-2">
              <User className="w-6 h-6" /> <span>User Details</span>
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
              <FloatingLabelInput
                id="full_name"
                label="Full Name"
                value={formData.full_name}
                onChange={handleChange}
                name="full_name"
                icon={User}
                error={errors.full_name}
              />
              <FloatingLabelInput
                id="email"
                label="Email Address"
                value={formData.email}
                onChange={handleChange}
                name="email"
                type="email"
                icon={Mail}
                error={errors.email}
              />
              <FloatingLabelInput
                id="password"
                label="Password (min 8 characters)"
                value={formData.password}
                onChange={handleChange}
                name="password"
                type="password"
                icon={Lock}
                error={errors.password}
              />
              <FloatingLabelInput
                id="phone_number"
                label="Phone Number"
                value={formData.phone_number}
                onChange={handleChange}
                name="phone_number"
                type="tel"
                icon={Phone}
                error={errors.phone_number}
              />
              <FloatingLabelInput
                id="date_of_birth"
                label="Date of Birth"
                value={formData.date_of_birth}
                onChange={handleChange}
                name="date_of_birth"
                type="date"
                icon={Calendar}
                error={errors.date_of_birth}
                // Styling date input to match the dark theme
                className="[&::-webkit-calendar-picker-indicator]:invert" 
              />
              <FloatingLabelInput
                id="national_id"
                label="National ID / SSN"
                value={formData.national_id}
                onChange={handleChange}
                name="national_id"
                icon={CreditCard}
                error={errors.national_id}
              />
            </div>
          </section>

          {/* --- ACCOUNT DETAILS SECTION --- */}
          <section>
            <h2 className="text-2xl font-bold text-blue-400 mb-6 border-b border-blue-400/50 pb-2 flex items-center space-x-2">
              <CreditCard className="w-6 h-6" /> <span>Account & Address Details</span>
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
              {/* Account Number */}
              <FloatingLabelInput
                id="account_number"
                label="Proposed Account Number"
                value={formData.account_number}
                onChange={handleChange}
                name="account_number"
                icon={CreditCard}
                error={errors.account_number}
              />

              {/* Account Type Dropdown */}
              <div className="relative mb-6">
                <div className="flex items-center">
                  <Building className="w-5 h-5 text-blue-300 absolute left-3 top-1/2 -translate-y-1/2 mt-2" />
                  <select
                    id="account_type"
                    name="account_type"
                    value={formData.account_type}
                    onChange={handleChange}
                    className={`
                      w-full pt-6 pb-2 px-3 text-white text-base
                      bg-slate-700/50 border-2 rounded-lg pl-10 pr-8
                      focus:outline-none focus:ring-2 transition duration-300
                      ${errors.account_type ? 'border-red-500 focus:ring-red-500' : 'border-transparent focus:border-blue-400 focus:ring-blue-400'}
                      appearance-none
                    `}
                  >
                    {ACCOUNT_TYPES.map(type => (
                      <option key={type} value={type} className="bg-slate-800">{type}</option>
                    ))}
                  </select>
                  <label htmlFor="account_type" className={`absolute top-1 left-3 text-xs transition-all duration-300 pointer-events-none text-slate-300 pl-10`}>
                    Account Type
                  </label>
                </div>
              </div>

              {/* Balance */}
              <FloatingLabelInput
                id="balance"
                label="Initial Deposit Balance"
                value={formData.balance}
                onChange={handleChange}
                name="balance"
                type="number"
                icon={DollarSign}
                error={errors.balance}
                min="0"
              />

              {/* Branch Dropdown */}
              <div className="relative mb-6">
                <div className="flex items-center">
                  <Building className="w-5 h-5 text-blue-300 absolute left-3 top-1/2 -translate-y-1/2 mt-2" />
                  <select
                    id="branch"
                    name="branch"
                    value={formData.branch}
                    onChange={handleChange}
                    className={`
                      w-full pt-6 pb-2 px-3 text-white text-base
                      bg-slate-700/50 border-2 rounded-lg pl-10 pr-8
                      focus:outline-none focus:ring-2 transition duration-300
                      ${errors.branch ? 'border-red-500 focus:ring-red-500' : 'border-transparent focus:border-blue-400 focus:ring-blue-400'}
                      appearance-none
                    `}
                  >
                    {BRANCH_OPTIONS.map(branch => (
                      <option key={branch.id} value={branch.name} className="bg-slate-800">{branch.name}</option>
                    ))}
                  </select>
                  <label htmlFor="branch" className={`absolute top-1 left-3 text-xs transition-all duration-300 pointer-events-none text-slate-300 pl-10`}>
                    Branch
                  </label>
                </div>
              </div>

            </div>

            {/* Address Details - Using full width for street and splitting the rest */}
            <h3 className="text-xl font-semibold text-white mt-8 mb-4 border-b border-slate-700/50 pb-2 flex items-center space-x-2">
              <MapPin className="w-5 h-5 text-blue-300" /> <span>Address</span>
            </h3>
            
            <FloatingLabelInput
              id="street"
              label="Street Address"
              value={formData.address.street}
              onChange={handleChange}
              name="address.street"
              icon={MapPin}
              error={errors['address.street']}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-6">
              <FloatingLabelInput
                id="city"
                label="City"
                value={formData.address.city}
                onChange={handleChange}
                name="address.city"
                error={errors['address.city']}
              />
              <FloatingLabelInput
                id="state"
                label="State / Province"
                value={formData.address.state}
                onChange={handleChange}
                name="address.state"
                error={errors['address.state']}
              />
              <FloatingLabelInput
                id="postal_code"
                label="Postal Code"
                value={formData.address.postal_code}
                onChange={handleChange}
                name="address.postal_code"
                error={errors['address.postal_code']}
              />
              <FloatingLabelInput
                id="country"
                label="Country"
                value={formData.address.country}
                onChange={handleChange}
                name="address.country"
                icon={Globe}
                error={errors['address.country']}
              />
            </div>

          </section>

          {/* --- SUBMIT BUTTON --- */}
          <div className="pt-6">
            <button
              type="submit"
              disabled={loading}
              className={`
                w-full py-3 rounded-xl font-bold text-lg flex items-center justify-center space-x-3
                bg-blue-600 text-white shadow-lg shadow-blue-500/50
                hover:bg-blue-500 transition-all duration-300 transform
                ${loading ? 'cursor-not-allowed opacity-70' : 'hover:scale-[1.01] active:scale-[0.99]'}
              `}
            >
              {loading && <Loader2 className="w-5 h-5 animate-spin" />}
              <span>{loading ? 'Processing...' : 'Create Account'}</span>
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};

