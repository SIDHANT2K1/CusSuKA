let gmailInboxMessages = [];   // populated from /api/email-headers (GmailWatcher cache)
let sampleEmails = [];

document.addEventListener('DOMContentLoaded', async () => {
  await fetchEmailHeaders();        // load watcher cache on startup
  await loadSampleSelector();
  await fetchKB();
  await fetchTemplates();
  await fetchPocs();

  // Keep the dropdown in sync with the server-side watcher (polls every 30 s)
  setInterval(fetchEmailHeaders, 30000);
});

// Tab Switching
function switchTab(tabId) {
  document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
  document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));

  const activeBtn = document.getElementById(`tabBtn${tabId.charAt(0).toUpperCase() + tabId.slice(1)}`);
  const activeContent = document.getElementById(`tab-${tabId}`);

  if (activeBtn) activeBtn.classList.add('active');
  if (activeContent) activeContent.classList.add('active');

  if (tabId === 'cases') fetchCases();
}

// ─── Gmail Inbox / Email-Header Dropdown ───────────────────────

/**
 * Primary entry-point called on load and every 30 s.
 * Fetches the GmailWatcher cache from /api/email-headers and
 * re-renders the dropdown.  Falls back to the legacy /api/gmail/inbox
 * if the new endpoint isn't reachable.
 */
async function fetchEmailHeaders() {
  try {
    const res = await fetch('/api/email-headers');
    const data = await res.json();
    if (data.success) {
      gmailInboxMessages = data.headers || [];
      renderGmailHeaderSelector();
      updateMonitorBadge(data.last_refreshed_at);
    }
  } catch (err) {
    console.warn('[Dropdown] /api/email-headers failed, falling back to legacy endpoint:', err);
    await fetchGmailInbox();
  }
}

/** Legacy fallback — kept in case the new watcher service isn't running yet. */
async function fetchGmailInbox() {
  try {
    const res = await fetch('/api/gmail/inbox');
    const data = await res.json();
    if (data.success) {
      gmailInboxMessages = data.inbox || [];
      renderGmailHeaderSelector();
    }
  } catch (err) {
    console.error('Failed to fetch Gmail inbox:', err);
  }
}

/**
 * Triggered by the "Sync Gmail Inbox" button.
 * Calls the server to force an immediate refresh of the watcher cache,
 * then updates the dropdown with the freshest data.
 */
async function syncGmailNow() {
  const btn = document.querySelector('.btn-secondary[onclick*="sync"], .btn-secondary[onclick*="Sync"], .btn-secondary[onclick*="fetchGmail"]');
  if (btn) {
    btn.textContent = '⏳ Syncing…';
    btn.disabled = true;
  }
  try {
    const res = await fetch('/api/email-headers/refresh', { method: 'POST' });
    const data = await res.json();
    if (data.success) {
      gmailInboxMessages = data.headers || [];
      renderGmailHeaderSelector();
      updateMonitorBadge(data.last_refreshed_at);
    }
  } catch (err) {
    console.error('[Sync] Force-refresh failed:', err);
    // fallback to normal fetch
    await fetchEmailHeaders();
  } finally {
    if (btn) {
      btn.textContent = '🔄 Sync Gmail Inbox';
      btn.disabled = false;
    }
  }
}

/** Update the real-time monitoring badge with the last-refreshed time. */
function updateMonitorBadge(lastRefreshedAt) {
  const badge = document.getElementById('autoMonitorBadge');
  if (!badge) return;
  if (lastRefreshedAt) {
    const t = new Date(lastRefreshedAt).toLocaleTimeString();
    badge.textContent = `● Live — updated ${t}`;
  } else {
    badge.textContent = '● Real-time Monitoring Active';
  }
}

/** Render inbox headers into the <select> dropdown. */
function renderGmailHeaderSelector() {
  const selector = document.getElementById('gmailHeaderSelector');
  if (!selector) return;

  if (gmailInboxMessages.length === 0) {
    selector.innerHTML = '<option value="">-- No incoming Gmail support messages found --</option>';
    return;
  }

  const currentValue = selector.value;
  selector.innerHTML = '<option value="">-- Select Incoming Gmail Mail Header to Auto-Ingest --</option>';

  gmailInboxMessages.forEach((msg, idx) => {
    const opt = document.createElement('option');
    opt.value = idx;
    opt.textContent = `[${msg.date || 'Recent'}] From: ${msg.customer_name || msg.sender} | Subject: "${msg.subject}"`;
    selector.appendChild(opt);
  });

  // Restore previously-selected option (prevents dropdown jumping during polling)
  if (currentValue !== '') {
    selector.value = currentValue;
  }
}

// 2. Auto-Populate Step 1 on Mail Header Selection
function autoIngestGmailHeader() {
  const selector = document.getElementById('gmailHeaderSelector');
  const idx = selector.value;
  if (idx === '') return;

  const msg = gmailInboxMessages[idx];
  if (msg) {
    document.getElementById('senderInput').value = msg.customer_name || msg.sender;
    document.getElementById('subjectInput').value = msg.subject;
    document.getElementById('bodyInput').value = msg.body;

    // Glow-highlight the input card to signal auto-ingestion
    const inputCard = document.querySelector('.input-card');
    if (inputCard) {
      inputCard.style.boxShadow = '0 0 25px rgba(56, 189, 248, 0.5)';
      setTimeout(() => {
        inputCard.style.boxShadow = '0 10px 30px rgba(0, 0, 0, 0.3)';
      }, 1200);
    }
  }
}


