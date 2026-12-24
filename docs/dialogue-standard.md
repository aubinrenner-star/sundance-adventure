# Dialogue choice convention

Use short, specific menu labels (2–5 words when practical). When a label summarizes a longer question or statement, provide its original full text with `said`, e.g. `{label:'Ask about lessons',said:dialogueText("kellyOptions.reply.2"),action}`. The host shows the full Blake line once, then runs the action. A short literal, funny line, action, price, or navigation option does not need `said`. B/Leave conventions in the current main game remain unchanged. Sheet rows continue to store the full spoken wording, not a duplicate label. Give distinct replies a name prefix or an unambiguous speaker mapping, avoiding generic matches that may misattribute other characters.

Check game-flow, batch-ab-host, rob-quest, caleb-quest-host, kenzie-quest-host, crew-host, general-store-stock, outfit-reactions, aubin-gin, and other affected quest tests after edits; phone play remains a separate validation.
