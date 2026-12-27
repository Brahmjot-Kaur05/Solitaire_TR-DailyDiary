
import { useEffect, useState } from "react";
import api from "../../api/axios";
import styles from "./Reports.module.css";

const reportOptions = [
    { value: "stock", label: "Stock Report" },
    { value: "low-stock", label: "Low Stock" },
    { value: "purchases", label: "Purchases" },
    { value: "sales", label: "Sales" }
];

const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2
    }).format(Number(amount) || 0);

const formatDate = (date) => {
    if (!date) return "—";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "—";

    return parsedDate.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
};

function Reports() {
    const [reportType, setReportType] = useState("stock");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");

    const [reportData, setReportData] = useState([]);
    const [summary, setSummary] = useState({
        totalRecords: 0,
        totalQuantity: 0,
        totalAmount: 0
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const fetchReport = async () => {
        if (
            (reportType === "purchases" || reportType === "sales") &&
            startDate &&
            endDate &&
            startDate > endDate
        ) {
            setError("Start date cannot be after end date.");
            setReportData([]);
            return;
        }

        setLoading(true);
        setError("");

        try {
            let response;

            if (reportType === "stock") {
                response = await api.get("/reports/stock");

                setReportData(
                    Array.isArray(response.data) ? response.data : []
                );
                setSummary({
                    totalRecords: response.data?.length || 0,
                    totalQuantity: (response.data || []).reduce(
                        (sum, item) => sum + (Number(item.quantity) || 0),
                        0
                    ),
                    totalAmount: (response.data || []).reduce(
                        (sum, item) => sum + (Number(item.stockValue) || 0),
                        0
                    )
                });
            } else if (reportType === "low-stock") {
                response = await api.get("/reports/low-stock");

                setReportData(
                    Array.isArray(response.data) ? response.data : []
                );
                setSummary({
                    totalRecords: response.data?.length || 0,
                    totalQuantity: (response.data || []).reduce(
                        (sum, item) => sum + (Number(item.quantity) || 0),
                        0
                    ),
                    totalAmount: (response.data || []).reduce(
                        (sum, item) =>
                            sum +
                            (Number(item.quantity) || 0) *
                                (Number(item.purchasePrice) || 0),
                        0
                    )
                });
            } else {
                const endpoint =
                    reportType === "purchases"
                        ? "/reports/purchases"
                        : "/reports/sales";

                const params = {};

                if (startDate) params.startDate = startDate;
                if (endDate) params.endDate = endDate;

                response = await api.get(endpoint, { params });

                const result = response.data || {};
                const rows =
                    reportType === "purchases"
                        ? result.purchases
                        : result.sales;

                setReportData(Array.isArray(rows) ? rows : []);
                setSummary({
                    totalRecords: Number(result.totalRecords) || 0,
                    totalQuantity: Number(result.totalQuantity) || 0,
                    totalAmount: Number(result.totalAmount) || 0
                });
            }
        } catch (err) {
            setReportData([]);
            setSummary({
                totalRecords: 0,
                totalQuantity: 0,
                totalAmount: 0
            });
            setError(
                err.response?.data?.message ||
                    "Unable to load report. Please check the backend server."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchReport();
    }, [reportType]);

    const showDateFilters =
        reportType === "purchases" || reportType === "sales";

    const handleFilter = (event) => {
        event.preventDefault();
        fetchReport();
    };

    const renderTableHeaders = () => {
        if (reportType === "stock" || reportType === "low-stock") {
            return (
                <tr>
                    <th>Product</th>
                    <th>Unique ID</th>
                    <th>Category</th>
                    <th>Quantity</th>
                    <th>Reorder Level</th>
                    <th>Purchase Price</th>
                    <th>Stock Value</th>
                    <th>Status</th>
                </tr>
            );
        }

        if (reportType === "purchases") {
            return (
                <tr>
                    <th>Date</th>
                    <th>Product</th>
                    <th>SKU</th>
                    <th>Supplier</th>
                    <th>Quantity</th>
                    <th>Unit Price</th>
                    <th>Total Amount</th>
                </tr>
            );
        }

        return (
            <tr>
                <th>Date</th>
                <th>Product</th>
                <th>SKU</th>
                <th>Quantity</th>
                <th>Selling Price</th>
                <th>Total Amount</th>
            </tr>
        );
    };

    const renderTableRows = () => {
        if (reportType === "stock" || reportType === "low-stock") {
            return reportData.map((item) => (
                <tr key={item._id}>
                    <td className={styles.productName}>{item.name}</td>
                    <td>{item.sku}</td>
                    <td>{item.category || "—"}</td>
                    <td>{item.quantity}</td>
                    <td>{item.reorderLevel ?? 10}</td>
                    <td>{formatCurrency(item.purchasePrice)}</td>
                    <td>
                        {formatCurrency(
                            item.stockValue ??
                                item.quantity * item.purchasePrice
                        )}
                    </td>
                    <td>
                        {Number(item.quantity) <=
                        Number(item.reorderLevel ?? 10) ? (
                            <span className={styles.lowBadge}>Low Stock</span>
                        ) : (
                            <span className={styles.normalBadge}>In Stock</span>
                        )}
                    </td>
                </tr>
            ));
        }

        if (reportType === "purchases") {
            return reportData.map((item) => (
                <tr key={item._id}>
                    <td>{formatDate(item.purchaseDate)}</td>
                    <td className={styles.productName}>
                        {item.product?.name || "Product unavailable"}
                    </td>
                    <td>{item.product?.sku || "—"}</td>
                    <td>{item.supplier?.name || "—"}</td>
                    <td>{item.quantity}</td>
                    <td>{formatCurrency(item.purchasePrice)}</td>
                    <td>{formatCurrency(item.totalAmount)}</td>
                </tr>
            ));
        }

        return reportData.map((item) => (
            <tr key={item._id}>
                <td>{formatDate(item.saleDate)}</td>
                <td className={styles.productName}>
                    {item.product?.name || "Product unavailable"}
                </td>
                <td>{item.product?.sku || "—"}</td>
                <td>{item.quantity}</td>
                <td>{formatCurrency(item.sellingPrice)}</td>
                <td>{formatCurrency(item.totalAmount)}</td>
            </tr>
        ));
    };

    const activeLabel =
        reportOptions.find((option) => option.value === reportType)?.label ||
        "Report";

    return (
        <div className={styles.reportsPage}>
            <div className={styles.pageHeader}>
                <div>
                    <p className={styles.eyebrow}>INVENTORY MANAGEMENT</p>
                    <h1>Reports</h1>
                    <p className={styles.subtitle}>
                        View stock levels and review purchase and sales
                        records.
                    </p>
                </div>

                <button
                    type="button"
                    className={styles.refreshButton}
                    onClick={fetchReport}
                    disabled={loading}
                >
                    {loading ? "Loading..." : "↻ Refresh"}
                </button>
            </div>

            <div className={styles.reportTabs}>
                {reportOptions.map((option) => (
                    <button
                        type="button"
                        key={option.value}
                        className={`${styles.tabButton} ${
                            reportType === option.value
                                ? styles.activeTab
                                : ""
                        }`}
                        onClick={() => setReportType(option.value)}
                    >
                        {option.label}
                    </button>
                ))}
            </div>

            {showDateFilters && (
                <form
                    className={styles.filterPanel}
                    onSubmit={handleFilter}
                >
                    <div className={styles.dateField}>
                        <label htmlFor="startDate">From date</label>
                        <input
                            id="startDate"
                            type="date"
                            value={startDate}
                            max={endDate || undefined}
                            onChange={(event) =>
                                setStartDate(event.target.value)
                            }
                        />
                    </div>

                    <div className={styles.dateField}>
                        <label htmlFor="endDate">To date</label>
                        <input
                            id="endDate"
                            type="date"
                            value={endDate}
                            min={startDate || undefined}
                            onChange={(event) =>
                                setEndDate(event.target.value)
                            }
                        />
                    </div>

                    <button
                        type="submit"
                        className={styles.applyButton}
                        disabled={loading}
                    >
                        Apply Filters
                    </button>

                    <button
                        type="button"
                        className={styles.clearButton}
                        onClick={() => {
                            setStartDate("");
                            setEndDate("");
                            setTimeout(() => fetchReport(), 0);
                        }}
                        disabled={loading}
                    >
                        Clear
                    </button>
                </form>
            )}

            {error && <div className={styles.errorMessage}>{error}</div>}

            <div className={styles.summaryGrid}>
                <div className={styles.summaryCard}>
                    <span className={styles.summaryLabel}>
                        {reportType === "stock" || reportType === "low-stock"
                            ? "Products"
                            : "Total Records"}
                    </span>
                    <strong>{summary.totalRecords}</strong>
                    <span className={styles.summaryHint}>
                        {reportType === "low-stock"
                            ? "Products needing attention"
                            : "Records in this report"}
                    </span>
                </div>

                <div className={styles.summaryCard}>
                    <span className={styles.summaryLabel}>
                        {reportType === "stock" || reportType === "low-stock"
                            ? "Stock Units"
                            : "Total Quantity"}
                    </span>
                    <strong>{summary.totalQuantity.toLocaleString("en-IN")}</strong>
                    <span className={styles.summaryHint}>
                        Combined item quantity
                    </span>
                </div>

                <div className={styles.summaryCard}>
                    <span className={styles.summaryLabel}>
                        {reportType === "sales"
                            ? "Total Sales"
                            : reportType === "purchases"
                              ? "Total Purchases"
                              : "Stock Value"}
                    </span>
                    <strong>{formatCurrency(summary.totalAmount)}</strong>
                    <span className={styles.summaryHint}>
                        {reportType === "sales"
                            ? "Recorded sales amount"
                            : reportType === "purchases"
                              ? "Recorded purchase amount"
                              : "Calculated at purchase cost"}
                    </span>
                </div>
            </div>

            <section className={styles.tableCard}>
                <div className={styles.tableHeader}>
                    <div>
                        <h2>{activeLabel}</h2>
                        <p>
                            {loading
                                ? "Fetching report data..."
                                : `${reportData.length} record(s) found`}
                        </p>
                    </div>
                </div>

                <div className={styles.tableWrapper}>
                    <table className={styles.reportTable}>
                        <thead>{renderTableHeaders()}</thead>
                        <tbody>
                            {!loading && !error && reportData.length > 0
                                ? renderTableRows()
                                : null}
                        </tbody>
                    </table>

                    {loading && (
                        <div className={styles.stateMessage}>
                            Loading report...
                        </div>
                    )}

                    {!loading && !error && reportData.length === 0 && (
                        <div className={styles.stateMessage}>
                            <span className={styles.emptyIcon}>▤</span>
                            <strong>No records found</strong>
                            <p>
                                There is no data to display for this report
                                or selected date range.
                            </p>
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
}

export default Reports;
