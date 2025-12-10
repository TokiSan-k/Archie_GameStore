const PDFDocument = require('pdfkit');

async function generatePdfBill(data) {
    return new Promise((resolve, reject) => {
        // Create a new PDF document with standard margins
        const doc = new PDFDocument({ margin: 50 });
        const buffers = [];
        let yPosition;
        const blue = '#007bff';
        const yellow = '#ffc107';
        const darkText = '#333';
        const lightGray = '#f9f9f9';

        doc.on('data', buffers.push.bind(buffers));
        doc.on('end', () => resolve(Buffer.concat(buffers)));

        // --- INVOICE HEADER ---
        doc.fillColor(darkText).fontSize(20).text('Archie Game Store Invoice', 50, 50);
        doc.moveDown(0.5);
        
        yPosition = doc.y;

        // Company Info (Left)
        doc.fontSize(10)
           .text('Archie Game Store', 50, yPosition)
           .text('205 Humber College Blvd, Etobicoke', 50, yPosition + 15)
           .text('Support Email: archiegamestore@gmail.com', 50, yPosition + 30);
        
        // Date Info (Right)
        doc.text(`DATE: ${data.date}`, 50, yPosition, { align: 'right' });
        
        doc.moveDown(3);
        doc.strokeColor('#ccc').lineWidth(1).lineCap('butt').moveTo(50, doc.y).lineTo(550, doc.y).stroke();
        doc.moveDown(0.5);

        // --- BILLING INFORMATION (Seller/Buyer) ---
        yPosition = doc.y;

        // Seller Info Box (Left)
        doc.rect(50, yPosition, 250, 80).fill(lightGray).stroke(darkText);
        doc.fillColor(darkText).fontSize(12).text('Seller Information', 60, yPosition + 5);
        doc.fontSize(10).text(`Provider: Archie Store`, 60, yPosition + 25);
        doc.text(`Developer: Group 2 Developers`, 60, yPosition + 40);

        // Buyer Info Box (Right)
        doc.rect(320, yPosition, 250, 80).fill(lightGray).stroke(darkText);
        doc.fillColor(darkText).fontSize(12).text('Buyer Information', 330, yPosition + 5);
        doc.fontSize(10).text(`Name: ${data.name}`, 330, yPosition + 25);
        doc.text(`UserName: ${data.userName}`, 330, yPosition + 40);
        doc.text(`Email: ${data.billingEmail}`, 330, yPosition + 55);
        
        doc.moveDown(6);

        // --- PURCHASED ITEMS TABLE ---
        doc.fontSize(14).fillColor(darkText).text('Purchased Items', 50, doc.y);
        doc.moveDown(0.5);

        const tableTop = doc.y;
        const itemProps = [
            { label: 'Game Name', width: 250, align: 'left' },
            { label: 'Platform', width: 100, align: 'left' },
            { label: 'Unit Price', width: 100, align: 'right' }
        ];

        // Draw Table Header
        let currentX = 50;
        doc.fillColor(blue).rect(currentX, tableTop, 500, 20).fill(blue);
        doc.fillColor('white').fontSize(10);
        
        itemProps.forEach(prop => {
            doc.text(prop.label, currentX + 5, tableTop + 5, { width: prop.width - 10, align: prop.align });
            currentX += prop.width;
        });

        // Draw Table Rows
        doc.fillColor(darkText);
        let rowY = tableTop + 20;

        data.items.forEach((item, index) => {
            currentX = 50;
            // Background color for rows (optional light striping)
            if (index % 2 === 0) {
                doc.fillColor(lightGray).rect(currentX, rowY, 500, 15).fill(lightGray);
            }

            // Draw border line
            doc.strokeColor('#ddd').lineWidth(0.5).rect(currentX, rowY, 500, 15).stroke();

            // Item Name
            doc.fillColor(darkText).text(`${index + 1}. ${item.name}`, currentX + 5, rowY + 3, { width: itemProps[0].width - 10 });
            currentX += itemProps[0].width;

            // Platform
            doc.text(item.platform, currentX + 5, rowY + 3, { width: itemProps[1].width - 10 });
            currentX += itemProps[1].width;
            
            // Unit Price
            doc.text(`$${item.price.toFixed(2)}`, currentX + 5, rowY + 3, { width: itemProps[2].width - 10, align: 'right' });

            rowY += 15;
        });
        doc.moveDown(0.5);
        
        // --- SUMMARY BOX (Right Aligned) ---
        const summaryWidth = 200;
        const summaryX = 350;
        yPosition = doc.y + 10;
        
        // Subtotal Row
        doc.fillColor(darkText).text('Subtotal', summaryX, yPosition);
        doc.text(`$${data.subtotal.toFixed(2)}`, summaryX + summaryWidth / 2, yPosition, { align: 'right' });
        yPosition += 15;

        // Tax Row
        doc.text('Sales Tax (0%)', summaryX, yPosition);
        doc.text(`$${data.salesTax.toFixed(2)}`, summaryX + summaryWidth / 2, yPosition, { align: 'right' });
        yPosition += 15;
        
        // Grand Total Row (Highlighted)
        doc.fillColor(darkText).fontSize(12).text('GRAND TOTAL', summaryX, yPosition);
        doc.text(`$${data.total.toFixed(2)}`, summaryX + summaryWidth / 2, yPosition, { align: 'right' });
        
        doc.moveDown(3);

        // --- IMPORTANT INFORMATION ---
        doc.fillColor(blue).rect(50, doc.y, 500, 0.5).fill(blue); // Blue line border imitation
        doc.moveDown(0.5);
        doc.fillColor('#e9f7ff').rect(50, doc.y, 500, 50).fill('#e9f7ff'); // Light blue background
        doc.fillColor(darkText).fontSize(10);
        
        const infoY = doc.y + 5;
        doc.text('Your Games are added in your Library and are ready to install. Explore our store for more exciting games!', 60, infoY, { width: 480 });
        doc.text('Thank you for your purchase! For technical support or billing inquiries, please contact us at archiegamestore@gmail.com.', 60, infoY + 25, { width: 480 });

        doc.end();
    });
}

module.exports = { generatePdfBill };