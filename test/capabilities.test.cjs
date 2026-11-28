"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { summarizeHidCapabilities } = require("../src/hid/capabilities.cjs");

test("summarizes vendor-defined HID capabilities without claiming RGB support", () => {
  const summary = summarizeHidCapabilities({
    interfaces: [
      { capabilitiesRead: true, vendorDefined: true, outputReportByteLength: 8, featureReportByteLength: 0 },
      { capabilitiesRead: true, vendorDefined: true, outputReportByteLength: 0, featureReportByteLength: 16 },
      { capabilitiesRead: true, vendorDefined: false, outputReportByteLength: 0, featureReportByteLength: 0 },
      { capabilitiesRead: false, vendorDefined: true, outputReportByteLength: 0, featureReportByteLength: 0 }
    ]
  });
  assert.deepEqual(summary, {
    interfaceCount: 4,
    readableCount: 3,
    vendorDefinedCount: 3,
    vendorDefinedWithOutputReportsCount: 1,
    vendorDefinedWithFeatureReportsCount: 1
  });
  assert.deepEqual(summarizeHidCapabilities(), {
    interfaceCount: 0,
    readableCount: 0,
    vendorDefinedCount: 0,
    vendorDefinedWithOutputReportsCount: 0,
    vendorDefinedWithFeatureReportsCount: 0
  });
});

test("handles null, missing or malformed HID capability reports", () => {
  assert.deepEqual(summarizeHidCapabilities(null), {
    interfaceCount: 0,
    readableCount: 0,
    vendorDefinedCount: 0,
    vendorDefinedWithOutputReportsCount: 0,
    vendorDefinedWithFeatureReportsCount: 0
  });
});
