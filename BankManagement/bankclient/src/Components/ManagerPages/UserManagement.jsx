import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { RefreshCw, Users, Shield, UserCheck, UserX, Edit2, Zap, UserPlus } from 'lucide-react';
import { useAuth } from '../store/auth';
import axios from 'axios';
import { Link } from 'react-router-dom';


// ----------------------------------------------------------------------
// --- END MOCK DEPENDENCIES ---
// ----------------------------------------------------------------------

// Helper function to get status badge styling
const getStatusBadge = (isActive) => {
    const baseStyle = "px-3 py-1 text-xs font-semibold rounded-full uppercase transition-colors duration-300";
    if (isActive) {
        return `${baseStyle} bg-green-500/30 text-green-300 ring-1 ring-green-500`;
    }
    return `${baseStyle} bg-red-500/30 text-red-300 ring-1 ring-red-500`;
};

// ----------------------------------------------------------------------
// Edit User Modal Component
// ----------------------------------------------------------------------

const EditUserModal = ({ isOpen, onClose, user, onSave }) => {
    const [formData, setFormData] = useState({});

    useEffect(() => {
        if (user) {
            setFormData({
                full_name: user.full_name,
                phone_number: user.phone_number,
                national_id: user.national_id,
                date_of_birth: user.date_of_birth,
                is_active: user.is_active,
            });
        }
    }, [user]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleToggle = () => {
        setFormData(prev => ({ ...prev, is_active: !prev.is_active }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave(user.id, formData);
        onClose();
    };

    if (!isOpen || !user) return null;

    return (
        // Backdrop with blur and fade-in animation
        <div className={`fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/70 backdrop-blur-sm transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
            onClick={onClose}>
            <div
                // Modal container with scale-in animation
                className={`bg-gray-800 p-8 rounded-3xl shadow-2xl w-full max-w-lg transition-transform duration-500 ease-out transform ${isOpen ? 'scale-100' : 'scale-95'}`}
                onClick={e => e.stopPropagation()} // Prevent closing when clicking inside
            >
                <h2 className="text-3xl font-bold mb-6 text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-blue-500">
                    Edit Profile: {user.full_name}
                </h2>

                <form onSubmit={handleSubmit}>

                    {/* Full Name */}
                    <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-400 mb-1" htmlFor="full_name">Full Name</label>
                        <input
                            type="text"
                            id="full_name"
                            name="full_name"
                            value={formData.full_name || ''}
                            onChange={handleChange}
                            required
                            className="w-full p-3 bg-gray-700/50 border border-gray-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500 outline-none transition duration-200"
                        />
                    </div>

                    {/* Phone Number & National ID */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-1" htmlFor="phone_number">Phone Number</label>
                            <input
                                type="text"
                                id="phone_number"
                                name="phone_number"
                                value={formData.phone_number || ''}
                                onChange={handleChange}
                                className="w-full p-3 bg-gray-700/50 border border-gray-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500 outline-none transition duration-200"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-1" htmlFor="national_id">National ID</label>
                            <input
                                type="text"
                                id="national_id"
                                name="national_id"
                                value={formData.national_id || ''}
                                onChange={handleChange}
                                className="w-full p-3 bg-gray-700/50 border border-gray-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500 outline-none transition duration-200"
                            />
                        </div>
                    </div>

                    {/* DOB & is_active Toggle */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6 items-center">
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-1" htmlFor="date_of_birth">Date of Birth</label>
                            <input
                                type="date"
                                id="date_of_birth"
                                name="date_of_birth"
                                value={formData.date_of_birth || ''}
                                onChange={handleChange}
                                className="w-full p-3 bg-gray-700/50 border border-gray-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500 outline-none transition duration-200"
                            />
                        </div>
                        <div className="flex flex-col pt-3 sm:pt-0">
                            <label className="text-sm font-medium text-gray-400 mb-1">Account Status</label>
                            <div
                                className={`flex items-center p-3 rounded-lg cursor-pointer transition duration-300 ${formData.is_active ? 'bg-green-600/20 ring-1 ring-green-500' : 'bg-red-600/20 ring-1 ring-red-500'}`}
                                onClick={handleToggle}
                            >
                                <div className={`relative inline-block w-10 mr-2 align-middle select-none transition duration-300 ease-in-out`}>
                                    <input type="checkbox" name="is_active_toggle" id="is_active_toggle" checked={formData.is_active} readOnly className="sr-only" />
                                    <div className={`block w-10 h-6 rounded-full border ${formData.is_active ? 'bg-green-500 border-green-500' : 'bg-gray-600 border-gray-600'}`}></div>
                                    <div className={`dot absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition duration-300 ease-in-out ${formData.is_active ? 'translate-x-4' : 'translate-x-0'}`}></div>
                                </div>
                                <span className={`text-sm font-semibold ${formData.is_active ? 'text-green-400' : 'text-red-400'}`}>
                                    {formData.is_active ? 'ACTIVE' : 'INACTIVE'}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Buttons */}
                    <div className="flex justify-end space-x-4 pt-4">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-6 py-2 border border-gray-600 rounded-xl text-gray-300 hover:bg-gray-700 transition duration-300"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="px-6 py-2 bg-blue-600 text-white font-semibold rounded-xl shadow-lg hover:bg-blue-700 transition duration-300 transform hover:scale-[1.02]"
                        >
                            Save Changes
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

// ----------------------------------------------------------------------
// Main ManagerUserManagement Component
// ----------------------------------------------------------------------

export default function ManagerUserManagement() {
    const { accessToken } = useAuth();
    const [allUsers, setAllUsers] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [filterRole, setFilterRole] = useState('ALL');
    const [filterActive, setFilterActive] = useState('ALL'); // ALL, ACTIVE, INACTIVE
    const [searchTerm, setSearchTerm] = useState('');

    // Modal state
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);

    // Fetch users from API
    const fetchUsers = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            // Replaced axios with mockAxios
            const response = await axios.get("http://127.0.0.1:8000/manager/all-users/", {
                headers: { Authorization: `Bearer ${accessToken}` }
            });
            setAllUsers(response.data);
        } catch (err) {
            console.error("Failed to fetch users:", err);
            setError("Could not load user data. Check API/Token.");
        } finally {
            setIsLoading(false);
        }
    }, [accessToken]);

    // Handle Deactivate, Reactivate, Approve, Reject actions
    const handleUserAction = async (userId, action) => {
        let endpoint = '';
        let successMessage = '';

        try {
            switch (action) {
                case 'DEACTIVATE':
                    endpoint = `/manager/user/deactivate/${userId}/`;
                    successMessage = 'User deactivated successfully.';
                    // Mock update
                    await axios.patch(endpoint, { is_active: false });
                    break;
                case 'ACTIVATE':
                    endpoint = `/manager/user/reactivate/${userId}/`;
                    successMessage = 'User reactivated successfully.';
                    // Mock update
                    await axios.patch(endpoint, { is_active: true });
                    break;
                case 'APPROVE':
                    endpoint = `/manager/account/approve/${userId}/`;
                    successMessage = 'Account approved.';
                    // Mock update - POST changes is_active and is_pending
                    await axios.post(endpoint);
                    break;
                case 'REJECT':
                    endpoint = `/manager/account/reject/${userId}/`;
                    successMessage = 'Account rejected.';
                    // Mock update - POST changes is_active and is_pending
                    await axios.post(endpoint);
                    break;
                default:
                    return;
            }

            // Refetch to ensure data integrity
            await fetchUsers();
            console.log(successMessage);

        } catch (err) {
            console.error(`Failed to perform ${action} on user ${userId}:`, err);
            setError(`Action failed for user ${userId}.`);
        }
    };

    // Handle profile updates from the modal
    const handleProfileUpdate = async (userId, updatedFields) => {
        try {
            // Replaced axios with mockAxios
            await axios.patch(`/manager/user/update/${userId}/`, updatedFields, {
                headers: { Authorization: `Bearer ${accessToken}` }
            });

            // Update local state and refetch to sync
            await fetchUsers();
            console.log(`User ${userId} profile updated.`);

        } catch (err) {
            console.error(`Failed to update profile for user ${userId}:`, err);
            setError(`Profile update failed for user ${userId}.`);
        }
    };

    useEffect(() => {
        fetchUsers();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [fetchUsers]); // Fetch only on mount/accessToken change

    // Derived state: Summary cards calculation
    const summary = useMemo(() => {
        return allUsers.reduce((acc, user) => {
            acc.TotalUsers++;
            if (user.role === 'CUSTOMER') acc.TotalCustomers++;
            if (user.role === 'TELLER') acc.TotalTellers++;
            if (user.is_active) acc.ActiveUsers++;
            if (!user.is_active) acc.InactiveUsers++;
            return acc;
        }, {
            TotalUsers: 0, TotalCustomers: 0, TotalTellers: 0, ActiveUsers: 0, InactiveUsers: 0
        });
    }, [allUsers]);

    // Derived state: Filtered and searched users
    const filteredUsers = useMemo(() => {
        return allUsers.filter(user => {
            const roleMatch = filterRole === 'ALL' || user.role === filterRole;
            const activeMatch = filterActive === 'ALL' || 
                               (filterActive === 'ACTIVE' && user.is_active) ||
                               (filterActive === 'INACTIVE' && !user.is_active);

            const searchLower = searchTerm.toLowerCase();
            const searchMatch = user.full_name.toLowerCase().includes(searchLower) ||
                                user.email.toLowerCase().includes(searchLower) ||
                                user.national_id.toLowerCase().includes(searchLower);

            return roleMatch && activeMatch && searchMatch;
        });
    }, [allUsers, filterRole, filterActive, searchTerm]);

    // Handlers for modal
    const handleEditClick = (user) => {
        setSelectedUser(user);
        setIsModalOpen(true);
    };

    const handleModalClose = () => {
        setIsModalOpen(false);
        setSelectedUser(null);
    };

    const ROLE_OPTIONS = ['ALL', 'CUSTOMER', 'TELLER', 'MANAGER'];
    const ACTIVE_OPTIONS = ['ALL', 'ACTIVE', 'INACTIVE'];

    // Action button renderer
    const renderUserActions = (user) => (
        <div className="flex flex-wrap gap-2 justify-start items-center">
            {/* View Link - Placeholder */}
            <Link 
                to={`/manager/user-details/${user.id}`}
                className="px-3 py-1 bg-gray-600 text-white text-xs font-semibold rounded-lg shadow-md hover:bg-gray-700 transition duration-300 transform hover:scale-105"
                title="View User Details"
            >
                View
            </Link>
            
            {/* Edit Button */}
            <button
                onClick={() => handleEditClick(user)}
                className="px-3 py-1 bg-teal-600 text-white text-xs font-semibold rounded-lg shadow-md hover:bg-teal-700 transition duration-300 transform hover:scale-105"
                title="Edit User Profile"
            >
                Edit
            </button>

            {/* Account Management Actions */}
            {user.is_pending ? (
                // Approve / Reject for New Accounts
                <>
                    <button onClick={() => handleUserAction(user.id, 'APPROVE')} className="px-3 py-1 bg-green-600 text-white text-xs font-semibold rounded-lg shadow-md hover:bg-green-700 transition transform hover:scale-105" title="Approve Account">Approve</button>
                    <button onClick={() => handleUserAction(user.id, 'REJECT')} className="px-3 py-1 bg-red-600 text-white text-xs font-semibold rounded-lg shadow-md hover:bg-red-700 transition transform hover:scale-105" title="Reject Account">Reject</button>
                </>
            ) : user.is_active ? (
                // Deactivate for Active Users
                <button onClick={() => handleUserAction(user.id, 'DEACTIVATE')} className="px-3 py-1 bg-red-600 text-white text-xs font-semibold rounded-lg shadow-md hover:bg-red-700 transition transform hover:scale-105" title="Deactivate User">Deactivate</button>
            ) : (
                // Activate for Inactive Users
                <button onClick={() => handleUserAction(user.id, 'ACTIVATE')} className="px-3 py-1 bg-green-600 text-white text-xs font-semibold rounded-lg shadow-md hover:bg-green-700 transition transform hover:scale-105" title="Activate User">Activate</button>
            )}
        </div>
    );

    // Summary Card Data
    const summaryCards = [
        { title: "Total Users", value: summary.TotalUsers, icon: Users, gradient: "from-blue-500 to-indigo-500" },
        { title: "Total Customers", value: summary.TotalCustomers, icon: UserPlus, gradient: "from-purple-500 to-pink-500" },
        { title: "Total Tellers", value: summary.TotalTellers, icon: Shield, gradient: "from-teal-500 to-green-500" },
        { title: "Active Users", value: summary.ActiveUsers, icon: UserCheck, gradient: "from-green-500 to-lime-500" },
        { title: "Inactive Users", value: summary.InactiveUsers, icon: UserX, gradient: "from-red-500 to-orange-500" },
    ];

    return (
        <div className="min-h-screen bg-gray-900 text-white p-4 sm:p-8 font-sans">
            <header className="mb-10 pt-4 flex justify-between items-center">
                <div>
                    <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-teal-400 to-blue-500">
                        Manager Console
                    </h1>
                    <p className="text-xl text-gray-400 mt-2">
                        Comprehensive User & Account Management
                    </p>
                </div>
                <button 
                    onClick={fetchUsers}
                    className="flex items-center space-x-2 p-3 bg-gray-700 rounded-xl text-white hover:bg-gray-600 transition duration-300 transform hover:scale-105 shadow-md"
                    title="Refresh Data"
                    disabled={isLoading}
                >
                    <RefreshCw className={`w-5 h-5 ${isLoading ? 'animate-spin' : ''}`} />
                    <span className="hidden sm:inline">Refresh</span>
                </button>
            </header>

            {/* Summary Cards Section */}
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
                {summaryCards.map((card) => (
                    <div key={card.title} className={`p-5 rounded-2xl shadow-xl border border-white/10 backdrop-blur-md transition duration-300 hover:shadow-2xl hover:scale-[1.02] bg-gradient-to-br ${card.gradient}`}>
                        <div className="flex items-center justify-between">
                            <p className="text-sm font-medium text-white/90">{card.title}</p>
                            <card.icon className="w-6 h-6 text-white/80" />
                        </div>
                        <p className="text-3xl font-bold mt-2 text-white">{card.value}</p>
                    </div>
                ))}
            </div>

            {/* Filter and Search Bar */}
            <div className="flex flex-col sm:flex-row gap-4 mb-8 p-4 bg-gray-800/50 rounded-xl shadow-lg border border-white/10 backdrop-blur-md">

                {/* Role Filter Dropdown */}
                <select
                    value={filterRole}
                    onChange={(e) => setFilterRole(e.target.value)}
                    className="p-3 bg-gray-700/50 border border-gray-600 rounded-lg text-white appearance-none focus:ring-2 focus:ring-blue-500 outline-none transition duration-200 sm:w-1/5"
                >
                    {ROLE_OPTIONS.map(role => (
                        <option key={role} value={role} className="bg-gray-800 text-white">
                            {role === 'ALL' ? 'All Roles' : role}
                        </option>
                    ))}
                </select>

                {/* Active/Inactive Filter Dropdown */}
                <select
                    value={filterActive}
                    onChange={(e) => setFilterActive(e.target.value)}
                    className="p-3 bg-gray-700/50 border border-gray-600 rounded-lg text-white appearance-none focus:ring-2 focus:ring-blue-500 outline-none transition duration-200 sm:w-1/5"
                >
                    {ACTIVE_OPTIONS.map(status => (
                        <option key={status} value={status} className="bg-gray-800 text-white">
                            {status === 'ALL' ? 'All Statuses' : status}
                        </option>
                    ))}
                </select>

                {/* Search Input */}
                <input
                    type="text"
                    placeholder="Search Name, Email, or National ID..."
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
                    <button onClick={fetchUsers} className="mt-3 px-4 py-2 bg-red-600 rounded-lg hover:bg-red-700 transition">Retry Fetch</button>
                </div>
            )}

            {isLoading && !error && (
                <div className="flex justify-center items-center h-64">
                    <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-teal-400"></div>
                    <p className="ml-4 text-lg text-gray-400">Loading user data...</p>
                </div>
            )}

            {/* Desktop Table View (sm: up) */}
            {!isLoading && !error && filteredUsers.length > 0 && (
                <div className="hidden sm:block overflow-x-auto bg-gray-800/50 rounded-xl shadow-2xl border border-white/10 backdrop-blur-md">
                    <table className="min-w-full divide-y divide-gray-700">
                        <thead className="bg-gray-700/50">
                            <tr>
                                {['Name', 'Email', 'Role', 'National ID', 'DOB', 'Phone', 'Active', 'Actions'].map(header => (
                                    <th key={header} scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                                        {header}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-800">
                            {filteredUsers.map((user) => (
                                <tr key={user.id} className="hover:bg-gray-700/50 transition duration-150">
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-white">
                                        {user.full_name}
                                        {user.is_pending && <span className="ml-2 px-2 py-0.5 text-xs font-semibold rounded-full bg-yellow-500/30 text-yellow-300 ring-1 ring-yellow-500">PENDING</span>}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{user.email}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-blue-400">{user.role}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">{user.national_id}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">{user.date_of_birth}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">{user.phone_number}</td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={getStatusBadge(user.is_active)}>
                                            {user.is_active ? 'Active' : 'Inactive'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        {renderUserActions(user)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Mobile Card Grid View (up to sm) */}
            {!isLoading && !error && filteredUsers.length > 0 && (
                <div className="sm:hidden grid grid-cols-1 gap-6">
                    {filteredUsers.map((user) => (
                        <div key={user.id} className="bg-gray-800/50 p-6 rounded-2xl shadow-xl border border-white/20 backdrop-blur-md transition duration-300 ease-in-out hover:scale-[1.02] hover:shadow-2xl space-y-3">
                            <div className="flex justify-between items-start border-b border-gray-700 pb-3">
                                <div className="space-y-1">
                                    <span className="text-xl font-bold text-white block">{user.full_name}</span>
                                    <span className="text-sm font-medium text-blue-400 block">{user.role}</span>
                                </div>
                                <div className='flex flex-col items-end'>
                                    <span className={getStatusBadge(user.is_active)}>{user.is_active ? 'Active' : 'Inactive'}</span>
                                    {user.is_pending && <span className="mt-1 px-2 py-0.5 text-xs font-semibold rounded-full bg-yellow-500/30 text-yellow-300 ring-1 ring-yellow-500">PENDING</span>}
                                </div>
                            </div>
                            <div className="text-sm text-gray-400 space-y-1">
                                <p><Zap className="w-4 h-4 inline mr-2 text-gray-500" />{user.email}</p>
                                <p><Zap className="w-4 h-4 inline mr-2 text-gray-500" />{user.phone_number}</p>
                                <p><Zap className="w-4 h-4 inline mr-2 text-gray-500" />{user.national_id}</p>
                                <p><Zap className="w-4 h-4 inline mr-2 text-gray-500" />{user.date_of_birth}</p>
                            </div>
                            <div className="pt-3 border-t border-gray-700">
                                {renderUserActions(user)}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* No Results */}
            {!isLoading && filteredUsers.length === 0 && (
                <div className="p-8 text-center bg-gray-800/50 rounded-xl border border-white/20 backdrop-blur-md">
                    <p className="text-xl text-gray-400">No users match the current filter and search criteria.</p>
                </div>
            )}

            {/* Edit Modal */}
            <EditUserModal
                isOpen={isModalOpen}
                onClose={handleModalClose}
                user={selectedUser}
                onSave={handleProfileUpdate}
            />
        </div>
    );
}