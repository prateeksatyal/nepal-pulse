const nodemailer = require('nodemailer');

let transporter = null;

async function getTransporter() {
  if (transporter) return transporter;

  // If live credentials provided, use standard transport
  if (
    process.env.EMAIL_HOST &&
    process.env.EMAIL_HOST !== 'smtp.ethereal.email' &&
    process.env.EMAIL_USER &&
    process.env.EMAIL_USER !== 'demo@ethereal.email'
  ) {
    transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: parseInt(process.env.EMAIL_PORT || '587', 10),
      secure: process.env.EMAIL_SECURE === 'true',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });
  } else {
    // For development, testing, and evaluation: create a test Ethereal account
    try {
      const testAccount = await nodemailer.createTestAccount();
      transporter = nodemailer.createTransport({
        host: 'smtp.ethereal.email',
        port: 587,
        secure: false,
        auth: {
          user: testAccount.user,
          pass: testAccount.pass,
        },
      });
      console.log(' Nodemailer test account initialized:', testAccount.user);
    } catch (err) {
      console.warn(' Nodemailer fallback transport:', err.message);
      // Fallback mock transporter
      transporter = {
        sendMail: async (mailOptions) => ({
          messageId: `mock-${Date.now()}`,
          mock: true,
          previewUrl: 'Simulated email sent in test environment',
        }),
      };
    }
  }

  return transporter;
}

/**
 * Feature 10: Warranty Expiry Email Reminder
 * Sends an email reminder containing product name, provider, expiry date, days remaining, and link.
 */
async function sendWarrantyReminder(recipientEmail, recipientName, details) {
  const { productName, provider, endDate, daysRemaining, productId, warrantyId } = details;
  const clientUrl = process.env.FRONTEND_URL || process.env.CLIENT_URL || 'http://localhost:5173';
  const productLink = `${clientUrl}/products/${productId}`;

  const subject = `Warranty reminder: ${productName} expires in ${daysRemaining} day(s)`;

  const htmlContent = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #18181B; max-width: 580px; margin: 0 auto; border: 1px solid #E4E2DC; border-radius: 10px; overflow: hidden; background-color: #FFFFFF;">
      <div style="background-color: #141517; color: #EDEDED; padding: 18px 24px;">
        <h2 style="margin: 0; font-size: 16px; font-weight: 600;">WarrantyFlow</h2>
        <p style="margin: 4px 0 0 0; font-size: 12px; color: #A1A1AA;">Warranty coverage notice</p>
      </div>
      <div style="padding: 24px;">
        <p style="margin-top: 0;">Hi ${recipientName || 'there'},</p>
        <p>Your warranty coverage for the following item is approaching its expiration date:</p>
        
        <div style="background-color: #F7F6F2; border-left: 3px solid #0F6B68; padding: 14px 16px; margin: 18px 0; border-radius: 6px;">
          <p style="margin: 4px 0;"><strong>Product:</strong> ${productName}</p>
          <p style="margin: 4px 0;"><strong>Provider:</strong> ${provider}</p>
          <p style="margin: 4px 0;"><strong>Expiry date:</strong> ${endDate}</p>
          <p style="margin: 4px 0;"><strong>Remaining:</strong> ${daysRemaining} day(s)</p>
        </div>

        <p>You can review your warranty terms, receipts, or service history in your workspace:</p>
        
        <div style="margin: 24px 0;">
          <a href="${productLink}" style="background-color: #0F6B68; color: #FFFFFF; padding: 10px 18px; text-decoration: none; border-radius: 6px; font-size: 14px; font-weight: 500; display: inline-block;">
            View product details
          </a>
        </div>

        <p style="font-size: 13px; color: #71717A; margin-bottom: 0;">
          If you have already renewed this coverage, you can update the dates in WarrantyFlow.
        </p>
      </div>
    </div>
  `;

  const textContent = `Hello ${recipientName || 'User'},\n\n` +
    `Your warranty for ${productName} (Provider: ${provider}) is expiring on ${endDate} (${daysRemaining} days remaining).\n\n` +
    `View details here: ${productLink}\n\n` +
    `WarrantyFlow`;

  try {
    const activeTransporter = await getTransporter();
    const fromAddress = process.env.EMAIL_FROM || (process.env.EMAIL_USER ? `"WarrantyFlow" <${process.env.EMAIL_USER}>` : '"WarrantyFlow" <no-reply@warrantyflow.local>');
    const mailOptions = {
      from: fromAddress,
      replyTo: process.env.EMAIL_USER || undefined,
      to: recipientEmail,
      subject: subject,
      text: textContent,
      html: htmlContent,
    };

    const info = await activeTransporter.sendMail(mailOptions);
    const previewUrl = nodemailer.getTestMessageUrl ? nodemailer.getTestMessageUrl(info) : null;

    return {
      success: true,
      messageId: info.messageId,
      previewUrl: previewUrl || info.previewUrl,
    };
  } catch (error) {
    console.error('Failed to send email reminder:', error);
    return {
      success: false,
      error: error.message,
    };
  }
}

module.exports = {
  sendWarrantyReminder,
  getTransporter,
};
