import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, DollarSign, Briefcase, User, Users, ClipboardCheck, Home, Globe, Banknote, LogOut, ShieldCheck, Clock, Zap, Wallet, HomeIcon, Car, BookOpen, TrendingUp, ChevronLeft, ChevronRight, MessageSquare, Phone, MapPin } from 'lucide-react';

// --- MINIMAL MOCK DEPENDENCY (Required by NavBar) ---
// Mock context to allow the NavBar component to function independently
const useAuth = () => ({
    userData: { role: 'Unknown', username: 'Guest' }, // Default role for Home Page
});
// ----------------------------------------------------

// --- Data Structure for Navigation Links (Reused from previous request) ---
const NAV_LINKS = {
    Unknown: [
        { name: 'Home', path: '#hero', icon: Home },
        { name: 'Features', path: '#features', icon: Globe },
        { name: 'Loans', path: '#loans', icon: DollarSign },
        { name: 'Contact', path: '#footer', icon: Briefcase },
        { name: 'Login', path: '/login', icon: User },
    ],
    // Other roles are excluded from the main homepage navigation for simplicity
};

/**
 * NavBar Component (Reused and Fixed)
 */
const NavBar = () => {
    const { userData } = useAuth();
    const userRole = userData.role; 

    const [isOpen, setIsOpen] = useState(false);
    const links = NAV_LINKS[userRole] || NAV_LINKS['Unknown'];

    // Determine role color for the logo/indicator
    let roleColor = 'bg-indigo-600';

    return (
        // Key Fix: 'fixed top-0 w-full z-50' ensures it stays fixed at the top
        <nav className="bg-white shadow-lg fixed top-0 w-full z-50 dark:bg-gray-900 transition duration-300 backdrop-blur-md bg-opacity-80 dark:bg-opacity-80">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    {/* Logo/Brand Name */}
                    <div className="flex-shrink-0">
                        <a href="#" className="flex items-center space-x-2 text-2xl font-bold text-indigo-600">
                            <span className={`p-1 rounded-md text-white ${roleColor}`}>
                                <Banknote size={20} />
                            </span>
                            <span className="dark:text-indigo-400 text-indigo-700">DigitalBank</span>
                        </a>
                    </div>

                    {/* Desktop Menu */}
                    <div className="hidden lg:ml-6 lg:flex lg:items-center lg:space-x-4">
                        {links.map((link) => (
                            <a
                                key={link.name}
                                href={link.path}
                                className="flex items-center px-3 py-2 rounded-lg text-sm font-medium text-gray-700 hover:bg-indigo-50 hover:text-indigo-600 transition duration-150 ease-in-out dark:text-gray-200 dark:hover:bg-gray-800"
                            >
                                <link.icon size={16} className="mr-2" />
                                {link.name}
                            </a>
                        ))}
                    </div>

                    {/* Mobile Menu Button */}
                    <div className="lg:hidden flex items-center">
                        <button
                            onClick={() => setIsOpen(!isOpen)}
                            className="inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-indigo-500 transition duration-150 ease-in-out dark:text-gray-400 dark:hover:bg-gray-700"
                            aria-expanded={isOpen}
                        >
                            <span className="sr-only">Open main menu</span>
                            {isOpen ? <X size={24} /> : <Menu size={24} />}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Menu Panel */}
            <div className={`${isOpen ? 'block' : 'hidden'} lg:hidden`}>
                <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3 border-t border-gray-100 dark:border-gray-700">
                    {links.map((link) => (
                        <a
                            key={link.name}
                            href={link.path}
                            className="flex items-center px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:bg-indigo-50 hover:text-indigo-600 transition duration-150 ease-in-out dark:text-gray-200 dark:hover:bg-gray-700"
                            onClick={() => setIsOpen(false)} // Close menu on click
                        >
                            <link.icon size={20} className="mr-3" />
                            {link.name}
                        </a>
                    ))}
                </div>
            </div>
        </nav>
    );
};

// --- Framer Motion Animation Variants ---
const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            staggerChildren: 0.1,
            delayChildren: 0.3,
        },
    },
};

const itemVariants = {
    hidden: { opacity: 0, y: 50, scale: 0.95 },
    visible: { opacity: 1, y: 0, scale: 1, transition: { type: 'spring', stiffness: 100 } },
};

const heroTitleVariants = {
    hidden: { opacity: 0, y: -20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: 'easeOut' } },
};

const glowVariants = {
    animate: {
        scale: [1, 1.05, 1],
        rotate: [0, 5, -5, 0],
        transition: {
            duration: 8,
            repeat: Infinity,
            ease: 'easeInOut',
        },
    },
};

// --- Data for Sections ---

