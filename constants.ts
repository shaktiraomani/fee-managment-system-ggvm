import { ClassFeeStructure, Student, SchoolSettings } from "./types";

export const INITIAL_CLASSES: ClassFeeStructure[] = [
    { classId: 'PKG', className: 'Play Group', tuitionFee: 500, annualCharge: 2000, practicalCharge: 0, admissionFee: 1000 },
    { classId: 'LKG', className: 'LKG', tuitionFee: 600, annualCharge: 2500, practicalCharge: 0, admissionFee: 1000 },
    { classId: 'UKG', className: 'UKG', tuitionFee: 600, annualCharge: 2500, practicalCharge: 0, admissionFee: 1000 },
    { classId: '1', className: 'Class 1', tuitionFee: 800, annualCharge: 3000, practicalCharge: 100, admissionFee: 1500 },
    { classId: '2', className: 'Class 2', tuitionFee: 850, annualCharge: 3000, practicalCharge: 100, admissionFee: 1500 },
    { classId: '3', className: 'Class 3', tuitionFee: 900, annualCharge: 3500, practicalCharge: 150, admissionFee: 1500 },
    { classId: '4', className: 'Class 4', tuitionFee: 950, annualCharge: 3500, practicalCharge: 150, admissionFee: 1500 },
    { classId: '5', className: 'Class 5', tuitionFee: 1000, annualCharge: 4000, practicalCharge: 200, admissionFee: 2000 },
    { classId: '6', className: 'Class 6', tuitionFee: 1100, annualCharge: 4500, practicalCharge: 300, admissionFee: 2500 },
    { classId: '7', className: 'Class 7', tuitionFee: 1200, annualCharge: 4500, practicalCharge: 350, admissionFee: 2500 },
    { classId: '8', className: 'Class 8', tuitionFee: 1300, annualCharge: 5000, practicalCharge: 400, admissionFee: 2500 },
    { classId: '9', className: 'Class 9', tuitionFee: 1500, annualCharge: 6000, practicalCharge: 500, admissionFee: 3000 },
    { classId: '10', className: 'Class 10', tuitionFee: 1600, annualCharge: 6000, practicalCharge: 600, admissionFee: 3000 },
];

export const INITIAL_STUDENTS: Student[] = [
    {
        id: '1',
        accountNo: 'A1001',
        name: 'Aarav Sharma',
        fatherName: 'Rajesh Sharma',
        currentClassId: '1',
        session: '2023-2024',
        backBalance: 0,
        contactNumber: '9876543210',
        admissionDate: '2023-04-01',
        monthlyBusFee: 500,
        transactions: [],
        paymentProofs: []
    },
    {
        id: '2',
        accountNo: 'A1002',
        name: 'Ishita Gupta',
        fatherName: 'Manoj Gupta',
        currentClassId: '2',
        session: '2023-2024',
        backBalance: 1500,
        contactNumber: '9123456789',
        admissionDate: '2022-04-01',
        monthlyBusFee: 0,
        transactions: [],
        paymentProofs: []
    }
];

export const INITIAL_SETTINGS: SchoolSettings = {
    schoolName: "Gyan Ganga Vidhya Mandir",
    logoUrl: null,
    upiId: "schooladmin@okaxis",
    adminPassword: "admin",
    accountantPassword: "123",
    teacherPassword: "123"
};

export const DEVELOPER_CREDIT = "Developed by Aapbiti News by SRM";