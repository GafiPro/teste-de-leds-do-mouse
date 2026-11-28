"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { formatUsbId, classifyHidDevice, toPublicHidDevice } = require("../src/devices/classify.cjs");

test("formats USB identifiers consistently", () => {
  assert.equal(formatUsbId(0x1234), "0x1234");
  assert.equal(formatUsbId(0x00a7), "0x00A7");
  assert.equal(formatUsbId(-1), null);
});

test("classifies standard generic desktop mouse and keyboard usages", () => {
  assert.equal(classifyHidDevice({ usagePage: 0x01, usage: 0x02 }), "Rato HID");
  assert.equal(classifyHidDevice({ usagePage: 0x01, usage: 0x06 }), "Teclado HID");
  assert.equal(classifyHidDevice({ usagePage: 0xff00, usage: 0x01 }), "Interface HID de fabricante");
});

test("classifies vendor-defined usage pages without guessing their purpose", () => {
  assert.equal(classifyHidDevice({ usagePage: 0xffb5, usage: 0x01 }), "Interface HID de fabricante");
  assert.equal(classifyHidDevice({ usagePage: 0xffbc, usage: 0x88 }), "Interface HID de fabricante");
});

test("public HID object excludes serial and the raw path", () => {
  const result = toPublicHidDevice({ vendorId: 0x1234, productId: 0x5678, manufacturer: "Example", product: "Device", serialNumber: "PRIVATE", path: "PRIVATE-PATH", interface: 2, usagePage: 0xffb5, usage: 1 });
  assert.equal(result.vendorIdHex, "0x1234");
  assert.equal(result.usagePageHex, "0xFFB5");
  assert.equal(result.usageHex, "0x0001");
  assert.equal(result.vendorDefined, true);
  assert.equal(result.serialPresent, true);
  assert.equal("serialNumber" in result, false);
  assert.equal("path" in result, false);
  assert.equal(result.pathAvailable, true);
});
