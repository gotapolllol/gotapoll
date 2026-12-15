//src/pages/admin/AddBulkPoll.jsx

"use client";

import { useState } from "react";

import {
  X,
  Download,
  Upload,
  CheckCircle,
  AlertCircle,
  FileSpreadsheet,
} from "lucide-react";

import {
  bulkPolldonwload,
  bulkPollupload,
} from "@/api/adminVote.api";

import { useToast } from "@/context/ToastContext";

import ExcelJS from "exceljs";
import { saveAs } from "file-saver";


function AddBulkPoll({
  showBulkModal,
  setShowBulkModal,
  categoryData,
  fetchPolls,
}) {
  const { showToast } = useToast();
  const [selectedCategory, setSelectedCategory] = useState("");
  const [uploadData, setUploadData] = useState({
    loading: false,
    data: [],
    file: "",
  });
  const [downloadLoading, setDownloadLoading] = useState({
    data: [],
    loading: false,
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleDownloadPolls = async () => {
    try {
      // Validate category
      setError("");
      if (!selectedCategory) {
        showToast("Please Select Category.", "error");
        return;
      }

      let polls = downloadLoading.data;

      setLoading(true);
      setDownloadLoading((prev) => ({ ...prev, loading: true }));

      let response;
      if (!Array.isArray(polls) || polls.length === 0) {
        response = await bulkPolldonwload(selectedCategory);
        polls = response.data;
      }

      if (!Array.isArray(polls) || polls.length === 0) {
        showToast("No polls available to download.", "error");
        return;
      }

      // Format poll data
      const formattedData = polls.map((poll) => ({
        _id: poll._id?.toString() || "",
        title: poll.title || "",
        description: poll.description || "",
        fontColor: poll.fontColor || "",
        bgColor: poll.bgColor || "",
        expiresAt: poll.expiresAt ? new Date(poll.expiresAt) : null,
        visibility: poll.visibility || "public",
        pollType: poll.pollType || "ip",
        options: poll.options || [],
      }));

      // Create workbook

      // Create workbook
      const workbook = new ExcelJS.Workbook();

      // ==========================================
      // SHEET 1: POLLS
      // ==========================================
      const worksheet = workbook.addWorksheet("Polls");

      worksheet.columns = [
        { header: "_id", key: "_id", width: 30, hidden: true },
        { header: "title", key: "title", width: 45 },
        { header: "description", key: "description", width: 70 },
        { header: "fontColor", key: "fontColor", width: 15 },
        { header: "bgColor", key: "bgColor", width: 15 },
        {
          header: "expiresAt",
          key: "expiresAt",
          width: 25,
          style: {
            numFmt: "dd-mm-yyyy HH:mm",
          },
        },
        { header: "visibility", key: "visibility", width: 18 },
        { header: "pollType", key: "pollType", width: 18 },
        { header: "Option Order", key: "optionOrder", width: 15 },
        { header: "Option Text", key: "optionText", width: 35 },
        { header: "Option ID", key: "optionId", width: 30, hidden: true },
      ];

      // Format poll rows
      const formattedRows = formattedData.map((item) => {
        const options = item.options || [];

        return {
          ...item,
          optionOrder: options.map((opt) => opt.order).join(", "),
          optionText: options.map((opt) => opt.text).join(", "),
          optionId: options.map((opt) => opt._id).join(", "),
        };
      });

      // Add poll data
      worksheet.addRows(formattedRows);
      const MAX_ROWS = 100000;

      // Visibility, Poll Type and Expiry Date validations
      for (let row = 2; row <= formattedData.length + 1; row++) {
        // Visibility dropdown (Column G)
        worksheet.dataValidations.add(`G2:G${MAX_ROWS}`, {
          type: "list",
          allowBlank: false,
          formulae: ['"public,private"'],
          showErrorMessage: true,
          errorTitle: "Invalid Visibility",
          error: "Select public or private",
        });

        // Poll Type dropdown (Column H)
        worksheet.dataValidations.add(`H2:H${MAX_ROWS}`, {
          type: "list",
          allowBlank: false,
          formulae: ['"email,ip"'],
          showErrorMessage: true,
          errorTitle: "Invalid Poll Type",
          error: "Select email or ip",
        });

        // Expires At validation
        worksheet.getCell(`F${row}`).dataValidation = {
          type: "date",
          operator: "greaterThanOrEqual",
          formulae: [new Date(2026, 0, 1)],
          allowBlank: true,
          showErrorMessage: true,
          errorTitle: "Invalid Date",
          error:
            "Enter a valid expiry date or leave blank for an infinite poll.",
        };

        // Option Order alignment
        worksheet.getCell(`I${row}`).alignment = {
          wrapText: true,
          vertical: "top",
        };

        // Option Text alignment
        worksheet.getCell(`J${row}`).alignment = {
          wrapText: true,
          vertical: "top",
        };
      }

      // ==========================================
      // SHEET 2: INSTRUCTIONS
      // ==========================================
      const instructionSheet = workbook.addWorksheet("Instructions");

      // Column widths
      instructionSheet.columns = [
        { key: "column", width: 25 },
        { key: "description", width: 100 },
      ];

      // Title
      instructionSheet.mergeCells("A1:B1");

      const titleCell = instructionSheet.getCell("A1");
      titleCell.value = "POLL EXCEL - INSTRUCTIONS";

      titleCell.font = {
        bold: true,
        size: 16,
        color: { argb: "FFFFFFFF" },
      };

      titleCell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FF1F4E78" },
      };

      titleCell.alignment = {
        horizontal: "center",
        vertical: "middle",
      };

      instructionSheet.getRow(1).height = 35;

      // Subtitle
      instructionSheet.mergeCells("A2:B2");

      const subtitleCell = instructionSheet.getCell("A2");
      subtitleCell.value =
        "Please read these instructions carefully before modifying or importing poll data.";

      subtitleCell.font = {
        italic: true,
        size: 11,
        color: { argb: "FF666666" },
      };

      subtitleCell.alignment = {
        horizontal: "center",
        vertical: "middle",
        wrapText: true,
      };

      instructionSheet.getRow(2).height = 30;

      // Instruction data
      const instructions = [
        ["Column Name", "Description"],

        [
          "_id",
          "Unique Poll ID. This field is hidden. Do not modify or remove the existing ID.",
        ],

        ["title", "Enter the title or question of the poll."],

        ["description", "Enter a detailed description of the poll."],

        [
          "fontColor",
          "Enter the font/text color in HEX format (e.g. #FFFFFF).",
        ],

        ["bgColor", "Enter the background color in HEX format (e.g. #000000)."],

        [
          "expiresAt",
          "Enter the poll expiry date and time in DD-MM-YYYY HH:mm format. IMPORTANT: Leave this field EMPTY for an infinite poll. An empty expiry date means the poll will never expire.",
        ],

        [
          "visibility",
          "Select either 'public' or 'private' from the dropdown. Public polls are visible to everyone, while private polls have restricted visibility.",
        ],

        [
          "pollType",
          "Select either 'email' or 'ip' from the dropdown to define the poll participation restriction type.",
        ],

        [
          "Option Order",
          "Enter the display order of poll options as comma-separated numbers (e.g. 1, 2, 3).",
        ],

        [
          "Option Text",
          "Enter poll option texts separated by commas (e.g. Yes, No, Maybe). Keep the order aligned with Option Order.",
        ],

        [
          "Option ID",
          "Unique IDs of existing poll options. This field is hidden. Do not modify or remove existing IDs.",
        ],
      ];

      // Add instructions
      instructions.forEach((item, index) => {
        const rowNumber = index + 3;

        const row = instructionSheet.getRow(rowNumber);
        row.values = item;

        row.alignment = {
          vertical: "middle",
          wrapText: true,
        };

        row.height = index === 6 ? 65 : 40;

        // Header styling
        if (index === 0) {
          row.font = {
            bold: true,
            size: 12,
            color: { argb: "FFFFFFFF" },
          };

          row.fill = {
            type: "pattern",
            pattern: "solid",
            fgColor: { argb: "FF4472C4" },
          };
        } else {
          row.font = {
            size: 11,
            color: { argb: "FF333333" },
          };

          row.fill = {
            type: "pattern",
            pattern: "solid",
            fgColor: {
              argb: index % 2 === 0 ? "FFF2F2F2" : "FFFFFFFF",
            },
          };
        }

        // Add borders
        for (let col = 1; col <= 2; col++) {
          row.getCell(col).border = {
            top: { style: "thin", color: { argb: "FFD9D9D9" } },
            bottom: { style: "thin", color: { argb: "FFD9D9D9" } },
            left: { style: "thin", color: { argb: "FFD9D9D9" } },
            right: { style: "thin", color: { argb: "FFD9D9D9" } },
          };
        }
      });

      // Highlight expiresAt instruction
      const expiryRow = 3 + 6;

      instructionSheet.getCell(`A${expiryRow}`).font = {
        bold: true,
        color: { argb: "FFC00000" },
      };

      instructionSheet.getCell(`B${expiryRow}`).font = {
        bold: true,
        color: { argb: "FFC00000" },
      };

      instructionSheet.getCell(`A${expiryRow}`).fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FFFFF2CC" },
      };

      instructionSheet.getCell(`B${expiryRow}`).fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FFFFF2CC" },
      };

      // Freeze instruction header
      instructionSheet.views = [
        {
          state: "frozen",
          ySplit: 3,
        },
      ];

      // ==========================================
      // GENERATE EXCEL FILE
      // ==========================================

      const buffer = await workbook.xlsx.writeBuffer();

      // Get category name
      const categoryName = categoryData.find(
        (data) => String(data._id) === String(selectedCategory),
      );

      const fileName = categoryName?.name || "category";

      // Download Excel file
      const blob = new Blob([buffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });

      saveAs(blob, `${fileName}_polls.xlsx`);

      showToast("Polls downloaded successfully.", "success");
      setDownloadLoading({ data: polls, loading: false });
    } catch (err) {
      setDownloadLoading({ data: [], loading: false });
      showToast("Polls downloaded failed", "error");

      setError(err?.data?.message || "Unable to download polls");
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = async (event) => {
    try {
      setLoading(true);
      setUploadData({ loading: true, data: [], file: "" });

      const file = event.target.files?.[0];

      if (!file) return;

      const workbook = new ExcelJS.Workbook();

      if (file.name.endsWith(".xlsx")) {
        const buffer = await file.arrayBuffer();
        await workbook.xlsx.load(buffer);
      } else if (file.name.endsWith(".csv")) {
        const text = await file.text();

        await workbook.csv.read(new Blob([text]).stream());
      } else {
        showToast("Please upload a valid Excel or CSV file.", "error");
        return;
      }

      const worksheet =
        workbook.getWorksheet("Polls") || workbook.worksheets[0];

      if (!worksheet) {
        showToast("No worksheet found.", "error");
        return;
      }

      // Get headers
      const headers = worksheet.getRow(1).values;

      const jsonDataArray = [];

      worksheet.eachRow((row, rowNumber) => {
        if (rowNumber === 1) return;

        const obj = {};

        headers.forEach((header, index) => {
          if (!header) return;

          let value = row.getCell(index).value;

          // Handle ExcelJS cell objects
          if (value && typeof value === "object" && !(value instanceof Date)) {
            value = value.text ?? value.result ?? value;
          }

          if (header === "expiresAt") {
            if (value instanceof Date) {
              value = value.toISOString();
            } else if (value) {
              value = new Date(value).toISOString();
            }
          }

          if (header === "_id") {
            if (value !== null && value !== undefined && String(value).trim()) {
              obj._id = String(value).trim();
            }
            return;
          }

          // Skip option columns; reconstruct them separately
          if (["Option Order", "Option Text", "Option ID"].includes(header)) {
            return;
          }

          obj[header] = value ?? null;
        });

        // Get option values
        const optionOrder = row.getCell("I").value || "";
        const optionText = row.getCell("J").value || "";
        const optionId = row.getCell("K").value || "";

        // Convert cell values into arrays
        const orders = String(optionOrder).split(", ");
        const texts = String(optionText).split(", ");
        const ids = String(optionId).split(", ");

        // Reconstruct options array
        obj.options = texts
          .map((text, index) => ({
            order: Number(orders[index]) || index + 1,
            text: String(text).trim(),
            image: "",
            ...(ids[index]?.trim() ? { _id: String(ids[index]).trim() } : {}),
          }))
          .filter((option) => option.text);

        if (Object.keys(obj).length > 0) {
          jsonDataArray.push(obj);
        }
      });

      console.log("jsonDataArray:-->>", jsonDataArray);

      setUploadData({
        data: jsonDataArray,
        loading: false,
        file: file.name,
      });

      showToast("File uploaded successfully.", "success");
      // Use jsonData for your API request
    } catch (error) {
      showToast("Unable to read uploaded file.", "error");
    } finally {
      event.target.value = "";
      setLoading(false);
    }
  };

  const handleUploadPolls = async () => {
    try {
      setLoading(true);

      const payload = {
        withId: [],
        withoutId: [],
      };

      uploadData.data.forEach((data) => {
        if (data._id && String(data._id).trim() !== "") {
          payload.withId.push(data);
        } else {
          payload.withoutId.push(data);
        }
      });

      await bulkPollupload(selectedCategory, payload);

      fetchPolls();
    } catch (error) {
      showToast("Unable to read uploaded file.", "error");
    } finally {
      setLoading(false);
      setShowBulkModal(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-5">
      <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        {/* HEADER */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-6 py-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Bulk Update Polls
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Download and upload polls using Excel/CSV files.
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* CATEGORY DROPDOWN */}
            <select
              value={selectedCategory}
              onChange={(e) => {
                setSelectedCategory(e.target.value);
                setDownloadLoading((prev) => ({ ...prev, data: [] }));
              }}
              className="rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              <option value="">All Categories</option>

              {categoryData?.map((item) => (
                <option key={item._id} value={item._id}>
                  {item.name}
                </option>
              ))}
            </select>

            {/* CLOSE BUTTON */}
            <button
              type="button"
              onClick={() => {
                setShowBulkModal(false);
                setError("");
                setUploadData({ loading: false, data: [], file: "" });
              }}
              className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
            >
              <X size={22} />
            </button>
          </div>
        </div>

        {/* BODY - SCROLLABLE */}
        <div className="flex-1 space-y-4 overflow-y-auto p-5 sm:p-6">
          {/* DOWNLOAD SECTION */}
          <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-4">
            <div className="flex items-start gap-4">
              <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
                <Download size={22} />
              </div>

              <div className="flex-1">
                <h3 className="font-bold text-slate-900">
                  Download Polls Excel/CSV
                </h3>

                <p className="mt-1 text-sm text-gray-500">
                  Download existing polls in Excel/CSV format. Edit the file and
                  upload it again.
                </p>

                <button
                  type="button"
                  onClick={handleDownloadPolls}
                  disabled={
                    loading ||
                    downloadLoading?.loading ||
                    selectedCategory === ""
                  }
                  className="mt-3 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  <Download size={16} />
                  {downloadLoading?.loading
                    ? "Downloading..."
                    : "Download Excel/CSV"}
                </button>
              </div>
            </div>
          </div>

          {/* UPLOAD SECTION */}
          <div className="rounded-xl border border-gray-200 p-4">
            <div className="flex items-start gap-4">
              <div className="rounded-xl bg-green-100 p-3 text-green-600">
                <Upload size={22} />
              </div>

              <div className="flex-1">
                <h3 className="font-bold text-slate-900">
                  Upload Polls Excel/CSV
                </h3>

                <p className="mt-1 text-sm text-gray-500">
                  Select your edited Excel/CSV file to bulk upload polls.
                </p>

                {/* FILE INPUT */}
                <label
                  className={`mt-3 flex items-center gap-4 rounded-xl border-2 border-dashed px-4 py-5 transition
                            ${
                              selectedCategory === ""
                                ? "cursor-not-allowed border-gray-200 bg-gray-100 opacity-50"
                                : "cursor-pointer border-gray-300 bg-gray-50 hover:border-blue-400 hover:bg-blue-50"
                            }`}
                >
                  <FileSpreadsheet
                    size={30}
                    className="shrink-0 text-blue-500"
                  />

                  <div>
                    <p className="text-sm font-semibold text-slate-700">
                      Click to select Excel/CSV file
                    </p>

                    <p className="mt-1 text-xs text-gray-400">
                      {selectedCategory === ""
                        ? "Please select a category first"
                        : "Only .csv or .excel files are supported"}
                    </p>
                  </div>

                  <input
                    type="file"
                    accept=".xlsx,.csv"
                    className="hidden"
                    onChange={handleFileChange}
                    disabled={selectedCategory === "" || loading}
                  />
                </label>

                {/* SELECTED FILE */}
                {uploadData?.file && (
                  <div className="mt-3 flex items-center justify-between rounded-lg border border-green-200 bg-green-50 p-3">
                    <div className="flex items-center gap-3">
                      <FileSpreadsheet className="text-green-600" size={21} />

                      <div>
                        <p className="text-sm font-semibold text-gray-800">
                          {uploadData?.file}
                        </p>

                        <p className="text-xs text-gray-500">
                          {uploadData?.data?.length} polls found
                        </p>
                      </div>
                    </div>

                    <CheckCircle className="text-green-600" size={20} />
                  </div>
                )}

                {/* Excel/CSV PREVIEW */}
                {uploadData?.data && (
                  <div className="mt-3 rounded-lg border border-gray-200 p-3">
                    <p className="mb-2 text-sm font-semibold text-gray-700">
                      Excel/CSV Preview
                    </p>

                    <div className="max-h-28 overflow-y-auto">
                      {uploadData?.data?.slice(0, 2)?.map((poll, index) => (
                        <div
                          key={index}
                          className="border-b border-gray-100 py-2 last:border-0"
                        >
                          <p className="text-sm font-medium text-gray-800">
                            {poll.title}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* ERROR */}
                {error && (
                  <div className="mt-3 flex items-center gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                    <AlertCircle size={18} />
                    {error}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* FOOTER - ALWAYS VISIBLE */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-t border-gray-100 bg-white px-6 py-4">
          <p className="text-xs text-gray-400">
            {uploadData?.data
              ? `${uploadData?.data.length} polls ready`
              : "No file selected"}
          </p>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setShowBulkModal(false);
                setError("");
                setUploadData({ loading: false, data: [], file: "" });
              }}
              className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-semibold text-gray-600 hover:bg-gray-50"
            >
              Close
            </button>

            <button
              type="button"
              onClick={handleUploadPolls}
              disabled={
                uploadData.data.length === 0 || uploadData?.loading || loading
              }
              className="inline-flex items-center gap-2 rounded-lg bg-green-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Upload size={17} />
              {uploadData?.loading
                ? "Uploading..."
                : `Upload Polls(${uploadData?.data?.length})`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AddBulkPoll;