// Load Samples
async function loadSampleSelector() {
  try {
    const res = await fetch('/api/sample-emails');
    const data = await res.json();
    if (data.success) {
      sampleEmails = data.samples;
    }
  } catch (err) {
    console.error('Failed to load sample emails:', err);
  }
}

// Run Workflow Simulator
async function runAgentWorkflow() {
  const sender = document.getElementById('senderInput').value.trim();
  const subject = document.getElementById('subjectInput').value.trim();
  const body = document.getElementById('bodyInput').value.trim();

  if (!subject || !body) {
    alert('Please select an incoming Gmail mail header above or enter subject/body.');
    return;
  }

  const badge = document.getElementById('execStatusBadge');
  badge.className = 'status-badge status-running';
  badge.textContent = 'Agent Executing...';

  // Animate Stepper
  const stepperItems = document.querySelectorAll('.step-item');
  stepperItems.forEach(item => item.classList.remove('active'));

  for (let i = 1; i <= 8; i++) {
    const stepEl = document.getElementById(`step-${i}`);
    if (stepEl) stepEl.classList.add('active');
    await new Promise(r => setTimeout(r, 120));
  }

  try {
    const res = await fetch('/api/agent/process', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sender: sender || 'customer@example.com',
        customer_name: sender || 'Customer',
        subject,
        body
      })
    });

    const result = await res.json();
    if (result.success) {
      badge.className = 'status-badge status-success';
      badge.textContent = 'Workflow Complete';
      renderWorkflowResult(result);
    } else {
      alert(`Error: ${result.error}`);
    }
  } catch (err) {
    console.error('Execution error:', err);
    badge.className = 'status-badge status-idle';
    badge.textContent = 'Execution Failed';
  }
}

function renderWorkflowResult(result) {
  const container = document.getElementById('outputContent');
  const triage = result.triage;
  const ticket = result.jira_ticket;
  const kb = result.knowledge.primary_article;
  const customerEmail = result.responses.customer_email;
  const internalEmail = result.responses.internal_email;

  let html = `
    <!-- Support Case Meta -->
    <div class="res-block">
      <div class="res-header">
        <span>Support Case ${result.case_id}</span>
        <span>Status: ${result.current_case_record.status}</span>
      </div>
      <p style="font-size: 13px; color: var(--text-muted); margin-bottom: 8px;">
        Extracted Summary: <strong>${result.analysis.extracted_context.summary}</strong> | Priority: <strong>${result.analysis.extracted_context.priority}</strong>
      </p>
      <div style="font-size: 12px; color: var(--text-muted);">
        Expected: <em>${result.analysis.extracted_context.expected}</em> | Actual: <em>${result.analysis.extracted_context.actual}</em>
      </div>
    </div>

    <!-- Triage Decision -->
    <div class="res-block">
      <div class="res-header">
        <span>Triage Classification: ${triage.classification.toUpperCase()} ${triage.engineering_domain ? `(${triage.engineering_domain})` : ''}</span>
        <span>Confidence: ${Math.round(triage.confidence * 100)}%</span>
      </div>
      <p style="font-size: 13px; margin-bottom: 6px;">Rationale: ${triage.reasoning}</p>
      <p style="font-size: 12px; color: var(--accent-cyan);">Assigned POC Team: ${triage.poc.team_name} (${triage.poc.primary_poc})</p>
    </div>
  `;

  // Jira Ticket Block (if engineering or business ticket created)
  if (ticket) {
    html += `
      <div class="res-block">
        <div class="res-header">
          <span>Jira Ticket Created: ${ticket.ticket_id} (${ticket.project})</span>
          <span>Template: ${ticket.template_used.template_id}</span>
        </div>
        <div class="code-box">${ticket.summary}\n\n${ticket.description}</div>
      </div>
    `;
  }

  // Internal Actionable Email Draft
  if (internalEmail) {
    html += `
      <div class="res-block">
        <div class="res-header">
          <span>Internal Escalation Email Draft ➔ ${internalEmail.to}</span>
          <span>Template: ${internalEmail.template_id}</span>
        </div>
        <p style="font-size: 12px; color: var(--accent-amber); font-weight: 600; margin-bottom: 4px;">Subject: ${internalEmail.subject}</p>
        <div class="code-box">${internalEmail.body}</div>
        <div style="margin-top: 8px;">
          <strong style="font-size: 12px; color: var(--accent-emerald);">Action Items for ${triage.poc.team_name}:</strong>
          <ul class="action-item-list">
            ${internalEmail.action_items.map(item => `<li>• ${item}</li>`).join('')}
          </ul>
        </div>
      </div>
    `;
  }

  // Customer Response Email Draft
  if (customerEmail) {
    html += `
      <div class="res-block">
        <div class="res-header">
          <span>Customer Email Draft ➔ ${customerEmail.to}</span>
          <span>Template: ${customerEmail.template_id}</span>
        </div>
        <p style="font-size: 12px; color: var(--accent-cyan); font-weight: 600; margin-bottom: 4px;">Subject: ${customerEmail.subject}</p>
        <div class="code-box">${customerEmail.body}</div>
        <div style="margin-top: 8px;">
          <strong style="font-size: 12px; color: var(--accent-emerald);">Action Items for Customer:</strong>
          <ul class="action-item-list">
            ${customerEmail.action_items.map(item => `<li>• ${item}</li>`).join('')}
          </ul>
        </div>
      </div>
    `;
  }

  container.innerHTML = html;
}

