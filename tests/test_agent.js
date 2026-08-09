const orchestrator = require('../src/agent/orchestrator');
const sampleEmails = require('../src/data/sample_emails.json');

async function runTests() {
  console.log('=====================================================');
  console.log('    RUNNING AI CUSTOMER SUPPORT AGENT TEST SUITE    ');
  console.log('=====================================================\n');

  let passed = 0;
  let total = sampleEmails.length;

  for (let i = 0; i < sampleEmails.length; i++) {
    const email = sampleEmails[i];
    console.log(`[Test ${i + 1}/${total}] ${email.title}`);
    console.log(`Subject: "${email.subject}"`);

    try {
      const result = await orchestrator.processSupportEmail({
        sender: email.sender,
        customer_name: email.customer_name,
        subject: email.subject,
        body: email.body
      });

      console.log(`  ✓ Generated Case ID: ${result.case_id}`);
      console.log(`  ✓ Triage Classification: ${result.triage.classification.toUpperCase()} (${result.triage.engineering_domain || result.triage.target_team})`);
      console.log(`  ✓ Jira Ticket Created: ${result.jira_ticket ? result.jira_ticket.ticket_id : 'N/A'}`);
      console.log(`  ✓ Generated Mails Count: ${result.responses.all_emails.length}`);

      if (result.responses.internal_email) {
        console.log(`  ✓ Internal POC Escalation Mail To: ${result.responses.internal_email.to}`);
        console.log(`  ✓ Internal Action Items Count: ${result.responses.internal_email.action_items.length}`);
      }
      if (result.responses.customer_email) {
        console.log(`  ✓ Customer Update Mail To: ${result.responses.customer_email.to}`);
        console.log(`  ✓ Customer Action Items Count: ${result.responses.customer_email.action_items.length}`);
      }

      console.log('  -> PASS\n');
      passed++;
    } catch (err) {
      console.error(`  ✕ FAIL: ${err.message}\n`);
    }
  }

  console.log('=====================================================');
  console.log(` TEST SUMMARY: ${passed}/${total} TEST CASES PASSED `);
  console.log('=====================================================');

  if (passed === total) {
    process.exit(0);
  } else {
    process.exit(1);
  }
}

runTests();
