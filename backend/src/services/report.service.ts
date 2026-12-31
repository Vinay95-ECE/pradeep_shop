import { PathologyReport } from '../models/PathologyReport.model';
import { PathologyBooking } from '../models/PathologyBooking.model';
import { PathologyTest } from '../models/PathologyTest.model';
import { Patient } from '../models/Patient.model';
import { User } from '../models/User.model';
import { mediaService } from './media.service';
import { generatePathologyReportPDF } from '../utils/pdfGenerator.util';
import { NotFoundError, BadRequestError, ForbiddenError } from '../errors/AppError';
import { AuditLog } from '../models/AuditLog.model';
import { ReportDeliveryLog } from '../models/ReportDeliveryLog.model';

export class ReportService {
  async enterResults(data: {
    bookingId: string;
    testId: string;
    patientId: string;
    parameters: Array<{ name: string; value: string; unit: string; referenceRange: string; isAbnormal: boolean }>;
    remarks?: string;
    pathologistId: string;
  }) {
    const count = await PathologyReport.countDocuments();
    const reportId = `PK-REP-${10000 + count + 1}`;

    const report = await PathologyReport.create({
      reportId,
      bookingId: data.bookingId,
      testId: data.testId,
      patientId: data.patientId,
      parameters: data.parameters,
      remarks: data.remarks,
      pathologistId: data.pathologistId,
      verificationStatus: 'PENDING_VERIFICATION',
      releaseStatus: 'UNRELEASED'
    });

    await PathologyBooking.findByIdAndUpdate(data.bookingId, { status: 'RESULT_READY' });

    return report;
  }

  async verifyAndReleaseReport(reportId: string, pathologistUserId: string) {
    const report = await PathologyReport.findById(reportId)
      .populate('patientId')
      .populate('testId')
      .populate('bookingId');

    if (!report) throw new NotFoundError('Report not found');
    const patient: any = report.patientId;
    const test: any = report.testId;

    const pathologistUser = await User.findById(pathologistUserId);
    const pathologistName = pathologistUser ? `Dr. ${pathologistUser.firstName} ${pathologistUser.lastName}` : 'Dr. PK Sharma';

    report.verificationStatus = 'VERIFIED';
    report.releaseStatus = 'RELEASED';
    report.pathologistId = pathologistUserId as any;
    report.verifiedAt = new Date();
    report.releasedAt = new Date();

    // Generate PDF document
    const pdfBuffer = await generatePathologyReportPDF({
      reportId: report.reportId,
      patientName: `${patient.firstName} ${patient.lastName}`,
      patientId: patient.patientId,
      ageGender: `${patient.gender}`,
      doctorName: 'Dr. PK Sharma',
      sampleId: `SMP-${report.reportId}`,
      collectionTime: report.createdAt.toISOString(),
      reportDate: new Date().toISOString(),
      testName: test.testName,
      categoryName: 'Pathology Diagnostics',
      parameters: report.parameters,
      remarks: report.remarks,
      pathologistName,
      verificationStatus: 'VERIFIED & RELEASED'
    });

    const storageKey = `pathology-reports/${report.reportId}_${Date.now()}.pdf`;
    await mediaService.uploadPrivateMedicalDoc(storageKey, pdfBuffer, 'application/pdf');

    report.storageKey = storageKey;
    await report.save();

    await PathologyBooking.findByIdAndUpdate(report.bookingId, { status: 'REPORT_RELEASED' });

    await AuditLog.create({
      userId: pathologistUserId,
      action: 'REPORT_VERIFY_AND_RELEASE',
      entity: 'PathologyReport',
      entityId: report._id.toString()
    });

    return report;
  }

  async getPatientReleasedReports(patientId: string) {
    const reports = await PathologyReport.find({ patientId, releaseStatus: 'RELEASED', verificationStatus: 'VERIFIED' })
      .populate('testId', 'testName sampleType')
      .sort({ createdAt: -1 });

    return Promise.all(
      reports.map(async (rep) => {
        let signedUrl = '';
        if (rep.storageKey) {
          signedUrl = await mediaService.getSignedDocUrl(rep.storageKey, 900);
        }
        return {
          ...rep.toObject(),
          signedUrl
        };
      })
    );
  }

  async getReportById(reportId: string, requestedUserId: string, requestedRole: string) {
    const report = await PathologyReport.findById(reportId)
      .populate('patientId', 'firstName lastName patientId phone email')
      .populate('testId', 'testName category sampleType parameters')
      .populate('pathologistId', 'firstName lastName');

    if (!report) throw new NotFoundError('Report not found');

    if (report.releaseStatus !== 'RELEASED' && !['SUPER_ADMIN', 'ADMIN', 'PATHOLOGIST'].includes(requestedRole)) {
      throw new ForbiddenError('Report is not yet verified or released');
    }

    let signedUrl = '';
    if (report.storageKey) {
      signedUrl = await mediaService.getSignedDocUrl(report.storageKey, 900);
    }

    return { ...report.toObject(), signedUrl };
  }

  async sendReportToPatient(reportId: string, sentByUserId: string, channel: 'IN_APP' | 'EMAIL' | 'SMS' = 'IN_APP') {
    const report = await PathologyReport.findById(reportId);
    if (!report) throw new NotFoundError('Report not found');
    if (report.releaseStatus !== 'RELEASED' || report.verificationStatus !== 'VERIFIED') {
      throw new BadRequestError('Cannot send report to patient before Verification and Release');
    }

    const log = await ReportDeliveryLog.create({
      reportId: report._id,
      patientId: report.patientId,
      sentBy: sentByUserId,
      channel,
      deliveryStatus: 'DELIVERED',
      sentAt: new Date()
    });

    await AuditLog.create({
      userId: sentByUserId,
      action: 'REPORT_DISPATCH_TO_PATIENT',
      entity: 'ReportDeliveryLog',
      entityId: log._id.toString()
    });

    return log;
  }

  async getDeliveryLogs(reportId: string) {
    return ReportDeliveryLog.find({ reportId }).populate('sentBy', 'firstName lastName email').sort({ createdAt: -1 });
  }
}

export const reportService = new ReportService();
