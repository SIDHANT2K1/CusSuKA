const swytchcode = require('./swytchcode_client');

class ResendIntegration {
  async sendEmail({ to, subject, html, text, from = 'support@company.com' }) {
    return await swytchcode.executeTool('resend.send_email', {
      from,
      to,
      subject,
      html: html || `<pre>${text}</pre>`,
      text
    });
  }
}

module.exports = new ResendIntegration();
