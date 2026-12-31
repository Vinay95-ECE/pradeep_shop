import { Patient } from '../models/Patient.model';
import { NotFoundError } from '../errors/AppError';

export class PatientService {
  async getPatients(params: { page?: number; limit?: number; search?: string }) {
    const page = Math.max(1, params.page || 1);
    const limit = Math.min(100, Math.max(1, params.limit || 20));
    const skip = (page - 1) * limit;

    const filter: any = {};
    if (params.search) {
      filter.$or = [
        { patientId: { $regex: params.search, $options: 'i' } },
        { firstName: { $regex: params.search, $options: 'i' } },
        { lastName: { $regex: params.search, $options: 'i' } },
        { phone: { $regex: params.search, $options: 'i' } }
      ];
    }

    const [patients, total] = await Promise.all([
      Patient.find(filter).skip(skip).limit(limit).sort({ createdAt: -1 }),
      Patient.countDocuments(filter)
    ]);

    const totalPages = Math.ceil(total / limit);
    return { patients, pagination: { page, limit, total, totalPages, hasNext: page < totalPages, hasPrevious: page > 1 } };
  }

  async getPatientById(patientId: string) {
    const patient = await Patient.findById(patientId).populate('userId', 'email role');
    if (!patient) throw new NotFoundError('Patient profile not found');
    return patient;
  }

  async updatePatient(patientId: string, updateData: any) {
    const patient = await Patient.findByIdAndUpdate(patientId, updateData, { new: true });
    if (!patient) throw new NotFoundError('Patient profile not found');
    return patient;
  }
}

export const patientService = new PatientService();
