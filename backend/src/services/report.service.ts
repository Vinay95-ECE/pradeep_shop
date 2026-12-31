import { PathologyReport } from '../models/PathologyReport.model';
import { PathologyBooking } from '../models/PathologyBooking.model';
import { Patient } from '../models/Patient.model';
import { User } from '../models/User.model';
import { mediaService } from './media.service';
import { notificationService } from './notification.service';
import { generatePathologyReportPDF } from '../utils/pdfGenerator.util';
import { NotFoundError, BadRequestError, ForbiddenError } from '../errors/AppError';
import { AuditLog } from '../models/AuditLog.model';
import { ReportDeliveryLog } from '../models/ReportDeliveryLog.model';

export class ReportService {
  async enterResults(data: {
    bookingId?: string;
    testId?: string;
    testName?: string;
    categoryName?: string;
    ageGender?: string;
    referredBy?: string;
    patientId: string;
    parameters: Array<{ name: string; value: string; unit: string; referenceRange: string; isAbnormal: boolean }>;
    remarks?: string;
    pathologistId: string;
  }) {
    if (!data.patientId) {
      throw new BadRequestError('Patient ID is required');
    }

    const count = await PathologyReport.countDocuments();
    const reportId = `PK-REP-${10000 + count + 1}`;

    const report = await PathologyReport.create({
      reportId,
      bookingId: data.bookingId || undefined,
      testId: data.testId || undefined,
      testName: data.testName,
      categoryName: data.categoryName,
      ageGender: data.ageGender,
      referredBy: data.referredBy,
      patientId: data.patientId,
      parameters: data.parameters,
      remarks: data.remarks,
      pathologistId: data.pathologistId,
      verificationStatus: 'PENDING_VERIFICATION',
      releaseStatus: 'UNRELEASED'
    });

    if (data.bookingId) {
      await PathologyBooking.findByIdAndUpdate(data.bookingId, { status: 'RESULT_READY' });
    }

    return report;
  }

  private async buildPdfData(report: any) {
    const patient: any = report.patientId || {};
    const test: any = report.testId || {};
    const pathologist: any = report.pathologistId || {};

    let pathologistName = 'Dr. Pradeep Kumar';
    if (pathologist?.firstName) {
      pathologistName = `Dr. ${pathologist.firstName} ${pathologist.lastName || ''}`.trim();
    }

    const ageGender =
      report.ageGender ||
      (patient.dateOfBirth
        ? `${Math.max(0, new Date().getFullYear() - new Date(patient.dateOfBirth).getFullYear())} Yrs / ${patient.gender || 'N/A'}`
        : `${patient.gender || 'Adult'}`);

    return {
      reportId: report.reportId,
      patientName: `${patient.firstName || 'Patient'} ${patient.lastName || ''}`.trim(),
      patientId: patient.patientId || 'PK-PAT',
      ageGender,
      doctorName: report.referredBy || 'Self / Dr. Pradeep Kumar',
      sampleId: report.bookingId?.bookingId || `SMP-${report.reportId}`,
      collectionTime: (report.createdAt || new Date()).toISOString(),
      reportDate: (report.releasedAt || report.reportDate || new Date()).toISOString(),
      testName: report.testName || test.testName || 'Clinical Pathology Investigation',
      categoryName: report.categoryName || 'Pathology Diagnostics',
      parameters: report.parameters || [],
      remarks: report.remarks,
      pathologistName,
      verificationStatus:
        report.releaseStatus === 'RELEASED' ? 'VERIFIED & RELEASED' : report.verificationStatus || 'VERIFIED'
    };
  }

  async verifyAndReleaseReport(reportId: string, pathologistUserId: string) {
    const report = await PathologyReport.findById(reportId)
      .populate('patientId')
      .populate('testId')
      .populate('bookingId');

    if (!report) throw new NotFoundError('Report not found');

    const pathologistUser = await User.findById(pathologistUserId);
    report.verificationStatus = 'VERIFIED';
    report.releaseStatus = 'RELEASED';
    report.pathologistId = pathologistUserId as any;
    report.verifiedAt = new Date();
    report.releasedAt = new Date();

    const populatedForPdf: any = report.toObject();
    populatedForPdf.pathologistId = pathologistUser;

    const pdfBuffer = await generatePathologyReportPDF(await this.buildPdfData(populatedForPdf));

    const storageKey = `pathology-reports/${report.reportId}_${Date.now()}.pdf`;
    await mediaService.uploadPrivateMedicalDoc(storageKey, pdfBuffer, 'application/pdf');

    report.storageKey = storageKey;
    await report.save();

    if (report.bookingId) {
      await PathologyBooking.findByIdAndUpdate((report.bookingId as any)._id || report.bookingId, {
        status: 'REPORT_RELEASED'
      });
    }

    await AuditLog.create({
      userId: pathologistUserId,
      action: 'REPORT_VERIFY_AND_RELEASE',
      entity: 'PathologyReport',
      entityId: report._id.toString()
    });

    return report;
  }

