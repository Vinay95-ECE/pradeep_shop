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

const drawMedicalCrossEmblem = (doc: PDFKit.PDFDocument, cx: number, cy: number, radius: number) => {
  doc.save();
  // Outer blue ring
  doc.circle(cx, cy, radius).lineWidth(2).strokeColor('#1e3a8a').fillAndStroke('#ffffff', '#1e3a8a');

  // Red medical plus cross inside
  const armLength = radius * 1.15;
  const armWidth = radius * 0.42;
  doc.fillColor('#dc2626');
  doc.rect(cx - armWidth / 2, cy - armLength / 2, armWidth, armLength).fill();
  doc.rect(cx - armLength / 2, cy - armWidth / 2, armLength, armWidth).fill();
  doc.restore();
};

const drawCenterWatermarkSeal = (doc: PDFKit.PDFDocument, cx: number, cy: number) => {
  doc.save();
  doc.opacity(0.11);

  // Outer peach/gold seal border
  doc.circle(cx, cy, 138).lineWidth(16).strokeColor('#d97706').stroke();
  doc.circle(cx, cy, 126).lineWidth(2).strokeColor('#b45309').stroke();
  doc.circle(cx, cy, 98).lineWidth(2).strokeColor('#b45309').stroke();

  // Inner pale lab circle
  doc.circle(cx, cy, 96).fill('#fef3c7');

  // Subtle microscope & magnifier geometric emblem inside seal
  doc.strokeColor('#1d4ed8').fillColor('#1d4ed8').lineWidth(3);
  doc.circle(cx + 28, cy - 18, 28).lineWidth(6).stroke();
  doc.moveTo(cx + 48, cy + 4).lineTo(cx + 70, cy + 32).lineWidth(8).stroke();
  // Microscope stand silhouette
  doc.rect(cx - 46, cy + 42, 46, 8).fill();
  doc.rect(cx - 28, cy - 35, 10, 75).fill();
  doc.moveTo(cx - 45, cy - 42).lineTo(cx - 10, cy + 8).lineWidth(11).stroke();

  // Circular watermark title text
  doc.fillColor('#78350f').font('Helvetica-Bold').fontSize(10);
  doc.text('P.K. PATHOLOGY CENTER', cx - 75, cy - 116, { width: 150, align: 'center' });
  doc.fontSize(8.5);
  doc.text('LALTARA CHAURAHA • MEJA PRAYAGRAJ', cx - 90, cy + 106, { width: 180, align: 'center' });

  doc.restore();
};

