const PDFDocument = require('pdfkit');

async function generatePdfBill(data) {
    return new Promise((resolve, reject) => {
        const doc = new PDFDocument({ margin: 50 });
        const buffers = [];

        doc.on('data', buffers.push.bind(buffers));
        doc.on('end', () => resolve(Buffer.concat(buffers)));

        doc.fontSize(20).text('Archie GameStore - Invoice', { align: 'center' });
        doc.moveDown();
        doc.fontSize(12).text(`Date: ${data.date.toLocaleDateString()}`);
        doc.text(`Bill To: ${data.name} (${data.billingEmail})`);
        doc.moveDown();

        doc.text('Items Purchased:', { underline: true });
        data.items.forEach(item => {
            doc.text(`${item.name} x${item.quantity} - $${(item.subtotal)}`);
        });

        doc.moveDown();
        doc.fontSize(14).text(`Total Paid: $${(data.total)}`, { align: 'right' });

        doc.end();
    });
}

module.exports = { generatePdfBill };