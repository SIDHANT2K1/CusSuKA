# AI Customer Support Agent
## End-to-End Customer Support Workflow & Architecture

---

## 1. Objective

Build an AI-powered customer support agent that can understand customer emails, find the right information, identify the right team, create engineering tickets when needed, draft useful replies, and help drive the issue until it is resolved.

### In simple terms

The agent should take:

> **Customer email → Understand the problem → Find the answer → Decide who should handle it → Create a ticket if needed → Inform the customer → Coordinate internally → Close the issue**

The agent should support three broad outcomes:

1. **Support can answer directly** using the company knowledge base.
2. **Engineering needs to fix/investigate something**.
3. **Business needs to clarify a requirement or business rule**.

---

# 2. What the Agent Should Do

```text
Customer sends email
        ↓
Agent reads subject + body
        ↓
Agent understands the issue
        ↓
Agent creates Support Case ID
        ↓
Agent searches company knowledge
        ↓
Can the question be answered from knowledge?
       / \
     YES  NO
      |    |
      |    ↓
      |  Is it Engineering or Business?
      |       /          \
      |      /            \
      | Engineering      Business
      |      |              |
      |      ↓              ↓
      |  Find Team/POC   Find Business POC
      |      |              |
      |      ↓              ↓
      |  Create Jira     Get business context
      |      |              |
      |      ↓              ↓
      |  Draft internal  Draft internal mail
      |  escalation          |
      |      |              |
      +------+--------------+
             ↓
       Draft customer update
             ↓
       Track the issue
             ↓
       Receive resolution
             ↓
       Validate resolution
             ↓
       Send final customer reply
             ↓
       Close support case
             ↓
       Save useful learning to Knowledge Base
```

---

# 3. Important Terminology

| Term | Meaning |
|---|---|
| Customer | Person/company asking for support |
| Support Case | Record created for every customer issue |
| Case ID | Unique ID such as `SUP-2026-00124` |
| Knowledge Base | Company information used to answer/support issues |
| Engineering | Technical teams that build/fix the product |
| Business | Team responsible for business rules and requirements |
| POC | Person responsible for handling a particular area |
| Jira Ticket | Engineering work item created for technical issues |
| RCA | Root Cause Analysis — why the problem happened |
| ETA | Expected time for an update or resolution |
| Resolution | Final fix or explanation |
| Closure | Final completion of the support case |

---

# 4. Support Case Lifecycle

Every customer request should follow a consistent lifecycle.

```text
NEW
 ↓
ANALYZING
 ↓
KNOWLEDGE SEARCH
 ↓
TRIAGE
 ↓
 ├── ANSWER FROM KNOWLEDGE
 │
 ├── ENGINEERING
 │      ↓
 │   JIRA CREATED
 │      ↓
 │   INVESTIGATION
 │      ↓
 │   RESOLUTION
 │
 └── BUSINESS
        ↓
     CLARIFICATION
        ↓
     DECISION
        ↓
     RESOLUTION
 ↓
CUSTOMER UPDATED
 ↓
VALIDATED
 ↓
CLOSED
 ↓
KNOWLEDGE UPDATED
```

---

# 5. Step 1 — Receive Customer Email

## Integration: Gmail

The agent monitors incoming customer support emails.

It reads:

- Subject
- Email body
- Previous conversation/thread
- Sender
- CC recipients
- Attachments
- Date/time
- Customer name/account
- Error messages
- Examples or IDs mentioned by the customer

### Example

**Subject:**

```text
Incorrect patient count in dashboard
```

**Customer email:**

```text
Hi Support,

The patient count shown for our July report looks incorrect.
We are seeing 1,180 patients, while our expected number is
approximately 1,250.

Could you please investigate?

Thanks,
Customer
```

---

# 6. Step 2 — Understand the Email

The agent converts the email into a simple structured problem.

### Example

```text
Customer:
Healthcare Client A

Product:
Healthcare Analytics Dashboard

Issue:
Patient count appears incorrect

Expected:
~1,250

Actual:
1,180

Period:
July 2026

Impact:
Customer report may be incorrect

Customer expects:
Investigation + explanation + correction if required
```

The agent should separate:

### Facts

Information directly mentioned by the customer.

### Assumptions

Things the agent thinks may be true but has not confirmed.

### Missing information

Information needed before the issue can be properly investigated.

