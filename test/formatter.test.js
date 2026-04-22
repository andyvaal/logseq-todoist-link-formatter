const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { slugToTitle, formatTodoistUrl, replaceAllInText } = require('../lib/formatter.js');

// ── slugToTitle ───────────────────────────────────────────────────────────────

describe('slugToTitle', () => {
  it('capitalises the first word', () => {
    assert.equal(slugToTitle('review'), 'Review');
  });

  it('uppercases known acronyms', () => {
    assert.equal(slugToTitle('update-api-docs'), 'Update API Docs');
    assert.equal(slugToTitle('process-inbox-and-clarify'), 'Process Inbox and Clarify');
    assert.equal(slugToTitle('fix-html-css-bug'), 'Fix HTML CSS Bug');
    assert.equal(slugToTitle('add-rest-endpoint'), 'Add REST Endpoint');
    assert.equal(slugToTitle('integrate-b2b-crm'), 'Integrate B2B CRM');
  });

  it('keeps small words lowercase (not as first word)', () => {
    assert.equal(slugToTitle('next-actions-for-project-api'), 'Next Actions for Project API');
    assert.equal(slugToTitle('search-and-filter'), 'Search and Filter');
    assert.equal(slugToTitle('sign-in-with-oauth'), 'Sign in with OAUTH'); // 'with' is small, 'oauth' is acronym
    assert.equal(slugToTitle('built-by-the-team'), 'Built by the Team');
  });

  it('capitalises the first word even if it would be a small word', () => {
    assert.equal(slugToTitle('for-review'), 'For Review');
    assert.equal(slugToTitle('the-dashboard'), 'The Dashboard');
  });

  it('handles the full spec example', () => {
    assert.equal(
      slugToTitle('process-inbox-and-clarify-next-actions'),
      'Process Inbox and Clarify Next Actions',
    );
  });

  it('handles the user example URL slug', () => {
    assert.equal(
      slugToTitle('my-example-task'),
      'My Example Task',
    );
  });

  it('handles consecutive acronyms', () => {
    assert.equal(slugToTitle('update-rest-api-url'), 'Update REST API URL');
  });
});

// ── formatTodoistUrl ──────────────────────────────────────────────────────────

describe('formatTodoistUrl', () => {
  const EXAMPLE_URL =
    'https://app.todoist.com/app/task/process-inbox-and-clarify-next-actions-xX1yY2zZ3wW4';

  it('formats the spec example correctly', () => {
    assert.equal(
      formatTodoistUrl(EXAMPLE_URL),
      '[Process Inbox and Clarify Next Actions](https://app.todoist.com/app/task/process-inbox-and-clarify-next-actions-xX1yY2zZ3wW4)',
    );
  });

  it('formats the user example URL correctly', () => {
    const url = 'https://app.todoist.com/app/task/my-example-task-aB1cD2eF3gH4';
    assert.equal(
      formatTodoistUrl(url),
      '[My Example Task](https://app.todoist.com/app/task/my-example-task-aB1cD2eF3gH4)',
    );
  });

  it('preserves the full URL exactly', () => {
    const result = formatTodoistUrl(EXAMPLE_URL);
    assert.ok(result.includes(EXAMPLE_URL), 'original URL should be in the output');
  });

  it('returns null for non-Todoist URLs', () => {
    assert.equal(formatTodoistUrl('https://example.com/task/foo-bar'), null);
    assert.equal(formatTodoistUrl('https://todoist.com/app/task/foo-abc123'), null);
    assert.equal(formatTodoistUrl('not-a-url'), null);
  });

  it('returns null when the id segment is too short', () => {
    assert.equal(
      formatTodoistUrl('https://app.todoist.com/app/task/my-task-abcd'),
      null,
    );
  });

  it('handles tasks with numbers in the slug', () => {
    const url = 'https://app.todoist.com/app/task/migrate-to-v2-api-xYz789AbCdEf';
    const result = formatTodoistUrl(url);
    assert.ok(result && result.startsWith('[Migrate to V2 API]'), 'got: ' + result);
  });
});

// ── replaceAllInText ──────────────────────────────────────────────────────────

describe('replaceAllInText', () => {
  const RAW_URL =
    'https://app.todoist.com/app/task/process-inbox-and-clarify-next-actions-xX1yY2zZ3wW4';
  const FORMATTED =
    '[Process Inbox and Clarify Next Actions](https://app.todoist.com/app/task/process-inbox-and-clarify-next-actions-xX1yY2zZ3wW4)';

  it('replaces a bare URL', () => {
    assert.equal(replaceAllInText(RAW_URL), FORMATTED);
  });

  it('does not double-wrap an already-linked URL', () => {
    assert.equal(replaceAllInText(FORMATTED), FORMATTED);
  });

  it('replaces a URL embedded in surrounding text', () => {
    const input = 'See ' + RAW_URL + ' for details.';
    const output = replaceAllInText(input);
    assert.ok(output.includes(FORMATTED));
    assert.ok(output.includes('See '));
    assert.ok(output.includes(' for details.'));
  });

  it('replaces multiple bare URLs in one block', () => {
    const url2 = 'https://app.todoist.com/app/task/fix-html-css-bug-in-dashboard-ui-abc123DEF456';
    const input = RAW_URL + '\n' + url2;
    const output = replaceAllInText(input);
    assert.ok(output.includes(FORMATTED));
    assert.ok(output.includes('[Fix HTML CSS Bug in Dashboard UI]'));
  });

  it('leaves non-Todoist URLs untouched', () => {
    const text = 'Check https://example.com/foo for info.';
    assert.equal(replaceAllInText(text), text);
  });

  it('leaves text with no URLs untouched', () => {
    const text = 'Just a plain note with no links.';
    assert.equal(replaceAllInText(text), text);
  });
});
