"use strict";

function summarizeHidCapabilities(report) {
  const source = report && typeof report === "object" ? report : {};
  const interfaces = Array.isArray(source.interfaces) ? source.interfaces : [];
  const vendorDefined = interfaces.filter((item) => item?.vendorDefined === true);
  const readable = interfaces.filter((item) => item?.capabilitiesRead === true);
  return {
    interfaceCount: interfaces.length,
    readableCount: readable.length,
    vendorDefinedCount: vendorDefined.length,
    vendorDefinedWithOutputReportsCount: vendorDefined.filter((item) => Number(item.outputReportByteLength) > 0).length,
    vendorDefinedWithFeatureReportsCount: vendorDefined.filter((item) => Number(item.featureReportByteLength) > 0).length
  };
}

module.exports = { summarizeHidCapabilities };
