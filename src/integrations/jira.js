const swytchcode = require('./swytchcode_client');

class JiraIntegration {
  async createTicket({ projectKey, summary, description, issueType, priority, caseId, customer, evidence, acceptanceCriteria }) {
    const payload = {
      project: projectKey,
      summary,
      description,
      issue_type: issueType || 'Bug',
      priority: priority || 'Medium',
      custom_fields: {
        support_case_id: caseId,
        customer,
        evidence,
        acceptance_criteria: acceptanceCriteria
      }
    };

    const res = await swytchcode.executeTool('jira.create_issue', payload);
    return res.data;
  }

  async getTicket(ticketId) {
    return await swytchcode.executeTool('jira.get_issue', { ticket_id: ticketId });
  }

  async updateTicket(ticketId, updates) {
    return await swytchcode.executeTool('jira.update_issue', { ticket_id: ticketId, updates });
  }
}

module.exports = new JiraIntegration();
