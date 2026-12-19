import {verifySheet} from "../../launch.mjs";
try {
  await verifySheet(process.env.LAUNCH_SHEETS_AUTH);
  console.log("Verified the opening list header. No signup rows read.");
} catch (error) {
  const reason = ["authorization","configuration","schema","provider"].includes(error?.message) ? error.message : "unavailable";
  console.error("Opening list preflight failed ("+reason+"). Deployment stopped.");
  process.exitCode=1;
}