---

# 7. Step 3 — Generate Support Case ID

The agent creates a unique support case.

Example:

```text
SUP-2026-00124
```

This ID should be used throughout the support lifecycle.

If Engineering is involved, there will be two IDs:

```text
Support Case: SUP-2026-00124
Jira Ticket: HEAL-4821
```

The support case and Jira ticket should remain linked.

---

# 8. Step 4 — Search the Company Knowledge Base

## Integration: Notion

Notion stores structured company knowledge.

The agent should search the knowledge base before escalating an issue.

### It can search using:

- Product name
- Feature
- Error message
- Data field
- Metric
- Healthcare term
- Customer question
- Previous incident
- Known issue
- Business rule
- API/service
- Team
- Previous Jira ticket

### Example

Customer asks:

> Why is the patient count different between the dashboard and our report?

The agent searches:

```text
patient count
dashboard
report
data reconciliation
patient population
known discrepancy
```

---

# 9. Knowledge Base Structure

The Notion knowledge base can be organized as:

```text
Company Knowledge Base
│
├── Products
│
├── Healthcare Domain
│   ├── General Healthcare
│   ├── Healthcare Data
│   ├── Claims
│   ├── EHR
│   ├── Pharmacy
│   └── Provider Data
│
├── Data Engineering
│   ├── Pipelines
│   ├── Data Sources
│   ├── Data Quality
│   └── Known Issues
│
├── Data Science
│   ├── Models
│   ├── Metrics
│   ├── Scoring
│   └── Known Issues
│
├── Frontend
│   ├── UI
│   └── Known Issues
│
├── Middleware
│   ├── APIs
│   ├── Integrations
│   └── Known Issues
│
├── Business
│   ├── Business Rules
│   ├── Metric Definitions
│   ├── Product Rules
│   └── Client Requirements
│
├── Support
│   ├── SOPs
│   ├── Previous Issues
│   └── Resolution Articles
│
└── Teams & POCs
```

---

# 10. Sample General Healthcare Knowledge

> All examples below are synthetic demo data. They are not real patient records and should not be used for medical decision-making.

## KB-HC-001 — Healthcare Data Sources

```yaml
knowledge_id: KB-HC-001
title: Common Healthcare Data Sources
category: Healthcare Data
status: Active

data_sources:

  Claims:
    purpose: Healthcare billing and utilization information
    examples:
      - diagnosis
      - procedure
      - service date
      - provider
      - payer
      - place of service

  EHR:
    purpose: Clinical information recorded during patient care
    examples:
      - diagnosis
      - encounter
      - laboratory result
      - medication
      - procedure
      - clinical observation

  Pharmacy:
    purpose: Medication dispensing information
    examples:
      - medication
      - dispensing date
      - quantity
      - pharmacy
      - prescription information

  Provider:
    purpose: Information about healthcare professionals
    examples:
      - provider identifier
      - specialty
      - organization
      - location

  Patient:
    purpose: Patient-level information used by authorized systems
    examples:
      - synthetic patient identifier
      - age band
      - geography
      - healthcare events
```

---

# 11. Sample Healthcare Knowledge — Data Quality

## KB-HC-002 — Healthcare Data Quality Checks

```yaml
knowledge_id: KB-HC-002
title: Standard Healthcare Data Quality Checks
category: Data Engineering
status: Active

checks:
  - missing required fields
  - duplicate records
  - invalid dates
  - unexpected record volumes
  - invalid codes
  - schema changes
  - missing source files
  - incomplete data loads
  - unexpected null values
  - source-to-target reconciliation

example_alert:
  condition: daily_record_count_changes_by_more_than_30_percent
  action: investigate_source_and_pipeline
  owner: Data Engineering
```

---

# 12. Sample Healthcare Knowledge — Metrics

## KB-HC-003 — Patient Count Definition

```yaml
knowledge_id: KB-HC-003
title: Active Patient Count
category: Business
status: Active

definition:
  Active Patient Count represents the number of unique patients
  meeting the approved inclusion criteria during the selected
  reporting period.

rules:
  - count unique patient identifiers
  - apply approved population rules
  - apply reporting period
  - exclude records that fail validation rules

important:
  The exact inclusion/exclusion rules are product-specific and
  must be confirmed from the applicable business definition.
```

---

# 13. Sample Healthcare Knowledge — Provider Data

