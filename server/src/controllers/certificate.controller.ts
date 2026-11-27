import { Request, Response } from 'express';
import prisma from '../prisma';
import { NotificationService } from '../services/notification.service';

export const issueCertificate = async (req: Request, res: Response): Promise<void> => {
  try {
    const fileUrl = req.file ? `/uploads/${req.file.filename}` : null;
    const certificateId = `CERT-${Date.now()}`;
    
    const certificate = await prisma.certificate.create({
      data: {
        ...req.body,
        certificateId,
        issueDate: new Date(req.body.issueDate),
        expiryDate: req.body.expiryDate ? new Date(req.body.expiryDate) : null,
        fileUrl
      }
    });

    // Notify the student
    await NotificationService.send({
      userId: (await prisma.student.findUnique({ where: { id: req.body.studentId } }))?.userId || '',
      title: 'New Certificate Issued',
      message: `A new certificate (${req.body.type}) has been issued to you.`,
      type: 'CERTIFICATE'
    });

    res.status(201).json({ success: true, data: certificate });
  } catch (error) {
    res.status(400).json({ success: false, message: 'Invalid data' });
  }
};

export const verifyCertificate = async (req: Request, res: Response): Promise<void> => {
  try {
    const { certificateId } = req.params;
    const certificate = await prisma.certificate.findUnique({
      where: { certificateId },
      include: {
        student: { select: { firstName: true, lastName: true, department: { select: { name: true } } } }
      }
    });

    if (!certificate) {
      res.status(404).json({ success: false, message: 'Invalid Certificate ID' });
      return;
    }

    res.status(200).json({
      success: true,
      data: {
        certificateId: certificate.certificateId,
        studentName: (certificate as any).student ? `${(certificate as any).student.firstName} ${(certificate as any).student.lastName}` : 'N/A',
        type: certificate.type,
        issueDate: certificate.issueDate,
        status: 'VERIFIED'
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const getAllCertificates = async (_req: Request, res: Response): Promise<void> => {
  try {
    const certificates = await prisma.certificate.findMany({
      include: {
        student: {
          select: {
            id: true,
            studentId: true,
            firstName: true,
            lastName: true,
            rollNumber: true,
            department: { select: { name: true, code: true } }
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.status(200).json({ success: true, data: certificates });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error fetching certificates' });
  }
};
