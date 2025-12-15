import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { useAuth } from '../store/auth';
import { Home, Users,IconLoan ,DollarSign, Clock } from 'lucide-react';



// Utility hook for animating counters (Scroll-based smooth counting)
const useAnimatedCounter = (endValue, duration = 1500) => {
  const [count, setCount] = useState(0);
  const startTime = React.useRef(null);

  useEffect(() => {
    if (endValue === 0) return;

    startTime.current = null;

    const animate = (timestamp) => {
      if (!startTime.current) startTime.current = timestamp;
      const progress = timestamp - startTime.current;
      const percentage = Math.min(progress / duration, 1);
      const currentValue = Math.floor(percentage * endValue);
      setCount(currentValue);

      if (percentage < 1) {
        requestAnimationFrame(animate);
      }
    };

    const animationFrameId = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(animationFrameId);
  }, [endValue, duration]);

  return count.toLocaleString();
};

// Reusable card component for displaying metrics
const StatCard = ({ title, value, icon, to, linkText, color, iconBg }) => {
  const animatedValue = useAnimatedCounter(value);
  const CardContent = (
    <div
      className={`relative p-6 rounded-3xl shadow-xl transition-all duration-500 ease-in-out transform hover:-translate-y-2 hover:shadow-2xl ${color} backdrop-blur-md border border-opacity-20 border-white/50`}
      style={{
        background: `linear-gradient(135deg, ${color.split('/')[0]} 0%, ${color.split('/')[1]} 100%)`,
        boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.37)'
      }}
    >
      <div className="flex justify-between items-start">
        <div className="flex-grow">
          <p className="text-sm font-light uppercase tracking-wider text-white/80">{title}</p>
          <p className="mt-2 text-5xl font-extrabold text-white">
            {animatedValue}
          </p>
        </div>
        <div className={`p-3 rounded-full ${iconBg} bg-opacity-30 text-white`}>
          {icon}
        </div>
      </div>
      
      <Link to={to} className="mt-4 block text-sm font-semibold text-white/90 hover:text-white transition duration-300 group">
        {linkText}
        <span className="ml-1 inline-block transition-transform duration-300 group-hover:translate-x-1">→</span>
      </Link>
    </div>
  );

  // Simple progress indicator based on the value (for visual flair)
  const progressPercent = Math.min(100, (value / 1500) * 100); // Scale to a max of 1500 for visualization

  return (
    <div className="relative">
      {CardContent}
      {/* Visual Progress Bar - simple indicator */}
      <div className="absolute bottom-0 left-0 right-0 h-1 rounded-b-3xl overflow-hidden opacity-80">
        <div 
          className="h-full bg-white transition-all duration-1000 ease-out"
          style={{ width: `${progressPercent}%` }}
        ></div>
      </div>
    </div>
  );
};