## KB-HC-004 — Provider Information

```yaml
knowledge_id: KB-HC-004
title: Healthcare Provider Data
category: Healthcare Data
status: Active

common_fields:
  - provider identifier
  - specialty
  - organization
  - location
  - provider type

common_quality_issues:
  - duplicate providers
  - missing specialty
  - outdated organization mapping
  - invalid provider identifier
  - incorrect location mapping

primary_team:
  Data Engineering

business_dependency:
  Business confirmation may be required for specialty or
  organization classification rules.
```

---

# 14. Step 5 — Decide: Can Support Answer Directly?

The agent asks:

```text
Do we have enough trusted knowledge to answer this question?
```

### YES

The agent:

1. Finds the relevant knowledge.
2. Checks whether it applies to this customer/product.
3. Drafts a customer response.
4. Provides a clear answer.
5. Includes the next action, if any.

### NO

The agent moves to technical/business triage.

---

# 15. Direct Knowledge-Based Support Example

### Customer

```text
What does Active Patient Count mean in the dashboard?
```

### Agent

Finds:

```text
KB-HC-003
```

### Draft reply

```text
Hi [Customer Name],

Active Patient Count represents the number of unique patients
who meet the approved inclusion criteria during the selected
reporting period.

The metric also applies the configured validation and
population rules for the product.

If you would like us to review a specific patient population
or reporting period, please share the details and we can
investigate further.

Best regards,
Support Team
```

No Engineering ticket is required.

---

# 16. Step 6 — If It Is an Engineering Issue

Engineering issues include:

- Data pipeline failures
- Incorrect data
- Missing data
- Data quality problems
- Database issues
- Model issues
- API failures
- Integration failures
- UI problems
- Performance issues
- Software bugs
- Configuration issues

The agent should:

```text
Customer Email
 ↓
Knowledge Search
 ↓
Identify technical problem
 ↓
Find relevant team
 ↓
Find POC
 ↓
Create Jira
 ↓
Draft internal Engineering email
 ↓
Draft customer acknowledgement
```

---

# 17. Engineering Team Routing

| Issue | Team |
|---|---|
| Data ingestion | Data Engineering |
| ETL/ELT pipeline | Data Engineering |
| Data transformation | Data Engineering |
| Data quality | Data Engineering |
| Database/data availability | Data Engineering |
| Model prediction | Data Science |
| Model scoring | Data Science |
| Feature calculation | Data Science |
| UI issue | Frontend |
| Dashboard rendering | Frontend |
| API failure | Middleware |
| API response issue | Middleware |
| Service integration | Middleware |

---

# 18. Step 7 — Identify Team and POC

The agent searches the POC database.

### Example

```yaml
team: Data Engineering
area: Data Quality
primary_poc: Data Engineering POC
backup_poc: Data Engineering Backup
jira_project: DATA
escalation_level: L2
```

The production system should contain actual approved POC information.

The agent must never invent a POC.

---

# 19. Step 8 — Create Jira Engineering Ticket

## Integration: Jira

The agent creates a ticket when engineering work is required.

### Standard ticket template

```text
Title:
[Customer] [Product] [Issue]

Support Case:
SUP-2026-00124

Customer:
Healthcare Client A

Environment:
Production

Issue:
Customer reports that the patient count shown in the dashboard
does not match the expected value.

Expected:
~1,250 patients

Actual:
1,180 patients

Business Impact:
Customer's monthly report may contain incorrect information.

Customer Evidence:
[Email details / screenshot / sample IDs]

Knowledge Used:
KB-HC-002
KB-HC-003

Initial Investigation:
The issue appears related to the healthcare data processing
flow. Source data and transformation logic need validation.

Requested Action:
1. Check source data.
2. Check pipeline execution.
3. Check transformation logic.
4. Check data quality results.
5. Identify root cause.
6. Confirm corrective action.
7. Provide ETA.

Customer Expectation:
- Explanation of discrepancy
- RCA
- Corrected result if required
- ETA

Acceptance Criteria:
- Root cause confirmed.
- Fix completed if required.
- Data/result validated.
- Customer-facing explanation available.

Priority:
High
```

---

# 20. Important Rule About RCA

The AI should **not invent an RCA**.

Before Engineering investigates:

```text
RCA = "Not confirmed"
```

After Engineering confirms it:

