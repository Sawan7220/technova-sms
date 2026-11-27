import { Request, Response } from 'express';
import prisma from '../prisma';
import Razorpay from 'razorpay';
import crypto from 'crypto';
import nodemailer from 'nodemailer';

// Initialize Razorpay
// Note: Fallback to dummy values if not provided to avoid crashing the server.
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_mock_123',
  key_secret: process.env.RAZORPAY_KEY_SECRET || 'mock_secret_123'
});

// Helper to generate receipt number
const generateReceiptNumber = () => `REC-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;

// ---------------------------------------------------------
// GATEWAY (ONLINE) PAYMENTS
// ---------------------------------------------------------
export const createPaymentOrder = async (req: Request, res: Response): Promise<void> => {
  try {
    const { studentFeeId, amount, paymentMethod } = req.body;
    
    // Validate fee
    const fee = await prisma.studentFee.findUnique({ where: { id: studentFeeId }});
    if (!fee) {
      res.status(404).json({ success: false, message: 'Fee record not found' });
      return;
    }

    if (fee.pendingAmount < amount) {
      res.status(400).json({ success: false, message: 'Amount exceeds pending balance' });
      return;
    }

    let gatewayOrderId = `MOCK_ORDER_${Date.now()}`;

    // IMPORTANT: Only communicate with Gateway, never store sensitive payment info.
    // Razorpay amounts are in paise
    if (process.env.RAZORPAY_KEY_ID) {
      try {
        const options = {
          amount: Math.round(amount * 100),
          currency: 'INR',
          receipt: `rcpt_${studentFeeId.substring(0, 8)}_${Date.now()}`
        };
        const order = await razorpay.orders.create(options);
        gatewayOrderId = order.id;
      } catch (rzpError) {
        console.error("Razorpay order creation failed (using mock ID instead):", rzpError);
        // Fallback to mock order ID for development testing if keys are invalid
      }
    }

    // 1. Create a "PENDING" payment record (Server-Side truth)
    // We only store the transaction metadata, NOT card info
    const payment = await prisma.payment.create({
      data: {
        studentFeeId,
        amount: parseFloat(amount),
        paymentMethod,
        status: 'PENDING',
        gatewayOrderId
      }
    });

    // 2. Return order details to frontend to launch checkout UI
    res.status(200).json({ 
      success: true, 
      data: {
        orderId: payment.gatewayOrderId,
        paymentId: payment.id,
        amount: payment.amount,
        currency: 'INR',
        keyId: process.env.RAZORPAY_KEY_ID || 'mock_key'
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const verifyPayment = async (req: Request, res: Response): Promise<void> => {
  try {
    const { paymentId, gatewayPaymentId, signature, gatewayOrderId } = req.body;

    if (!paymentId || !gatewayPaymentId) {
      res.status(400).json({ success: false, message: 'Invalid payment verification parameters' });
      return;
    }

    // If using real Razorpay signature, verify it with crypto
    if (signature && process.env.RAZORPAY_KEY_SECRET) {
      const shasum = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET);
      shasum.update(`${gatewayOrderId}|${gatewayPaymentId}`);
      const digest = shasum.digest('hex');
      
      if (digest !== signature) {
        res.status(400).json({ success: false, message: 'Payment signature verification failed' });
        return;
      }
    }

    // Fetch the pending payment
    const payment = await prisma.payment.findUnique({ where: { id: paymentId }, include: { studentFee: true }});
    if (!payment || payment.status !== 'PENDING') {
      res.status(400).json({ success: false, message: 'Invalid or already processed payment' });
      return;
    }

    // Begin Database Transaction to ensure atomicity
    await prisma.$transaction(async (tx) => {
      // 1. Update Payment (only saving transaction ID metadata)
      const updatedPayment = await tx.payment.update({
        where: { id: paymentId },
        data: {
          status: 'SUCCESS',
          gatewayPaymentId,
          transactionId: gatewayPaymentId,
          paidAt: new Date()
        }
      });

      // 2. Update Student Fee
      const newPaidAmount = payment.studentFee.paidAmount + payment.amount;
      const newPendingAmount = payment.studentFee.pendingAmount - payment.amount;
      let newFeeStatus = payment.studentFee.status;
      if (newPendingAmount <= 0) newFeeStatus = 'PAID';
      else if (newPaidAmount > 0) newFeeStatus = 'PARTIALLY_PAID';

      const updatedFee = await tx.studentFee.update({
        where: { id: payment.studentFee.id },
        data: {
          paidAmount: newPaidAmount,
          pendingAmount: newPendingAmount,
          status: newFeeStatus
        }
      });

      // 3. Generate Receipt
      await tx.paymentReceipt.create({
        data: {
          paymentId: updatedPayment.id,
          receiptNumber: generateReceiptNumber()
        }
      });
    });

    // Notify Student
    const student = await prisma.student.findUnique({ 
      where: { id: payment.studentFee.studentId },
      include: { user: true }
    });
    
    if (student) {
      await prisma.notification.create({
        data: {
          userId: student.userId,
          title: 'Payment Successful',
          message: `Your payment of ₹${payment.amount} was successful. A receipt has been generated.`,
          type: 'PAYMENT_ALERT'
        }
      });

      // Email Notification
      try {
        const transporter = nodemailer.createTransport({
          host: process.env.SMTP_HOST || 'smtp.gmail.com',
          port: parseInt(process.env.SMTP_PORT || '587'),
          secure: false, // true for 465, false for other ports
          auth: {
            user: process.env.SMTP_USER || 'mock_email@example.com',
            pass: process.env.SMTP_PASS || 'mock_pass',
          },
        });

        const mailOptions = {
          from: '"College Fees Portal" <noreply@college.edu>',
          to: student.user.email,
          subject: 'Payment Successful - Receipt Generated',
          html: `
            <h3>Hello ${student.firstName},</h3>
            <p>Your payment of <strong>₹${payment.amount}</strong> was successful.</p>
            <p><strong>Transaction ID:</strong> ${gatewayPaymentId || payment.transactionId || payment.id}</p>
            <p><strong>Payment Method:</strong> ${payment.paymentMethod}</p>
            <p>You can download your receipt from the student dashboard.</p>
            <br/>
            <p>Regards,</p>
            <p>Accounts Department</p>
          `
        };

        if (process.env.SMTP_USER) {
          await transporter.sendMail(mailOptions);
        } else {
          console.log(`[MOCK EMAIL] Sent to ${student.user.email}: Payment of ₹${payment.amount} successful.`);
        }
      } catch (emailError) {
        console.error("Failed to send email notification:", emailError);
      }
    }

    res.status(200).json({ success: true, message: 'Payment verified successfully' });
  } catch (error) {
    console.error('Error verifying payment:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ---------------------------------------------------------
// MANUAL PAYMENTS & HISTORY
// ---------------------------------------------------------
export const getPayments = async (req: Request, res: Response): Promise<void> => {
  try {
    const payments = await prisma.payment.findMany({
      include: {
        studentFee: {
          include: { student: { select: { firstName: true, lastName: true, rollNumber: true } } }
        },
        receipt: true
      },
      orderBy: { createdAt: 'desc' }
    });
    res.status(200).json({ success: true, data: payments });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const recordManualPayment = async (req: Request, res: Response): Promise<void> => {
  try {
    const { studentFeeId, amount, paymentMethod, transactionId, remarks, date } = req.body;

    const fee = await prisma.studentFee.findUnique({ where: { id: studentFeeId }});
    if (!fee) {
      res.status(404).json({ success: false, message: 'Fee record not found' });
      return;
    }

    await prisma.$transaction(async (tx) => {
      const payment = await tx.payment.create({
        data: {
          studentFeeId,
          amount: parseFloat(amount),
          paymentMethod,
          status: 'SUCCESS',
          transactionId,
          remarks,
          paidAt: new Date(date || Date.now())
        }
      });

      const newPaidAmount = fee.paidAmount + payment.amount;
      const newPendingAmount = fee.pendingAmount - payment.amount;
      let newFeeStatus = fee.status;
      if (newPendingAmount <= 0) newFeeStatus = 'PAID';
      else if (newPaidAmount > 0) newFeeStatus = 'PARTIALLY_PAID';

      await tx.studentFee.update({
        where: { id: fee.id },
        data: { paidAmount: newPaidAmount, pendingAmount: newPendingAmount, status: newFeeStatus }
      });

      await tx.paymentReceipt.create({
        data: { paymentId: payment.id, receiptNumber: generateReceiptNumber() }
      });
    });

    res.status(201).json({ success: true, message: 'Manual payment recorded successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