const featuresData = [
    { icon: ShieldCheck, title: "Industry-Leading Security", description: "Your money is protected by 256-bit encryption and multi-factor authentication.", color: "text-green-400" },
    { icon: Clock, title: "24/7 Premium Support", description: "Get help anytime, anywhere. Our dedicated team is always ready to assist you.", color: "text-yellow-400" },
    { icon: Globe, title: "Seamless Online Banking", description: "Manage all your finances from our intuitive desktop and mobile application.", color: "text-blue-400" },
    { icon: Zap, title: "Instant Payments (UPI)", description: "Transfer funds instantly and securely using modern payment interfaces.", color: "text-fuchsia-400" },
];

const loanOptions = [
    { icon: HomeIcon, title: "Home Loan", description: "Achieve your dream of home ownership with competitive rates.", tag: "Lowest EMI" },
    { icon: Car, title: "Car Loan", description: "Drive away in your new vehicle with quick approval and flexible terms.", tag: "Fast Approval" },
    { icon: BookOpen, title: "Education Loan", description: "Invest in your future without financial burden. Low interest rates for students.", tag: "Student Friendly" },
    { icon: Briefcase, title: "Business Loan", description: "Expand your venture with capital tailored to growing businesses.", tag: "Flexible Capital" },
];

const testimonials = [
    { quote: "DigitalBank's interface is fantastic. Managing my savings and applying for a loan was incredibly smooth.", author: "Arjun S.", role: "Customer since 2022" },
    { quote: "The 24/7 support team is highly responsive. I got my debit card issue resolved in minutes!", author: "Priya M.", role: "Verified Account Holder" },
    { quote: "The security features gave me peace of mind. It truly feels like the bank of the future.", author: "Vijay K.", role: "Entrepreneur" },
];

/**
 * Glassmorphism Card Component
 */
const GlassCard = ({ children, className = "" }) => (
    <motion.div
        className={`bg-white/10 backdrop-blur-xl border border-white/20 p-6 rounded-3xl shadow-2xl transition-all duration-300 hover:shadow-indigo-500/30 ${className}`}
        variants={itemVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.3 }}
    >
        {children}
    </motion.div>
);

/**
 * Main Bank Home Page Component
 */
