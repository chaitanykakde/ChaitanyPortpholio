import { COUNTER_API_TOKEN, fetchVisitCount } from "../../counter.config.mjs";

export async function handler(event) {
  const readOnly = event.queryStringParameters?.read === "1";
  try {
    const count = await fetchVisitCount(
      readOnly,
      process.env.COUNTER_API_TOKEN || COUNTER_API_TOKEN,
    );
    if (count == null) {
      return { statusCode: 502, body: JSON.stringify({ count: null }) };
    }
    return {
      statusCode: 200,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ count }),
    };
  } catch {
    return { statusCode: 502, body: JSON.stringify({ count: null }) };
  }
}