  async getAllReports() {
    const reports = await PathologyReport.find()
      .populate('patientId', 'firstName lastName patientId phone email gender')
      .populate('testId', 'testName sampleType')
      .populate('bookingId', 'bookingId')
      .sort({ createdAt: -1 })
      .limit(100);

    return reports.map((rep) => ({
      ...rep.toObject(),
      pdfDownloadPath: `/reports/${rep._id}/pdf`
    }));
  }

  async getPatientReleasedReports(patientId: string) {
    const reports = await PathologyReport.find({
      patientId,
      releaseStatus: 'RELEASED',
      verificationStatus: 'VERIFIED'
    })
      .populate('testId', 'testName sampleType')
      .sort({ createdAt: -1 });

    return reports.map((rep) => ({
      ...rep.toObject(),
      pdfDownloadPath: `/reports/${rep._id}/pdf`
    }));
  }

  async getReportById(reportId: string, requestedUserId: string, requestedRole: string) {
    const report = await PathologyReport.findById(reportId)
      .populate('patientId', 'firstName lastName patientId phone email userId gender dateOfBirth')
      .populate('testId', 'testName category sampleType parameters')
      .populate('pathologistId', 'firstName lastName');

    if (!report) throw new NotFoundError('Report not found');

    const isStaff = ['SUPER_ADMIN', 'ADMIN', 'PATHOLOGIST'].includes(requestedRole);
    if (!isStaff) {
      const patient: any = report.patientId;
      if (!patient?.userId || patient.userId.toString() !== requestedUserId) {
        throw new ForbiddenError('You can only access your own pathology reports');
      }
      if (report.releaseStatus !== 'RELEASED') {
        throw new ForbiddenError('Report is not yet verified or released');
      }
    }

    return { ...report.toObject(), pdfDownloadPath: `/reports/${report._id}/pdf` };
  }

  async generateReportPdfBuffer(reportId: string, requestedUserId: string, requestedRole: string) {
    const report = await PathologyReport.findById(reportId)
      .populate('patientId', 'firstName lastName patientId phone email userId gender dateOfBirth')
      .populate('testId', 'testName category sampleType')
      .populate('bookingId', 'bookingId')
      .populate('pathologistId', 'firstName lastName');

    if (!report) throw new NotFoundError('Report not found');

    const isStaff = ['SUPER_ADMIN', 'ADMIN', 'PATHOLOGIST'].includes(requestedRole);
    if (!isStaff) {
      const patient: any = report.patientId;
      if (!patient?.userId || patient.userId.toString() !== requestedUserId) {
        throw new ForbiddenError('You can only download your own pathology reports');
      }
      if (report.releaseStatus !== 'RELEASED') {
        throw new ForbiddenError('Report is not yet verified or released');
      }
    }

    const buffer = await generatePathologyReportPDF(await this.buildPdfData(report));
    return { buffer, reportId: report.reportId };
  }

  async sendReportToPatient(
    reportId: string,
    sentByUserId: string,
    channel: 'IN_APP' | 'EMAIL' | 'SMS' = 'IN_APP'
  ) {
    const report = await PathologyReport.findById(reportId)
      .populate('patientId', 'userId firstName lastName email')
      .populate('testId', 'testName');
    if (!report) throw new NotFoundError('Report not found');
    if (report.releaseStatus !== 'RELEASED' || report.verificationStatus !== 'VERIFIED') {
      throw new BadRequestError('Cannot send report to patient before Verification and Release');
    }

    const log = await ReportDeliveryLog.create({
      reportId: report._id,
      patientId: (report.patientId as any)._id || report.patientId,
      sentBy: sentByUserId,
      channel,
      deliveryStatus: 'DELIVERED',
      sentAt: new Date()
    });

    const patient: any = report.patientId;
    const testTitle = report.testName || (report.testId as any)?.testName || 'Pathology Test';

    if (patient?.userId) {
      await notificationService.sendNotification({
        userId: patient.userId.toString(),
        title: `Lab Report Ready: ${report.reportId}`,
        message: `Your verified ${testTitle} report from P.K. Pathology Center is ready to view and download in Patient Portal.`,
        type: 'REPORT',
        referenceId: report._id.toString()
      });
    }

    await AuditLog.create({
      userId: sentByUserId,
      action: 'REPORT_DISPATCH_TO_PATIENT',
      entity: 'ReportDeliveryLog',
      entityId: log._id.toString()
    });

    return log;
  }

  async getDeliveryLogs(reportId: string) {
    return ReportDeliveryLog.find({ reportId })
      .populate('sentBy', 'firstName lastName email')
      .sort({ createdAt: -1 });
  }
}

export const reportService = new ReportService();
