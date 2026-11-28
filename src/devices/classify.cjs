"use strict";

function formatUsbId(value) {
  if (!Number.isInteger(value) || value < 0) return null;
  return `0x${value.toString(16).padStart(4, "0").toUpperCase()}`;
}

function classifyHidDevice(device = {}) {
  const page = Number(device.usagePage);
  const usage = Number(device.usage);
  if (page === 0x01 && usage === 0x02) return "Rato HID";
  if (page === 0x01 && usage === 0x06) return "Teclado HID";
  if (page >= 0xff00 && page <= 0xffff) return "Interface HID de fabricante";
  const product = String(device.product || "").toLowerCase();
  if (product.includes("mouse")) return "Possível rato HID";
  if (product.includes("keyboard")) return "Possível teclado HID";
  return "Dispositivo HID";
}

function toPublicHidDevice(device = {}, index = 0) {
  return {
    id: `hid-${index}-${formatUsbId(device.vendorId) || "unknown"}-${formatUsbId(device.productId) || "unknown"}`,
    source: "HID",
    classification: classifyHidDevice(device),
    vendorId: Number.isInteger(device.vendorId) ? device.vendorId : null,
    productId: Number.isInteger(device.productId) ? device.productId : null,
    vendorIdHex: formatUsbId(device.vendorId),
    productIdHex: formatUsbId(device.productId),
    manufacturer: typeof device.manufacturer === "string" ? device.manufacturer : "",
    product: typeof device.product === "string" ? device.product : "",
    release: Number.isInteger(device.release) ? device.release : null,
    interfaceNumber: Number.isInteger(device.interface) ? device.interface : null,
    usagePage: Number.isInteger(device.usagePage) ? device.usagePage : null,
    usage: Number.isInteger(device.usage) ? device.usage : null,
    usagePageHex: formatUsbId(device.usagePage),
    usageHex: formatUsbId(device.usage),
    vendorDefined: Number.isInteger(device.usagePage) && device.usagePage >= 0xff00 && device.usagePage <= 0xffff,
    serialPresent: Boolean(device.serialNumber),
    pathAvailable: Boolean(device.path)
  };
}

module.exports = { formatUsbId, classifyHidDevice, toPublicHidDevice };
