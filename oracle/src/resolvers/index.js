import Resolver from '@forge/resolver';
import api, { route } from '@forge/api';

const resolver = new Resolver();

// Convert Jira description JSON into readable text
function extractText(content) {
  if (!content) return '';

  if (Array.isArray(content)) {
    return content.map(extractText).join(' ');
  }

  if (typeof content === 'object') {
    let text = content.text || '';

    if (content.content) {
      text += ' ' + extractText(content.content);
    }

    return text;
  }

  return typeof content === 'string' ? content : '';
}

// Get Jira issue details
async function getIssueData(req) {
  const issueKey = req.context.extension.issue.key;

  const response = await api.asUser().requestJira(
    route`/rest/api/3/issue/${issueKey}?fields=summary,description,status,priority,issuetype,assignee`
  );

  if (!response.ok) {
    throw new Error('Unable to fetch Jira issue');
  }

  const data = await response.json();
  const fields = data.fields;

  return {
    key: data.key,
    summary: fields.summary || 'No title',

    description: fields.description
      ? extractText(fields.description.content).trim()
      : 'No description available',

    status: fields.status?.name || 'Unknown',
    priority: fields.priority?.name || 'Not set',
    issueType: fields.issuetype?.name || 'Unknown',
    assignee: fields.assignee?.displayName || 'Unassigned'
  };
}

// Get issue details
resolver.define('getIssueDetails', async (req) => {
  return await getIssueData(req);
});

// Summarize issue
resolver.define('generateSummary', async (req) => {
  const issue = await getIssueData(req);

  return {
    summary: `
ISSUE SUMMARY

Issue ID: ${issue.key}

Title: ${issue.summary}

Description: ${issue.description}

Status: ${issue.status}

Priority: ${issue.priority}

Issue Type: ${issue.issueType}

Assigned To: ${issue.assignee}

MAIN PROBLEM:
${issue.description}

NEXT ACTION:
Review the issue details and assign the necessary work.
`
  };
});

// Extract action items
resolver.define('extractActionItems', async (req) => {
  const issue = await getIssueData(req);

  return {
    summary: `
ACTION ITEMS

1. Review the issue: ${issue.summary}

2. Understand the problem:
   ${issue.description}

3. Check the current status: ${issue.status}.

4. Assign the task to the responsible team member.

5. Complete the required work.

6. Test the changes and update the Jira issue.
`
  };
});

// Suggest solutions
resolver.define('suggestSolutions', async (req) => {
  const issue = await getIssueData(req);

  return {
    summary: `
SOLUTION SUGGESTIONS

Issue: ${issue.summary}

Problem:
${issue.description}

1. Analyse the issue description carefully.

2. Identify the main cause of the problem.

3. Discuss possible solutions with the team.

4. Implement the most suitable solution.

5. Test the implementation.

6. Update the Jira issue after completion.

Priority: ${issue.priority}

Current Status: ${issue.status}
`
  };
});

// Export handler
export const handler = resolver.getDefinitions();