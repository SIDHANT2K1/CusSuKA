const emailTemplates = require('../data/email_templates.json');

class ResponseGenerator {
  generateResponses({ analysis, classification, kbResult, ticket }) {
    const caseId = analysis.support_case_id;
    const customerName = analysis.customer.name;
    const customerEmail = analysis.customer.email;
    const originalSubject = analysis.subject;
    const poc = classification.poc;

    const emails = [];

    // Scenario A: Direct KB Resolution
    if (classification.classification === 'direct_kb') {
      const template = emailTemplates.find(t => t.template_id === 'MAIL-TPL-003');
      const primaryArticle = kbResult.primary_article || {};

      const customerBody = `Hi ${customerName},

Thank you for contacting support regarding '${analysis.extracted_context.summary}'.

Based on our approved Knowledge Base (${primaryArticle.knowledge_id || 'KB-HC-003'} — ${primaryArticle.title || 'Active Patient Count Definition'}):

${primaryArticle.content}

Clear Set of Action Items for Customer:
1. Review the metric inclusion definition provided above.
2. If your reporting requires custom patient population filtering or date range adjustment, please reply to this thread with your specific criteria.
3. No further technical action is required if this answers your inquiry.

Support Case ${caseId} has been resolved.

Best regards,
Customer Support Operations`;

      emails.push({
        recipient_type: 'Customer',
        template_id: 'MAIL-TPL-003',
        to: customerEmail,
        subject: `Resolution: ${originalSubject} — Support Case ${caseId}`,
        body: customerBody,
        action_items: [
          'Review the metric definition provided above.',
          'Reply if custom filtering criteria are needed.'
        ]
      });

      return {
        customer_email: emails[0],
        internal_email: null,
        all_emails: emails
      };
    }

    // Scenario B: Engineering Escalation
    if (classification.classification === 'engineering') {
      const internalTemplate = emailTemplates.find(t => t.template_id === 'MAIL-TPL-004');
      const customerTemplate = emailTemplates.find(t => t.template_id === 'MAIL-TPL-006');

      const jiraId = ticket ? ticket.ticket_id : 'PENDING';

      const internalBody = `Hi ${poc.primary_poc} (${poc.team_name}),

We received a customer support issue that requires your team's technical investigation.

--- ISSUE DETAILS ---
- Support Case: ${caseId}
- Jira Ticket: ${jiraId}
- Customer: ${customerName}
- Product/Env: Healthcare Analytics Dashboard / Production
- Summary: ${analysis.extracted_context.summary}
- Expected Behavior: ${analysis.extracted_context.expected}
- Actual Behavior: ${analysis.extracted_context.actual}
- Business Impact: ${analysis.extracted_context.impact}

--- WHY ROUTED TO YOUR TEAM ---
${classification.reasoning}

--- RCA STATUS ---
Confirmed RCA: NOT CONFIRMED (Engineering investigation required).

--- CLEAR SET OF ACTION ITEMS FOR ${poc.team_name.toUpperCase()} ---
1. Inspect source data, pipeline ETL logs, model execution scripts, or API gateway endpoints for root cause.
2. Confirm the Root Cause Analysis (RCA) directly in Jira ${jiraId}.
3. Provide an estimated resolution timeline (ETA) and immediate next steps for the resolution.
4. Update Jira status once code/data fix is deployed to Production.

--- CUSTOMER EXPECTATIONS ---
The customer expects an investigation into the discrepancy, confirmed RCA, and corrected metrics/fix.

Thanks,
Support Operations Team`;

      const customerBody = `Hi ${customerName},

Thank you for reporting this issue.

We have completed our initial triage for Support Case ${caseId} ('${analysis.extracted_context.summary}') and engaged our ${poc.team_name} team for in-depth technical investigation.

Engineering Ticket: ${jiraId}

Current Status:
The ${poc.team_name} team is actively reviewing the underlying data pipelines / technical services to determine the cause of the discrepancy.

We will keep you updated as soon as confirmed findings, RCA, and next steps are available from the team.

If you have any additional screenshots or sample record IDs, please reply to this thread.

Best regards,
Customer Support Operations`;

      const internalMailObj = {
        recipient_type: 'Internal POC Team',
        template_id: 'MAIL-TPL-004',
        to: poc.poc_email,
        subject: `[Action Required] Escalation: Support Case ${caseId} / Jira ${jiraId} — ${analysis.extracted_context.summary}`,
        body: internalBody,
        action_items: [
          `Inspect pipeline/service logs for ${analysis.extracted_context.summary}`,
          `Confirm RCA in Jira ${jiraId}`,
          'Provide ETA and next resolution steps',
          'Notify support upon fix deployment'
        ]
      };

      const customerMailObj = {
        recipient_type: 'Customer',
        template_id: 'MAIL-TPL-006',
        to: customerEmail,
        subject: `Update: Support Case ${caseId} — Engineering Investigation in Progress`,
        body: customerBody,
        action_items: [
          'No immediate customer action needed.',
          'Await progress update & ETA from support team.'
        ]
      };

      emails.push(internalMailObj, customerMailObj);

      return {
        customer_email: customerMailObj,
        internal_email: internalMailObj,
        all_emails: emails
      };
    }

    // Scenario C: Business Escalation
    const internalBusinessBody = `Hi ${poc.primary_poc} (Business Team),

We received a customer query regarding business rules and metric definitions that requires your team's decision.

--- CASE CONTEXT ---
- Support Case: ${caseId}
- Customer: ${customerName}
- Query Summary: ${analysis.extracted_context.summary}

--- CLEAR SET OF ACTION ITEMS FOR BUSINESS TEAM ---
1. Review the applicable business inclusion/exclusion criteria.
2. Confirm whether the expected behavior aligns with product definition.
3. Provide approved customer-facing response text and policy recommendation.

Thanks,
Support Operations Team`;

    const customerBusinessBody = `Hi ${customerName},

Thank you for reaching out.

Regarding Support Case ${caseId} ('${analysis.extracted_context.summary}'), we are reviewing the underlying business definition and population inclusion rules with our Product & Business team.

We will share the confirmed business clarification and updated guidance with you as soon as the review completes.

Best regards,
Customer Support Operations`;

    const internalBizMail = {
      recipient_type: 'Internal Business POC',
      template_id: 'MAIL-TPL-005',
      to: poc.poc_email,
      subject: `[Action Required] Business Clarification: Support Case ${caseId} — ${analysis.extracted_context.summary}`,
      body: internalBusinessBody,
      action_items: [
        'Review business inclusion rules',
        'Confirm official product policy',
        'Provide customer-facing rationale'
      ]
    };

    const customerBizMail = {
      recipient_type: 'Customer',
      template_id: 'MAIL-TPL-013',
      to: customerEmail,
      subject: `Update: Support Case ${caseId} — Business Review in Progress`,
      body: customerBusinessBody,
      action_items: [
        'Await business policy clarification.'
      ]
    };

    emails.push(internalBizMail, customerBizMail);

    return {
      customer_email: customerBizMail,
      internal_email: internalBizMail,
      all_emails: emails
    };
  }
}

module.exports = new ResponseGenerator();
