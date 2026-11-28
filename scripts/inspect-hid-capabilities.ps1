# GafiGlow read-only HID capability inspector.
# Uses SetupAPI + HidD_GetPreparsedData + HidP_GetCaps.
# Never sends HID Input, Output, or Feature reports.
$ErrorActionPreference = 'Stop'

try {
    Add-Type -Language CSharp -TypeDefinition @'
using System;
using System.Collections.Generic;
using System.ComponentModel;
using System.Runtime.InteropServices;
using System.Text;
using System.Text.RegularExpressions;
using Microsoft.Win32.SafeHandles;

public static class GafiGlowHidInspector
{
    private const uint DIGCF_PRESENT = 0x00000002;
    private const uint DIGCF_DEVICEINTERFACE = 0x00000010;
    private const uint GENERIC_READ = 0x80000000;
    private const uint FILE_SHARE_READ = 0x00000001;
    private const uint FILE_SHARE_WRITE = 0x00000002;
    private const uint OPEN_EXISTING = 3;
    private const int HIDP_STATUS_SUCCESS = 0x00110000;

    [StructLayout(LayoutKind.Sequential)]
    private struct SP_DEVICE_INTERFACE_DATA
    {
        public int cbSize;
        public Guid InterfaceClassGuid;
        public int Flags;
        public IntPtr Reserved;
    }

    [StructLayout(LayoutKind.Sequential)]
    private struct HIDD_ATTRIBUTES
    {
        public int Size;
        public ushort VendorID;
        public ushort ProductID;
        public ushort VersionNumber;
    }

    [StructLayout(LayoutKind.Sequential)]
    private struct HIDP_CAPS
    {
        public ushort Usage;
        public ushort UsagePage;
        public ushort InputReportByteLength;
        public ushort OutputReportByteLength;
        public ushort FeatureReportByteLength;
        public ushort Reserved0;
        public ushort Reserved1;
        public ushort Reserved2;
        public ushort Reserved3;
        public ushort Reserved4;
        public ushort Reserved5;
        public ushort Reserved6;
        public ushort Reserved7;
        public ushort Reserved8;
        public ushort Reserved9;
        public ushort Reserved10;
        public ushort Reserved11;
        public ushort Reserved12;
        public ushort Reserved13;
        public ushort Reserved14;
        public ushort Reserved15;
        public ushort Reserved16;
        public ushort NumberLinkCollectionNodes;
        public ushort NumberInputButtonCaps;
        public ushort NumberInputValueCaps;
        public ushort NumberInputDataIndices;
        public ushort NumberOutputButtonCaps;
        public ushort NumberOutputValueCaps;
        public ushort NumberOutputDataIndices;
        public ushort NumberFeatureButtonCaps;
        public ushort NumberFeatureValueCaps;
        public ushort NumberFeatureDataIndices;
    }

    [DllImport("hid.dll")]
    private static extern void HidD_GetHidGuid(out Guid HidGuid);

    [DllImport("hid.dll", SetLastError = true)]
    [return: MarshalAs(UnmanagedType.Bool)]
    private static extern bool HidD_GetAttributes(SafeFileHandle handle, ref HIDD_ATTRIBUTES attributes);

    [DllImport("hid.dll", SetLastError = true)]
    [return: MarshalAs(UnmanagedType.Bool)]
    private static extern bool HidD_GetPreparsedData(SafeFileHandle handle, out IntPtr preparsedData);

    [DllImport("hid.dll", SetLastError = true)]
    [return: MarshalAs(UnmanagedType.Bool)]
    private static extern bool HidD_FreePreparsedData(IntPtr preparsedData);

    [DllImport("hid.dll", SetLastError = true)]
    [return: MarshalAs(UnmanagedType.Bool)]
    private static extern bool HidD_GetProductString(SafeFileHandle handle, [Out] byte[] buffer, int bufferLength);

    [DllImport("hid.dll")]
    private static extern int HidP_GetCaps(IntPtr preparsedData, out HIDP_CAPS capabilities);

    [DllImport("setupapi.dll", SetLastError = true)]
    private static extern IntPtr SetupDiGetClassDevs(ref Guid classGuid, string enumerator, IntPtr hwndParent, uint flags);

    [DllImport("setupapi.dll", SetLastError = true)]
    [return: MarshalAs(UnmanagedType.Bool)]
    private static extern bool SetupDiEnumDeviceInterfaces(IntPtr deviceInfoSet, IntPtr deviceInfoData, ref Guid interfaceClassGuid, uint memberIndex, ref SP_DEVICE_INTERFACE_DATA interfaceData);

    [DllImport("setupapi.dll", EntryPoint = "SetupDiGetDeviceInterfaceDetailW", CharSet = CharSet.Unicode, SetLastError = true)]
    [return: MarshalAs(UnmanagedType.Bool)]
    private static extern bool SetupDiGetDeviceInterfaceDetail(IntPtr deviceInfoSet, ref SP_DEVICE_INTERFACE_DATA interfaceData, IntPtr detailBuffer, uint detailBufferSize, out uint requiredSize, IntPtr deviceInfoData);

    [DllImport("setupapi.dll", SetLastError = true)]
    [return: MarshalAs(UnmanagedType.Bool)]
    private static extern bool SetupDiDestroyDeviceInfoList(IntPtr deviceInfoSet);

    [DllImport("kernel32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
    private static extern SafeFileHandle CreateFile(string fileName, uint desiredAccess, uint shareMode, IntPtr securityAttributes, uint creationDisposition, uint flagsAndAttributes, IntPtr templateFile);

    private static string Hex(ushort value) { return "0x" + value.ToString("X4"); }

    private static string ReadProductString(SafeFileHandle handle)
    {
        byte[] buffer = new byte[512];
        if (!HidD_GetProductString(handle, buffer, buffer.Length)) return "";
        return Encoding.Unicode.GetString(buffer).TrimEnd('\0');
    }

    private static int? ReadInterfaceNumber(string devicePath)
    {
        Match match = Regex.Match(devicePath, @"&mi_([0-9a-f]{2})", RegexOptions.IgnoreCase);
        if (!match.Success) return null;
        return Convert.ToInt32(match.Groups[1].Value, 16);
    }

    public static Dictionary<string, object> Inspect()
    {
        List<Dictionary<string, object>> interfaces = new List<Dictionary<string, object>>();
        Guid hidGuid;
        HidD_GetHidGuid(out hidGuid);
        IntPtr set = SetupDiGetClassDevs(ref hidGuid, null, IntPtr.Zero, DIGCF_PRESENT | DIGCF_DEVICEINTERFACE);
        if (set == new IntPtr(-1))
            throw new Win32Exception(Marshal.GetLastWin32Error(), "SetupDiGetClassDevs failed.");

        try
        {
            for (uint index = 0; index < 2048; index++)
            {
                SP_DEVICE_INTERFACE_DATA data = new SP_DEVICE_INTERFACE_DATA();
                data.cbSize = Marshal.SizeOf(typeof(SP_DEVICE_INTERFACE_DATA));
                if (!SetupDiEnumDeviceInterfaces(set, IntPtr.Zero, ref hidGuid, index, ref data))
                    break;

                uint required;
                SetupDiGetDeviceInterfaceDetail(set, ref data, IntPtr.Zero, 0, out required, IntPtr.Zero);
                if (required < 8 || required > 65536) continue;

                IntPtr detail = Marshal.AllocHGlobal((int)required);
                string devicePath = null;
                try
                {
                    Marshal.WriteInt32(detail, IntPtr.Size == 8 ? 8 : 6);
                    if (SetupDiGetDeviceInterfaceDetail(set, ref data, detail, required, out required, IntPtr.Zero))
                        devicePath = Marshal.PtrToStringUni(IntPtr.Add(detail, 4));
                }
                finally { Marshal.FreeHGlobal(detail); }
                if (String.IsNullOrEmpty(devicePath)) continue;

                Dictionary<string, object> item = new Dictionary<string, object>();
                item["interfaceIndex"] = index;
                item["interfaceNumber"] = ReadInterfaceNumber(devicePath);
                item["capabilitiesRead"] = false;

                using (SafeFileHandle handle = CreateFile(devicePath, GENERIC_READ, FILE_SHARE_READ | FILE_SHARE_WRITE, IntPtr.Zero, OPEN_EXISTING, 0, IntPtr.Zero))
                {
                    if (handle == null || handle.IsInvalid)
                    {
                        item["error"] = "Could not open HID interface with read access.";
                        item["win32Error"] = Marshal.GetLastWin32Error();
                        interfaces.Add(item);
                        continue;
                    }

                    HIDD_ATTRIBUTES attributes = new HIDD_ATTRIBUTES();
                    attributes.Size = Marshal.SizeOf(typeof(HIDD_ATTRIBUTES));
                    if (HidD_GetAttributes(handle, ref attributes))
                    {
                        item["vendorIdHex"] = Hex(attributes.VendorID);
                        item["productIdHex"] = Hex(attributes.ProductID);
                        item["deviceVersionHex"] = Hex(attributes.VersionNumber);
                    }
                    item["product"] = ReadProductString(handle);

                    IntPtr preparsed;
                    if (!HidD_GetPreparsedData(handle, out preparsed))
                    {
                        item["error"] = "HidD_GetPreparsedData failed.";
                        item["win32Error"] = Marshal.GetLastWin32Error();
                        interfaces.Add(item);
                        continue;
                    }

                    try
                    {
                        HIDP_CAPS caps;
                        int status = HidP_GetCaps(preparsed, out caps);
                        item["hidParserStatus"] = "0x" + unchecked((uint)status).ToString("X8");
                        if (status != HIDP_STATUS_SUCCESS)
                        {
                            item["error"] = "HidP_GetCaps did not return HIDP_STATUS_SUCCESS.";
                            interfaces.Add(item);
                            continue;
                        }

                        item["capabilitiesRead"] = true;
                        item["usagePage"] = caps.UsagePage;
                        item["usage"] = caps.Usage;
                        item["usagePageHex"] = Hex(caps.UsagePage);
                        item["usageHex"] = Hex(caps.Usage);
                        item["vendorDefined"] = caps.UsagePage >= 0xFF00;
                        item["inputReportByteLength"] = caps.InputReportByteLength;
                        item["outputReportByteLength"] = caps.OutputReportByteLength;
                        item["featureReportByteLength"] = caps.FeatureReportByteLength;
                        item["numberLinkCollectionNodes"] = caps.NumberLinkCollectionNodes;
                        item["numberInputButtonCaps"] = caps.NumberInputButtonCaps;
                        item["numberInputValueCaps"] = caps.NumberInputValueCaps;
                        item["numberInputDataIndices"] = caps.NumberInputDataIndices;
                        item["numberOutputButtonCaps"] = caps.NumberOutputButtonCaps;
                        item["numberOutputValueCaps"] = caps.NumberOutputValueCaps;
                        item["numberOutputDataIndices"] = caps.NumberOutputDataIndices;
                        item["numberFeatureButtonCaps"] = caps.NumberFeatureButtonCaps;
                        item["numberFeatureValueCaps"] = caps.NumberFeatureValueCaps;
                        item["numberFeatureDataIndices"] = caps.NumberFeatureDataIndices;
                        item["hasOutputReports"] = caps.OutputReportByteLength > 0;
                        item["hasFeatureReports"] = caps.FeatureReportByteLength > 0;
                        interfaces.Add(item);
                    }
                    finally { HidD_FreePreparsedData(preparsed); }
                }
            }
        }
        finally { SetupDiDestroyDeviceInfoList(set); }

        return new Dictionary<string, object>
        {
            { "available", true },
            { "source", "Windows SetupAPI + HidD_GetPreparsedData + HidP_GetCaps" },
            { "readOnly", true },
            { "reportsSent", false },
            { "rawPathsExported", false },
            { "serialNumbersExported", false },
            { "interfaceCount", interfaces.Count },
            { "interfaces", interfaces }
        };
    }
}
'@

    $report = [GafiGlowHidInspector]::Inspect()
    $report | ConvertTo-Json -Depth 8 -Compress
}
catch {
    [Console]::Error.WriteLine('GafiGlow HID capability inspection failed: ' + $_.Exception.Message)
    exit 1
}
