import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useAuth } from '../store/auth';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';







// --- END MOCK DEPENDENCIES ---

// Helper function to get status badge styling
const getStatusBadge = (status) => {
  const baseStyle = "px-3 py-1 text-xs font-semibold rounded-full";
  switch (status) {
    case 'PENDING':
      return `${baseStyle} bg-yellow-400/30 text-yellow-300 ring-1 ring-yellow-400`;
    case 'APPROVED':
    case 'ONGOING':
      return `${baseStyle} bg-green-500/30 text-green-300 ring-1 ring-green-500`;
    case 'REJECTED':
    case 'DEFAULTED':
      return `${baseStyle} bg-red-500/30 text-red-300 ring-1 ring-red-500`;
    case 'PAID':
      return `${baseStyle} bg-blue-500/30 text-blue-300 ring-1 ring-blue-500`;
    default:
      return `${baseStyle} bg-gray-500/30 text-gray-300 ring-1 ring-gray-500`;
  }
};

// Component for the Edit Loan Modal
const EditLoanModal = ({ isOpen, onClose, loan, onSave, managerName }) => {
  const [formData, setFormData] = useState({
    loan_id: '',
    interest_rate: '',
    approved_by: '',
    approval_date: '',
    approval_status: '',
  });

  useEffect(() => {
    if (loan) {
      setFormData({
        loan_id : loan.loan_id,
        interest_rate: loan.interest_rate,
        approved_by: loan.approved_by || managerName,
        // Format date for input type="date" (YYYY-MM-DD)
        approval_date: loan.approval_date ? new Date(loan.approval_date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
       approval_status: loan.status,
      });
    }
  }, [loan, managerName]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(loan.loan_id, {
      ...formData,
      // Ensure date is null if cleared, otherwise use the selected value
      approval_date: formData.approval_date || null
    });
    onClose();
  };

  if (!isOpen || !loan) return null;

  const STATUS_OPTIONS = ['PENDING', 'APPROVED', 'REJECTED', 'ONGOING', 'PAID', 'DEFAULTED'];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/70 backdrop-blur-sm transition-opacity duration-300" 
         style={{ opacity: isOpen ? 1 : 0 }} 
         onClick={onClose}>
      <div 
        className="bg-gray-800 p-8 rounded-3xl shadow-2xl w-full max-w-lg transition-transform duration-500 ease-out transform"
        style={{ transform: isOpen ? 'scale(1)' : 'scale(0.95)' }}
        onClick={e => e.stopPropagation()} // Prevent closing when clicking inside
      >
        <h2 className="text-3xl font-bold mb-6 text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-cyan-500">
          Edit Loan #{loan.loan_id}
        </h2>
        
        <p className="text-gray-300 mb-4">
          <span className="font-semibold">{loan.loan_type}</span> for <span className="font-semibold">{loan.user_name}</span>
        </p>

        <form onSubmit={handleSubmit}>
          
          {/* Interest Rate */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-400 mb-1" htmlFor="interest_rate">Interest Rate (%)</label>
            <input 
              type="number" 
              id="interest_rate" 
              name="interest_rate" 
              value={formData.interest_rate} 
              onChange={handleChange} 
              step="0.01"
              required
              className="w-full p-3 bg-gray-700/50 border border-gray-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500 outline-none transition duration-200"
            />
          </div>

          {/* Status Dropdown */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-400 mb-1" htmlFor="status">Status</label>
            <select 
              id="approval_status" 
              name="approval_status" 
              value={formData.approval_status} 
              onChange={handleChange} 
              required
              className="w-full p-3 bg-gray-700/50 border border-gray-600 rounded-lg text-white appearance-none focus:ring-2 focus:ring-blue-500 outline-none transition duration-200"
            >
              {STATUS_OPTIONS.map(status => (
                <option key={status} value={status} className="bg-gray-800 text-white">
                  {status}
                </option>
              ))}
            </select>
          </div>

          {/* Approved By */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-400 mb-1" htmlFor="approved_by">Approved By</label>
            <input 
              type="text" 
              id="approved_by" 
              name="approved_by" 
              value={formData.approved_by} 
              onChange={handleChange} 
              className="w-full p-3 bg-gray-700/50 border border-gray-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500 outline-none transition duration-200"
            />
          </div>

          {/* Approval Date */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-400 mb-1" htmlFor="approval_date">Approval Date</label>
            <input 
              type="date" 
              id="approval_date" 
              name="approval_date" 
              value={formData.approval_date} 
              onChange={handleChange} 
              className="w-full p-3 bg-gray-700/50 border border-gray-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500 outline-none transition duration-200"
            />
          </div>

          {/* Buttons */}
          <div className="flex justify-end space-x-4">
            <button 
              type="button" 
              onClick={onClose} 
              className="px-6 py-2 border border-gray-600 rounded-xl text-gray-300 hover:bg-gray-700 transition duration-300"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className="px-6 py-2 bg-blue-600 text-white font-semibold rounded-xl shadow-lg hover:bg-blue-700 transition duration-300"
            >
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Component for Mobile/Card View
const LoanCard = ({ loan, onEdit }) => (
  <div className="bg-gray-800/50 p-6 rounded-2xl shadow-xl border border-white/20 backdrop-blur-md transition duration-300 ease-in-out hover:scale-[1.02] hover:shadow-2xl space-y-3">
    <div className="flex justify-between items-center">
      <span className="text-xl font-bold text-white">#{loan.loan_id} - {loan.loan_type}</span>
      <span className={getStatusBadge(loan.status)}>{loan.status}</span>
    </div>
    
    <div className="text-sm text-gray-400 border-t border-gray-700 pt-3 space-y-1">
        <p><span className="font-semibold text-gray-300">User:</span> {loan.user_name} ({loan.user_email})</p>
        <p><span className="font-semibold text-gray-300">Principal:</span> ${Number(loan.principal_amount).toLocaleString()}</p>
        <p><span className="font-semibold text-gray-300">Rate:</span> {loan.interest_rate}%</p>
        <p><span className="font-semibold text-gray-300">Term:</span> {loan.start_date} to {loan.end_date}</p>
        <p><span className="font-semibold text-gray-300">Approved By:</span> {loan.approved_by || 'N/A'}</p>
    </div>

    <div className="pt-3">
        <button 
            onClick={() => onEdit(loan)}
            className="w-full px-4 py-2 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition duration-300 text-sm"
        >
            Edit Loan
        </button>
    </div>
  </div>
);


// Main Component
export default function ManagerAllLoan() {
    const {accessToken,userData} = useAuth();
    const navigate = useNavigate();
  const managerName  = userData.name;
  const [allLoans, setAllLoans] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  
  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedLoan, setSelectedLoan] = useState(null);

  const fetchLoans = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      // In a real scenario, use: await axios.get(...)
      const response = await axios.get("http://127.0.0.1:8000/manager/all-loans", {
        headers: { Authorization: `Bearer ${accessToken}` }
      });
      setAllLoans(response.data.data);
    } catch (err) {
      console.error("Failed to fetch loans:", err);
      setError("Could not load loan data. Check API/Token.");
    } finally {
      setIsLoading(false);
    }
  }, [accessToken]);

  const updateLoan = async (loanId, updatedFields) => {
    try {
      // In a real scenario, use: await axios.patch(...)
      await axios.post(`http://127.0.0.1:8000/manager/approve-loan/`, updatedFields, {
        headers: { Authorization: `Bearer ${accessToken}` }
      });
      toast.success(`Loan ${loanId} updated successfully.`,{position:"top-right"});
       // Refresh the page to reflect changes
      // Update local state with the new data
      setAllLoans(prevLoans => prevLoans.map(loan => 
        loan.loan_id === loanId ? { ...loan, ...updatedFields } : loan
      ));
      navigate(0);
      
    } catch (err) {
      console.error("Failed to update loan:", err);
      // Display a notification message instead of simple console log in a real app
    }
  };

  useEffect(() => {
    fetchLoans();
  }, [fetchLoans]);

  // Derived state: Summary counts
  const summary = allLoans.reduce((acc, loan) => {
    acc.TotalLoans++;
    if (loan.status === 'PENDING') acc.PendingLoans++;
    if (loan.status === 'APPROVED') acc.ApprovedLoans++;
    if (loan.status === 'REJECTED') acc.RejectedLoans++;
    if (loan.status === 'ONGOING') acc.OngoingLoans++;
    if (loan.status === 'PAID') acc.PaidLoans++;
    if (loan.status === 'DEFAULTED') acc.DefaultedLoans++;
    return acc;
  }, {
    TotalLoans: 0, PendingLoans: 0, ApprovedLoans: 0, RejectedLoans: 0, OngoingLoans: 0, PaidLoans: 0, DefaultedLoans: 0
  });

  // Derived state: Filtered and searched loans
  const filteredLoans = allLoans.filter(loan => {
    const statusMatch = filterStatus === 'ALL' || loan.status === filterStatus;
    
    const searchLower = searchTerm.toLowerCase();
    const searchMatch = loan.user_name.toLowerCase().includes(searchLower) || 
                        loan.user_email.toLowerCase().includes(searchLower) ||
                        loan.loan_type.toLowerCase().includes(searchLower);

    return statusMatch && searchMatch;
  });
  
  // Handlers for modal
  const handleEditClick = (loan) => {
    setSelectedLoan(loan);
    setIsModalOpen(true);
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setSelectedLoan(null);
  };

  const STATUS_OPTIONS = ['ALL', 'PENDING', 'APPROVED', 'REJECTED', 'ONGOING', 'PAID', 'DEFAULTED'];

  return (
    <div className="min-h-screen bg-gray-900 text-white p-4 sm:p-8 font-sans">
      <header className="mb-10 pt-4">
        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-teal-400 to-cyan-500">
          All Loans Management
        </h1>
        <p className="text-xl text-gray-400 mt-2">
          Overview and detailed management of all bank loans.
        </p>
      </header>

      {/* Summary Cards Section */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-4 mb-8">
        {Object.entries(summary).map(([key, value]) => (
          <div key={key} className="p-4 bg-gray-800/50 rounded-xl shadow-lg border border-white/10 backdrop-blur-md transition duration-300 hover:shadow-xl hover:scale-[1.02]">
            <p className="text-sm font-medium text-gray-400">{key.replace(/([A-Z])/g, ' $1').trim()}</p>
            <p className="text-2xl font-bold mt-1 text-white">{value}</p>
          </div>
        ))}
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row gap-4 mb-8 p-4 bg-gray-800/50 rounded-xl shadow-lg border border-white/10 backdrop-blur-md">
        
        {/* Status Filter Dropdown */}
        <select 
          value={filterStatus} 
          onChange={(e) => setFilterStatus(e.target.value)}
          className="p-3 bg-gray-700/50 border border-gray-600 rounded-lg text-white appearance-none focus:ring-2 focus:ring-blue-500 outline-none transition duration-200 sm:w-1/4"
        >
          {STATUS_OPTIONS.map(status => (
            <option key={status} value={status} className="bg-gray-800 text-white">
              {status === 'ALL' ? 'All Statuses' : status}
            </option>
          ))}
        </select>
        
        {/* Search Input */}
        <input 
          type="text" 
          placeholder="Search by User Name, Email, or Loan Type..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="p-3 bg-gray-700/50 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 outline-none transition duration-200 flex-grow"
        />
      </div>

      {/* Content Area */}
      {error && (
        <div className="p-6 bg-red-900/50 rounded-xl border border-red-700 text-white mb-8">
          <p className="font-bold">Error:</p>
          <p>{error}</p>
          <button onClick={fetchLoans} className="mt-3 px-4 py-2 bg-red-600 rounded-lg hover:bg-red-700 transition">Retry Fetch</button>
        </div>
      )}

      {isLoading && !error && (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-teal-400"></div>
          <p className="ml-4 text-lg text-gray-400">Loading loan data...</p>
        </div>
      )}

      {/* Desktop Table View (sm: up) */}
      {!isLoading && !error && filteredLoans.length > 0 && (
        <div className="hidden sm:block overflow-x-auto bg-gray-800/50 rounded-xl shadow-2xl border border-white/10 backdrop-blur-md">
          <table className="min-w-full divide-y divide-gray-700">
            <thead className="bg-gray-700/50">
              <tr>
                {['ID', 'User', 'Loan Type', 'Principal', 'Rate', 'Start Date', 'Status', 'Approved By', 'Action'].map(header => (
                  <th key={header} scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {filteredLoans.map((loan) => (
                <tr key={loan.loan_id} className="hover:bg-gray-700/50 transition duration-150">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-white">{loan.loan_id}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-white">{loan.user_name}</div>
                    <div className="text-xs text-gray-400">{loan.user_email}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{loan.loan_type}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-green-400">${Number(loan.principal_amount).toLocaleString()}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{loan.interest_rate}%</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">{loan.start_date}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={getStatusBadge(loan.status)}>{loan.status}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">{loan.approved_by || 'N/A'}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button 
                        onClick={() => handleEditClick(loan)}
                        className="text-indigo-400 hover:text-indigo-300 transition duration-300"
                    >
                        Edit
                    </button>
                    <Link 
                        to={`/manager/loan-details/${loan.loan_id}`}
                        className="ml-4 text-cyan-400 hover:text-cyan-300 transition duration-300"
                    >
                        View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Mobile Card Grid View (up to sm) */}
      {!isLoading && !error && filteredLoans.length > 0 && (
        <div className="sm:hidden grid grid-cols-1 gap-6">
          {filteredLoans.map((loan) => (
            <LoanCard key={loan.loan_id} loan={loan} onEdit={handleEditClick} />
          ))}
        </div>
      )}

      {/* No Results */}
      {!isLoading && filteredLoans.length === 0 && (
        <div className="p-8 text-center bg-gray-800/50 rounded-xl border border-white/20 backdrop-blur-md">
            <p className="text-xl text-gray-400">No loans match the current filter and search criteria.</p>
        </div>
      )}

      {/* Edit Modal */}
      <EditLoanModal
        isOpen={isModalOpen}
        onClose={handleModalClose}
        loan={selectedLoan}
        onSave={updateLoan}
        managerName={managerName}
      />
    </div>
  );
}