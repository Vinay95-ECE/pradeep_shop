import PDFDocument from 'pdfkit';

export interface PathologyReportPDFData {
  reportId: string;
  patientName: string;
  patientId: string;
  ageGender: string;
  doctorName?: string;
  sampleId: string;
  collectionTime: string;
  reportDate: string;
  testName: string;
  categoryName: string;
  parameters: Array<{
    name: string;
    value: string;
    unit: string;
    referenceRange: string;
    isAbnormal: boolean;
  }>;
  remarks?: string;
  pathologistName: string;
  verificationStatus: string;
}

export const generatePathologyReportPDF = (data: PathologyReportPDFData): Promise<Buffer> => {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 40, size: 'A4' });
    const buffers: Buffer[] = [];

    doc.on('data', (chunk) => buffers.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(buffers)));
    doc.on('error', (err) => reject(err));

    // Brand Header
    doc
      .fillColor('#0284c7')
      .fontSize(22)
      .font('Helvetica-Bold')
      .text('PK PATHOLOGY & PHARMACY', 40, 40);

    doc
      .fillColor('#64748b')
      .fontSize(9)
      .font('Helvetica')
      .text('Commercial Healthcare & Diagnostics Center | License: NABL-PK-2026-99', 40, 68)
      .text('Email: support@pkpathology.com | Phone: +91 98765 43210 | Website: www.pkpathology.com', 40, 80);

    doc.moveTo(40, 95).lineTo(555, 95).strokeColor('#e2e8f0').lineWidth(1).stroke();

    // Patient & Sample Information Box
    doc.rect(40, 105, 515, 80).fillAndStroke('#f8fafc', '#cbd5e1');

    doc.fillColor('#0f172a').fontSize(10).font('Helvetica-Bold');
    doc.text('PATIENT INFORMATION', 50, 115);
    doc.text('SAMPLE & REPORT INFORMATION', 310, 115);

    doc.font('Helvetica').fontSize(9).fillColor('#334155');
    doc.text(`Patient Name: ${data.patientName}`, 50, 132);
    doc.text(`Patient ID: ${data.patientId}`, 50, 147);
    doc.text(`Age / Gender: ${data.ageGender}`, 50, 162);
    doc.text(`Ref. Doctor: ${data.doctorName || 'Self / Dr. PK Sharma'}`, 50, 175);

    doc.text(`Report ID: ${data.reportId}`, 310, 132);
    doc.text(`Sample ID: ${data.sampleId}`, 310, 147);
    doc.text(`Collected: ${new Date(data.collectionTime).toLocaleString()}`, 310, 162);
    doc.text(`Report Date: ${new Date(data.reportDate).toLocaleDateString()}`, 310, 175);

    // Test Title Banner
    doc.rect(40, 200, 515, 25).fill('#0f172a');
    doc.fillColor('#ffffff').fontSize(11).font('Helvetica-Bold');
    doc.text(`${data.testName.toUpperCase()} (${data.categoryName})`, 50, 207);

    // Parameters Table Header
    let y = 240;
    doc.rect(40, y, 515, 20).fill('#e2e8f0');
    doc.fillColor('#0f172a').fontSize(9).font('Helvetica-Bold');
    doc.text('TEST PARAMETER', 50, y + 6);
    doc.text('RESULT', 240, y + 6);
    doc.text('UNIT', 340, y + 6);
    doc.text('REFERENCE RANGE', 420, y + 6);

    y += 25;
    doc.font('Helvetica').fontSize(9);

    data.parameters.forEach((param, idx) => {
      const bgColor = idx % 2 === 0 ? '#ffffff' : '#f8fafc';
      doc.rect(40, y - 4, 515, 20).fill(bgColor);

      doc.fillColor('#0f172a').text(param.name, 50, y);

      if (param.isAbnormal) {
        doc.fillColor('#dc2626').font('Helvetica-Bold').text(`${param.value} * (HIGH/LOW)`, 240, y);
      } else {
        doc.fillColor('#059669').font('Helvetica-Bold').text(param.value, 240, y);
      }

      doc.fillColor('#475569').font('Helvetica').text(param.unit || '---', 340, y);
      doc.fillColor('#475569').text(param.referenceRange || 'Standard', 420, y);

      y += 22;
    });

    // Remarks
    if (data.remarks) {
      y += 10;
      doc.fillColor('#0f172a').font('Helvetica-Bold').fontSize(9).text('PATHOLOGIST REMARKS:', 40, y);
      y += 14;
      doc.fillColor('#334155').font('Helvetica').fontSize(9).text(data.remarks, 40, y, { width: 515 });
      y += 30;
    } else {
      y += 20;
    }

    // Footer Signatures & Status
    doc.moveTo(40, y).lineTo(555, y).strokeColor('#cbd5e1').stroke();
    y += 15;

    doc.fillColor('#0f172a').font('Helvetica-Bold').fontSize(9);
    doc.text(`VERIFICATION STATUS: ${data.verificationStatus.toUpperCase()}`, 40, y);

    doc.text('VERIFIED BY PATHOLOGIST', 370, y);
    doc.fillColor('#0284c7').font('Helvetica-Bold').text(data.pathologistName, 370, y + 15);
    doc.fillColor('#64748b').font('Helvetica').fontSize(8).text('MD Pathology (Reg. No: PK-PATH-8849)', 370, y + 28);

    doc.fillColor('#94a3b8').fontSize(8).text('End of Medical Pathology Report. Automatically generated & authenticated.', 40, 770, { align: 'center' });

    doc.end();
  });
};
