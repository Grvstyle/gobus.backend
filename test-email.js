// Test email configuration
const nodemailer = require('nodemailer');

async function testEmail() {
    try {
        console.log('Testing email configuration...');

        const transporter = nodemailer.createTransporter({
            service: 'gmail',
            auth: {
                user: 'bookinggobus@gmail.com',
                pass: 'pxkq kyix dnaq soxh'
            }
        });

        // Verify connection
        await transporter.verify();
        console.log('✅ Email server connection successful!');

        // Send test email
        const info = await transporter.sendMail({
            from: 'GoBus Station <bookinggobus@gmail.com>',
            to: 'bookinggobus@gmail.com', // Send to yourself for testing
            subject: 'Test Email from GoBus',
            html: '<h1>Test Email</h1><p>If you receive this, email is working!</p>'
        });

        console.log('✅ Test email sent successfully!');
        console.log('Message ID:', info.messageId);
        console.log('Response:', info.response);
    } catch (error) {
        console.error('❌ Email test failed:');
        console.error('Error:', error.message);
        console.error('Full error:', error);
    }
}

testEmail();
