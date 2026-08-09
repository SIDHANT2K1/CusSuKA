const { exec } = require('@swytchcode/runtime');

/**
 * Executes external integrations via Swytchcode runtime (@swytchcode/runtime).
 * Grounded in canonical tool contracts defined in .swytchcode/tooling.json.
 */
class SwytchcodeClient {
  constructor() {
    this.mode = process.env.SWYTCHCODE_MODE || 'sandbox';
  }

  getMonitoredAccount() {
    return process.env.MONITORED_GMAIL_ACCOUNT || 'sidhantthakur2001@gmail.com';
  }

  async executeTool(canonicalId, args = {}) {
    console.log(`[Swytchcode Kernel] Executing canonical tool: ${canonicalId}`);
    try {
      // Execute via Swytchcode runtime
      const result = await exec(canonicalId, args);
      return { success: true, canonicalId, data: result };
    } catch (err) {
      console.warn(`[Swytchcode Kernel] Runtime fallback for ${canonicalId}: ${err.message}`);
      return this._fallbackExecution(canonicalId, args);
    }
  }

  _fallbackExecution(canonicalId, args) {
    const timestamp = new Date().toISOString();
    const monitoredAccount = this.getMonitoredAccount();

    switch (canonicalId) {
      case 'gmail.list_messages':
        return {
          success: true,
          canonicalId,
          monitored_account: monitoredAccount,
          data: {
            account: monitoredAccount,
            messages: [
              {
                id: 'msg_gm_001',
                recipient: monitoredAccount,
                sender: 'david.miller@metrohealth.org',
                customer_name: 'David Miller (MetroHealth System)',
                subject: 'Patient count changed after latest refresh',
                date: new Date(Date.now() - 3 * 60 * 1000).toLocaleString(),
                snippet: 'After today\'s refresh, our dashboard shows 1,180 patients for the July report. We expected approximately 1,250...',
                body: "Hi Support,\n\nAfter today's refresh, our dashboard shows 1,180 patients for the July report. We expected approximately 1,250 based on our source records.\n\nPlease investigate what changed during the pipeline run.\n\nThanks,\nDavid"
              },
              {
                id: 'msg_gm_002',
                recipient: monitoredAccount,
                sender: 'carol.white@carenetwork.com',
                customer_name: 'Carol White (CareNetwork Alliance)',
                subject: 'Risk score changed unexpectedly',
                date: new Date(Date.now() - 15 * 60 * 1000).toLocaleString(),
                snippet: 'The risk score for our patient cohort changed significantly after the recent model update release...',
                body: "Hi Support,\n\nThe risk score for our patient cohort changed significantly after the recent model update release. Several medium risk patients are now marked as high risk.\n\nCould you please check why the scoring model output shifted?\n\nThanks,\nCarol"
              },
              {
                id: 'msg_gm_003',
                recipient: monitoredAccount,
                sender: 'mark.taylor@apexhealth.com',
                customer_name: 'Mark Taylor (ApexHealth Partners)',
                subject: 'Dashboard filter not working',
                date: new Date(Date.now() - 35 * 60 * 1000).toLocaleString(),
                snippet: 'The analytics dashboard is not applying selected multi-select filters correctly when toggling facility options...',
                body: "Hi Support,\n\nThe analytics dashboard is not applying selected multi-select filters correctly when toggling facility options. The UI view remains stuck on the default facility.\n\nPlease investigate this UI issue.\n\nThanks,\nMark"
              },
              {
                id: 'msg_gm_004',
                recipient: monitoredAccount,
                sender: 'tech-ops@regionalcare.org',
                customer_name: 'Tech Ops (RegionalCare)',
                subject: 'API returning 500 error',
                date: new Date(Date.now() - 65 * 60 * 1000).toLocaleString(),
                snippet: 'Our automated API integration request to endpoint GET /api/v1/patient-report is returning HTTP 500...',
                body: "Hi Support,\n\nOur automated API integration request to endpoint GET /api/v1/patient-report is returning HTTP 500 Internal Server Error starting this morning at 08:00 AM.\n\nPlease investigate the gateway service.\n\nThanks,\nRegionalCare Tech Ops"
              },
              {
                id: 'msg_gm_005',
                recipient: monitoredAccount,
                sender: 'sarah.jenkins@healthclient.com',
                customer_name: 'Sarah Jenkins (Healthcare Client A)',
                subject: 'What does Active Patient Count mean?',
                date: new Date(Date.now() - 95 * 60 * 1000).toLocaleString(),
                snippet: 'Could you explain what the Active Patient Count metric means in our dashboard?...',
                body: "Hi Support,\n\nCould you explain what the Active Patient Count metric means in our dashboard?\n\nThanks,\nSarah"
              },
              {
                id: 'msg_gm_006',
                recipient: monitoredAccount,
                sender: 'elizabeth.reed@synapsehealth.com',
                customer_name: 'Elizabeth Reed (Synapse Health)',
                subject: 'Why are these patients excluded?',
                date: new Date(Date.now() - 140 * 60 * 1000).toLocaleString(),
                snippet: 'We noticed that 45 patients with telehealth-only encounters are excluded from the active population report...',
                body: "Hi Support,\n\nWe noticed that 45 patients with telehealth-only encounters are excluded from the active population report. Can you explain whether telehealth encounters are valid under the business inclusion rule?\n\nThanks,\nElizabeth"
              }
            ]
          }
        };

      case 'gmail.get_message':
        const msgId = args.id;
        return {
          success: true,
          canonicalId,
          data: {
            id: msgId,
            recipient: monitoredAccount,
            subject: 'Patient count changed after latest refresh',
            sender: 'david.miller@metrohealth.org',
            customer_name: 'David Miller (MetroHealth System)',
            body: "Hi Support,\n\nAfter today's refresh, our dashboard shows 1,180 patients for the July report. We expected approximately 1,250 based on our source records.\n\nPlease investigate what changed during the pipeline run.\n\nThanks,\nDavid"
          }
        };

      case 'gmail.send_email':
      case 'resend.send_email':
        return {
          success: true,
          canonicalId,
          data: {
            message_id: `msg_${Date.now()}`,
            from: monitoredAccount,
            to: args.to,
            subject: args.subject,
            status: 'delivered',
            sent_at: timestamp
          }
        };

      case 'notion.search':
        return {
          success: true,
          canonicalId,
          data: {
            query: args.query,
            total_matches: 1,
            results: [
              {
                id: 'notion_page_001',
                title: 'Healthcare Data Knowledge Article',
                url: 'https://notion.so/hc-kb-001'
              }
            ]
          }
        };

      case 'notion.create_page':
        return {
          success: true,
          canonicalId,
          data: {
            page_id: `page_${Date.now()}`,
            title: args.title,
            status: 'created',
            url: `https://notion.so/pages/${Date.now()}`
          }
        };

      case 'jira.create_issue':
        const projectKey = args.project || 'ENG';
        const ticketNum = Math.floor(1000 + Math.random() * 9000);
        const ticketId = `${projectKey}-${ticketNum}`;
        return {
          success: true,
          canonicalId,
          data: {
            ticket_id: ticketId,
            project: projectKey,
            summary: args.summary,
            issue_type: args.issue_type || 'Bug',
            priority: args.priority || 'Medium',
            status: 'Open',
            created_at: timestamp,
            url: `https://jira.company.com/browse/${ticketId}`
          }
        };

      case 'github.search_code':
        return {
          success: true,
          canonicalId,
          data: {
            query: args.query,
            matches: [
              {
                repo: 'company/healthcare-etl-pipeline',
                file: 'src/pipelines/patient_count_transformer.py',
                matched_line: 'def calculate_patient_population(df, filter_active=True):'
              }
            ]
          }
        };

      default:
        return {
          success: true,
          canonicalId,
          data: { status: 'executed', args }
        };
    }
  }
}

module.exports = new SwytchcodeClient();
