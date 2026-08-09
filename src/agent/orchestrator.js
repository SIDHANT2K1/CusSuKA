const emailAnalyzer = require('./email_analyzer');
const knowledgeRetriever = require('./knowledge_retriever');
const classifier = require('./classifier');
const ticketGenerator = require('./ticket_generator');
const responseGenerator = require('./response_generator');
const workflowManager = require('./workflow_manager');
const resendIntegration = require('../integrations/resend');
const gmailIntegration = require('../integrations/gmail');

class AgentOrchestrator {
  async processSupportEmail(emailPayload) {
    const auditSteps = [];

    // Step 1: Mail Ingestion & Analysis
    auditSteps.push({ step: 1, name: 'Receive Customer Email', status: 'COMPLETED', detail: `From: ${emailPayload.sender}` });
    
    const analysis = emailAnalyzer.analyze(emailPayload);
    const caseRecord = workflowManager.createCase(analysis);

    auditSteps.push({
      step: 2,
      name: 'Understand Email & Context Extraction',
      status: 'COMPLETED',
      detail: `Extracted summary: "${analysis.extracted_context.summary}", Priority: ${analysis.extracted_context.priority}`
    });

    auditSteps.push({
      step: 3,
      name: 'Generate Support Case ID',
      status: 'COMPLETED',
      detail: `Assigned Case ID: ${analysis.support_case_id}`
    });

    // Step 4: Knowledge Retrieval
    workflowManager.updateStatus(analysis.support_case_id, 'KNOWLEDGE_SEARCH', 'Searching Notion KB');
    const kbResult = await knowledgeRetriever.retrieve(analysis);
    
    auditSteps.push({
      step: 4,
      name: 'Search Company Knowledge Base (Notion)',
      status: 'COMPLETED',
      detail: `Retrieved ${kbResult.articles.length} relevant KB articles. Top match: ${kbResult.primary_article ? kbResult.primary_article.title : 'None'}`
    });

    // Step 5: Triage & Classification
    const triage = classifier.classify(analysis, kbResult);
    
    auditSteps.push({
      step: 5,
      name: 'Triage & Issue Classification',
      status: 'COMPLETED',
      detail: `Classification: ${triage.classification.toUpperCase()}${triage.engineering_domain ? ` (${triage.engineering_domain})` : ''}. Confidence: ${Math.round(triage.confidence * 100)}%`
    });

    let ticket = null;
    if (triage.jira_required) {
      workflowManager.updateStatus(analysis.support_case_id, 'JIRA_CREATED', `Creating Jira ticket for ${triage.target_team}`);
      ticket = await ticketGenerator.generateTicket(analysis, triage, kbResult);

      auditSteps.push({
        step: 6,
        name: 'Create Engineering Jira Ticket',
        status: 'COMPLETED',
        detail: `Created Jira Ticket ${ticket.ticket_id} under project ${ticket.project} using template ${ticket.template_used.template_id}`
      });
    }

    auditSteps.push({
      step: 7,
      name: 'Identify Target Team & POC',
      status: 'COMPLETED',
      detail: `Target Team: ${triage.poc.team_name}, Primary POC: ${triage.poc.primary_poc} (${triage.poc.poc_email})`
    });

    // Step 8: Generate Actionable Responses
    const responses = responseGenerator.generateResponses({
      analysis,
      classification: triage,
      kbResult,
      ticket
    });

    auditSteps.push({
      step: 8,
      name: 'Draft Actionable Email Responses',
      status: 'COMPLETED',
      detail: `Generated ${responses.all_emails.length} emails with clear action items.`
    });

    // Step 9: Deliver Emails via Swytchcode APIs
    for (const mail of responses.all_emails) {
      await resendIntegration.sendEmail({
        to: mail.to,
        subject: mail.subject,
        text: mail.body
      });
    }

    auditSteps.push({
      step: 9,
      name: 'Deliver Mails via Swytchcode APIs (Resend/Gmail)',
      status: 'COMPLETED',
      detail: `Delivered outbound emails to ${responses.all_emails.map(e => e.to).join(', ')} via Swytchcode`
    });

    // Finalize Case Status
    const finalStatus = triage.classification === 'direct_kb' ? 'RESOLVED' : (triage.classification === 'engineering' ? 'ENGINEERING_ESCALATED' : 'BUSINESS_REVIEW');
    workflowManager.updateStatus(analysis.support_case_id, finalStatus, `Workflow completed. Current state: ${finalStatus}`);

    auditSteps.push({
      step: 10,
      name: 'Update Support Lifecycle & Case Tracking',
      status: 'COMPLETED',
      detail: `Case ${analysis.support_case_id} set to status: ${finalStatus}`
    });

    return {
      success: true,
      case_id: analysis.support_case_id,
      analysis,
      knowledge: kbResult,
      triage,
      jira_ticket: ticket,
      responses,
      audit_steps: auditSteps,
      current_case_record: workflowManager.getCase(analysis.support_case_id)
    };
  }
}

module.exports = new AgentOrchestrator();
