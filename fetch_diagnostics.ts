import fs from "fs";

async function fetchDiagnostics() {
  try {
    const res = await fetch("http://localhost:3000/api/chat-diagnostics");
    if (!res.ok) {
      throw new Error(`HTTP Error: ${res.status}`);
    }
    const data = await res.json();
    fs.writeFileSync("diagnostics_output.json", JSON.stringify(data, null, 2));
    console.log("SUCCESS: Diagnostics saved.");
  } catch (err: any) {
    console.error("FAILED to fetch diagnostics:", err.message);
    fs.writeFileSync("diagnostics_output.json", JSON.stringify({ error: err.message }, null, 2));
  }
}

fetchDiagnostics();
