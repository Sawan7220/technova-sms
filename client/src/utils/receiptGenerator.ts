import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export const generateReceiptPDF = (payment: any) => {
  const doc = new jsPDF();
  
  // Header
  doc.setFontSize(22);
  doc.setTextColor(59, 130, 246); // Blue
  doc.text('NexusEdu Institute', 105, 20, { align: 'center' });
  
  doc.setFontSize(14);
  doc.setTextColor(40, 40, 40);
  doc.text('FEE PAYMENT RECEIPT', 105, 30, { align: 'center' });
  
  doc.setLineWidth(0.5);
  doc.line(14, 35, 196, 35);
  
  // Details
  doc.setFontSize(10);
  doc.text(`Receipt Number: ${payment.receipt?.receiptNumber || 'N/A'}`, 14, 45);
  doc.text(`Date: ${new Date(payment.createdAt).toLocaleDateString()}`, 14, 52);
  doc.text(`Transaction ID: ${payment.transactionId || 'N/A'}`, 14, 59);

  doc.text(`Student Name: ${payment.studentFee?.student?.firstName || ''} ${payment.studentFee?.student?.lastName || ''}`, 120, 45);
  doc.text(`Roll Number: ${payment.studentFee?.student?.rollNumber || 'N/A'}`, 120, 52);
  doc.text(`Payment Method: ${payment.paymentMethod}`, 120, 59);

  // Table
  autoTable(doc, {
    startY: 70,
    head: [['Description', 'Amount']],
    body: [
      [`Academic Fee (Semester ${payment.studentFee?.semester || 'N/A'})`, `Rs. ${payment.amount.toFixed(2)}`]
    ],
    theme: 'grid',
    headStyles: { fillColor: [59, 130, 246] },
    styles: { fontSize: 11, cellPadding: 5 }
  });

  // Footer
  const finalY = (doc as any).lastAutoTable.finalY || 100;
  
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.text(`Total Paid: Rs. ${payment.amount.toFixed(2)}`, 14, finalY + 15);
  
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text(`Status: ${payment.status}`, 14, finalY + 22);

  doc.text('----------------------------------------------------', 105, finalY + 40, { align: 'center' });
  doc.text('This is a computer-generated receipt and requires no signature.', 105, finalY + 45, { align: 'center' });

  // Save
  doc.save(`Receipt_${payment.receipt?.receiptNumber || payment.id.substring(0, 8)}.pdf`);
};