export default function UnknownHome() {
    const [currentTestimonial, setCurrentTestimonial] = useState(0);

    const nextTestimonial = () => {
        setCurrentTestimonial((prev) => (prev + 1) % testimonials.length);
    };

    const prevTestimonial = () => {
        setCurrentTestimonial((prev) => (prev - 1 + testimonials.length) % testimonials.length);
    };

    // Auto-advance testimonials
    useEffect(() => {
        const timer = setInterval(nextTestimonial, 5000);
        return () => clearInterval(timer);
    }, []);

    // Helper for smooth scrolling to sections
    const scrollToSection = (id) => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    };

    return (
        <div className="min-h-screen font-sans bg-gray-900 text-white overflow-x-hidden relative">
            
            {/* Background Animated Blobs */}
            <motion.div 
                className="absolute top-0 left-0 w-96 h-96 bg-indigo-500/30 rounded-full mix-blend-multiply filter blur-3xl opacity-50 z-0" 
                variants={glowVariants} animate="animate"
            />
            <motion.div 
                className="absolute bottom-1/4 right-0 w-80 h-80 bg-fuchsia-500/30 rounded-full mix-blend-multiply filter blur-3xl opacity-50 z-0" 
                variants={glowVariants} animate="animate"
            />
            
            {/* 1. NavBar */}
            <NavBar /> 
            
            {/* 2. Main Content Area: pt-16 ensures content starts below the fixed navbar */}
            <main className="pt-16 relative z-10">
                
                {/* === A. HERO SECTION === */}
                <motion.section 
                    id="hero" 
                    className="flex items-center justify-center min-h-[80vh] bg-gradient-to-br from-gray-900 to-indigo-900 py-20 px-4"
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
                >
                    <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
                        <div className="text-center lg:text-left">
                            <motion.h1 
                                className="text-5xl md:text-7xl font-extrabold leading-tight tracking-tighter mb-4 text-transparent bg-clip-text bg-gradient-to-r from-indigo-300 to-white"
                                variants={heroTitleVariants}
                            >
                                Your Future, Secured. <br className="hidden md:block"/>Digital Banking.
                            </motion.h1>
                            <motion.p 
                                className="text-xl text-indigo-200 mb-8 max-w-lg lg:mx-0 mx-auto"
                                variants={itemVariants}
                            >
                                Experience modern banking with zero hidden fees, lightning-fast transactions, and impenetrable security.
                            </motion.p>
                            <motion.button
                                onClick={() => scrollToSection('loans')}
                                className="px-8 py-4 text-lg font-bold rounded-full transition-all duration-300 transform bg-indigo-600 hover:bg-indigo-700 shadow-xl hover:scale-[1.02] relative overflow-hidden group"
                                variants={itemVariants}
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                            >
                                Start Banking Today
                                <span className="absolute inset-0 border-2 border-indigo-400 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300 animate-pulse" />
                            </motion.button>
                        </div>

                        {/* Animated Digital Illustration */}
                        <div className="flex justify-center items-center relative h-full min-h-[300px]">
                            <motion.div
                                className="w-full max-w-md h-full aspect-square rounded-full bg-fuchsia-500/20 absolute blur-3xl opacity-50"
                                animate={{ scale: [1, 1.1, 1], rotate: [0, 10, 0] }}
                                transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
                            />
                            <motion.div 
                                className="text-8xl p-8 bg-white/10 backdrop-blur-md rounded-[40px] border border-white/30 shadow-2xl relative"
                                animate={{ y: [0, -10, 0] }}
                                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                            >
                                <Wallet size={96} className="text-indigo-300 drop-shadow-lg" />
                            </motion.div>
                        </div>
                    </div>
                </motion.section>

                {/* === B. FEATURES SECTION === */}
                <section id="features" className="py-24 px-4 bg-gray-900/90">
                    <div className="max-w-7xl mx-auto">
                        <motion.h2 
                            className="text-4xl md:text-5xl font-extrabold text-center mb-16 text-indigo-400"
                            variants={heroTitleVariants}
                            initial="hidden"
                            whileInView="visible"
                            viewport={{ once: true }}
                        >
                            Powerful Features for Modern Life
                        </motion.h2>
                        
                        <motion.div 
                            className="grid md:grid-cols-2 lg:grid-cols-4 gap-8"
                            variants={containerVariants}
                            initial="hidden"
                            whileInView="visible"
                            viewport={{ once: true, amount: 0.2 }}
                        >
                            {featuresData.map((feature, index) => (
                                <GlassCard key={index} className="flex flex-col items-center text-center">
                                    <feature.icon size={48} className={`${feature.color} mb-4`} />
                                    <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                                    <p className="text-gray-300 text-sm">{feature.description}</p>
                                </GlassCard>
                            ))}
                        </motion.div>
                    </div>
                </section>

                {/* === C. LOAN OPTIONS SECTION === */}
                <section id="loans" className="py-24 px-4 bg-gray-800">
                    <div className="max-w-7xl mx-auto">
                        <motion.h2 
                            className="text-4xl md:text-5xl font-extrabold text-center mb-16 text-fuchsia-400"
                            variants={heroTitleVariants}
                            initial="hidden"
                            whileInView="visible"
                            viewport={{ once: true }}
                        >
                            Your Goals, Our Loans
                        </motion.h2>

                        <motion.div 
                            className="grid md:grid-cols-2 lg:grid-cols-4 gap-8"
                            variants={containerVariants}
                            initial="hidden"
                            whileInView="visible"
                            viewport={{ once: true, amount: 0.2 }}
                        >
                            {loanOptions.map((loan, index) => (
                                <motion.div 
                                    key={index} 
                                    className="relative bg-white/10 backdrop-blur-sm p-6 rounded-3xl overflow-hidden shadow-2xl transition-all duration-300 hover:scale-[1.03] border border-white/10"
                                    variants={itemVariants}
                                >
                                    <div className={`absolute top-0 right-0 bg-indigo-600 text-xs font-bold py-1 px-3 rounded-bl-lg`}>{loan.tag}</div>
                                    <loan.icon size={40} className="text-fuchsia-400 mb-4" />
                                    <h3 className="text-2xl font-bold mb-2 text-white">{loan.title}</h3>
                                    <p className="text-gray-300 mb-4">{loan.description}</p>
                                    <a href="#" className="flex items-center text-fuchsia-300 font-medium hover:text-fuchsia-500 transition-colors">
                                        Apply Now <TrendingUp size={18} className="ml-2" />
                                    </a>
                                </motion.div>
                            ))}
                        </motion.div>
                    </div>
                </section>

                {/* === D. TESTIMONIALS SECTION (Carousel) === */}
                <section id="testimonials" className="py-24 px-4 bg-gray-900/90">
                    <div className="max-w-4xl mx-auto">
                        <motion.h2 
                            className="text-4xl md:text-5xl font-extrabold text-center mb-16 text-green-400"
                            variants={heroTitleVariants}
                            initial="hidden"
                            whileInView="visible"
                            viewport={{ once: true }}
                        >
                            What Our Users Say
                        </motion.h2>
                        
                        <GlassCard className="p-8 relative min-h-[250px] flex flex-col justify-center">
                            <AnimatePresence mode="wait">
                                <motion.blockquote 
                                    key={currentTestimonial}
                                    initial={{ opacity: 0, x: 50 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -50 }}
                                    transition={{ duration: 0.5 }}
                                    className="relative z-10"
                                >
                                    <p className="text-2xl italic mb-6 leading-relaxed">
                                        &ldquo;{testimonials[currentTestimonial].quote}&rdquo;
                                    </p>
                                    <footer className="text-right border-t border-white/20 pt-4">
                                        <cite className="block font-bold text-lg text-green-400">{testimonials[currentTestimonial].author}</cite>
                                        <cite className="block text-sm text-gray-400">{testimonials[currentTestimonial].role}</cite>
                                    </footer>
                                </motion.blockquote>
                            </AnimatePresence>

                            {/* Carousel Controls */}
                            <button 
                                onClick={prevTestimonial}
                                className="absolute left-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-indigo-600/50 hover:bg-indigo-600 transition-colors z-20"
                                aria-label="Previous testimonial"
                            >
                                <ChevronLeft size={24} />
                            </button>
                            <button 
                                onClick={nextTestimonial}
                                className="absolute right-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-indigo-600/50 hover:bg-indigo-600 transition-colors z-20"
                                aria-label="Next testimonial"
                            >
                                <ChevronRight size={24} />
                            </button>
                        </GlassCard>
                    </div>
                </section>

                {/* === E. FOOTER SECTION === */}
                <footer id="footer" className="bg-gray-950/90 border-t border-indigo-900/50 pt-16 pb-8 px-4">
                    <div className="max-w-7xl mx-auto grid md:grid-cols-4 gap-12 text-gray-300">
                        
                        {/* Column 1: Logo & Mission */}
                        <div>
                            <div className="flex items-center space-x-2 text-2xl font-bold text-indigo-400 mb-4">
                                <Banknote size={24} />
                                <span>DigitalBank</span>
                            </div>
                            <p className="text-sm">
                                Empowering your financial journey with transparent, secure, and smart banking solutions.
                            </p>
                        </div>

                        {/* Column 2: Quick Links */}
                        <div>
                            <h4 className="text-xl font-bold text-white mb-4">Quick Links</h4>
                            <ul className="space-y-2 text-sm">
                                <li><a href="#about" className="hover:text-indigo-400 transition-colors">About Us</a></li>
                                <li><a href="#features" className="hover:text-indigo-400 transition-colors">Features</a></li>
                                <li><a href="/privacy" className="hover:text-indigo-400 transition-colors">Privacy Policy</a></li>
                                <li><a href="/careers" className="hover:text-indigo-400 transition-colors">Careers</a></li>
                            </ul>
                        </div>

                        {/* Column 3: Contact Info */}
                        <div>
                            <h4 className="text-xl font-bold text-white mb-4">Contact Us</h4>
                            <ul className="space-y-3 text-sm">
                                <li className="flex items-center">
                                    <MessageSquare size={16} className="mr-3 text-indigo-400" />
                                    support@digitalbank.com
                                </li>
                                <li className="flex items-center">
                                    <Phone size={16} className="mr-3 text-indigo-400" />
                                    +91 98765 43210
                                </li>
                                <li className="flex items-start">
                                    <MapPin size={16} className="mr-3 mt-1 text-indigo-400" />
                                    Corporate Towers, New Delhi, India
                                </li>
                            </ul>
                        </div>
                        
                        {/* Column 4: Social/Disclaimer */}
                         <div>
                            <h4 className="text-xl font-bold text-white mb-4">Follow Us</h4>
                            <div className="flex space-x-4">
                                <motion.a href="#" whileHover={{ scale: 1.2 }} className="text-indigo-400 hover:text-indigo-300 transition-colors" aria-label="Facebook">
                                    <User size={24} />
                                </motion.a>
                                <motion.a href="#" whileHover={{ scale: 1.2 }} className="text-indigo-400 hover:text-indigo-300 transition-colors" aria-label="Twitter">
                                    <Globe size={24} />
                                </motion.a>
                                <motion.a href="#" whileHover={{ scale: 1.2 }} className="text-indigo-400 hover:text-indigo-300 transition-colors" aria-label="LinkedIn">
                                    <Briefcase size={24} />
                                </motion.a>
                            </div>
                        </div>

                    </div>
                    
                    {/* Copyright */}
                    <div className="text-center border-t border-indigo-900/50 mt-12 pt-6 text-sm text-gray-500">
                        &copy; {new Date().getFullYear()} DigitalBank. All rights reserved.
                    </div>
                </footer>
            </main>
        </div>
    );
};

