const nodemailer = require('nodemailer');

async function sendEmailWithPdf(to, pdfBuffer) {
    let transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS // Use App Password!
        }
    });

    await transporter.sendMail({
        from: `"Archie GameStore" <${process.env.EMAIL_USER}>`,
        to,
        subject: "Your Game Purchase Invoice",
        text: "Thank you for your purchase! Invoice attached.",
        attachments: [{
            filename: 'invoice.pdf',
            content: pdfBuffer
        }]
    });
}

module.exports = { sendEmailWithPdf };