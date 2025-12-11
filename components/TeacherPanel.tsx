import React, { useState, useMemo } from 'react';
import { Student, ClassFeeStructure, ACADEMIC_MONTHS, FeeType } from '../types';
import { Search, User, Calendar, CheckCircle, XCircle, Clock, AlertCircle, TrendingUp } from 'lucide-react';

interface TeacherPanelProps {
    students: Student[];
    classes: ClassFeeStructure[];
}

const TeacherPanel: React.FC<TeacherPanelProps> = ({ students, classes }) => {
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);

    const filteredStudents = students.filter(s => 
        (s.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
        s.accountNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.fatherName.toLowerCase().includes(searchQuery.toLowerCase())) && searchQuery.length > 0
    );

    const activeStudent = useMemo(() => 
        students.find(s => s.id === selectedStudentId) || null
    , [students, selectedStudentId]);

    const activeClassFee = useMemo(() => 
        activeStudent ? classes.find(c => c.classId === activeStudent.currentClassId) : null
    , [activeStudent, classes]);

    // Identify paid months for current session
    const paidMonths = useMemo(() => {
        if (!activeStudent) return [];
        const paid = new Set<string>();
        activeStudent.transactions
            .filter(t => t.session === activeStudent.session)
            .forEach(t => {
                t.monthsPaid?.forEach(m => paid.add(m));
            });
        return Array.from(paid);
    }, [activeStudent]);

    // Calculate Detailed Fee Status
    const feeStatus = useMemo(() => {
        if (!activeStudent || !activeClassFee) return null;

        const isAnnualPaid = activeStudent.transactions.some(t => 
            t.session === activeStudent.session && t.feeTypesIncluded.includes(FeeType.ANNUAL)
        );
        const isPracticalPaid = activeStudent.transactions.some(t => 
            t.session === activeStudent.session && t.feeTypesIncluded.includes(FeeType.PRACTICAL)
        );

        // Calculate Pending Tuition
        const unpaidMonthsList = ACADEMIC_MONTHS.filter(m => !paidMonths.includes(m));
        const pendingTuition = unpaidMonthsList.length * activeClassFee.tuitionFee;

        // Calculate Other Pending
        const pendingAnnual = isAnnualPaid ? 0 : activeClassFee.annualCharge;
        const pendingPractical = isPracticalPaid ? 0 : activeClassFee.practicalCharge;
        
        // Total Estimated Liability (Assuming all months are eventually due)
        const totalPending = activeStudent.backBalance + pendingTuition + pendingAnnual + pendingPractical;

        return {
            isAnnualPaid,
            isPracticalPaid,
            unpaidMonthsList,
            pendingTuition,
            pendingAnnual,
            pendingPractical,
            totalPending
        };
    }, [activeStudent, activeClassFee, paidMonths]);

    return (
        <div className="p-4 md:p-6 max-w-7xl mx-auto flex flex-col lg:flex-row gap-6 pb-24 h-[calc(100vh-80px)]">
            {/* Search Sidebar */}
            <div className="w-full lg:w-1/3 flex flex-col gap-4">
                <div className="bg-white p-4 rounded-xl shadow-sm border h-full flex flex-col">
                    <h2 className="text-xl font-bold mb-4 flex items-center gap-2 text-indigo-800">
                        <Search size={20}/> Student Search
                    </h2>
                    <input 
                        className="w-full border p-3 rounded-lg mb-4 focus:ring-2 focus:ring-indigo-500 outline-none bg-gray-50" 
                        placeholder="Name, Account No, or Father's Name..."
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                        autoFocus
                    />
                    <div className="flex-1 overflow-y-auto space-y-2 pr-1">
                        {filteredStudents.length === 0 && searchQuery.length > 0 && (
                            <p className="text-gray-500 text-center py-4">No students found.</p>
                        )}
                        {filteredStudents.map(s => (
                            <div 
                                key={s.id} 
                                onClick={() => setSelectedStudentId(s.id)}
                                className={`p-3 border rounded-lg cursor-pointer transition flex justify-between items-center group
                                    ${activeStudent?.id === s.id ? 'bg-indigo-50 border-indigo-500 shadow-sm' : 'hover:bg-gray-50 border-gray-200'}`}
                            >
                                <div>
                                    <div className="font-bold text-gray-800">{s.name}</div>
                                    <div className="text-xs text-gray-500">
                                        Acc: {s.accountNo} • {classes.find(c=>c.classId===s.currentClassId)?.className}
                                    </div>
                                </div>
                                <div className="text-indigo-400 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <User size={16} />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Detail View */}
            <div className="w-full lg:w-2/3">
                {activeStudent && activeClassFee && feeStatus ? (
                    <div className="bg-white rounded-xl shadow-lg border overflow-hidden h-full flex flex-col">
                        {/* Header */}
                        <div className="bg-indigo-600 p-6 text-white shrink-0">
                            <div className="flex justify-between items-start">
                                <div>
                                    <h2 className="text-3xl font-bold">{activeStudent.name}</h2>
                                    <p className="opacity-90 mt-1 flex items-center gap-2">
                                        <User size={16} /> Father: {activeStudent.fatherName}
                                    </p>
                                </div>
                                <div className="text-right bg-indigo-700 px-4 py-2 rounded-lg">
                                    <div className="text-xs uppercase tracking-wider opacity-75">Class</div>
                                    <div className="text-xl font-bold">{activeClassFee.className}</div>
                                </div>
                            </div>
                        </div>

                        <div className="p-6 overflow-y-auto">
                            {/* Summary Cards */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                                <div className="bg-blue-50 p-4 rounded-lg border border-blue-100 flex flex-col justify-between">
                                    <div className="text-blue-600 mb-2"><Clock size={20} /></div>
                                    <div>
                                        <p className="text-sm text-blue-500 font-medium">Current Session</p>
                                        <p className="text-xl font-bold text-blue-900">{activeStudent.session}</p>
                                    </div>
                                </div>
                                <div className="bg-purple-50 p-4 rounded-lg border border-purple-100 flex flex-col justify-between">
                                    <div className="text-purple-600 mb-2"><TrendingUp size={20} /></div>
                                    <div>
                                        <p className="text-sm text-purple-500 font-medium">Total Paid (This Session)</p>
                                        <p className="text-xl font-bold text-purple-900">
                                            ₹{activeStudent.transactions
                                                .filter(t => t.session === activeStudent.session)
                                                .reduce((sum, t) => sum + t.amount, 0)}
                                        </p>
                                    </div>
                                </div>
                                <div className={`p-4 rounded-lg border flex flex-col justify-between ${feeStatus.totalPending > 0 ? 'bg-red-50 border-red-100' : 'bg-green-50 border-green-100'}`}>
                                    <div className={`${feeStatus.totalPending > 0 ? 'text-red-600' : 'text-green-600'} mb-2`}>
                                        {feeStatus.totalPending > 0 ? <AlertCircle size={20} /> : <CheckCircle size={20} />}
                                    </div>
                                    <div>
                                        <p className={`text-sm font-medium ${feeStatus.totalPending > 0 ? 'text-red-500' : 'text-green-500'}`}>Total Estimated Due</p>
                                        <p className={`text-xl font-bold ${feeStatus.totalPending > 0 ? 'text-red-900' : 'text-green-900'}`}>
                                            ₹{feeStatus.totalPending}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Detailed Fee Breakdown */}
                            <div className="mb-8">
                                <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2 border-b pb-2">
                                    <AlertCircle size={18} /> Fee Breakdown
                                </h3>
                                <div className="bg-white border rounded-lg overflow-hidden">
                                    <table className="w-full text-sm text-left">
                                        <thead className="bg-gray-50 text-gray-600 font-medium">
                                            <tr>
                                                <th className="p-3">Fee Type</th>
                                                <th className="p-3">Status</th>
                                                <th className="p-3 text-right">Pending Amount</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y">
                                            {/* Back Balance */}
                                            <tr>
                                                <td className="p-3 font-medium">Back Balance (Arrears)</td>
                                                <td className="p-3">
                                                    {activeStudent.backBalance > 0 ? (
                                                        <span className="text-red-600 flex items-center gap-1"><XCircle size={14}/> Unpaid</span>
                                                    ) : (
                                                        <span className="text-green-600 flex items-center gap-1"><CheckCircle size={14}/> Cleared</span>
                                                    )}
                                                </td>
                                                <td className="p-3 text-right font-bold text-gray-800">₹{activeStudent.backBalance}</td>
                                            </tr>
                                            {/* Tuition */}
                                            <tr>
                                                <td className="p-3 font-medium">Tuition Fee ({feeStatus.unpaidMonthsList.length} months)</td>
                                                <td className="p-3">
                                                    {feeStatus.pendingTuition > 0 ? (
                                                        <span className="text-orange-600 text-xs">
                                                            Pending: {feeStatus.unpaidMonthsList.slice(0, 3).join(', ')} {feeStatus.unpaidMonthsList.length > 3 ? `+${feeStatus.unpaidMonthsList.length - 3} more` : ''}
                                                        </span>
                                                    ) : (
                                                        <span className="text-green-600 flex items-center gap-1"><CheckCircle size={14}/> All Paid</span>
                                                    )}
                                                </td>
                                                <td className="p-3 text-right font-bold text-gray-800">₹{feeStatus.pendingTuition}</td>
                                            </tr>
                                            {/* Annual */}
                                            <tr>
                                                <td className="p-3 font-medium">Annual Charge</td>
                                                <td className="p-3">
                                                    {feeStatus.isAnnualPaid ? (
                                                        <span className="text-green-600 flex items-center gap-1 bg-green-50 px-2 py-0.5 rounded-full w-fit text-xs font-bold">PAID</span>
                                                    ) : (
                                                         <span className="text-red-600 flex items-center gap-1 bg-red-50 px-2 py-0.5 rounded-full w-fit text-xs font-bold">PENDING</span>
                                                    )}
                                                </td>
                                                <td className="p-3 text-right font-bold text-gray-800">₹{feeStatus.pendingAnnual}</td>
                                            </tr>
                                            {/* Practical */}
                                            <tr>
                                                <td className="p-3 font-medium">Practical Charge</td>
                                                <td className="p-3">
                                                     {feeStatus.isPracticalPaid ? (
                                                        <span className="text-green-600 flex items-center gap-1 bg-green-50 px-2 py-0.5 rounded-full w-fit text-xs font-bold">PAID</span>
                                                    ) : (
                                                         <span className="text-red-600 flex items-center gap-1 bg-red-50 px-2 py-0.5 rounded-full w-fit text-xs font-bold">PENDING</span>
                                                    )}
                                                </td>
                                                <td className="p-3 text-right font-bold text-gray-800">₹{feeStatus.pendingPractical}</td>
                                            </tr>
                                            {/* Total */}
                                            <tr className="bg-gray-50">
                                                <td className="p-3 font-bold text-gray-900" colSpan={2}>Total Payable Liability</td>
                                                <td className="p-3 text-right font-bold text-xl text-red-700">₹{feeStatus.totalPending}</td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>
                            </div>

                            {/* Tuition Grid */}
                            <div className="mb-8">
                                <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                                    <Calendar size={18} /> Tuition Fee Status
                                </h3>
                                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
                                    {ACADEMIC_MONTHS.map(month => {
                                        const isPaid = paidMonths.includes(month);
                                        return (
                                            <div 
                                                key={month} 
                                                className={`
                                                    relative p-3 rounded-lg border text-sm font-medium text-center transition-all
                                                    ${isPaid 
                                                        ? 'bg-green-100 border-green-300 text-green-800 shadow-sm' 
                                                        : 'bg-white border-gray-200 text-gray-400 hover:bg-gray-50'}
                                                `}
                                            >
                                                {month}
                                                {isPaid ? (
                                                    <div className="absolute top-1 right-1 text-green-600">
                                                        <CheckCircle size={12} />
                                                    </div>
                                                ) : (
                                                    <div className="absolute top-1 right-1 text-red-300">
                                                        <XCircle size={12} />
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Transaction History */}
                            <div>
                                <h3 className="font-bold text-gray-800 mb-4 border-b pb-2">Payment History</h3>
                                <div className="space-y-3">
                                    {activeStudent.transactions.length === 0 ? (
                                        <p className="text-gray-400 italic">No transactions recorded.</p>
                                    ) : (
                                        [...activeStudent.transactions].reverse().map(t => (
                                            <div key={t.id} className="flex justify-between items-center p-3 bg-gray-50 rounded border hover:bg-gray-100 transition">
                                                <div>
                                                    <div className="font-semibold text-gray-800">{t.date}</div>
                                                    <div className="text-xs text-gray-500">
                                                        {t.feeTypesIncluded.join(', ')} 
                                                        {t.monthsPaid?.length > 0 && ` • ${t.monthsPaid.join(', ')}`}
                                                    </div>
                                                    {t.concession && t.concession > 0 && (
                                                        <div className="text-xs text-orange-600 font-medium mt-0.5">
                                                            Discount: ₹{t.concession}
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="text-right">
                                                    <div className="font-mono font-bold text-green-600">
                                                        ₹{t.amount}
                                                    </div>
                                                    {t.concession && t.concession > 0 && <div className="text-xs text-gray-400 line-through">₹{t.amount + t.concession}</div>}
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="h-full flex items-center justify-center text-gray-400 flex-col bg-slate-50 rounded-xl border-2 border-dashed border-gray-200 p-12">
                        <User size={64} className="mb-4 opacity-20" />
                        <p className="text-lg font-medium">Select a student to view records</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default TeacherPanel;