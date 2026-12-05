const { randomBytes } = require("node:crypto");

function fail(status, message, code) {
  throw Object.assign(new Error(message), { status, code });
}

function textField(value, label, max, required = true) {
  if (!required && (value === undefined || value === "")) return "";
  if (typeof value !== "string" || !value.trim() || value.trim().length > max) fail(400, `Enter a valid ${label}.`);
  return value.trim();
}

function orderAddress(input) {
  const address = input || {};
  const result = {
    coName: textField(address.coName, "name", 60),
    coPhone: textField(address.coPhone, "10-digit phone number", 10),
    coEmail: textField(address.coEmail, "email", 80, false),
    coAddr: textField(address.coAddr, "delivery address", 200),
    coLandmark: textField(address.coLandmark, "landmark", 80, false),
    coCity: textField(address.coCity, "city", 40),
    coPin: textField(address.coPin, "pincode", 6)
  };
  if (!/^[6-9]\d{9}$/.test(result.coPhone) || !/^[1-9]\d{5}$/.test(result.coPin)) fail(400, "Check the phone number and pincode.");
  if (result.coEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(result.coEmail)) fail(400, "Enter a valid email address.");
  return result;
}

function catalogVariants(variants) {
  if (!Array.isArray(variants) || variants.length < 1 || variants.length > 20) fail(400, "Enter between 1 and 20 sizes.");
  const sizes = new Map();
  const stock = new Map();
  for (const variant of variants) {
    const size = textField(variant?.size, "size", 30);
    if (sizes.has(size)) fail(400, "Each size must be unique.");
    const { price, quantity } = variant;
    const paise = Math.round(price * 100);
    if (typeof price !== "number" || !(paise > 0 && paise <= 100000000) || paise / 100 !== price) {
      fail(400, "Enter a valid price in rupees with up to two decimal places.");
    }
    if (quantity !== null && (!Number.isSafeInteger(quantity) || quantity < 0 || quantity > 1000000)) {
      fail(400, "Enter a whole stock quantity between 0 and 1,000,000, or leave it blank.");
    }
    sizes.set(size, paise / 100);
    stock.set(size, quantity);
  }
  return { sizes: Object.fromEntries(sizes), stock: Object.fromEntries(stock) };
}

function photoFile(image) {
  if (!image) return null;
  if (typeof image !== "string") fail(400, "Choose a JPEG, PNG, or WebP photo.");
  const match = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(image);
  if (!match) fail(400, "Choose a JPEG, PNG, or WebP photo.");
  const bytes = Buffer.from(match[2], "base64");
  if (bytes.length > 2 * 1024 * 1024) fail(413, "Choose a photo smaller than 2 MB.");
  const extension = match[1];
  const isJpeg = bytes.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]));
  const isPng = bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  const isWebp = bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP";
  if (!({ jpeg: isJpeg, png: isPng, webp: isWebp })[extension]) fail(400, "The photo format does not match its file type.");
  return { bytes, name: `${randomBytes(16).toString("hex")}.${extension}` };
}

module.exports = { fail, textField, orderAddress, catalogVariants, photoFile };
