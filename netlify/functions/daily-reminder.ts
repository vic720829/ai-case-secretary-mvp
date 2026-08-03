import type { Config } from "@netlify/functions";
import { sendDailyAdminReminder } from "../../src/services/dailyReminder";

const handler = async () => {
  const result = await sendDailyAdminReminder();
  console.log("Daily LINE reminder result", result);

  return new Response(null, { status: 200 });
};

export default handler;

export const config: Config = {
  schedule: "30 0 * * *"
};
