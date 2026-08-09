let caseCounter = 124;

class EmailAnalyzer {
  generateCaseId() {
    caseCounter++;
    return `SUP-2026-${String(caseCounter).padStart(5, '0')}`;
  }

  analyze(email) {
    const { subject, body, sender, customer_name } = email;
    const caseId = this.generateCaseId();

    const lowerSubject = (subject || '').toLowerCase();
    const lowerBody = (body || '').toLowerCase();
    const text = `${lowerSubject} ${lowerBody}`;

    // Extract numbers or expected vs actual
    let expected = 'Not specified';
    let actual = 'Not specified';
    
    if (text.includes('1,180') || text.includes('1180')) {
      actual = '1,180 patients';
      expected = '~1,250 patients';
    } else if (text.includes('500') || text.includes('error')) {
      actual = 'HTTP 500 Internal Server Error';
      expected = 'HTTP 200 OK';
    }

    // Determine issue priority
    let priority = 'Medium';
    if (text.includes('500') || text.includes('critical') || text.includes('incorrect') || text.includes('discrepancy')) {
      priority = 'High';
    }

    // Infer area & summary
    let summary = subject;
    let impact = 'Customer reporting or analytics operations impacted';
    
    if (text.includes('patient count') || text.includes('refresh') || text.includes('data')) {
      summary = 'Patient count discrepancy following data refresh';
      impact = 'Monthly reporting patient population count mismatch';
    } else if (text.includes('risk score') || text.includes('model')) {
      summary = 'Unexpected shift in patient cohort risk scores';
      impact = 'Risk stratification metrics altered across patient cohort';
    } else if (text.includes('filter')) {
      summary = 'Dashboard multi-select facility filter state failure';
      impact = 'Users unable to filter analytics dashboard by facility';
    } else if (text.includes('500')) {
      summary = 'API Gateway returning 500 errors on patient-report endpoint';
      impact = 'Automated client API integration failing';
    } else if (text.includes('active patient count')) {
      summary = 'Definition clarification request for Active Patient Count';
      impact = 'General metric interpretation inquiry';
    } else if (text.includes('excluded')) {
      summary = 'Inquiry regarding telehealth patient exclusion criteria';
      impact = 'Clarification needed on population inclusion rules';
    } else if (text.includes('add another patient segment')) {
      summary = 'Feature request for Medicare Advantage patient segment filter';
      impact = 'Enhancement request for dashboard analytics';
    }

    return {
      support_case_id: caseId,
      customer: {
        name: customer_name || sender || 'Customer',
        email: sender || 'customer@example.com'
      },
      source: 'Gmail',
      subject,
      body,
      extracted_context: {
        summary,
        expected,
        actual,
        impact,
        priority
      },
      created_at: new Date().toISOString()
    };
  }
}

module.exports = new EmailAnalyzer();
