"use strict";
const blogpostMarkdown = `# control
*humans should focus on bigger problems*

## Setup

\`\`\`bash
git clone git@github.com:anysphere/control
\`\`\`

\`\`\`bash
./init.sh
\`\`\`

## Folder structure

**The most important folders are:**

1. vscode: this is our fork of vscode, as a submodule.
2. milvus: this is where our Rust server code lives.
3. schema: this is our Protobuf definitions for communication between the client and the server.
`;
let currentContainer = null;
// =====================
// GLOBAL STATE
// =====================
let blockMode = "paragraph";
let inlineMode = "normal";
let currentNode = null;
let currentList = null;
let backtickBuffer = "";
let starBuffer = "";
let lineBuffer = "";
let atLineStart = true;
// =====================
// NODE HELPERS
// =====================
const span = () => {
    const s = document.createElement("span");
    currentContainer.appendChild(s);
    return s;
};
const codeInline = () => {
    const c = document.createElement("code");
    c.style.background = "#eee";
    c.style.padding = "2px 4px";
    c.style.borderRadius = "4px";
    currentContainer.appendChild(c);
    return c;
};
const codeBlock = () => {
    const pre = document.createElement("pre");
    const code = document.createElement("code");
    pre.appendChild(code);
    pre.style.background = "#111";
    pre.style.color = "#0f0";
    pre.style.padding = "12px";
    pre.style.borderRadius = "6px";
    currentContainer.appendChild(pre);
    return code;
};
// =====================
// STREAM DRIVER
// =====================
function runStream() {
    currentContainer = document.getElementById("markdownContainer");
    let remaining = blogpostMarkdown;
    const tokens = [];
    while (remaining.length) {
        const len = Math.floor(Math.random() * 18) + 2;
        tokens.push(remaining.slice(0, len));
        remaining = remaining.slice(len);
    }
    const i = setInterval(() => {
        const t = tokens.shift();
        if (!t)
            return clearInterval(i);
        addToken(t);
    }, 20);
}
// =====================
// PARSER
// =====================
function addToken(token) {
    if (!currentContainer)
        return;
    for (let i = 0; i < token.length; i++) {
        const ch = token[i];
        // -------- NEWLINE --------
        if (ch === "\n") {
            atLineStart = true;
            lineBuffer = "";
            if (blockMode === "code" && currentNode) {
                currentNode.textContent += "\n";
            }
            else {
                currentNode = null;
            }
            continue;
        }
        // ===== TEMP FIX (ALLOW EXIT FROM CODE BLOCK) =====
        if (blockMode === "code" && currentNode && ch !== "`") {
            currentNode.textContent += ch;
            continue;
        }
        // -------- CODE BLOCK TOGGLE --------
        if (ch === "`") {
            backtickBuffer += "`";
            if (backtickBuffer === "```") {
                backtickBuffer = "";
                if (blockMode === "code") {
                    blockMode = "paragraph";
                    currentNode = null;
                }
                else {
                    blockMode = "code";
                    currentNode = codeBlock();
                }
            }
            continue;
        }
        // -------- HEADING --------
        if (atLineStart && ch === "#" && blockMode !== "code") {
            let level = 1;
            while (token[i + 1] === "#") {
                level++;
                i++;
            }
            const h = document.createElement(`h${Math.min(level, 6)}`);
            currentContainer.appendChild(h);
            currentNode = h;
            blockMode = "heading";
            atLineStart = false;
            continue;
        }
        // -------- LIST --------
        if (atLineStart && /\d/.test(ch)) {
            lineBuffer += ch;
            if (token[i + 1] === "." && token[i + 2] === " ") {
                if (!currentList) {
                    currentList = document.createElement("ol");
                    currentContainer.appendChild(currentList);
                }
                const li = document.createElement("li");
                currentList.appendChild(li);
                currentNode = li;
                blockMode = "list";
                i += 2;
                atLineStart = false;
                continue;
            }
        }
        atLineStart = false;
        // -------- INLINE FORMATTING --------
        if (ch === "*" && blockMode !== "code") {
            starBuffer += "*";
            if (starBuffer === "**") {
                inlineMode = inlineMode === "bold" ? "normal" : "bold";
                currentNode =
                    inlineMode === "bold"
                        ? currentContainer.appendChild(document.createElement("strong"))
                        : null;
                starBuffer = "";
            }
            continue;
        }
        if (starBuffer === "*") {
            inlineMode = inlineMode === "italic" ? "normal" : "italic";
            currentNode =
                inlineMode === "italic"
                    ? currentContainer.appendChild(document.createElement("em"))
                    : null;
            starBuffer = "";
        }
        // -------- DEFAULT --------
        if (!currentNode)
            currentNode = span();
        currentNode.textContent += ch;
    }
}
runStream();
//# sourceMappingURL=MarkdownParser.js.map