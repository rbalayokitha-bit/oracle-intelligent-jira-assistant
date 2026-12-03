import React, { useState, useEffect } from 'react';

import ForgeReconciler, {
  Text,
  Button,
  Heading,
  Stack,
  Box,
  SectionMessage,
  Inline
} from '@forge/react';

import { view, invoke } from '@forge/bridge';

const App = () => {
  const [issueKey, setIssueKey] = useState('Loading...');
  const [result, setResult] = useState('');
  const [activeFeature, setActiveFeature] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadIssue = async () => {
      try {
        const context = await view.getContext();
        setIssueKey(context.extension.issue.key);
      } catch (error) {
        setIssueKey('Issue unavailable');
      }
    };

    loadIssue();
  }, []);

  const runFeature = async (feature, title) => {
    setLoading(true);
    setActiveFeature(title);
    setResult('ORACLE is processing your request...');

    try {
      const response = await invoke(feature);
      setResult(response.summary);
    } catch (error) {
      console.error(error);
      setResult('Unable to process your request. Please try again.');
    }

    setLoading(false);
  };

  const clearResponse = () => {
    setResult('');
    setActiveFeature('');
  };

  return (
    <Stack space="space.300">

      <Box>
        <Heading size="xlarge">
          ORACLE
        </Heading>

        <Text>
          Intelligent Jira Issue Assistant
        </Text>
      </Box>

      <SectionMessage appearance="information">
        <Text>
          Currently analysing Jira issue: {issueKey}
        </Text>
      </SectionMessage>

      <Heading size="medium">
        What can I help you with?
      </Heading>

      <Stack space="space.200">

        <Button
          appearance="primary"
          isDisabled={loading}
          onClick={() =>
            runFeature('generateSummary', 'Issue Summary')
          }
        >
          Summarize Issue
        </Button>

        <Button
          isDisabled={loading}
          onClick={() =>
            runFeature('extractActionItems', 'Action Items')
          }
        >
          Extract Action Items
        </Button>

        <Button
          isDisabled={loading}
          onClick={() =>
            runFeature('suggestSolutions', 'Solution Suggestions')
          }
        >
          Suggest Solutions
        </Button>

      </Stack>

      <Heading size="medium">
        Assistant Response
      </Heading>

      {loading && (
        <Text>
          ORACLE is working...
        </Text>
      )}

      {result !== '' && (
        <Box>
          <SectionMessage appearance="discovery">
            <Stack space="space.200">
              <Heading size="medium">
                {activeFeature}
              </Heading>

              <Text>
                {result}
              </Text>

              <Button
                appearance="subtle"
                onClick={clearResponse}
                isDisabled={loading}
              >
                Clear Response
              </Button>
            </Stack>
          </SectionMessage>
        </Box>
      )}

      <Text>
        ORACLE | Jira Productivity Assistant
      </Text>

    </Stack>
  );
};

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);