// Main Component
export default function ManagerDashboard() {
  const [dashboardData, setDashboardData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await axios.get("http://127.0.0.1:8000/manager/dashboard/");
      setDashboardData(response.data);
    } catch (err) {
    //   console.error("Failed to fetch dashboard data:", err);
      setError("Could not load dashboard data. Please check the API connection.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Icons (using inline SVG for cross-compatibility)
  const IconLoan = (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m-3-2.818l-.879-.879m0 0a1.5 1.5 0 010-2.121m0 2.121l.879-.879m7.521-7.521h2.25M18 12h.008v.008H18zm-2.818 10.182l-.879-.879m0 0a1.5 1.5 0 010-2.121m0 2.121l.879-.879m-.879-.879h-2.25M14.25 12h.008v.008h-.008zM12 6.75A.75.75 0 0112.75 7.5v1.5a.75.75 0 01-1.5 0V7.5A.75.75 0 0112 6.75zM12 12A.75.75 0 0112.75 12.75h1.5a.75.75 0 010-1.5h-1.5A.75.75 0 0112 12zM12 17.25A.75.75 0 0112.75 18v1.5a.75.75 0 01-1.5 0V18A.75.75 0 0112 17.25z" />
    </svg>
  );

  const IconUsers = (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
      <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a.75.75 0 00.75-.75v-2.25m-7.5-3.625a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zm0 0h6.75m-7.5 0h-1.5m3-8.875a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM12 12a7.5 7.5 0 100 15 7.5 7.5 0 000-15zM21.75 15.75a3 3 0 10-6 0 3 3 0 006 0z" />
    </svg>
  );

  const IconClock = (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );

  const IconActive = (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.518-.328 4.2 4.2 0 001.33-1.034c.482-.477.752-1.077.752-1.706V14.25h1.002c.827 0 1.5-.672 1.5-1.5V10.5a1.5 1.5 0 00-1.5-1.5H20.25v-.375c0-.828-.672-1.5-1.5-1.5H4.25A1.5 1.5 0 002.75 9V10.5c0 .828.672 1.5 1.5 1.5h1.002v1.5c0 .628.27 1.228.752 1.706.33.326.702.585 1.096.756.393.17.818.257 1.25.257H15z" />
    </svg>
  );
//   console.log(dashboardData);
  const dashboardMetrics = dashboardData ? [
    {
      title: "Pending Loan Approvals",
      value: dashboardData.pending_loan_approvals,
      icon: IconClock,
      to: "/pending",
      linkText: "View Pending Approvals",
      color: "from-red-500/90 to-pink-500/90",
      iconBg: "bg-red-400",
    },
    {
      title: "Total Active Users",
      value: dashboardData.total_active_user,
      icon: IconActive,
      to: "/users?status=active",
      linkText: "View Active Users",
      color: "from-green-500/90 to-teal-500/90",
      iconBg: "bg-green-400",
    },
    {
      title: "Total Loans Managed",
      value: dashboardData.total_loans,
      icon: IconLoan,
      to: "/loans",
      linkText: "View All Loans",
      color: "from-blue-500/90 to-indigo-500/90",
      iconBg: "bg-blue-400",
    },
    {
      title: "Total Registered Users",
      value: dashboardData.total_users,
      icon: IconUsers,
      to: "/users",
      linkText: "View All Users",
      color: "from-yellow-500/90 to-orange-500/90",
      iconBg: "bg-yellow-400",
    },
  ] : [];

  const ActionButton = ({ to, label, icon }) => (
    <Link 
      to={to} 
      className="flex items-center justify-center px-6 py-3 bg-white/10 text-white font-semibold rounded-xl shadow-lg hover:bg-white/20 transition duration-300 ease-in-out transform hover:scale-[1.02] backdrop-blur-sm border border-white/20"
    >
      {icon}
      <span className="ml-2">{label}</span>
    </Link>
  );

  if (error) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center p-4">
        <div className="bg-red-900/50 text-white p-6 rounded-xl shadow-xl border border-red-700">
          <h2 className="text-2xl font-bold mb-2">Error Loading Dashboard</h2>
          <p>{error}</p>
          <button 
            onClick={fetchData} 
            className="mt-4 px-4 py-2 bg-red-600 rounded hover:bg-red-700 transition"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }
  
  return (
    <div className="min-h-screen bg-gray-900 text-white p-4 sm:p-8 font-sans">
      <header className="mb-10 pt-4">
        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-blue-600">
          Manager Dashboard
        </h1>
        <p className="text-xl text-gray-400 mt-2">
          Key operational metrics and quick actions.
        </p>
      </header>

      {/* Loading State */}
      {isLoading && (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-blue-500"></div>
          <p className="ml-4 text-lg text-gray-400">Loading bank data...</p>
        </div>
      )}

      {!isLoading && dashboardData && (
        <>
          {/* Metrics Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            {dashboardMetrics.map((metric) => (
              <StatCard key={metric.title} {...metric} />
            ))}
          </div>

          {/* Quick Actions Section */}
          <section className="mt-12">
            <h2 className="text-3xl font-bold mb-6 text-gray-300">Quick Actions</h2>
            <div className="flex flex-col sm:flex-row gap-4">
              <ActionButton 
                to="/manager/all-loans" 
                label="View Loans" 
                icon={IconLoan}
              />
              <ActionButton 
                to="/manager/user-management" 
                label="View Users" 
                icon={IconUsers}
              />
              <ActionButton 
                to="/pending" 
                label="Review Approvals" 
                icon={IconClock}
              />
            </div>
          </section>

          {/* Placeholder for a larger analytical chart or table */}
          <section className="mt-12">
            <h2 className="text-3xl font-bold mb-6 text-gray-300">Analytics Summary</h2>
            <div className="p-8 rounded-3xl bg-gray-800/50 shadow-2xl backdrop-blur-lg border border-gray-700/50 text-gray-400">
              <p>This space is reserved for a detailed chart (e.g., Recharts) showing user growth or loan disbursement trends over time.</p>
              <div className="mt-4 h-48 bg-gray-700 rounded-lg animate-pulse"></div>
            </div>
          </section>
        </>
      )}
    </div>
  );
}