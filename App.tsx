import React, { useState, useEffect } from 'react';
import { Role, Student, ClassFeeStructure, Transaction, FeeType, PaymentProof, SchoolSettings, ACADEMIC_MONTHS } from './types';
import { INITIAL_SETTINGS } from './constants';
import { loadData, saveData } from './services/storageService';
import Login from './components/Login';
import AdminPanel from './components/AdminPanel';
import AccountantPanel from './components/AccountantPanel';
import StudentPanel from './components/StudentPanel';
import TeacherPanel from './components/TeacherPanel';
import LoadingScreen from './components/LoadingScreen';
import { LogOut } from 'lucide-react';

const App: React.FC = () => {
    const [currentRole, setCurrentRole] = useState<Role>(Role.NONE);
    const [loggedInStudent, setLoggedInStudent] = useState<Student | null>(null);

    // Data State
    const [students, setStudents] = useState<Student[]>([]);
    const [classes, setClasses] = useState<ClassFeeStructure[]>([]);
    const [settings, setSettings] = useState<SchoolSettings>(INITIAL_SETTINGS);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);

    // Initial Load
    useEffect(() => {
        const initApp = async () => {
            setIsLoading(true);
            try {
                const data = await loadData();
                setStudents(data.students);
                setClasses(data.classes);
                setSettings(data.settings);
            } catch (e) {
                console.error("Initialization error", e);
                alert("Failed to load data from server.");
            } finally {
                setIsLoading(false);
            }
        };
        initApp();
    }, []);

    // Save data on change with Debounce
    useEffect(() => {
        if (isLoading) return;

        // Debounce save to prevent freezing UI on every keystroke and show "Saving" indicator
        const timer = setTimeout(async () => {
            setIsSaving(true);
            await saveData(students, classes, settings);
            // Keep the "Saving" indicator visible for at least a moment for better UX
            setTimeout(() => setIsSaving(false), 800);
        }, 1000);

        return () => clearTimeout(timer);
    }, [students, classes, settings, isLoading]);

    const handleLogin = (role: Role, data?: any) => {
        if (role === Role.PARENT && data?.accountNo) {
            const foundStudent = students.find(s => s.accountNo.toLowerCase() === data.accountNo.toLowerCase());
            if (foundStudent) {
                setLoggedInStudent(foundStudent);
                setCurrentRole(role);
            } else {
                alert("Account Number not found!");
            }
        } else {
            setCurrentRole(role);
        }
    };

    const handleLogout = () => {
        setCurrentRole(Role.NONE);
        setLoggedInStudent(null);
    };

    // --- Admin Logic ---
    const handleAddStudent = (student: Student) => {
        setStudents(prev => [...prev, student]);
    };

    const handleBulkAddStudents = (newStudents: Student[]) => {
        setStudents(prev => [...prev, ...newStudents]);
    };

    const handleUpdateStudent = (updatedStudent: Student) => {
        setStudents(prev => prev.map(s => s.id === updatedStudent.id ? updatedStudent : s));
    };

    const handleDeleteStudent = (studentId: string) => {
        setStudents(prev => prev.filter(s => s.id !== studentId));
    };

    const handleUpdateClassFee = (updatedClass: ClassFeeStructure) => {
        setClasses(prev => prev.map(c => c.classId === updatedClass.classId ? updatedClass : c));
    };

    // --- Transaction Management (Admin) ---
    const handleUpdateTransaction = (studentId: string, updatedTx: Transaction) => {
        setStudents(prev => prev.map(s => {
            if (s.id !== studentId) return s;
            const updatedTransactions = s.transactions.map(t => t.id === updatedTx.id ? updatedTx : t);
            return { ...s, transactions: updatedTransactions };
        }));
    };

    const handleDeleteTransaction = (studentId: string, transactionId: string) => {
        setStudents(prev => prev.map(s => {
            if (s.id !== studentId) return s;
            const updatedTransactions = s.transactions.filter(t => t.id !== transactionId);
            return { ...s, transactions: updatedTransactions };
        }));
    };

    const handlePromoteStudents = (fromClassId: string, toClassId: string, oldSession: string, newSession: string) => {
        const feeStruct = classes.find(c => c.classId === fromClassId);
        if (!feeStruct) return;

        // Verify students exist to promote
        const eligibleStudents = students.filter(s => s.currentClassId === fromClassId && s.session === oldSession);
        if (eligibleStudents.length === 0) {
            alert("No students found in the selected class and session.");
            return;
        }

        const updatedStudents = students.map(student => {
            if (student.currentClassId === fromClassId && student.session === oldSession) {
                // 1. Calculate Tuition Arrears based on Unpaid Months
                // We count unique months paid in the old session
                const paidMonths = new Set<string>();
                student.transactions
                    .filter(t => t.session === oldSession)
                    .forEach(t => t.monthsPaid?.forEach(m => paidMonths.add(m)));
                
                // Assuming standard 12-month academic year
                const unpaidMonthsCount = Math.max(0, ACADEMIC_MONTHS.length - paidMonths.size);
                const tuitionDebt = unpaidMonthsCount * feeStruct.tuitionFee;

                // 2. Calculate Annual & Practical Arrears
                // Check if FeeType.ANNUAL was present in any transaction for this session
                const hasPaidAnnual = student.transactions.some(t => 
                    t.session === oldSession && t.feeTypesIncluded.includes(FeeType.ANNUAL)
                );
                const annualDebt = hasPaidAnnual ? 0 : feeStruct.annualCharge;

                // Check if FeeType.PRACTICAL was present
                const hasPaidPractical = student.transactions.some(t => 
                    t.session === oldSession && t.feeTypesIncluded.includes(FeeType.PRACTICAL)
                );
                const practicalDebt = hasPaidPractical ? 0 : feeStruct.practicalCharge;

                // 3. Calculate New Back Balance
                // Existing Back Balance (outstanding) + New Debts from current year
                const newBackBalance = student.backBalance + tuitionDebt + annualDebt + practicalDebt;

                return {
                    ...student,
                    currentClassId: toClassId,
                    session: newSession,
                    backBalance: newBackBalance, // Updates logic: Dues become back balance
                    transactions: student.transactions, 
                    paymentProofs: student.paymentProofs || []
                };
            }
            return student;
        });

        setStudents(updatedStudents);
        alert(`Promotion Complete! ${eligibleStudents.length} students promoted from Class ${feeStruct.className} to Class ${classes.find(c=>c.classId===toClassId)?.className}. Unpaid dues added to Back Balance.`);
    };

    const handleVerifyPayment = (studentId: string, proofId: string, action: 'APPROVE' | 'REJECT') => {
        setStudents(prev => prev.map(s => {
            if (s.id !== studentId) return s;
            const proof = s.paymentProofs.find(p => p.id === proofId);
            if(!proof) return s;

            let updatedStudent = { ...s };
            updatedStudent.paymentProofs = s.paymentProofs.map(p => 
                p.id === proofId ? { ...p, status: action === 'APPROVE' ? 'APPROVED' : 'REJECTED' } : p
            );

            if (action === 'APPROVE' && proof.status !== 'APPROVED') {
                const newTransaction: Transaction = {
                    id: Date.now().toString(),
                    studentId: s.id,
                    date: new Date().toISOString().split('T')[0],
                    amount: proof.amount,
                    monthsPaid: [],
                    feeTypesIncluded: [FeeType.BACK_BALANCE],
                    remarks: 'Online Payment Approved',
                    session: s.session
                };

                updatedStudent.transactions = [...s.transactions, newTransaction];
                if(s.backBalance > 0) {
                    updatedStudent.backBalance = Math.max(0, s.backBalance - proof.amount);
                }
            }
            return updatedStudent;
        }));
    };

    const handleUpdateSettings = (newSettings: SchoolSettings) => {
        setSettings(newSettings);
    };

    // --- Accountant Logic ---
    const handleCollectFee = (studentId: string, transaction: Transaction, newBackBalance: number) => {
        setStudents(prev => prev.map(s => {
            if (s.id === studentId) {
                return {
                    ...s,
                    backBalance: newBackBalance,
                    transactions: [...s.transactions, transaction]
                };
            }
            return s;
        }));
    };

    // --- Student Logic ---
    const handleUploadProof = (proof: PaymentProof) => {
        if(!loggedInStudent) return;
        setStudents(prev => prev.map(s => {
            if(s.id === loggedInStudent.id) {
                return { ...s, paymentProofs: [...(s.paymentProofs || []), proof] };
            }
            return s;
        }));
    }

    if (isLoading) {
        return <LoadingScreen message="Connecting to School Database..." />;
    }

    if (currentRole === Role.NONE) {
        return <Login onLogin={handleLogin} settings={settings} />;
    }

    return (
        <div className="min-h-screen flex flex-col bg-slate-50 font-sans relative">
            <header className="bg-slate-900 text-white p-4 shadow-md flex justify-between items-center sticky top-0 z-40">
                <div className="flex items-center gap-3">
                    {settings.logoUrl && (
                        <img 
                            src={settings.logoUrl} 
                            alt="Logo" 
                            className="h-10 w-10 object-contain bg-white rounded-full p-0.5"
                        />
                    )}
                    <div>
                        <h1 className="text-lg md:text-xl font-bold truncate max-w-[200px] md:max-w-none leading-tight">
                            {settings.schoolName}
                        </h1>
                        <span className="text-[10px] md:text-xs text-slate-400 px-2 py-0.5 rounded bg-slate-800 border border-slate-700 uppercase tracking-wide">
                            {currentRole === Role.PARENT ? 'Student View' : `${currentRole === Role.TEACHER ? 'Teacher' : currentRole} Panel`}
                        </span>
                    </div>
                </div>
                <button 
                    onClick={handleLogout}
                    className="flex items-center gap-2 text-sm bg-red-600 hover:bg-red-700 px-3 py-1.5 rounded transition shadow"
                >
                    <LogOut size={16} /> <span className="hidden md:inline">Logout</span>
                </button>
            </header>

            <main className="flex-1 overflow-auto">
                {currentRole === Role.ADMIN && (
                    <AdminPanel 
                        students={students} 
                        classes={classes} 
                        settings={settings}
                        onAddStudent={handleAddStudent}
                        onBulkAddStudents={handleBulkAddStudents}
                        onUpdateClassFee={handleUpdateClassFee}
                        onPromoteStudents={handlePromoteStudents}
                        onVerifyPayment={handleVerifyPayment}
                        onUpdateSettings={handleUpdateSettings}
                        onUpdateStudent={handleUpdateStudent}
                        onDeleteStudent={handleDeleteStudent}
                        onUpdateTransaction={handleUpdateTransaction}
                        onDeleteTransaction={handleDeleteTransaction}
                    />
                )}
                {currentRole === Role.ACCOUNTANT && (
                    <AccountantPanel 
                        students={students} 
                        classes={classes}
                        onCollectFee={handleCollectFee}
                        settings={settings}
                    />
                )}
                {currentRole === Role.TEACHER && (
                    <TeacherPanel 
                        students={students} 
                        classes={classes}
                    />
                )}
                {currentRole === Role.PARENT && loggedInStudent && (
                    <StudentPanel
                        student={students.find(s => s.id === loggedInStudent.id) || loggedInStudent}
                        classes={classes}
                        onUploadProof={handleUploadProof}
                        settings={settings}
                    />
                )}
            </main>

            {isSaving && (
                <div className="fixed bottom-6 right-6 z-50">
                    <LoadingScreen fullScreen={false} message="Saving changes..." />
                </div>
            )}
        </div>
    );
};

export default App;