```text
RCA = Confirmed Engineering finding
```

The AI may provide a **suspected cause** internally, but it must clearly label it as a hypothesis.

---

# 21. Step 9 — Draft Email to Engineering

The internal email should be clear and actionable.

### Template

```text
Subject: [Action Required] SUP-2026-00124 — Patient Count Discrepancy

Hi [Engineering POC],

We received a customer report regarding a discrepancy in the
patient count shown for [Product/Report].

Issue:
The customer is seeing [Actual] while expecting approximately
[Expected].

Customer impact:
[Explain business impact.]

Relevant context:
- Customer: [Customer]
- Product: [Product]
- Environment: [Environment]
- Reporting period: [Period]
- Support Case: SUP-2026-00124
- Jira: [Jira ID]
- Relevant KB articles: [KB IDs]

Why this is being routed to your team:
Based on the available knowledge and initial analysis, the issue
appears related to [pipeline/API/model/UI/etc.].

Current RCA:
Not confirmed. Engineering investigation is required.

Requested actions:
1. [Action]
2. [Action]
3. [Action]
4. Confirm RCA.
5. Provide remediation plan.

Please provide:
- Investigation status
- Next steps
- ETA for the next update
- Expected resolution timeline, if known

Customer expectation:
[Customer's expected outcome/deadline.]

Please update Jira [Jira ID] with the findings.

Thanks,
Support Team
```

---

# 22. Step 10 — Inform the Customer

While Engineering investigates, the customer should receive an acknowledgement.

### Template

```text
Subject: Re: [Original Subject] — Support Case SUP-2026-00124

Hi [Customer Name],

Thank you for reporting this issue.

We have reviewed your query and engaged the relevant team to
investigate the reported discrepancy.

The team is currently validating the underlying data/process
and determining the cause of the issue.

Support Case:
SUP-2026-00124

We will keep you updated as we receive confirmed findings and
next steps from the relevant team.

If you have any additional examples, screenshots, or details
that may help the investigation, please reply to this thread.

Best regards,
Support Team
```

---

# 23. Step 11 — Business Issue

A business issue is different from a technical bug.

Examples:

- Customer asks what a metric means.
- Customer asks why a population is included/excluded.
- Customer asks for a new business rule.
- Expected behavior is unclear.
- Customer requests a change to business logic.
- Existing documentation does not define the expected outcome.

The agent should:

```text
Customer Email
 ↓
Knowledge Search
 ↓
Business rule unclear/missing
 ↓
Find Business POC
 ↓
Draft clarification email
 ↓
Wait for business decision
 ↓
Draft customer response
```

---

# 24. Business Email Template

```text
Subject: [Business Clarification Required] SUP-2026-00124

Hi [Business POC],

We received the following customer query:

[Short summary]

We reviewed the available knowledge and found that the expected
business behavior is not sufficiently defined.

Could you please confirm:

1. What should the expected behavior be?
2. Which population/rules should apply?
3. Are there any exclusions?
4. What should the customer-facing result be?

Customer expectation:
[Expected outcome]

Support Case:
SUP-2026-00124

Requested action:
Please confirm the applicable business rule so that we can provide
the customer with an accurate response and determine whether any
engineering change is required.

Thanks,
Support Team
```

---

# 25. Step 12 — Customer Update for Business Clarification

```text
Subject: Re: [Original Subject] — Support Case SUP-2026-00124

Hi [Customer Name],

Thank you for your question.

We are reviewing the applicable business rules and product
definition with the relevant team to make sure we provide you
with the correct answer.

We will share the confirmed clarification with you once the
review is complete.

If there is a specific report, metric, or example you would like
us to include in the review, please share it with us.

Best regards,
Support Team
```

---

# 26. Step 13 — Engineering Provides Resolution

Engineering should provide:

```text
RCA
↓
Fix
↓
Deployment status
↓
Validation
↓
Data correction, if required
↓
Remaining impact
```

The agent should use the confirmed information to prepare the next customer update.

---

# 27. Engineering Resolution Request Template

```text
Subject: Resolution Details Required — SUP-2026-00124

Hi [Engineering POC],

Thank you for investigating the issue.

Before we close the customer case, please confirm:

1. Confirmed RCA
2. Affected component
3. Fix implemented
4. Deployment status
5. Whether data correction was required
6. Validation completed
7. Customer impact after the fix
8. Any remaining risk
9. Recommended customer-facing explanation
10. Preventive action, if applicable

Please update Jira [Jira ID] with the final RCA and resolution.

Thanks,
Support Team
```

