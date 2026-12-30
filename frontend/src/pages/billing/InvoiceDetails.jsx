
import React, {
  useContext,
  useEffect,
  useState,
  useRef
} from "react";

import { useNavigate, useParams } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import "../../styles/billing.css";

const InvoiceDetails = () => {
  const { id } = useParams();
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const invoiceRef = useRef(null);

  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState("");

  // FETCH INVOICE
  useEffect(() => {
    if (!user || user.role !== "admin") {
      navigate("/login");
      return;
    }

    const fetchInvoice = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`/api/invoices/${id}`, {
          headers: {
            Authorization: `Bearer ${user.token}`
          }
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load invoice");
        }

        setInvoice(data.invoice);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchInvoice();
  }, [id, user, navigate]);

  // DOWNLOAD PDF
  const downloadPDF = async () => {
    if (!invoiceRef.current || downloading) return;

    try {
      setDownloading(true);
      setError("");

      const canvas = await html2canvas(invoiceRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: "#ffffff",
        logging: false
      });

      const pdf = new jsPDF("p", "mm", "a4");

      const pageWidth = 190;
      const pageHeight = 277;

      const pageCanvasHeight = Math.floor(
        (canvas.width * pageHeight) / pageWidth
      );

      let sourceY = 0;
      let pageNumber = 0;

      while (sourceY < canvas.height) {
        const sliceHeight = Math.min(
          pageCanvasHeight,
          canvas.height - sourceY
        );

        const pageCanvas = document.createElement("canvas");
        pageCanvas.width = canvas.width;
        pageCanvas.height = sliceHeight;

        const context = pageCanvas.getContext("2d");

        if (!context) {
          throw new Error("Could not create PDF canvas");
        }

        context.fillStyle = "#ffffff";
        context.fillRect(0, 0, canvas.width, sliceHeight);

        context.drawImage(
          canvas,
          0,
          sourceY,
          canvas.width,
          sliceHeight,
          0,
          0,
          canvas.width,
          sliceHeight
        );

        if (pageNumber > 0) {
          pdf.addPage();
        }

        const pageImage = pageCanvas.toDataURL("image/jpeg", 0.95);

        const sliceHeightMM =
          (sliceHeight * pageWidth) / canvas.width;

        pdf.addImage(
          pageImage,
          "JPEG",
          10,
          10,
          pageWidth,
          sliceHeightMM
        );

        sourceY += sliceHeight;
        pageNumber += 1;
      }

      pdf.save(`${invoice.invoiceNumber}.pdf`);

    } catch (err) {
      console.error("PDF Download Error:", err);
      setError("Unable to generate PDF. Please try again.");
    } finally {
      setDownloading(false);
    }
  };

  if (!user || user.role !== "admin") {
    return null;
  }

  if (loading) {
    return (
      <div className="billing-loading">
        Loading invoice...
      </div>
    );
  }

  if (error && !invoice) {
    return (
      <div className="billing-container">
        <div className="billing-error">{error}</div>

        <button
          className="billing-btn"
          onClick={() => navigate("/admin/billing/invoices")}
        >
          Back to Invoices
        </button>
      </div>
    );
  }

  if (!invoice) return null;

  const customer = invoice.customerSnapshot || {};
  const address = customer.billingAddress || {};

  const money = (value) =>
    `₹${Number(value || 0).toFixed(2)}`;

  return (
    <div className="billing-container">

      {/* PAGE HEADER */}
      <div className="billing-header no-print">
        <div>
          <h1>Invoice Details</h1>
          <p>{invoice.invoiceNumber}</p>
        </div>

        <div className="customer-actions">

          <button
            className="billing-btn"
            onClick={() => window.print()}
          >
            Print Invoice
          </button>

          <button
            className="billing-btn"
            onClick={downloadPDF}
            disabled={downloading}
          >
            {downloading ? "Generating PDF..." : "Download PDF"}
          </button>

          <button
            className="invoice-cancel-btn"
            onClick={() => navigate("/admin/billing/invoices")}
          >
            Back
          </button>

        </div>
      </div>

      {error && (
        <div className="billing-error no-print">
          {error}
        </div>
      )}

      {/* INVOICE CONTENT */}
      <div className="gst-invoice" ref={invoiceRef}>

        {/* BUSINESS HEADER */}
        <div className="gst-invoice-header">
          <div>
            <h1>NEXORA</h1>
            <p>Electronics Store</p>
            <p>West Bengal, India</p>
            <p>Demo Invoice</p>
          </div>

          <div className="invoice-heading">
            <h2>TAX INVOICE</h2>

            <p>
              <strong>Invoice No:</strong>{" "}
              {invoice.invoiceNumber}
            </p>

            <p>
              <strong>Date:</strong>{" "}
              {new Date(invoice.createdAt).toLocaleDateString("en-IN")}
            </p>

            <p>
              <strong>Status:</strong>{" "}
              {invoice.invoiceStatus}
            </p>
          </div>
        </div>

        {/* CUSTOMER DETAILS */}
        <div className="invoice-parties">

          <div>
            <h3>Bill To</h3>

            <p>
              <strong>{customer.name || "N/A"}</strong>
            </p>

            {customer.phone && <p>{customer.phone}</p>}
            {customer.email && <p>{customer.email}</p>}

            {customer.gstin && (
              <p>GSTIN: {customer.gstin}</p>
            )}

            {address.addressLine && (
              <p>{address.addressLine}</p>
            )}

            <p>
              {[
                address.city,
                address.state,
                address.postalCode
              ]
                .filter(Boolean)
                .join(", ")}
            </p>
          </div>

          <div>
            <h3>Supply Details</h3>

            <p>
              Place of Supply:{" "}
              {invoice.placeOfSupply?.state || "N/A"}
            </p>

            <p>
              State Code:{" "}
              {invoice.placeOfSupply?.stateCode || "N/A"}
            </p>

            <p>
              Payment Status: {invoice.paymentStatus}
            </p>
          </div>

        </div>

        {/* PRODUCT TABLE */}
        <div className="billing-table-wrapper">

          <table className="billing-table invoice-items-table">

            <thead>
              <tr>
                <th>Product</th>
                <th>HSN</th>
                <th>Qty</th>
                <th>Price</th>
                <th>GST Rate</th>
                <th>Taxable Value</th>
                <th>Total</th>
              </tr>
            </thead>

            <tbody>
              {(invoice.items || []).map((item, index) => (
                <tr key={item._id || index}>
                  <td>{item.name}</td>
                  <td>{item.hsnCode || "—"}</td>
                  <td>{item.quantity}</td>
                  <td>{money(item.unitPrice)}</td>
                  <td>{item.gstRate}%</td>
                  <td>{money(item.taxableValue)}</td>
                  <td>{money(item.total)}</td>
                </tr>
              ))}
            </tbody>

          </table>
        </div>

        {/* GST SUMMARY */}
        <div className="invoice-totals">

          <p>
            <span>Subtotal</span>
            <strong>{money(invoice.subtotal)}</strong>
          </p>

          <p>
            <span>Discount</span>
            <strong>{money(invoice.discount)}</strong>
          </p>

          <p>
            <span>Taxable Amount</span>
            <strong>{money(invoice.taxableAmount)}</strong>
          </p>

          <p>
            <span>CGST</span>
            <strong>{money(invoice.cgst)}</strong>
          </p>

          <p>
            <span>SGST</span>
            <strong>{money(invoice.sgst)}</strong>
          </p>

          <p>
            <span>IGST</span>
            <strong>{money(invoice.igst)}</strong>
          </p>

          <p className="invoice-grand-total">
            <span>Grand Total</span>
            <strong>{money(invoice.grandTotal)}</strong>
          </p>

        </div>

        {/* CANCELLATION DETAILS */}
        {invoice.invoiceStatus === "cancelled" && (
          <div className="billing-error">
            Invoice Cancelled: {invoice.cancellationReason}
          </div>
        )}

        {/* FOOTER */}
        <div className="invoice-footer">
          <p>This is a Nexora demo invoice.</p>
          <p>Thank you for your business!</p>
        </div>

      </div>
    </div>
  );
};

export default InvoiceDetails;
