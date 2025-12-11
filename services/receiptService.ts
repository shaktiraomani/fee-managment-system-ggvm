import { jsPDF } from "jspdf";
import { Student, Transaction, SchoolSettings, ClassFeeStructure, FeeType } from "../types";

export const downloadReceipt = (
    student: Student, 
    transaction: Transaction, 
    settings: SchoolSettings, 
    classDetails: ClassFeeStructure
) => {
    const doc = new jsPDF();
    
    // Config
    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 20;
    let yPos = 20;

    // --- Header ---
    // School Name
    doc.setFontSize(22);
    doc.setTextColor(44, 62, 80);
    doc.setFont("helvetica", "bold");
    doc.text(settings.schoolName, pageWidth / 2, yPos, { align: "center" });
    yPos += 8;

    // Subtitle
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.setFont("helvetica", "normal");
    doc.text("OFFICIAL FEE RECEIPT", pageWidth / 2, yPos, { align: "center" });
    yPos += 15;

    // Separator
    doc.setDrawColor(220);
    doc.setLineWidth(0.5);
    doc.line(margin, yPos, pageWidth - margin, yPos);
    yPos += 10;

    // --- Metadata Grid ---
    doc.setFontSize(10);
    doc.setTextColor(0);
    
    const leftColX = margin;
    const rightColX = pageWidth / 2 + 10;
    const valueOffset = 30;
    
    // Helper for Row
    const drawRow = (label1: string, val1: string, label2: string, val2: string) => {
        doc.setFont("helvetica", "bold");
        doc.text(label1, leftColX, yPos);
        doc.setFont("helvetica", "normal");
        doc.text(val1, leftColX + valueOffset, yPos);

        doc.setFont("helvetica", "bold");
        doc.text(label2, rightColX, yPos);
        doc.setFont("helvetica", "normal");
        doc.text(val2, rightColX + valueOffset, yPos);
        yPos += 7;
    };

    drawRow("Receipt No:", `#${transaction.id.slice(-6)}`, "Date:", transaction.date);
    drawRow("Student:", student.name, "Account No:", student.accountNo);
    drawRow("Father:", student.fatherName, "Class:", classDetails.className);
    
    yPos += 10;

    // --- Fee Table ---
    // Header
    doc.setFillColor(245, 247, 250);
    doc.rect(margin, yPos, pageWidth - 2 * margin, 10, 'F');
    doc.setFont("helvetica", "bold");
    doc.setTextColor(50);
    doc.text("Description", margin + 5, yPos + 7);
    doc.text("Amount", pageWidth - margin - 5, yPos + 7, { align: "right" });
    yPos += 16;

    // Items
    doc.setFont("helvetica", "normal");
    doc.setTextColor(0);
    
    const addItem = (label: string, value: number) => {
        doc.text(label, margin + 5, yPos);
        doc.text(`Rs. ${value}`, pageWidth - margin - 5, yPos, { align: "right" });
        yPos += 8;
    };

    // 1. Tuition
    let compSum = 0;
    if (transaction.monthsPaid && transaction.monthsPaid.length > 0) {
        const amount = transaction.monthsPaid.length * classDetails.tuitionFee;
        compSum += amount;
        addItem(`Tuition Fee (${transaction.monthsPaid.join(', ')})`, amount);
    }

    // 2. Bus Fee (New)
    if (transaction.feeTypesIncluded.includes(FeeType.BUS) && transaction.monthsPaid && transaction.monthsPaid.length > 0) {
        // Assume student's current bus fee is the rate. 
        // Note: Ideally, transaction should store the rate, but here we use student's current config.
        const busRate = student.monthlyBusFee || 0;
        const busAmount = transaction.monthsPaid.length * busRate;
        compSum += busAmount;
        addItem(`Bus / Transport Fee (${transaction.monthsPaid.length} months)`, busAmount);
    }

    // 3. Annual
    if (transaction.feeTypesIncluded.includes(FeeType.ANNUAL)) {
        compSum += classDetails.annualCharge;
        addItem("Annual Charge", classDetails.annualCharge);
    }

    // 4. Practical
    if (transaction.feeTypesIncluded.includes(FeeType.PRACTICAL)) {
        compSum += classDetails.practicalCharge;
        addItem("Practical Charge", classDetails.practicalCharge);
    }

     // 5. Admission
    if (transaction.feeTypesIncluded.includes(FeeType.ADMISSION)) {
        compSum += classDetails.admissionFee;
        addItem("Admission Fee", classDetails.admissionFee);
    }

    // 6. Back Balance
    if (transaction.feeTypesIncluded.includes(FeeType.BACK_BALANCE)) {
        const bbAmount = (transaction.amount + (transaction.concession || 0)) - compSum;
        if(bbAmount > 0) {
            addItem("Arrears / Back Balance Payment", bbAmount);
        } else if (transaction.feeTypesIncluded.length === 1 && compSum === 0) {
             addItem("Arrears Payment", transaction.amount + (transaction.concession || 0));
        }
    }

    // Separator line
    yPos += 2;
    doc.setDrawColor(220);
    doc.line(margin, yPos, pageWidth - margin, yPos);
    yPos += 10;

    // --- Totals ---
    const subTotal = transaction.amount + (transaction.concession || 0);
    
    // Subtotal
    doc.text("Sub Total:", pageWidth - margin - 60, yPos);
    doc.text(`Rs. ${subTotal}`, pageWidth - margin - 5, yPos, { align: "right" });
    yPos += 8;

    // Discount
    if (transaction.concession && transaction.concession > 0) {
        doc.setTextColor(220, 50, 50); // Red
        doc.text("Discount:", pageWidth - margin - 60, yPos);
        doc.text(`- Rs. ${transaction.concession}`, pageWidth - margin - 5, yPos, { align: "right" });
        yPos += 8;
        doc.setTextColor(0);
    }

    // Grand Total
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text("Total Paid:", pageWidth - margin - 60, yPos);
    doc.text(`Rs. ${transaction.amount}`, pageWidth - margin - 5, yPos, { align: "right" });
    yPos += 25;

    // --- Footer ---
    doc.setFontSize(10);
    doc.setFont("helvetica", "italic");
    
    // Signature lines
    doc.line(margin, yPos, margin + 50, yPos);
    doc.text("Depositor Signature", margin, yPos + 5);

    doc.line(pageWidth - margin - 50, yPos, pageWidth - margin, yPos);
    doc.text("Auth. Signature", pageWidth - margin, yPos + 5, { align: "right" });
    
    // Bottom Note
    doc.setFontSize(8);
    doc.setTextColor(150);
    doc.text("This is a computer generated receipt. No signature required.", pageWidth / 2, doc.internal.pageSize.getHeight() - 10, { align: "center" });
    
    // Save
    doc.save(`Receipt_${student.accountNo}_${transaction.date}.pdf`);
};