---

# 28. Step 14 — Final Customer Resolution

### Template

```text
Subject: Resolved — Support Case SUP-2026-00124

Hi [Customer Name],

We have completed our investigation into the issue you reported.

Root cause:
[Simple customer-friendly explanation]

Resolution:
[What was fixed/changed]

Validation:
We have validated the affected workflow/result and confirmed
that the issue has been resolved.

Customer action:
[No action required / Please refresh / Please validate the
updated report.]

Support Case:
SUP-2026-00124

If you continue to experience the issue, please reply with the
affected example and we will investigate further.

Best regards,
Support Team
```

---

# 29. Sample Support Email Dataset

The demo system should include synthetic customer emails covering different situations.

## Email 1 — Knowledge Question

**Subject:**

```text
What does Active Patient Count mean?
```

**Body:**

```text
Hi Support,

Could you explain what the Active Patient Count metric means
in our dashboard?

Thanks.
```

**Expected route:**

```text
Knowledge Base → Customer Answer
```

---

## Email 2 — Data Engineering Issue

**Subject:**

```text
Patient count is incorrect
```

**Body:**

```text
Hi Support,

The patient count in the latest report is 1,180, but we were
expecting approximately 1,250.

Could you please investigate?

Thanks.
```

**Expected route:**

```text
Knowledge Search
→ Data Engineering
→ Jira
→ Engineering Email
→ Customer Update
```

---

## Email 3 — Data Science Issue

**Subject:**

```text
Risk score changed unexpectedly
```

**Body:**

```text
Hi Support,

The risk score for the same cohort is significantly different
from the previous release.

Could you please check why this changed?

Thanks.
```

**Expected route:**

```text
Knowledge Search
→ Data Science
→ Jira
→ Engineering Email
→ Customer Update
```

---

## Email 4 — Frontend Issue

**Subject:**

```text
Dashboard filter not working
```

**Body:**

```text
Hi Support,

The dashboard is not applying the selected filters correctly
when multiple options are selected.

Please investigate.

Thanks.
```

**Expected route:**

```text
Knowledge Search
→ Frontend
→ Jira
→ Customer Update
```

---

## Email 5 — Middleware Issue

**Subject:**

```text
API returning 500 error
```

**Body:**

```text
Hi Support,

Our request to retrieve the patient report is returning a 500
error.

The issue started this morning.

Please investigate.
```

**Expected route:**

```text
Knowledge Search
→ Middleware
→ Jira
→ Customer Update
```

---

## Email 6 — Business Question

**Subject:**

```text
Why are these patients excluded?
```

**Body:**

```text
Hi Support,

We noticed that some patients are not included in the active
patient population.

Can you explain why?

Thanks.
```

**Expected route:**

```text
Knowledge Search
→ Business rule check
→ Business POC if unclear
→ Customer response
```

---

## Email 7 — New Requirement

**Subject:**

```text
Can you add another patient segment?
```

**Body:**

```text
Hi Support,

We would like to see a new patient segment in the dashboard.

Can this be added?

Thanks.
```

**Expected route:**

```text
Business
→ Requirement clarification
→ Engineering assessment
→ Jira if approved
```

---

# 30. Sample Knowledge Base Records

A useful MVP can start with 20–30 synthetic articles.

### Suggested split

```text
Healthcare / General Data     5
Data Engineering             5
Data Science                 4
Frontend                      3
Middleware                    3
Business                      5
Support SOPs                  5
```

Each article should contain:

```text
Knowledge ID
Title
Category
Description
Symptoms
Expected Behavior
Known Cause
Resolution
Workaround
Owner Team
POC
Related Jira
Keywords
Last Updated
Status
```

---

# 31. Integration Architecture

## Gmail

### Purpose

Receive and understand customer conversations.

```text
Gmail
 ↓
Read incoming email
 ↓
Read thread
 ↓
Extract context
 ↓
Track customer replies
```

---

## Notion

### Purpose

Company knowledge repository.

Stores:

```text
Healthcare knowledge
Product knowledge
Data definitions
Business rules
Support SOPs
Known issues
Previous resolutions
Team ownership
POCs
```

