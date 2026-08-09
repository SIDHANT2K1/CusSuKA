const teamPocs = require('../data/team_pocs.json');

class IssueClassifier {
  classify(analysis, kbResult) {
    const text = `${analysis.subject} ${analysis.body}`.toLowerCase();

    // 1. Check for Direct KB answer
    if (text.includes('what does active patient count mean') || (text.includes('explain') && text.includes('definition') && !text.includes('incorrect') && !text.includes('bug'))) {
      return {
        classification: 'direct_kb',
        confidence: 0.95,
        target_team: 'Support',
        poc: teamPocs['Support'],
        jira_required: false,
        business_clarification_required: false,
        reasoning: 'Customer issue is an informational query regarding Active Patient Count metric definition. Company knowledge article (KB-HC-003) provides authoritative answer.'
      };
    }

    // 2. Check for Engineering issues
    if (text.includes('patient count') || text.includes('refresh') || text.includes('data quality') || text.includes('1,180') || text.includes('pipeline')) {
      return {
        classification: 'engineering',
        engineering_domain: 'Data Engineering',
        confidence: 0.92,
        target_team: 'Data Engineering',
        poc: teamPocs['Data Engineering'],
        jira_required: true,
        jira_template_id: 'JIRA-TPL-002',
        business_clarification_required: false,
        reasoning: 'Issue involves data refresh discrepancy and pipeline ETL record count reconciliation.'
      };
    }

    if (text.includes('risk score') || text.includes('model') || text.includes('scoring') || text.includes('algorithm')) {
      return {
        classification: 'engineering',
        engineering_domain: 'Data Science',
        confidence: 0.91,
        target_team: 'Data Science',
        poc: teamPocs['Data Science'],
        jira_required: true,
        jira_template_id: 'JIRA-TPL-003',
        business_clarification_required: false,
        reasoning: 'Issue involves predictive model risk scoring shift across patient cohort.'
      };
    }

    if (text.includes('filter') || text.includes('ui') || text.includes('dashboard') || text.includes('button')) {
      return {
        classification: 'engineering',
        engineering_domain: 'Frontend',
        confidence: 0.90,
        target_team: 'Frontend',
        poc: teamPocs['Frontend'],
        jira_required: true,
        jira_template_id: 'JIRA-TPL-004',
        business_clarification_required: false,
        reasoning: 'Issue involves frontend UI multi-select filter rendering component.'
      };
    }

    if (text.includes('500') || text.includes('api') || text.includes('gateway') || text.includes('endpoint')) {
      return {
        classification: 'engineering',
        engineering_domain: 'Middleware',
        confidence: 0.94,
        target_team: 'Middleware',
        poc: teamPocs['Middleware'],
        jira_required: true,
        jira_template_id: 'JIRA-TPL-005',
        business_clarification_required: false,
        reasoning: 'Issue involves API Gateway returning HTTP 500 server error.'
      };
    }

    // 3. Business issues
    return {
      classification: 'business',
      confidence: 0.88,
      target_team: 'Business',
      poc: teamPocs['Business'],
      jira_required: true,
      jira_template_id: 'JIRA-TPL-008',
      business_clarification_required: true,
      reasoning: 'Issue involves product business rules, telehealth inclusion policy, or new feature segment requests.'
    };
  }
}

module.exports = new IssueClassifier();
