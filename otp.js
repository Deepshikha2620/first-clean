const { createHash, randomInt, timingSafeEqual } = require("node:crypto");

function codeDigest(code) {
  return createHash("sha256").update(code).digest();
}

function createOtpProvider(env = process.env, write = console.log) {
  const { TWILIO_API_KEY_SID: key, TWILIO_API_KEY_SECRET: secret, TWILIO_VERIFY_SERVICE_SID: service } = env;
  if (/^SK[0-9a-f]{32}$/i.test(key || "") && secret && /^VA[0-9a-f]{32}$/i.test(service || "")) {
    const endpoint = `https://verify.twilio.com/v2/Services/${service}`;
    const authorization = `Basic ${Buffer.from(`${key}:${secret}`).toString("base64")}`;
    async function verifyRequest(resource, fields) {
      try {
        return await fetch(`${endpoint}/${resource}`, {
          method: "POST", headers: { Authorization: authorization }, body: new URLSearchParams(fields),
          signal: AbortSignal.timeout(8000)
        });
      } catch {
        throw new Error("The SMS service did not respond.");
      }
    }
    return {
      local: false,
      async send(phone) {
        const response = await verifyRequest("Verifications", { To: `+91${phone}`, Channel: "sms" });
        if (!response.ok) throw new Error("The SMS service could not send the code.");
        const { sid } = await response.json();
        if (!/^VE[0-9a-f]{32}$/i.test(sid || "")) throw new Error("The SMS service returned an invalid verification.");
        return sid;
      },
      async check(sid, code) {
        const response = await verifyRequest("VerificationCheck", { VerificationSid: sid, Code: code });
        if (response.status >= 500 || response.status === 429) throw new Error("The SMS service could not check the code.");
        return response.ok && (await response.json()).status === "approved";
      }
    };
  }
  if (key || secret || service || env.FIRST_CLEAN_LOCAL_OTP !== "1") return null;
  return {
    local: true,
    async send(phone) {
      const code = String(randomInt(100000, 1000000));
      write(`First Clean local OTP for mobile ending ${phone.slice(-4)}: ${code}`);
      return codeDigest(code);
    },
    async check(expected, code) { return timingSafeEqual(expected, codeDigest(code)); }
  };
}

module.exports = { createOtpProvider };
