const swytchcode = require('./swytchcode_client');

class GmailIntegration {
  getMonitoredAccount() {
    return process.env.MONITORED_GMAIL_ACCOUNT || 'sidhantthakur2001@gmail.com';
  }

  async sendEmail({ to, subject, body, threadId }) {
    return await swytchcode.executeTool('gmail.send_email', {
      from: this.getMonitoredAccount(),
      to,
      subject,
      body,
      thread_id: threadId
    });
  }

  async listMessages(query) {
    const defaultQuery = `to:${this.getMonitoredAccount()} label:INBOX`;
    const finalQuery = query || defaultQuery;
    
    const res = await swytchcode.executeTool('gmail.list_messages', {
      account: this.getMonitoredAccount(),
      query: finalQuery
    });
    return res.data;
  }

  async getMessage(id) {
    const res = await swytchcode.executeTool('gmail.get_message', {
      account: this.getMonitoredAccount(),
      id
    });
    return res.data;
  }
}

module.exports = new GmailIntegration();
