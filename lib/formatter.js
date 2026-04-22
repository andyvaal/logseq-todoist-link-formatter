/**
 * Pure formatting logic — no browser or Logseq globals.
 *
 * UMD wrapper so this file works in two contexts without duplication:
 *   - Node.js (test suite):  const { ... } = require('./lib/formatter')
 *   - Browser (plugin):      <script src="lib/formatter.js"> → window.TodoistFormatter
 */
(function (root, factory) {
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = factory();
  } else {
    root.TodoistFormatter = factory();
  }
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {

  /** Words kept lowercase unless they are the first word in a title */
  var SMALL_WORDS = new Set([
    'a', 'an', 'the',
    'and', 'but', 'or', 'for', 'nor',
    'on', 'at', 'to', 'by', 'in', 'of', 'with', 'from', 'via', 'vs', 'per',
  ]);

  /**
   * Slug tokens rendered in ALL CAPS.
   * Add domain-specific terms here as needed (e.g. 'k8s', 'llm', 'grpc').
   */
  var ACRONYMS = new Set([
    'ai', 'api', 'url', 'html', 'css', 'js', 'ts',
    'aws', 'gcp',
    'id', 'ids',
    'ui', 'ux',
    'db', 'sql', 'nosql',
    'ios', 'sdk', 'ide',
    'ci', 'cd', 'pr', 'mr',
    'http', 'https', 'rest', 'grpc',
    'jwt', 'oauth', 'sso', 'saml', 'mfa',
    'xml', 'json', 'yaml', 'toml', 'csv', 'pdf', 'svg',
    'cta', 'kpi', 'roi',
    'b2b', 'b2c', 'crm', 'erp', 'sla', 'poc', 'mvp',
  ]);

  /**
   * Convert a hyphenated slug into a human-readable title.
   * e.g. "process-inbox-and-clarify-next-actions"
   *   => "Process Inbox and Clarify Next Actions"
   */
  function slugToTitle(slug) {
    var words = slug.split('-').filter(Boolean);
    return words.map(function (word, i) {
      var lower = word.toLowerCase();
      if (ACRONYMS.has(lower)) return lower.toUpperCase();
      if (i > 0 && SMALL_WORDS.has(lower)) return lower;
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    }).join(' ');
  }

  /**
   * Todoist task URLs follow the pattern:
   *   https://app.todoist.com/app/task/{slug}-{id}
   * where {slug} is all-lowercase with hyphens and {id} is mixed-case alphanumeric.
   */
  var TODOIST_TASK_RE =
    /https:\/\/app\.todoist\.com\/app\/task\/([a-z][a-z0-9-]*[a-z0-9])-([A-Za-z0-9]{6,})/;

  /**
   * Given a full Todoist task URL, return a Markdown link string, or null if
   * the URL does not match the expected pattern.
   */
  function formatTodoistUrl(url) {
    var m = url.match(TODOIST_TASK_RE);
    if (!m) return null;
    return '[' + slugToTitle(m[1]) + '](' + url + ')';
  }

  /**
   * Replace all bare (un-linked) Todoist task URLs in a block string with
   * Markdown links. URLs already inside a Markdown link (](…)) are left alone.
   */
  function replaceAllInText(text) {
    return text.replace(
      /(?<!\]\()https:\/\/app\.todoist\.com\/app\/task\/([a-z][a-z0-9-]*[a-z0-9])-([A-Za-z0-9]{6,})/g,
      function (match) { return formatTodoistUrl(match) || match; }
    );
  }

  return { SMALL_WORDS: SMALL_WORDS, ACRONYMS: ACRONYMS, TODOIST_TASK_RE: TODOIST_TASK_RE, slugToTitle: slugToTitle, formatTodoistUrl: formatTodoistUrl, replaceAllInText: replaceAllInText };
}));
