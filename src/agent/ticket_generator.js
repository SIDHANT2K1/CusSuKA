const jiraIntegration = require('../integrations/jira');
const jiraTemplates = require('../data/jira_templates.json');

class TicketGenerator {
  async generateTicket(analysis, classification, kbResult) {
    if (!classification.jira_required) {
      return null;
    }

    const templateId = classification.jira_template_id || 'JIRA-TPL-001';
    const template = jiraTemplates.find(t => t.template_id === templateId) || jiraTemplates[0];
    
    const projectKey = classification.poc.jira_project || 'ENG';
    const caseId = analysis.support_case_id;
    const customer = analysis.customer.name;
    const summary = `[${classification.engineering_domain || 'BUS'}] ${customer} — ${analysis.extracted_context.summary}`;
    
    const primaryArticle = kbResult.primary_article || {};

    const description = `
=== JIRA TICKET — ${template.name} (${template.template_id}) ===

Support Case ID: ${caseId}
Customer: ${customer}
Environment: Production
Severity/Priority: ${analysis.extracted_context.priority}
Target Engineering Domain: ${classification.engineering_domain || classification.target_team}
Primary POC: ${classification.poc.primary_poc}

--- ISSUE SUMMARY ---
${analysis.extracted_context.summary}

--- EXPECTED VS ACTUAL ---
Expected Behavior: ${analysis.extracted_context.expected}
Actual Behavior: ${analysis.extracted_context.actual}

--- BUSINESS IMPACT ---
${analysis.extracted_context.impact}

--- CUSTOMER EVIDENCE ---
Email Subject: ${analysis.subject}
Email Excerpt: "${analysis.body.substring(0, 300)}..."

--- KNOWLEDGE BASE REFERENCES ---
- ${primaryArticle.knowledge_id || 'KB-HC-003'}: ${primaryArticle.title || 'Healthcare Data Definition'}

--- INITIAL AGENT ANALYSIS ---
Triage Confidence: ${Math.round(classification.confidence * 100)}%
Rationale: ${classification.reasoning}
Suspected Area: ${classification.engineering_domain || classification.target_team}

--- RCA STATUS ---
Confirmed RCA: NOT CONFIRMED (Pending engineering investigation)

--- ACCEPTANCE CRITERIA ---
1. Root cause identified and confirmed by ${classification.target_team} engineering team.
2. Code fix, data pipeline reprocessing, or business rule definition validated in environment.
3. Updated data reconciliation verified against source.
4. Technical explanation & customer-facing summary provided for Support case closure.
`;

    const ticket = await jiraIntegration.createTicket({
      projectKey,
      summary,
      description,
      issueType: template.issue_type,
      priority: analysis.extracted_context.priority,
      caseId,
      customer,
      evidence: analysis.body,
      acceptanceCriteria: 'RCA confirmed, fix validated, customer explanation provided'
    });

    return {
      template_used: template,
      ticket_id: ticket.ticket_id,
      project: ticket.project,
      summary,
      description,
      status: 'Open',
      url: ticket.url,
      created_at: new Date().toISOString()
    };
  }
}

module.exports = new TicketGenerator();
