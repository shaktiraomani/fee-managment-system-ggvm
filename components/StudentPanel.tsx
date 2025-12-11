import React, { useState } from 'react';
import { Student, ClassFeeStructure, PaymentProof, SchoolSettings } from '../types';
import { Upload, Camera, CreditCard, Download } from 'lucide-react';
import { downloadReceipt } from '../services/receiptService';

interface StudentPanelProps {
    student: Student;
    classes: ClassFeeStructure[];
    onUploadProof: (proof: PaymentProof) => void;
    settings: SchoolSettings;
}

const StudentPanel: React.FC<StudentPanelProps> = ({ student, classes, onUploadProof, settings }) => {
    const [amount, setAmount] = useState('');
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Current Class Fee structure
    const classFee = classes.find(c => c.classId === student.currentClassId);

    // Use School UPI from settings or fallback
    const upiId = settings.upiId || "schooladmin@okaxis"; 
    // QR Code API to generate UPI QR
    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=upi://pay?pa=${upiId}&pn=${encodeURIComponent(settings.schoolName)}&am=${amount || '0'}&cu=INR`;

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setSelectedFile(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setPreviewUrl(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = () => {
        if (!amount || !selectedFile || !previewUrl) {
            alert("Please enter amount and upload payment screenshot.");
            return;
        }
        setIsSubmitting(true);
        
        const proof: PaymentProof = {
            id: Date.now().toString(),
            studentId: student.id,
            date: new Date().toISOString().split('T')[0],
            amount: Number(amount),
            imageUrl: previewUrl,
            status: 'PENDING'
        };

        // Simulate upload delay
        setTimeout(() => {
            onUploadProof(proof);
            setIsSubmitting(false);
            setAmount('');
            setSelectedFile(null);
            setPreviewUrl(null);
            alert("Slip uploaded successfully!");
        }, 1500);
    };

    return (
        <div className="p-4 md:p-8 max-w-lg mx-auto pb-24">
            <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">Student Portal</h2>

            <div className="bg-white rounded-xl shadow-lg border overflow-hidden mb-6">
                <div className="bg-blue-600 p-6 text-white text-center">
                    <h3 className="text-2xl font-bold">{student.name}</h3>
                    <p className="opacity-90 mt-1">Account No: {student.accountNo}</p>
                    <div className="mt-4 inline-block bg-blue-700 px-3 py-1 rounded text-sm">
                        Class: {classFee?.className || 'N/A'}
                    </div>
                </div>

                <div className="p-6">
                    <div className="flex justify-between items-center mb-6 p-4 bg-red-50 rounded-lg border border-red-100">
                        <span className="text-gray-600 font-medium">Outstanding Balance</span>
                        <span className="text-2xl font-bold text-red-600">₹{student.backBalance}</span>
                    </div>

                    {/* QR Code Section */}
                    <div className="bg-gray-50 p-6 rounded-xl border border-dashed border-gray-300 text-center mb-6">
                        <h4 className="font-bold text-gray-800 mb-2 flex justify-center items-center gap-2">
                            <CreditCard size={18} /> Pay Online
                        </h4>
                        <p className="text-xs text-gray-500 mb-1">Scan to Pay via UPI</p>
                        <p className="text-[10px] text-gray-400 mb-4 break-all">VPA: {upiId}</p>
                        
                        <div className="flex justify-center mb-4">
                            <img src={qrUrl} alt="Payment QR" className="border-4 border-white shadow-sm rounded-lg" />
                        </div>
                        
                        <div className="max-w-xs mx-auto">
                            <label className="block text-left text-xs font-bold text-gray-500 mb-1">Enter Amount</label>
                            <div className="relative">
                                <span className="absolute left-3 top-2 text-gray-500">₹</span>
                                <input 
                                    type="number" 
                                    className="w-full border p-2 pl-6 rounded font-bold text-lg"
                                    placeholder="0"
                                    value={amount}
                                    onChange={(e) => setAmount(e.target.value)}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Upload Section */}
                    <div className="mb-6">
                        <h4 className="font-bold text-gray-800 mb-2">Upload Payment Slip</h4>
                        <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center hover:bg-gray-50 transition relative">
                            <input 
                                type="file" 
                                accept="image/*" 
                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                onChange={handleFileChange}
                            />
                            {previewUrl ? (
                                <div className="relative">
                                    <img src={previewUrl} alt="Preview" className="max-h-40 mx-auto rounded shadow" />
                                    <p className="text-xs text-green-600 mt-2 font-bold">Slip Selected</p>
                                </div>
                            ) : (
                                <div className="py-4">
                                    <Camera className="mx-auto text-gray-400 mb-2" size={32} />
                                    <p className="text-sm text-gray-500">Tap to upload proof</p>
                                </div>
                            )}
                        </div>
                    </div>

                    <button 
                        onClick={handleSubmit}
                        disabled={isSubmitting || !selectedFile}
                        className={`w-full py-3 rounded-lg font-bold text-white flex justify-center items-center gap-2 shadow-md transition
                            ${isSubmitting || !selectedFile ? 'bg-gray-400 cursor-not-allowed' : 'bg-green-600 hover:bg-green-700'}`}
                    >
                        {isSubmitting ? 'Uploading...' : <><Upload size={20} /> Submit Proof</>}
                    </button>
                </div>
            </div>

            {/* Online Status */}
            <div className="bg-white rounded-xl shadow-lg border p-6">
                 <h4 className="font-bold text-gray-800 mb-4 border-b pb-2">Online Status</h4>
                 {student.paymentProofs?.length === 0 && <p className="text-gray-400 text-sm italic">No uploads yet.</p>}
                 <div className="space-y-3">
                     {[...(student.paymentProofs || [])].reverse().map(p => (
                         <div key={p.id} className="text-sm p-3 bg-gray-50 rounded-lg flex justify-between items-center">
                             <div>
                                 <div className="font-semibold text-gray-800">₹{p.amount}</div>
                                 <div className="text-xs text-gray-500">{p.date}</div>
                             </div>
                             <span className={`text-xs px-2 py-1 rounded font-bold
                                ${p.status === 'APPROVED' ? 'bg-green-100 text-green-700' : 
                                  p.status === 'REJECTED' ? 'bg-red-100 text-red-700' : 
                                  'bg-yellow-100 text-yellow-700'}`}>
                                 {p.status}
                             </span>
                         </div>
                     ))}
                 </div>
            </div>
            
            {/* History */}
            <div className="bg-white rounded-xl shadow-lg border p-6 mt-6">
                 <h4 className="font-bold text-gray-800 mb-4 border-b pb-2">Approved Transactions</h4>
                 <div className="space-y-3">
                     {[...student.transactions].reverse().map(t => {
                         const txClass = classes.find(c => c.classId === student.currentClassId) || {
                             className: 'Unknown Class',
                             classId: '0',
                             tuitionFee: 0,
                             annualCharge: 0,
                             practicalCharge: 0,
                             admissionFee: 0
                         };

                         return (
                            <div key={t.id} className="text-sm p-3 bg-gray-50 rounded-lg flex justify-between items-center">
                                <div>
                                    <div className="font-semibold text-gray-800">{t.date}</div>
                                    <div className="text-xs text-gray-500 mt-1 max-w-[150px] truncate">{t.feeTypesIncluded.join(', ')}</div>
                                    {t.concession && t.concession > 0 && <div className="text-xs text-orange-600 mt-0.5">Disc: ₹{t.concession}</div>}
                                </div>
                                <div className="flex flex-col items-end gap-1">
                                    <span className="font-bold text-green-600">₹{t.amount}</span>
                                    <button 
                                        onClick={() => downloadReceipt(student, t, settings, txClass)}
                                        className="text-blue-600 hover:bg-blue-100 px-2 py-1 rounded text-[10px] flex items-center gap-1 transition"
                                    >
                                        <Download size={10} /> Download Receipt
                                    </button>
                                </div>
                            </div>
                         );
                     })}
                 </div>
            </div>
        </div>
    );
};

export default StudentPanel;