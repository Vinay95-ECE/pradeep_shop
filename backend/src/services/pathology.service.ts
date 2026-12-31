import { PathologyTest } from '../models/PathologyTest.model';
import { PathologyBooking } from '../models/PathologyBooking.model';
import { LabSample } from '../models/LabSample.model';
import { PathologyReport } from '../models/PathologyReport.model';
import { NotFoundError, BadRequestError } from '../errors/AppError';

export class PathologyService {
  async getTests(params: { page?: number; limit?: number; search?: string; category?: string }) {
    const page = Math.max(1, params.page || 1);
    const limit = Math.min(100, Math.max(1, params.limit || 20));
    const skip = (page - 1) * limit;

    const filter: any = { status: 'ACTIVE' };
    if (params.category) filter.category = params.category;
    if (params.search) {
      filter.testName = { $regex: params.search, $options: 'i' };
    }

    const [tests, total] = await Promise.all([
      PathologyTest.find(filter).populate('category', 'name').skip(skip).limit(limit).sort({ testName: 1 }),
      PathologyTest.countDocuments(filter)
    ]);

    const totalPages = Math.ceil(total / limit);
    return { tests, pagination: { page, limit, total, totalPages, hasNext: page < totalPages, hasPrevious: page > 1 } };
  }

  async createTest(data: any) {
    const count = await PathologyTest.countDocuments();
    const testId = `TEST-${1000 + count + 1}`;
    return PathologyTest.create({ ...data, testId });
  }

  async updateTest(id: string, data: any) {
    const test = await PathologyTest.findByIdAndUpdate(id, data, { new: true });
    if (!test) throw new NotFoundError('Pathology test not found');
    return test;
  }

  async deleteTest(id: string) {
    const test = await PathologyTest.findByIdAndUpdate(id, { status: 'INACTIVE' }, { new: true });
    if (!test) throw new NotFoundError('Pathology test not found');
    return test;
  }

  async bookAppointment(data: {
    patientId: string;
    tests: string[];
    bookingDate: Date;
    timeSlot: string;
    notes?: string;
  }) {
    let totalAmount = 0;
    for (const testId of data.tests) {
      const test = await PathologyTest.findById(testId);
      if (!test) throw new NotFoundError(`Pathology test ${testId} not found`);
      totalAmount += test.discountedPrice || test.price;
    }

    const count = await PathologyBooking.countDocuments();
    const bookingId = `PK-LAB-${100000 + count + 1}`;

    const booking = await PathologyBooking.create({
      bookingId,
      patientId: data.patientId,
      tests: data.tests,
      bookingDate: data.bookingDate,
      timeSlot: data.timeSlot,
      totalAmount,
      status: 'BOOKED',
      notes: data.notes
    });

    // Auto-create Lab Sample tracker
    const sampleCount = await LabSample.countDocuments();
    const sampleId = `SMP-${50000 + sampleCount + 1}`;
    await LabSample.create({
      sampleId,
      bookingId: booking._id,
      patientId: data.patientId,
      sampleType: 'Blood',
      status: 'PENDING'
    });

    return booking;
  }

  async getAllBookings() {
    return PathologyBooking.find()
      .populate('patientId', 'firstName lastName patientId phone email gender dateOfBirth')
      .populate('tests', 'testName category price discountedPrice sampleType turnaroundTime parameters')
      .sort({ createdAt: -1 })
      .limit(100);
  }

  async getPatientBookings(patientId: string) {
    return PathologyBooking.find({ patientId }).populate('tests', 'testName price discountedPrice sampleType turnaroundTime').sort({ createdAt: -1 });
  }

  async getBookingById(bookingId: string) {
    const booking = await PathologyBooking.findById(bookingId).populate('patientId tests');
    if (!booking) throw new NotFoundError('Booking not found');
    return booking;
  }

  async updateBookingStatus(bookingId: string, status: any) {
    const booking = await PathologyBooking.findById(bookingId);
    if (!booking) throw new NotFoundError('Booking not found');
    booking.status = status;
    await booking.save();
    return booking;
  }

  async getLabSamples() {
    return LabSample.find().populate('bookingId patientId').sort({ createdAt: -1 });
  }

  async updateSampleStatus(sampleId: string, status: any, collectorName?: string) {
    const sample = await LabSample.findById(sampleId);
    if (!sample) throw new NotFoundError('Lab sample record not found');
    sample.status = status;
    if (collectorName) sample.collectorName = collectorName;
    if (status === 'COLLECTED') sample.collectionTime = new Date();
    if (status === 'RECEIVED') sample.receivedTime = new Date();
    await sample.save();

    // Sync booking state
    if (status === 'COLLECTED') {
      await PathologyBooking.findByIdAndUpdate(sample.bookingId, { status: 'SAMPLE_COLLECTION' });
    } else if (status === 'RECEIVED' || status === 'PROCESSING') {
      await PathologyBooking.findByIdAndUpdate(sample.bookingId, { status: 'PROCESSING' });
    }

    return sample;
  }
}

export const pathologyService = new PathologyService();