// Fetch Cases
async function fetchCases() {
  const container = document.getElementById('casesListContainer');
  try {
    const res = await fetch('/api/cases');
    const data = await res.json();
    if (data.success && data.cases.length > 0) {
      let html = `<div style="display: grid; gap: 12px;">`;
      data.cases.forEach(c => {
        html += `
          <div class="res-block">
            <div class="res-header">
              <span>Case ID: ${c.case_id} — ${c.customer.name}</span>
              <span class="tag">${c.status}</span>
            </div>
            <p style="font-size: 14px; margin-bottom: 6px;">Subject: <strong>${c.subject}</strong></p>
            <p style="font-size: 12px; color: var(--text-muted);">Summary: ${c.context.summary} | Priority: ${c.context.priority}</p>
          </div>
        `;
      });
      html += `</div>`;
      container.innerHTML = html;
    } else {
      container.innerHTML = '<p class="text-muted">No support cases created yet. Run a workflow in the simulator!</p>';
    }
  } catch (err) {
    container.innerHTML = '<p class="text-muted">Failed to load cases.</p>';
  }
}

// Fetch KB
async function fetchKB() {
  try {
    const res = await fetch('/api/knowledge');
    const data = await res.json();
    if (data.success) {
      renderKBList(data.articles);
    }
  } catch (err) {
    console.error('Failed to fetch KB:', err);
  }
}

function renderKBList(articles) {
  const container = document.getElementById('kbListContainer');
  let html = '';
  articles.forEach(art => {
    html += `
      <div class="kb-card">
        <span class="tag">${art.knowledge_id} • ${art.category}</span>
        <h4>${art.title}</h4>
        <p style="font-size: 13px; color: var(--text-muted); line-height: 1.5;">${art.content}</p>
      </div>
    `;
  });
  container.innerHTML = html;
}

async function filterKB() {
  const q = document.getElementById('kbSearchInput').value.trim();
  const res = await fetch(`/api/knowledge?query=${encodeURIComponent(q)}`);
  const data = await res.json();
  if (data.success) renderKBList(data.articles);
}

// Fetch Templates
async function fetchTemplates() {
  try {
    const res = await fetch('/api/templates');
    const data = await res.json();
    if (data.success) {
      // Render Jira templates
      let jiraHtml = '';
      data.jira_templates.forEach(t => {
        jiraHtml += `
          <div class="template-card" style="margin-bottom: 12px;">
            <span class="tag">${t.template_id} • ${t.team}</span>
            <h4>${t.name} (${t.issue_type})</h4>
            <p style="font-size: 12px; color: var(--text-muted);">Required Fields: ${t.required_fields.join(', ')}</p>
          </div>
        `;
      });
      document.getElementById('jiraTemplatesContainer').innerHTML = jiraHtml;

      // Render Email templates
      let emailHtml = '';
      data.email_templates.forEach(t => {
        emailHtml += `
          <div class="template-card" style="margin-bottom: 12px;">
            <span class="tag">${t.template_id} • Audience: ${t.audience}</span>
            <h4>${t.name}</h4>
            <p style="font-size: 12px; color: var(--text-muted);">Situation: ${t.situation}</p>
          </div>
        `;
      });
      document.getElementById('emailTemplatesContainer').innerHTML = emailHtml;
    }
  } catch (err) {
    console.error('Failed to fetch templates:', err);
  }
}

// Fetch POCs
async function fetchPocs() {
  try {
    const res = await fetch('/api/pocs');
    const data = await res.json();
    if (data.success) {
      let html = '';
      Object.entries(data.pocs).forEach(([key, poc]) => {
        html += `
          <div class="poc-card">
            <span class="tag">Jira Project: ${poc.jira_project} • ${poc.escalation_level}</span>
            <h4>${poc.team_name}</h4>
            <p style="font-size: 13px; margin-top: 4px;">Primary POC: <strong>${poc.primary_poc}</strong></p>
            <p style="font-size: 12px; color: var(--text-muted);">Email: ${poc.poc_email}</p>
            <p style="font-size: 12px; color: var(--text-muted);">Backup: ${poc.backup_poc}</p>
          </div>
        `;
      });
      document.getElementById('pocsContainer').innerHTML = html;
    }
  } catch (err) {
    console.error('Failed to fetch POCs:', err);
  }
}
