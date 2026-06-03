import { jsPDF } from 'jspdf';

export function generateInvoicePdf(invoice) {
  return new Promise((resolve, reject) => {
    try {
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'pt',
        format: 'letter'
      });

      const brandColor = [79, 70, 229];
      const textColorDark = [15, 23, 42];
      const textColorMuted = [100, 116, 139];
      const successColor = [16, 185, 129];
      const dangerColor = [239, 68, 68];
      const gridBorder = [226, 232, 240];

      doc.setTextColor(brandColor[0], brandColor[1], brandColor[2]);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(18);
      doc.text('NEXUS CORPORATE SERVICES', 50, 60);

      doc.setTextColor(textColorMuted[0], textColorMuted[1], textColorMuted[2]);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.text('555 Madison Avenue, 17th Floor', 50, 80);
      doc.text('New York, NY 10022, USA', 50, 93);
      doc.text('billing@nexus-corporate.com', 50, 106);

      doc.setTextColor(textColorDark[0], textColorDark[1], textColorDark[2]);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(13);
      doc.text('FINANCIAL CORE INVOICE', 562, 60, { align: 'right' });

      doc.setTextColor(textColorMuted[0], textColorMuted[1], textColorMuted[2]);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.text(`Invoice ID: ${invoice.id}`, 562, 80, { align: 'right' });
      doc.text(`Date Created: ${new Date(invoice.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}`, 562, 93, { align: 'right' });
      doc.text(`Status: ${invoice.status.toUpperCase()}`, 562, 106, { align: 'right' });

      doc.setDrawColor(gridBorder[0], gridBorder[1], gridBorder[2]);
      doc.setLineWidth(1);
      doc.line(50, 130, 562, 130);

      doc.setTextColor(textColorDark[0], textColorDark[1], textColorDark[2]);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.text('BILL TO:', 50, 160);

      doc.setFont('helvetica', 'bold');
      doc.text(invoice.clientName, 50, 178);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(textColorMuted[0], textColorMuted[1], textColorMuted[2]);
      doc.text(`Client ID: ${invoice.clientId}`, 50, 191);
      doc.text(invoice.clientEmail, 50, 204);

      const tableTop = 250;
      doc.setTextColor(textColorDark[0], textColorDark[1], textColorDark[2]);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.text('Description of B2B Services', 50, tableTop);
      doc.text('Qty', 380, tableTop, { align: 'center' });
      doc.text('Total Price', 562, tableTop, { align: 'right' });

      doc.setDrawColor(textColorDark[0], textColorDark[1], textColorDark[2]);
      doc.setLineWidth(1.5);
      doc.line(50, tableTop + 6, 562, tableTop + 6);

      const rowTop = tableTop + 22;
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(51, 65, 85);
      doc.text(invoice.description, 50, rowTop, { maxWidth: 300 });
      doc.text('1', 380, rowTop, { align: 'center' });
      doc.text(`$${Number(invoice.amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, 562, rowTop, { align: 'right' });

      doc.setDrawColor(gridBorder[0], gridBorder[1], gridBorder[2]);
      doc.setLineWidth(0.5);
      doc.line(50, rowTop + 14, 562, rowTop + 14);

      const calcTop = rowTop + 45;

      if (invoice.status === 'paid') {
        doc.setTextColor(successColor[0], successColor[1], successColor[2]);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(11);
        doc.text('PAID IN FULL', 50, calcTop);

        if (invoice.paidAt) {
          doc.setTextColor(textColorMuted[0], textColorMuted[1], textColorMuted[2]);
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(8);
          doc.text(`Receipt generated on ${new Date(invoice.paidAt).toLocaleString('en-US')}`, 50, calcTop + 13);
        }
      } else {
        doc.setTextColor(dangerColor[0], dangerColor[1], dangerColor[2]);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(11);
        doc.text('PAYMENT OUTSTANDING', 50, calcTop);
      }

      doc.setTextColor(textColorMuted[0], textColorMuted[1], textColorMuted[2]);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.text('Subtotal:', 380, calcTop);
      doc.setTextColor(textColorDark[0], textColorDark[1], textColorDark[2]);
      doc.text(`$${Number(invoice.amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, 562, calcTop, { align: 'right' });

      doc.setDrawColor(gridBorder[0], gridBorder[1], gridBorder[2]);
      doc.setLineWidth(1);
      doc.line(380, calcTop + 6, 562, calcTop + 6);

      doc.setFont('helvetica', 'bold');
      doc.text('Total Due:', 380, calcTop + 18);
      doc.text(`$${Number(invoice.amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, 562, calcTop + 18, { align: 'right' });

      doc.setTextColor(textColorMuted[0], textColorMuted[1], textColorMuted[2]);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.text('Nexus Corporate Services is a registered B2B services provider.', 306, 730, { align: 'center' });
      doc.text('This is a secure system-generated financial document. Please retain for your records.', 306, 742, { align: 'center' });

      const arrayBuffer = doc.output('arraybuffer');
      const buffer = Buffer.from(arrayBuffer);
      resolve(buffer);
    } catch (err) {
      reject(err);
    }
  });
}
