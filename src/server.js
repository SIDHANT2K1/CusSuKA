const express = require('express');
const cors = require('cors');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config();

const orchestrator = require('./agent/orchestrator');
const workflowManager = require('./agent/workflow_manager');
const gmailIntegration = require('./integrations/gmail');
const gmailWatcher = require('./services/gmailWatcher');   // real-time inbox monitor
const sampleEmails = require('./data/sample_emails.json');
const knowledgeBase = require('./data/knowledge_base.json');
const emailTemplates = require('./data/email_templates.json');
const jiraTemplates = require('./data/jira_templates.json');
const teamPocs = require('./data/team_pocs.json');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

// API Routes

// 1. Fetch Gmail Inbox Headers & Messages via Swytchcode API
app.get('/api/gmail/inbox', async (req, res) => {
  try {
    const inboxData = await gmailIntegration.listMessages();
    res.json({ success: true, inbox: inboxData.messages || [] });
  } catch (err) {
    console.error('Error fetching Gmail inbox:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// 2. Fetch specific Gmail Message by ID
app.get('/api/gmail/message/:id', async (req, res) => {
  try {
    const msgData = await gmailIntegration.getMessage(req.params.id);
    res.json({ success: true, message: msgData });
  } catch (err) {
    console.error('Error fetching Gmail message:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// 3. Real-time Gmail header cache — powers the inbox dropdown in the UI
// Returns the latest message headers polled by GmailWatcher (updates every 30 s).
app.get('/api/email-headers', (req, res) => {
  const headers = gmailWatcher.getHeaders();
  const status  = gmailWatcher.getStatus();
  res.json({
    success         : true,
    monitored_account: status.monitored_account,
    last_refreshed_at: status.last_refreshed_at,
    total           : headers.length,
    headers,
  });
});

// Force an immediate inbox refresh (called by the "Sync Gmail Inbox" button)
app.post('/api/email-headers/refresh', async (req, res) => {
  try {
    const status = await gmailWatcher.forceRefresh();
    res.json({ success: true, ...status, headers: gmailWatcher.getHeaders() });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 4. Sample test emails
app.get('/api/sample-emails', (req, res) => {
  res.json({ success: true, samples: sampleEmails });
});

// 4. Process support email (Agent Execution)
app.post('/api/agent/process', async (req, res) => {
  try {
    const emailPayload = req.body;
    if (!emailPayload || !emailPayload.subject || !emailPayload.body) {
      return res.status(400).json({ success: false, error: 'Email subject and body are required.' });
    }
    const result = await orchestrator.processSupportEmail(emailPayload);
    res.json(result);
  } catch (err) {
    console.error('Error processing agent workflow:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// 5. Get all support cases
app.get('/api/cases', (req, res) => {
  res.json({ success: true, cases: workflowManager.getAllCases() });
});

// 6. Get specific support case
app.get('/api/cases/:id', (req, res) => {
  const c = workflowManager.getCase(req.params.id);
  if (!c) return res.status(404).json({ success: false, error: 'Case not found' });
  res.json({ success: true, case: c });
});

// 7. Search / Get Notion Knowledge Base
app.get('/api/knowledge', (req, res) => {
  const { query } = req.query;
  if (!query) {
    return res.json({ success: true, articles: knowledgeBase });
  }
  const q = query.toLowerCase();
  const filtered = knowledgeBase.filter(k => 
    k.title.toLowerCase().includes(q) || 
    k.content.toLowerCase().includes(q) || 
    k.keywords.some(kw => kw.toLowerCase().includes(q))
  );
  res.json({ success: true, articles: filtered });
});

// 8. Get Templates
app.get('/api/templates', (req, res) => {
  res.json({
    success: true,
    email_templates: emailTemplates,
    jira_templates: jiraTemplates
  });
});

// 9. Get Team POCs
app.get('/api/pocs', (req, res) => {
  res.json({ success: true, pocs: teamPocs });
});

// Start Server
app.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(` AI Customer Support Knowledge Agent Server Running `);
  console.log(` Dashboard URL: http://localhost:${PORT}`);
  console.log(` Swytchcode Mode: ${process.env.SWYTCHCODE_MODE || 'sandbox'}`);
  console.log(`====================================================`);
});
