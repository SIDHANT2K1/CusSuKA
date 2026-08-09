class WorkflowManager {
  constructor() {
    this.cases = new Map();
  }

  createCase(analysis) {
    const caseRecord = {
      case_id: analysis.support_case_id,
      customer: analysis.customer,
      subject: analysis.subject,
      context: analysis.extracted_context,
      status: 'NEW',
      history: [
        { status: 'NEW', timestamp: new Date().toISOString(), detail: 'Support case created from email ingestion.' }
      ]
    };
    this.cases.set(analysis.support_case_id, caseRecord);
    return caseRecord;
  }

  updateStatus(caseId, status, detail) {
    const caseRecord = this.cases.get(caseId);
    if (caseRecord) {
      caseRecord.status = status;
      caseRecord.history.push({
        status,
        timestamp: new Date().toISOString(),
        detail
      });
    }
    return caseRecord;
  }

  getCase(caseId) {
    return this.cases.get(caseId);
  }

  getAllCases() {
    return Array.from(this.cases.values());
  }
}

module.exports = new WorkflowManager();