export const generatePathologyReportPDF = (data: PathologyReportPDFData): Promise<Buffer> => {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 36, size: 'A4' });
    const buffers: Buffer[] = [];

    doc.on('data', (chunk) => buffers.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(buffers)));
    doc.on('error', (err) => reject(err));

    // Top Contact Row (Red)
    doc
      .fillColor('#b91c1c')
      .fontSize(10)
      .font('Helvetica-Bold')
      .text('Email. Pradeepkumar60896@gmail.com', 36, 28);
    doc
      .fillColor('#b91c1c')
      .fontSize(10)
      .font('Helvetica-Bold')
      .text('Mob.: 7704856754', 36, 28, { width: 523, align: 'right' });

    // Header Title + Medical Cross Emblems
    drawMedicalCrossEmblem(doc, 62, 66, 20);
    doc
      .fillColor('#1e3a8a')
      .fontSize(26)
      .font('Helvetica-Bold')
      .text('P.K. PATHOLOGY CENTER', 90, 52, { width: 415, align: 'center' });
    drawMedicalCrossEmblem(doc, 533, 66, 20);

    // Address Row (Red)
    doc
      .fillColor('#b91c1c')
      .fontSize(12)
      .font('Helvetica-Bold')
      .text('Add- Laltara chauraha meja prayagraj', 36, 90, { width: 523, align: 'center' });

    // Double Divider Line
    doc.moveTo(36, 112).lineTo(559, 112).strokeColor('#0f172a').lineWidth(2).stroke();
    doc.moveTo(36, 116).lineTo(559, 116).strokeColor('#0f172a').lineWidth(0.75).stroke();

    // Soft Center Seal Watermark
    drawCenterWatermarkSeal(doc, 298, 430);

    // Patient & Report Information Box
    doc.save();
    doc.rect(36, 128, 523, 74).lineWidth(1).fillOpacity(0.85).fillAndStroke('#f8fafc', '#cbd5e1');
    doc.restore();

    doc.fillColor('#1e3a8a').fontSize(9).font('Helvetica-Bold');
    doc.text('PATIENT DETAILS', 46, 136);
    doc.text('REPORT & SAMPLE DETAILS', 310, 136);

    doc.font('Helvetica').fontSize(9).fillColor('#0f172a');
    doc.text(`Patient Name : ${data.patientName}`, 46, 151);
    doc.text(`Patient ID   : ${data.patientId}`, 46, 165);
    doc.text(`Age / Gender : ${data.ageGender || 'Adult'}`, 46, 179);

    doc.text(`Report ID    : ${data.reportId}`, 310, 151);
    doc.text(`Report Date  : ${new Date(data.reportDate).toLocaleDateString()}`, 310, 165);
    doc.text(`Ref. By      : ${data.doctorName || 'Self / Pradeep Kumar'}`, 310, 179);

    // Test Title Bar
    doc.rect(36, 214, 523, 24).fill('#1e3a8a');
    doc.fillColor('#ffffff').fontSize(10.5).font('Helvetica-Bold');
    doc.text(`${data.testName.toUpperCase()}  —  ${data.categoryName.toUpperCase()}`, 46, 221, {
      width: 503,
      align: 'center'
    });

    // Parameters Table Header
    let y = 248;
    doc.rect(36, y, 523, 22).fill('#e2e8f0');
    doc.fillColor('#0f172a').fontSize(9).font('Helvetica-Bold');
    doc.text('INVESTIGATION / PARAMETER', 46, y + 6);
    doc.text('OBSERVED VALUE', 245, y + 6);
    doc.text('UNIT', 355, y + 6);
    doc.text('BIOLOGICAL REF. INTERVAL', 425, y + 6);

    y += 26;

    data.parameters.forEach((param, idx) => {
      if (y > 670) {
        doc.addPage();
        drawCenterWatermarkSeal(doc, 298, 430);
        y = 50;
      }

      if (idx % 2 === 1) {
        doc.save();
        doc.rect(36, y - 4, 523, 20).fillOpacity(0.5).fill('#f1f5f9');
        doc.restore();
      }

      doc.fillColor('#0f172a').font('Helvetica').fontSize(9);
      doc.text(param.name, 46, y, { width: 192 });

      if (param.isAbnormal) {
        doc.fillColor('#dc2626').font('Helvetica-Bold').text(`${param.value}  * (ABNORMAL)`, 245, y, { width: 105 });
      } else {
        doc.fillColor('#047857').font('Helvetica-Bold').text(param.value || '-', 245, y, { width: 105 });
      }

      doc.fillColor('#334155').font('Helvetica').text(param.unit || '---', 355, y, { width: 65 });
      doc.fillColor('#334155').text(param.referenceRange || 'Standard', 425, y, { width: 128 });

      y += 22;
    });

    // Clinical Remarks / Interpretation
    if (data.remarks) {
      y += 10;
      if (y > 685) {
        doc.addPage();
        y = 60;
      }
      doc.fillColor('#1e3a8a').font('Helvetica-Bold').fontSize(9.5).text('CLINICAL INTERPRETATION / REMARKS:', 36, y);
      y += 14;
      doc.fillColor('#1e293b').font('Helvetica').fontSize(9).text(data.remarks, 36, y, { width: 523 });
    }

    // Bottom Signature & Double Footer Rule (fixed near bottom of A4 page matching template)
    doc.fillColor('#047857').font('Helvetica-Bold').fontSize(8.5);
    doc.text(`STATUS: ${data.verificationStatus.toUpperCase()}`, 36, 738);
    doc.fillColor('#64748b').font('Helvetica').fontSize(8);
    doc.text(`Sample ID: ${data.sampleId} | Digitally Authenticated Report`, 36, 750);

    doc.fillColor('#1e3a8a').font('Helvetica-Bold').fontSize(12);
    doc.text('Pathologist', 36, 734, { width: 523, align: 'right' });
    doc.fillColor('#475569').font('Helvetica').fontSize(8);
    doc.text(data.pathologistName || 'Pradeep Kumar (Pathology Expert • 3+ Yrs Exp.)', 36, 750, {
      width: 523,
      align: 'right'
    });

    doc.moveTo(36, 768).lineTo(559, 768).strokeColor('#0f172a').lineWidth(2).stroke();
    doc.moveTo(36, 772).lineTo(559, 772).strokeColor('#0f172a').lineWidth(0.75).stroke();

    doc.end();
  });
};
