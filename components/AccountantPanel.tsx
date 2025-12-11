import React, { useState, useEffect, useMemo } from 'react';
import { Student, ClassFeeStructure, ACADEMIC_MONTHS, FeeType, Transaction, SchoolSettings } from '../types';
import { Search, Printer, History, MessageSquare, Lock, CheckCircle, AlertCircle, TrendingDown, Download, Bus } from 'lucide-react';
import { generateFeeReminder } from '../services/geminiService';
import { downloadReceipt } from '../services/receiptService';

interface AccountantPanelProps {
    students: Student[];
    classes: ClassFeeStructure[];
    onCollectFee: (studentId: string, transaction: Transaction, newBackBalance: number) => void;
    settings: SchoolSettings;
}

const AccountantPanel: React.FC<AccountantPanelProps> = ({ students, classes, onCollectFee, settings }) => {
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
    const [selectedMonths, setSelectedMonths] = useState<string[]>([]);
    const [includeAnnual, setIncludeAnnual] = useState(false);
    const [includePractical, setIncludePractical] = useState(false);
    const [includeAdmission, setIncludeAdmission] = useState(false);
    const [payingBackBalance, setPayingBackBalance] = useState<string>(''); 
    const [concessionAmount, setConcessionAmount] = useState<string>(''); 
    const [classFee, setClassFee] = useState<ClassFeeStructure | undefined>(undefined);
    const [aiMessage, setAiMessage] = useState<string | null>(null);

    // Derive active student
    const activeStudent = useMemo(() => 
        students.find(s => s.id === selectedStudentId) || null
    , [students, selectedStudentId]);

    useEffect(() => {
        if (activeStudent) {
            const feeStruct = classes.find(c => c.classId === activeStudent.currentClassId);
            setClassFee(feeStruct);
            setPayingBackBalance('');
            setConcessionAmount('');
            setSelectedMonths([]);
            setIncludeAnnual(false);
            setIncludePractical(false);
            setIncludeAdmission(false);
            setAiMessage(null);
        }
    }, [activeStudent?.id, classes]);

    // Derived states for One-time fee locking
    const isAnnualPaid = useMemo(() => 
        activeStudent?.transactions.some(t => t.session === activeStudent.session && t.feeTypesIncluded.includes(FeeType.ANNUAL))
    , [activeStudent]);

    const isPracticalPaid = useMemo(() => 
        activeStudent?.transactions.some(t => t.session === activeStudent.session && t.feeTypesIncluded.includes(FeeType.PRACTICAL))
    , [activeStudent]);

    const isAdmissionPaid = useMemo(() => 
        activeStudent?.transactions.some(t => t.session === activeStudent.session && t.feeTypesIncluded.includes(FeeType.ADMISSION))
    , [activeStudent]);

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

    const filteredStudents = students.filter(s => 
        (s.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
        s.accountNo.toLowerCase().includes(searchQuery.toLowerCase())) && searchQuery.length > 0
    );

    const calculateCurrentSessionTotal = () => {
        if (!classFee || !activeStudent) return 0;
        let total = 0;
        
        // Tuition + Bus (Month wise)
        const tuition = classFee.tuitionFee;
        const bus = activeStudent.monthlyBusFee || 0;
        total += selectedMonths.length * (tuition + bus);

        if (includeAnnual) total += classFee.annualCharge;
        if (includePractical) total += classFee.practicalCharge;
        if (includeAdmission) total += classFee.admissionFee;
        return total;
    };

    const calculateSubTotal = () => {
        return calculateCurrentSessionTotal() + (Number(payingBackBalance) || 0);
    };

    const calculateTotal = () => {
        const subTotal = calculateSubTotal();
        const concession = Number(concessionAmount) || 0;
        return Math.max(0, subTotal - concession);
    };

    const handleCollectFee = () => {
        if (!activeStudent || !classFee) return;
        const totalAmount = calculateTotal();
        const concession = Number(concessionAmount) || 0;

        if (totalAmount <= 0 && concession === 0) return alert("Total amount must be greater than 0");

        const backBalanceAmount = Number(payingBackBalance) || 0;

        const feeTypes: FeeType[] = [];
        if (selectedMonths.length > 0) {
            feeTypes.push(FeeType.TUITION);
            if ((activeStudent.monthlyBusFee || 0) > 0) {
                feeTypes.push(FeeType.BUS);
            }
        }
        if (includeAnnual) feeTypes.push(FeeType.ANNUAL);
        if (includePractical) feeTypes.push(FeeType.PRACTICAL);
        if (includeAdmission) feeTypes.push(FeeType.ADMISSION);
        if (backBalanceAmount > 0) feeTypes.push(FeeType.BACK_BALANCE);

        const newTransaction: Transaction = {
            id: Date.now().toString(),
            studentId: activeStudent.id,
            date: new Date().toISOString().split('T')[0],
            amount: totalAmount,
            concession: concession > 0 ? concession : undefined,
            monthsPaid: selectedMonths,
            feeTypesIncluded: feeTypes,
            remarks: concession > 0 ? `Paid at counter (Concession: ₹${concession})` : 'Paid at counter',
            session: activeStudent.session
        };

        const remainingBackBalance = activeStudent.backBalance - backBalanceAmount;
        const finalBackBalance = Math.max(0, remainingBackBalance);

        // Download PDF Receipt
        downloadReceipt(activeStudent, newTransaction, settings, classFee);

        onCollectFee(activeStudent.id, newTransaction, finalBackBalance);
        
        // Reset form
        setSelectedMonths([]);
        setPayingBackBalance('');
        setConcessionAmount('');
        setIncludeAnnual(false);
        setIncludePractical(false);
        setIncludeAdmission(false);
    };

    const handleGenerateReminder = async () => {
        if (!activeStudent) return;
        setAiMessage("Generating...");
        const estimatedDue = activeStudent.backBalance + (classFee ? classFee.tuitionFee : 0);
        const msg = await generateFeeReminder(activeStudent, estimatedDue);
        setAiMessage(msg);
    }

    return (
        <div className="p-4 md:p-6 max-w-7xl mx-auto flex flex-col lg:flex-row gap-6 pb-24">
            {/* Search List */}
            <div className="w-full lg:w-1/3 space-y-4">
                <div className="bg-white p-4 rounded-xl shadow-sm border">
                    <h2 className="text-xl font-bold mb-4 flex items-center gap-2 text-gray-800">
                        <Search size={20}/> Find Student
                    </h2>
                    <input 
                        className="w-full border p-2 rounded-lg mb-2 focus:ring-2 focus:ring-blue-500 outline-none" 
                        placeholder="Search Name or Account No..."
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                    />
                    <div className="max-h-60 lg:max-h-96 overflow-y-auto">
                        {filteredStudents.map(s => (
                            <div 
                                key={s.id} 
                                onClick={() => setSelectedStudentId(s.id)}
                                className={`p-3 border-b cursor-pointer hover:bg-blue-50 transition rounded-md ${activeStudent?.id === s.id ? 'bg-blue-100 border-l-4 border-blue-600' : ''}`}
                            >
                                <div className="font-bold text-gray-800">{s.name}</div>
                                <div className="text-xs text-gray-500">Acc: {s.accountNo} | Class: {classes.find(c=>c.classId===s.currentClassId)?.className}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Fee Collection */}
            <div className="w-full lg:w-2/3">
                {activeStudent && classFee ? (
                    <div className="bg-white p-4 md:p-6 rounded-xl shadow-lg border">
                        <div className="flex flex-col md:flex-row justify-between items-start mb-6 border-b pb-4 gap-4">
                            <div>
                                <h2 className="text-2xl font-bold text-gray-900">{activeStudent.name}</h2>
                                <p className="text-gray-600 text-sm">Account No: {activeStudent.accountNo}</p>
                            </div>
                            <div className="text-left md:text-right">
                                <span className="block text-sm text-gray-500">Class</span>
                                <span className="text-xl font-bold text-blue-600">{classFee.className}</span>
                            </div>
                        </div>

                        {activeStudent.backBalance > 0 ? (
                            <div className="bg-red-50 border border-red-200 p-4 rounded-lg mb-6">
                                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-2 gap-2">
                                    <div className="flex items-center gap-2">
                                        <AlertCircle className="text-red-600" size={20} />
                                        <div>
                                            <h3 className="text-red-800 font-bold">Outstanding Back Balance</h3>
                                            <p className="text-red-600 text-xs">Arrears from previous sessions</p>
                                        </div>
                                    </div>
                                    <span className="text-red-700 font-bold text-xl">₹{activeStudent.backBalance}</span>
                                </div>
                                
                                <div className="mt-3 flex items-center gap-3">
                                    <div className="flex-1 relative">
                                        <span className="absolute left-3 top-2.5 text-gray-500 font-bold">₹</span>
                                        <input 
                                            type="number" 
                                            className="w-full pl-6 pr-3 py-2 border border-red-300 rounded focus:ring-2 focus:ring-red-200 outline-none font-bold text-gray-800 placeholder-gray-400" 
                                            placeholder="Enter amount to pay"
                                            value={payingBackBalance}
                                            onChange={(e) => {
                                                const val = e.target.value;
                                                if (val === '') {
                                                    setPayingBackBalance('');
                                                    return;
                                                }
                                                const numVal = Number(val);
                                                if (numVal <= activeStudent.backBalance && numVal >= 0) {
                                                    setPayingBackBalance(val);
                                                }
                                            }}
                                        />
                                    </div>
                                    <button 
                                        onClick={() => setPayingBackBalance(activeStudent.backBalance.toString())}
                                        className="bg-red-100 text-red-700 px-3 py-2 rounded-lg font-medium hover:bg-red-200 text-sm whitespace-nowrap border border-red-200"
                                    >
                                        Clear Full
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="bg-green-50 border border-green-200 p-3 rounded-lg mb-6 flex items-center gap-2 text-green-800">
                                <CheckCircle size={20} />
                                <span className="font-medium">No Back Balance Pending</span>
                            </div>
                        )}

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                            {/* Monthly Fees */}
                            <div>
                                <h3 className="font-semibold mb-2 text-gray-700">Monthly Fees</h3>
                                <p className="text-xs text-gray-500 mb-2">
                                    Tuition: ₹{classFee.tuitionFee} 
                                    {(activeStudent.monthlyBusFee || 0) > 0 && <span> + Bus: ₹{activeStudent.monthlyBusFee}</span>} 
                                    <span className="font-bold"> = ₹{classFee.tuitionFee + (activeStudent.monthlyBusFee || 0)}/mo</span>
                                </p>
                                <div className="grid grid-cols-3 gap-2">
                                    {ACADEMIC_MONTHS.map(month => {
                                        const isPaid = paidMonths.includes(month);
                                        return (
                                            <label 
                                                key={month} 
                                                className={`relative flex items-center justify-center p-2 rounded border text-xs transition select-none h-10 font-medium
                                                    ${isPaid 
                                                        ? 'bg-green-100 border-green-200 text-green-700 cursor-not-allowed opacity-90' 
                                                        : selectedMonths.includes(month) 
                                                            ? 'bg-blue-600 text-white border-blue-600 cursor-pointer shadow-md transform scale-105' 
                                                            : 'bg-white hover:bg-gray-50 border-gray-200 cursor-pointer hover:border-blue-300'
                                                    }
                                                `}
                                            >
                                                <input 
                                                    type="checkbox" 
                                                    className="hidden"
                                                    disabled={isPaid}
                                                    checked={selectedMonths.includes(month) || isPaid}
                                                    onChange={() => {
                                                        if(!isPaid) {
                                                            setSelectedMonths(prev => prev.includes(month) ? prev.filter(m => m !== month) : [...prev, month]);
                                                        }
                                                    }}
                                                />
                                                {month}
                                                {isPaid && <div className="absolute top-0.5 right-0.5"><CheckCircle size={10} /></div>}
                                                {!isPaid && selectedMonths.includes(month) && <div className="absolute top-0.5 right-0.5"><CheckCircle size={10} className="text-blue-200" /></div>}
                                            </label>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Additional Charges */}
                            <div className="space-y-3">
                                <h3 className="font-semibold mb-2 text-gray-700">Additional Charges</h3>
                                
                                <label className={`flex items-center justify-between p-3 border rounded transition ${isAnnualPaid ? 'bg-gray-100 cursor-not-allowed' : 'hover:bg-gray-50 cursor-pointer'}`}>
                                    <span className={isAnnualPaid ? 'text-gray-500' : ''}>Annual Charge</span>
                                    <div className="flex items-center gap-2">
                                        <span className={`font-bold ${isAnnualPaid ? 'text-gray-500' : ''}`}>₹{classFee.annualCharge}</span>
                                        {isAnnualPaid ? (
                                            <span className="text-green-600 text-xs font-bold">(Paid)</span>
                                        ) : (
                                            <input type="checkbox" checked={includeAnnual} onChange={(e) => setIncludeAnnual(e.target.checked)} />
                                        )}
                                    </div>
                                </label>

                                <label className={`flex items-center justify-between p-3 border rounded transition ${isPracticalPaid ? 'bg-gray-100 cursor-not-allowed' : 'hover:bg-gray-50 cursor-pointer'}`}>
                                    <span className={isPracticalPaid ? 'text-gray-500' : ''}>Practical Charge</span>
                                    <div className="flex items-center gap-2">
                                        <span className={`font-bold ${isPracticalPaid ? 'text-gray-500' : ''}`}>₹{classFee.practicalCharge}</span>
                                        {isPracticalPaid ? (
                                            <span className="text-green-600 text-xs font-bold">(Paid)</span>
                                        ) : (
                                            <input type="checkbox" checked={includePractical} onChange={(e) => setIncludePractical(e.target.checked)} />
                                        )}
                                    </div>
                                </label>

                                <label className={`flex items-center justify-between p-3 border rounded transition ${isAdmissionPaid ? 'bg-gray-100 cursor-not-allowed' : 'hover:bg-gray-50 cursor-pointer'}`}>
                                    <span className={isAdmissionPaid ? 'text-gray-500' : ''}>New Admission</span>
                                    <div className="flex items-center gap-2">
                                        <span className={`font-bold ${isAdmissionPaid ? 'text-gray-500' : ''}`}>₹{classFee.admissionFee}</span>
                                        {isAdmissionPaid ? (
                                            <span className="text-green-600 text-xs font-bold">(Paid)</span>
                                        ) : (
                                            <input type="checkbox" checked={includeAdmission} onChange={(e) => setIncludeAdmission(e.target.checked)} />
                                        )}
                                    </div>
                                </label>
                            </div>
                        </div>

                        {/* Summary & Actions */}
                        <div className="border-t pt-4 bg-gray-50 -mx-4 -mb-4 md:-mx-6 md:-mb-6 p-4 md:p-6 rounded-b-xl">
                            <h4 className="font-bold text-gray-700 mb-3">Payment Summary</h4>
                            <div className="space-y-2 mb-4 text-sm text-gray-600 bg-white p-3 rounded border">
                                <div className="flex justify-between">
                                    <span>Current Session Fees:</span>
                                    <span className="font-semibold text-gray-800">₹{calculateCurrentSessionTotal()}</span>
                                </div>
                                {(Number(payingBackBalance) > 0) && (
                                    <div className="flex justify-between text-red-600 bg-red-50 p-1 rounded -mx-1 px-1">
                                        <span>Back Balance Payment:</span>
                                        <span className="font-bold">+ ₹{payingBackBalance}</span>
                                    </div>
                                )}
                                <div className="flex justify-between items-center text-orange-600 pt-2 border-t mt-2 border-dashed">
                                    <span className="flex items-center gap-1"><TrendingDown size={14}/> Less: Concession</span>
                                    <div className="w-24 relative">
                                        <span className="absolute left-2 top-1.5 text-orange-400 font-bold text-xs">-₹</span>
                                        <input 
                                            type="number" 
                                            className="w-full pl-6 pr-2 py-1 border border-orange-200 rounded text-right text-orange-700 font-bold focus:ring-1 focus:ring-orange-300 outline-none text-sm bg-orange-50" 
                                            placeholder="0"
                                            value={concessionAmount}
                                            onChange={e => {
                                                const val = e.target.value;
                                                if(Number(val) >= 0) setConcessionAmount(val);
                                            }}
                                        />
                                    </div>
                                </div>
                                <div className="border-t pt-2 flex justify-between items-center mt-2">
                                    <span className="text-gray-900 font-bold text-lg">Grand Total:</span>
                                    <span className="text-3xl font-bold text-green-600">₹{calculateTotal()}</span>
                                </div>
                            </div>

                            <div className="flex flex-col sm:flex-row gap-3">
                                <button onClick={handleCollectFee} className="flex-1 bg-green-600 hover:bg-green-700 text-white py-3 rounded-lg font-bold flex justify-center items-center gap-2 shadow-md transition transform active:scale-95">
                                    <Download size={20} /> Collect Fee & Download PDF
                                </button>
                                <button onClick={handleGenerateReminder} className="px-4 py-3 border border-purple-500 text-purple-600 rounded-lg hover:bg-purple-50 flex justify-center items-center gap-2 transition">
                                    <MessageSquare size={20} /> AI Reminder
                                </button>
                            </div>
                        </div>

                        {aiMessage && <div className="mt-4 p-3 bg-gray-100 rounded text-sm whitespace-pre-wrap border border-gray-300">{aiMessage}</div>}

                        {/* History */}
                        <div className="mt-8 pt-4 border-t">
                            <h4 className="font-bold text-gray-700 mb-2 flex items-center gap-2"><History size={16}/> Transaction History</h4>
                            <div className="space-y-2 max-h-60 overflow-y-auto">
                                {[...activeStudent.transactions].reverse().map(t => (
                                    <div key={t.id} className="text-sm p-3 bg-gray-50 rounded flex justify-between items-center hover:bg-gray-100 transition">
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <span className="font-medium text-gray-800">{t.date}</span>
                                                <span className="text-xs px-2 py-0.5 rounded bg-blue-100 text-blue-800 border border-blue-200">{t.session}</span>
                                            </div>
                                            <div className="text-gray-500 mt-1">
                                                {t.feeTypesIncluded.join(', ')} {t.monthsPaid && t.monthsPaid.length > 0 && `(${t.monthsPaid.join(', ')})`}
                                            </div>
                                        </div>
                                        <div className="text-right flex flex-col items-end gap-1">
                                            <div className="font-bold text-lg">₹{t.amount}</div>
                                            <button 
                                                onClick={() => downloadReceipt(activeStudent, t, settings, classFee)}
                                                className="text-blue-600 hover:bg-blue-100 px-2 py-1 rounded text-xs flex items-center gap-1 transition"
                                            >
                                                <Download size={12} /> PDF Receipt
                                            </button>
                                        </div>
                                    </div>
                                ))}
                                {activeStudent.transactions.length === 0 && <span className="text-gray-400 text-sm">No transactions yet.</span>}
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="h-full flex items-center justify-center text-gray-400 flex-col bg-white rounded-xl border p-12 min-h-[300px]">
                        <Search size={48} className="mb-4 opacity-50" />
                        <p>Search and select a student to collect fees.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AccountantPanel;