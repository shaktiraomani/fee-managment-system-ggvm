
export enum Role {
    ADMIN = 'ADMIN',
    ACCOUNTANT = 'ACCOUNTANT',
    TEACHER = 'TEACHER',
    PARENT = 'PARENT',
    NONE = 'NONE'
}

export enum FeeType {
    TUITION = 'Tuition Fee',
    BUS = 'Bus/Transport Fee',
    ANNUAL = 'Annual Charge',
    ADMISSION = 'Admission Fee',
    PRACTICAL = 'Practical Charge',
    BACK_BALANCE = 'Back Balance'
}

export interface ClassFeeStructure {
    classId: string;
    className: string;
    tuitionFee: number;
    annualCharge: number;
    practicalCharge: number;
    admissionFee: number;
}

export interface Transaction {
    id: string;
    studentId: string;
    date: string;
    amount: number;
    concession?: number; // Discount amount
    monthsPaid: string[]; // e.g., ['April', 'May']
    feeTypesIncluded: FeeType[];
    remarks: string;
    session: string;
}

export interface PaymentProof {
    id: string;
    studentId: string;
    date: string;
    amount: number;
    imageUrl: string; // Base64 string for the uploaded slip (Simulates Drive URL)
    status: 'PENDING' | 'APPROVED' | 'REJECTED';
    remarks?: string;
}

export interface Student {
    id: string;
    accountNo: string; // Persistent ID
    name: string;
    fatherName: string;
    currentClassId: string;
    session: string;
    backBalance: number; // Previous year arrears
    monthlyBusFee?: number; // Optional bus fee specific to student
    transactions: Transaction[];
    paymentProofs: PaymentProof[]; // New field for uploaded slips
    contactNumber: string;
    admissionDate: string;
}

export interface SchoolSettings {
    schoolName: string;
    logoUrl: string | null; // Base64 string
    upiId?: string | null; // UPI ID for QR Code
    // Auth Credentials
    adminPassword?: string;
    accountantPassword?: string;
    teacherPassword?: string;
}

export const ACADEMIC_MONTHS = [
    "April", "May", "June", "July", "August", "September", "October", "November", "December", "January", "February", "March"
];