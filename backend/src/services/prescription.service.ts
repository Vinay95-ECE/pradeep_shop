import { Prescription } from '../models/Prescription.model';
import { mediaService } from './media.service';
import { NotFoundError, BadRequestError } from '../errors/AppError';

export class PrescriptionService {
  async uploadPrescription(data: {
    patientId: string;
    fileBuffer: Buffer;
    originalFileName: string;
    mimeType: string;
    doctorName?: string;
  }) {
    if (!data.fileBuffer || data.fileBuffer.length === 0) {
      throw new BadRequestError('Prescription file is required');
    }

    const count = await Prescription.countDocuments();
    const prescriptionId = `RX-${10000 + count + 1}`;
    const fileExt = data.originalFileName.split('.').pop() || 'pdf';
    const storageKey = `prescriptions/${prescriptionId}_${Date.now()}.${fileExt}`;

    await mediaService.uploadPrivateMedicalDoc(storageKey, data.fileBuffer, data.mimeType);

    const prescription = await Prescription.create({
      prescriptionId,
      patientId: data.patientId,
      storageKey,
      originalFileName: data.originalFileName,
      fileType: data.mimeType,
      doctorName: data.doctorName,
      status: 'PENDING'
    });

    return prescription;
  }

  async getPatientPrescriptions(patientId: string) {
    const list = await Prescription.find({ patientId }).sort({ createdAt: -1 });

    // Generate signed URLs for temporary client view
    const result = await Promise.all(
      list.map(async (rx) => {
        const signedUrl = await mediaService.getSignedDocUrl(rx.storageKey, 900); // 15 mins
        return {
          ...rx.toObject(),
          signedUrl
        };
      })
    );

    return result;
  }

  async getPrescriptionById(id: string) {
    const rx = await Prescription.findById(id).populate('patientId', 'firstName lastName phone email');
    if (!rx) throw new NotFoundError('Prescription record not found');
    const signedUrl = await mediaService.getSignedDocUrl(rx.storageKey, 900);
    return { ...rx.toObject(), signedUrl };
  }

  async updatePrescriptionStatus(id: string, status: 'APPROVED' | 'REJECTED' | 'EXPIRED', reviewerId: string, notes?: string) {
    const rx = await Prescription.findById(id);
    if (!rx) throw new NotFoundError('Prescription not found');

    rx.status = status;
    rx.reviewedBy = reviewerId as any;
    rx.reviewedAt = new Date();
    if (notes) rx.notes = notes;

    await rx.save();
    return rx;
  }

  async getPendingPrescriptions() {
    return Prescription.find({ status: 'PENDING' })
      .populate('patientId', 'firstName lastName phone patientId')
      .sort({ createdAt: -1 });
  }
}

export const prescriptionService = new PrescriptionService();
