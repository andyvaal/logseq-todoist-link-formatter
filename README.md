# logseq-todoist-url-formatter

A [Logseq](https://logseq.com) plugin that automatically converts pasted Todoist task URLs into clean Markdown links with human-readable titles.

## Example

Paste a Todoist task URL:
```
https://app.todoist.com/app/task/process-inbox-and-clarify-next-actions-xX1yY2zZ3wW4
```

It becomes:
```
[Process Inbox and Clarify Next Actions](https://app.todoist.com/app/task/process-inbox-and-clarify-next-actions-xX1yY2zZ3wW4)
```

## Usage

### Automatic (paste interception)
Just paste a Todoist task URL into any block — it is instantly replaced with a formatted Markdown link.

### Manual (slash command)
If a URL is already in a block, place the cursor there and type:
```
/Format Todoist Link
```

Or open the command palette (`Ctrl/Cmd+Shift+P`) and search **"Todoist: Format link in current block"**.

## How titles are generated

The human-readable title is extracted from the URL slug and formatted with standard title-case rules:

- **Acronyms** are uppercased: `api` → `API`, `ai` → `AI`, `url` → `URL`, etc.
- **Small words** stay lowercase mid-title: `for`, `and`, `of`, `the`, etc.
- The opaque task ID at the end of the URL is stripped from the title but preserved in the link.

To add your own acronyms (e.g. `llm`, `k8s`), edit the `ACRONYMS` set in `lib/formatter.js`.

## Installation

### From the Logseq Marketplace
Search for **"Todoist URL Formatter"** in the Logseq plugin marketplace.

### Manual (local)
1. In Logseq, go to **Settings → Advanced** and enable **Developer mode**.
2. Open the **Plugins** panel and click **"Load unpacked plugin"**.
3. Select this folder.

## Development

```bash
npm test   # run the unit test suite (Node.js built-in test runner, no dependencies)
```

The formatting logic lives in `lib/formatter.js` and is fully unit-tested independently of Logseq.

## License

MIT
