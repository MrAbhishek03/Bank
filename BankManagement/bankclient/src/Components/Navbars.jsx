import React, { useState } from 'react';
import { Menu, X, DollarSign, Briefcase, User, Users, ClipboardCheck, Home, Globe, Banknote, LogOut } from 'lucide-react';
import { useAuth } from './store/auth';
import { Link } from "react-router-dom";

const NAV_LINKS = {
     MANAGER: [
        { name: 'Dashboard', path: '/manager/dashboard', icon: Home },
        { name: 'User Management', path: '/manager/user-management', icon: Users },
        { name: 'Loan Approvals', path: '/manager/all-loans', icon: ClipboardCheck },
        { name: 'Audit Logs', path: '/logs', icon: Briefcase },
        { name: 'Settings', path: '/settings', icon: Globe },
        { name: 'Logout', path: '/logout', icon: LogOut },
    ],
    Unknown: [
        { name: 'Home', path: '/home', icon: Home },
        { name: 'About Us', path: '/about', icon: Globe },
        { name: 'Our Branches', path: '/branches', icon: Briefcase },
        { name: 'Loan Info', path: '/loans', icon: DollarSign },
        { name: 'Login', path: '/login', icon: User },
    ],
    CUSTOMER: [
        { name: 'Dashboard', path: '/customer/dashboard', icon: Home },
        { name: 'Account Summary', path: '/customer/accountsummary', icon: Banknote },
        { name: 'Transactions', path: '/customer/transaction', icon: DollarSign },
        { name: 'Apply Loan', path: '/customer/loan-request', icon: ClipboardCheck },
        { name: 'Logout', path: '/logout', icon: LogOut },
    ],
    TELLER: [
        { name: 'Dashboard', path: '/Teller/dashboard', icon: Home },
        { name: 'Open Account', path: '/teller/accountopen', icon: User },
        { name: 'Transfer/Txn', path: '/teller/fundtransfer', icon: DollarSign },
        { name: 'Withdraw', path: '/teller/withdraw', icon: Banknote },
        { name: 'Deposit', path: '/teller/deposit', icon: Banknote },
        { name: 'Logout', path: '/logout', icon: LogOut },
    ],
   
};

const Navbar = () => {
    const { userData } = useAuth();

    const userRole = userData?.role;
    const [isOpen, setIsOpen] = useState(false);

    const links = NAV_LINKS[userRole] || NAV_LINKS['Unknown'];
    
    let roleColor = 'bg-gray-700';
    if (userRole === 'MANAGER') roleColor = 'bg-red-700';
    else if (userRole === 'TELLER') roleColor = 'bg-blue-700';
    else if (userRole === 'CUSTOMER') roleColor = 'bg-green-700';

    return (
        <nav className="bg-white shadow-lg fixed left-0 top-0 w-full z-50 dark:bg-gray-800 transition duration-300">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">

                    <div className="flex-shrink-0">
                        <Link to="/home" className="flex items-center space-x-2 text-2xl font-bold text-indigo-600">
                            <span className={`p-1 rounded-md text-white ${roleColor}`}>
                                <Banknote size={20} />
                            </span>
                            <span className="dark:text-gray-50">SecureBank</span>
                        </Link>
                    </div>

                    <div className={`hidden sm:block text-sm font-medium px-3 py-1 rounded-full text-white ${roleColor} shadow-md`}>
                        Role: {userRole}
                    </div>

                    {/* Desktop Links */}
                    <div className="hidden lg:ml-6 lg:flex lg:items-center lg:space-x-4">
                        {links.map((link) => (
                            <Link
                                key={link.name}
                                to={link.path}
                                className="flex items-center px-3 py-2 rounded-md text-sm font-medium text-gray-700
                                           hover:bg-indigo-50 hover:text-indigo-600 transition duration-150 ease-in-out
                                           dark:text-gray-200 dark:hover:bg-gray-700"
                            >
                                <link.icon size={16} className="mr-2" />
                                {link.name}
                            </Link>
                        ))}
                    </div>

                    {/* Mobile Menu Toggle */}
                    <div className="lg:hidden flex items-center">
                        <button
                            onClick={() => setIsOpen(!isOpen)}
                            className="inline-flex items-center justify-center p-2 rounded-md text-gray-400 
                                       hover:text-gray-500 hover:bg-gray-100 focus:outline-none 
                                       focus:ring-2 focus:ring-inset focus:ring-indigo-500 dark:text-gray-400 
                                       dark:hover:bg-gray-700"
                        >
                            {isOpen ? <X size={24} /> : <Menu size={24} />}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Panel */}
            <div className={`${isOpen ? 'block' : 'hidden'} lg:hidden`}>
                <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3 border-t border-gray-100 dark:border-gray-700">
                    {links.map((link) => (
                        <Link
                            key={link.name}
                            to={link.path}
                            className="flex items-center px-3 py-2 rounded-md text-base font-medium text-gray-700
                                       hover:bg-indigo-50 hover:text-indigo-600 transition duration-150 ease-in-out
                                       dark:text-gray-200 dark:hover:bg-gray-700"
                            onClick={() => setIsOpen(false)}
                        >
                            <link.icon size={20} className="mr-3" />
                            {link.name}
                        </Link>
                    ))}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
