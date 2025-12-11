import React, { useState } from 'react';
import { Role, SchoolSettings } from '../types';
import { Shield, Calculator, User, School, ArrowRight, Lock, BookOpen } from 'lucide-react';
import { DEVELOPER_CREDIT, INITIAL_SETTINGS } from '../constants';

interface LoginProps {
    onLogin: (role: Role, data?: any) => void;
    settings?: SchoolSettings;
}

const Login: React.FC<LoginProps> = ({ onLogin, settings }) => {
    // UI State
    const [view, setView] = useState<'PARENT' | 'STAFF'>('PARENT');
    
    // Form State
    const [selectedStaffRole, setSelectedStaffRole] = useState<Role.ADMIN | Role.ACCOUNTANT | Role.TEACHER>(Role.ADMIN);
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [accountNo, setAccountNo] = useState('');
    const [error, setError] = useState('');

    const schoolName = settings?.schoolName || "Gyan Ganga Vidhya Mandir";
    
    // Credentials from settings or fallback to constants
    const adminPwd = settings?.adminPassword || INITIAL_SETTINGS.adminPassword;
    const accountantPwd = settings?.accountantPassword || INITIAL_SETTINGS.accountantPassword;
    const teacherPwd = settings?.teacherPassword || INITIAL_SETTINGS.teacherPassword;

    const handleLoginSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (view === 'PARENT') {
            if (accountNo.trim().length > 0) {
                onLogin(Role.PARENT, { accountNo });
            } else {
                setError('Please enter an Account Number');
            }
            return;
        }

        // Staff Logic
        if (selectedStaffRole === Role.ADMIN) {
            if (username === 'admin' && password === adminPwd) {
                onLogin(Role.ADMIN);
            } else {
                setError('Invalid Admin Credentials');
            }
        } else if (selectedStaffRole === Role.ACCOUNTANT) {
            if (username === 'accountant' && password === accountantPwd) {
                onLogin(Role.ACCOUNTANT);
            } else {
                setError('Invalid Accountant Credentials');
            }
        } else if (selectedStaffRole === Role.TEACHER) {
            // Simple password check for all teachers
            if (password === teacherPwd) {
                onLogin(Role.TEACHER);
            } else {
                setError('Invalid Teacher Password');
            }
        }
    };

    return (
        <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
            <div className="w-full max-w-4xl bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col md:flex-row">
                
                {/* Left Side: School Branding */}
                <div className="md:w-1/2 bg-blue-900 text-white p-8 md:p-12 flex flex-col justify-between relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
                         <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
                            <path fill="#FFFFFF" d="M44.7,-76.4C58.9,-69.2,71.8,-59.1,79.6,-46.9C87.4,-34.7,90.1,-20.4,85.8,-7.1C81.5,6.2,70.2,18.5,60.5,29.6C50.8,40.7,42.7,50.6,33.4,58.5C24.1,66.4,13.6,72.3,1.9,69C-9.8,65.7,-22.7,53.2,-34.3,42.3C-45.9,31.4,-56.3,22.1,-63.4,10.2C-70.5,-1.7,-74.3,-16.2,-69.5,-28.9C-64.7,-41.6,-51.3,-52.5,-37.9,-60.2C-24.5,-67.9,-11.1,-72.4,1.8,-75.5C14.7,-78.6,29.4,-80.3,44.7,-76.4Z" transform="translate(100 100)" />
                        </svg>
                    </div>
                    
                    <div className="z-10 text-center md:text-left">
                        {settings?.logoUrl ? (
                            <img src={settings.logoUrl} alt="Logo" className="h-20 w-20 object-contain bg-white rounded-full p-1 mb-6 inline-block md:block" />
                        ) : (
                            <div className="bg-white/10 p-4 rounded-full inline-block mb-6 md:block w-fit">
                                <School className="w-12 h-12 text-white" />
                            </div>
                        )}
                        <h1 className="text-2xl md:text-3xl font-bold leading-tight mb-2">{schoolName}</h1>
                        <p className="text-blue-200">Fee Management System</p>
                    </div>
                    
                    <div className="z-10 mt-12 md:mt-0">
                        <p className="text-xs text-blue-300 uppercase tracking-widest mb-1">Powered By</p>
                        <p className="text-sm font-semibold">{DEVELOPER_CREDIT}</p>
                    </div>
                </div>

                {/* Right Side: Login Forms */}
                <div className="md:w-1/2 p-8 md:p-12 bg-white flex flex-col justify-center">
                    
                    {view === 'PARENT' ? (
                        <div className="animate-in fade-in slide-in-from-right duration-300">
                            <div className="mb-8">
                                <h2 className="text-2xl font-bold text-gray-800 mb-2">Student Portal</h2>
                                <p className="text-gray-500">Enter your Account Number to check fees and pay online.</p>
                            </div>

                            <form onSubmit={handleLoginSubmit} className="space-y-6">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Student Account No.</label>
                                    <div className="relative">
                                        <input
                                            type="text"
                                            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition"
                                            placeholder="e.g. A1001"
                                            value={accountNo}
                                            onChange={(e) => setAccountNo(e.target.value)}
                                            autoFocus
                                        />
                                        <User className="absolute left-3 top-3.5 text-gray-400" size={18} />
                                    </div>
                                </div>

                                {error && <p className="text-red-500 text-sm font-medium flex items-center gap-1"><span className="block w-1.5 h-1.5 bg-red-500 rounded-full"></span> {error}</p>}

                                <button
                                    type="submit"
                                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg transition-all flex items-center justify-center gap-2 group"
                                >
                                    Check Fee <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                                </button>
                            </form>

                            <div className="mt-8 text-center pt-6 border-t">
                                <p className="text-gray-400 text-sm mb-3">School Staff?</p>
                                <button 
                                    onClick={() => setView('STAFF')} 
                                    className="text-blue-600 font-semibold hover:underline text-sm"
                                >
                                    Login as Teacher or Admin
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="animate-in fade-in slide-in-from-right duration-300">
                             <div className="mb-6">
                                <button onClick={() => setView('PARENT')} className="text-gray-400 text-sm hover:text-gray-600 mb-4 flex items-center gap-1">
                                    ← Back to Student Login
                                </button>
                                <h2 className="text-2xl font-bold text-gray-800 mb-2">Staff Login</h2>
                                <p className="text-gray-500 text-sm">Restricted access area.</p>
                            </div>

                            {/* Role Selection Tabs */}
                            <div className="flex bg-gray-100 p-1 rounded-lg mb-6">
                                <button 
                                    type="button"
                                    onClick={() => { setSelectedStaffRole(Role.ADMIN); setError(''); }}
                                    className={`flex-1 text-sm font-medium py-2 rounded-md transition-all ${selectedStaffRole === Role.ADMIN ? 'bg-white shadow text-blue-700' : 'text-gray-500 hover:text-gray-700'}`}
                                >
                                    Admin
                                </button>
                                <button 
                                    type="button"
                                    onClick={() => { setSelectedStaffRole(Role.ACCOUNTANT); setError(''); }}
                                    className={`flex-1 text-sm font-medium py-2 rounded-md transition-all ${selectedStaffRole === Role.ACCOUNTANT ? 'bg-white shadow text-blue-700' : 'text-gray-500 hover:text-gray-700'}`}
                                >
                                    Accountant
                                </button>
                                <button 
                                    type="button"
                                    onClick={() => { setSelectedStaffRole(Role.TEACHER); setError(''); }}
                                    className={`flex-1 text-sm font-medium py-2 rounded-md transition-all ${selectedStaffRole === Role.TEACHER ? 'bg-white shadow text-blue-700' : 'text-gray-500 hover:text-gray-700'}`}
                                >
                                    Teacher
                                </button>
                            </div>

                            <form onSubmit={handleLoginSubmit} className="space-y-4">
                                {selectedStaffRole !== Role.TEACHER && (
                                    <div>
                                        <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Username</label>
                                        <div className="relative">
                                            <input
                                                type="text"
                                                className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                                value={username}
                                                onChange={(e) => setUsername(e.target.value)}
                                            />
                                            <User className="absolute left-3 top-3 text-gray-400" size={16} />
                                        </div>
                                    </div>
                                )}
                                
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Password</label>
                                    <div className="relative">
                                        <input
                                            type="password"
                                            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                        />
                                        <Lock className="absolute left-3 top-3 text-gray-400" size={16} />
                                    </div>
                                </div>

                                {error && <p className="text-red-500 text-sm font-medium">{error}</p>}

                                <button
                                    type="submit"
                                    className="w-full bg-slate-800 hover:bg-slate-900 text-white font-bold py-3 rounded-lg transition-all flex items-center justify-center gap-2"
                                >
                                    {selectedStaffRole === Role.TEACHER ? 'View Records' : 'Access Panel'}
                                </button>
                            </form>
                        </div>
                    )}

                </div>
            </div>
        </div>
    );
};

export default Login;