---

## Jira

### Purpose

Engineering work management.

The agent can:

```text
Create ticket
Add description
Set priority
Assign project/team
Add support case ID
Add evidence
Add acceptance criteria
Track status
Add investigation updates
```

---

## Resend

### Purpose

Send application-generated emails.

Potential uses:

```text
Customer acknowledgement
Internal escalation
Customer status update
Resolution notification
```

---

## GitHub

### Purpose

Provide technical context for Engineering issues.

The agent can potentially:

```text
Search repositories
Search error messages
Find related code
Check recent commits
Find related pull requests
Identify affected service
```

GitHub should provide context and evidence. Production code changes should require explicit human authorization.

---

# 32. Overall System Architecture

```text
                        +----------------+
                        |     Gmail      |
                        +-------+--------+
                                |
                                v
                   +-------------------------+
                   |     MAIL ANALYZER       |
                   |-------------------------|
                   | Subject                 |
                   | Body                    |
                   | Thread                  |
                   | Customer context        |
                   | Issue extraction        |
                   +-----------+-------------+
                               |
                               v
                   +-------------------------+
                   |    SUPPORT CASE         |
                   |-------------------------|
                   | Case ID                 |
                   | Summary                 |
                   | Severity                |
                   | Customer                |
                   | Status                  |
                   +-----------+-------------+
                               |
                               v
                   +-------------------------+
                   |   KNOWLEDGE RETRIEVER   |
                   |         NOTION          |
                   +-----------+-------------+
                               |
                               v
                   +-------------------------+
                   |    TRIAGE / ROUTING     |
                   +-----------+-------------+
                               |
              +----------------+----------------+
              |                |                |
              v                v                v
          KNOWLEDGE       ENGINEERING       BUSINESS
          RESOLVABLE          |                |
              |               v                v
              |           TEAM + POC       BUSINESS POC
              |               |                |
              |               v                |
              |             JIRA               |
              |               |                |
              +---------------+----------------+
                              |
                              v
                    +--------------------+
                    | RESPONSE GENERATOR |
                    +---------+----------+
                              |
                    +---------+---------+
                    |                   |
                    v                   v
              CUSTOMER MAIL       INTERNAL MAIL
                    |                   |
                    +---------+---------+
                              |
                              v
                        Gmail / Resend
                              |
                              v
                     RESOLUTION TRACKER
                              |
                              v
                         VALIDATION
                              |
                              v
                          CLOSURE
                              |
                              v
                       NOTION UPDATE
```

---

# 33. Recommended Agent Components

The application can be divided into these logical components:

```text
1. Mail Ingestion
2. Mail Analyzer
3. Context Extractor
4. Support Case Manager
5. Knowledge Retriever
6. Issue Classifier
7. Engineering Router
8. Business Router
9. POC Resolver
10. Jira Agent
11. Email Drafting Agent
12. Resolution Tracker
13. Knowledge Capture
14. Audit & Guardrails
```

---

# 34. Agent Decision Output

Before taking action, the agent should produce a structured decision.

```json
{
  "case_id": "SUP-2026-00124",
  "classification": "engineering",
  "engineering_area": "data_engineering",
  "confidence": 0.91,
  "knowledge_articles": [
    "KB-HC-002",
    "KB-HC-003"
  ],
  "recommended_team": "Data Engineering",
  "recommended_poc": "DE POC",
  "jira_required": true,
  "business_clarification_required": false,
  "severity": "high",
  "customer_expectations": [
    "RCA",
    "Corrected result",
    "ETA"
  ]
}
```

This decision becomes the input for the email and ticket generation steps.

---

# 35. Confidence and Human Review

The agent should not make every decision automatically.

| Confidence | Recommended Action |
|---|---|
| 90–100% | Auto-draft/process according to approved policy |
| 75–89% | Human review recommended |
| 50–74% | Support review required |
| Below 50% | Manual triage |

For high-impact production issues, keep human approval even when AI confidence is high.

---

# 36. Important Guardrails

The agent must **never**:

- Make up an RCA.
- Make up a Jira ID.
- Make up a POC.
- Promise an ETA that Engineering has not provided.
- Present synthetic healthcare data as real patient data.
- Make medical claims that are not supported by company knowledge.
- Share confidential internal information with customers.
- Automatically modify production systems.
- Close a serious issue without validation.

