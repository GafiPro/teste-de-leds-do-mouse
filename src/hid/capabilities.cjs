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

function getKnownProtocolHint(item) {
  const vendorId = String(item?.vendorIdHex || "").toUpperCase();
  const productId = String(item?.productIdHex || "").toUpperCase();
  const usagePage = String(item?.usagePageHex || "").toUpperCase();
  const usage = String(item?.usageHex || "").toUpperCase();

  if (
    vendorId === "0X1EA7" &&
    ["0X0064", "0X0066"].includes(productId) &&
    usagePage === "0XFFB5" &&
    usage === "0X0001"
  ) {
    return {
      code: "1ea7-ffb5-status",
      title: "Protocolo de estado/bateria conhecido",
      description: "Implementações públicas para recetores 1EA7:0064/0066 usam esta coleção para consultar estado/bateria. Não há evidência de controlo RGB neste canal.",
      rgbConfirmed: false
    };
  }

  return null;
}

module.exports = { summarizeHidCapabilities, getKnownProtocolHint };
