// Minimal streaming CSV reader (quoted fields, commas/newlines inside quotes). No dependencies.
import fs from "node:fs";

export async function* readCsv(file) {
  let field = "", row = [], quoted = false, prev = "";
  for await (const chunk of fs.createReadStream(file, { encoding: "utf8" })) {
    for (const ch of chunk) {
      if (quoted) {
        if (ch === '"') quoted = false;
        else field += ch;
      } else if (ch === '"') {
        if (prev === '"') field += '"'; // escaped quote ("")
        quoted = true;
      } else if (ch === ",") {
        row.push(field), (field = "");
      } else if (ch === "\n") {
        row.push(field.replace(/\r$/, "")), (field = "");
        if (row.length > 1 || row[0] !== "") yield row;
        row = [];
      } else field += ch;
      prev = ch;
    }
  }
  if (field || row.length) {
    row.push(field.replace(/\r$/, ""));
    yield row;
  }
}