The agent should always:

- Preserve the original customer context.
- Explain why an issue was routed to a team.
- Use trusted company knowledge.
- Clearly separate facts from assumptions.
- Ask for missing information when necessary.
- Generate clear action items.
- Maintain an audit trail.
- Keep the customer informed.

---

# 37. Support Statuses

Recommended statuses:

```text
NEW
 ↓
ANALYZING
 ↓
KNOWLEDGE_SEARCH
 ↓
TRIAGED
 ↓
 ├── ANSWERED
 │
 ├── WAITING_FOR_CUSTOMER
 │
 ├── WAITING_FOR_BUSINESS
 │
 └── ENGINEERING_ESCALATED
          ↓
       JIRA_CREATED
          ↓
       INVESTIGATING
          ↓
       FIX_IN_PROGRESS
          ↓
       VALIDATING
          ↓
       RESOLVED
          ↓
       CUSTOMER_UPDATED
          ↓
       CLOSED
```

---

# 38. Complete Example

### Customer email

```text
Subject: Patient count changed after latest refresh

Hi Support,

The patient count in the latest dashboard refresh is 1,180.
Previously it was around 1,250.

Please investigate and let us know what changed.

Thanks.
```

### Agent processing

```text
1. Read email
        ↓
2. Understand issue
        ↓
3. Create SUP-2026-00124
        ↓
4. Search Notion
        ↓
5. Find healthcare data quality knowledge
        ↓
6. Determine that technical investigation is required
        ↓
7. Identify Data Engineering
        ↓
8. Find Data Engineering POC
        ↓
9. Create Jira HEAL-4821
        ↓
10. Draft Engineering escalation
        ↓
11. Draft customer acknowledgement
        ↓
12. Wait for Engineering
        ↓
13. Receive confirmed RCA
        ↓
14. Validate resolution
        ↓
15. Draft final customer response
        ↓
16. Close case
        ↓
17. Store useful RCA in Notion
```

---

# 39. The Most Important Design Principle

The agent should **not behave like a chatbot that simply replies to emails**.

It should behave like a **Support Operations Coordinator**.

Its job is to connect:

```text
Customer
   ↕
Support Agent
   ↕
Knowledge Base
   ↕
Business
   ↕
Engineering
   ↕
Jira
   ↕
Customer
```

The AI should make sure that every issue has:

```text
Context
+
Owner
+
Evidence
+
Action
+
Status
+
Next Step
+
Resolution
```

---

# 40. Final Workflow in One View

```text
                    CUSTOMER EMAIL
                          |
                          v
                    READ EMAIL
                          |
                          v
                  UNDERSTAND ISSUE
                          |
                          v
                  CREATE CASE ID
                          |
                          v
                  SEARCH KNOWLEDGE
                          |
                          v
                    CAN WE ANSWER?
                    /           \
                  YES            NO
                   |              |
                   v              v
             ANSWER CUSTOMER   TRIAGE ISSUE
                                  |
                       +----------+----------+
                       |                     |
                       v                     v
                  ENGINEERING             BUSINESS
                       |                     |
                       v                     v
                 FIND TEAM/POC        FIND BUSINESS POC
                       |                     |
                       v                     v
                  CREATE JIRA        GET BUSINESS CONTEXT
                       |                     |
                       v                     v
              DRAFT ENGINEERING     DRAFT BUSINESS EMAIL
                  EMAIL                     |
                       |                     |
                       +----------+----------+
                                  |
                                  v
                         UPDATE CUSTOMER
                                  |
                                  v
                       WAIT / TRACK ACTIONS
                                  |
                                  v
                            RESOLUTION
                                  |
                                  v
                            VALIDATION
                                  |
                                  v
                        FINAL CUSTOMER EMAIL
                                  |
                                  v
                              CLOSE CASE
                                  |
                                  v
                         UPDATE KNOWLEDGE
```

---

# 41. Final Objective

The complete system should convert an unstructured customer email into a structured, trackable support workflow:

> **Understand → Contextualize → Search → Classify → Assign → Create Ticket → Communicate → Track → Resolve → Validate → Close → Learn**

The combination of **Gmail + Notion + Jira + Resend + GitHub** provides the foundation for an AI-powered support operations platform that can coordinate customer issues across **Support, Data Engineering, Data Science, Frontend, Middleware, and Business teams**.
