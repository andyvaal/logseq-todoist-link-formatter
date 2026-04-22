/* global logseq, TodoistFormatter */
'use strict';

// lib/formatter.js is loaded before this script and exposes TodoistFormatter
var formatTodoistUrl = TodoistFormatter.formatTodoistUrl;
var replaceAllInText = TodoistFormatter.replaceAllInText;
var TODOIST_TASK_RE  = TodoistFormatter.TODOIST_TASK_RE;

// ── Format current block command ──────────────────────────────────────────────

async function formatCurrentBlock() {
  var block = await logseq.Editor.getCurrentBlock();
  if (!block) {
    logseq.UI.showMsg('No active block found.', 'warning');
    return;
  }

  var updated = replaceAllInText(block.content);
  if (updated === block.content) {
    logseq.UI.showMsg('No bare Todoist URLs found in this block.', 'warning');
    return;
  }

  await logseq.Editor.updateBlock(block.uuid, updated);
}

// ── Paste interception ────────────────────────────────────────────────────────

var pasteListenerAttached = false;

function setupPasteInterception() {
  if (pasteListenerAttached) return;

  // Logseq plugins run inside an iframe; the editor lives in the parent frame.
  var targetDoc = (window.parent && window.parent.document) || document;

  targetDoc.addEventListener('paste', async function (e) {
    var raw = ((e.clipboardData && e.clipboardData.getData('text/plain')) || '').trim();
    if (!raw || raw.indexOf('\n') !== -1) return;
    if (!TODOIST_TASK_RE.test(raw)) return;

    var formatted = formatTodoistUrl(raw);
    if (!formatted) return;

    e.preventDefault();
    e.stopPropagation();
    await logseq.Editor.insertAtEditingCursor(formatted);
  }, true);

  pasteListenerAttached = true;
}

// ── Bootstrap ─────────────────────────────────────────────────────────────────

function main() {
  logseq.Editor.registerSlashCommand('Format Todoist Link', formatCurrentBlock);

  logseq.App.registerCommandPalette(
    { key: 'todoist-format-link', label: 'Todoist: Format link in current block' },
    formatCurrentBlock
  );

  try {
    setupPasteInterception();
  } catch (e) {
    console.warn('[logseq-todoist-url-formatter] paste interception unavailable:', e);
  }

  console.log('[logseq-todoist-url-formatter] plugin loaded');
}

logseq.ready(main).catch(console.error);
