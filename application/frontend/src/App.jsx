
import { useEffect, useMemo, useState } from "react";
import "./App.css";

const API = "/api";

const emptyUser = { userId: "", name: "", email: "" };
const emptyProduct = {
  productId: "",
  name: "",
  category: "",
  price: "",
};
const emptyOrder = {
  orderId: "",
  userId: "",
  productId: "",
  status: "PLACED",
  totalAmount: "",
};

const navigation = [
  { id: "dashboard", label: "Dashboard", icon: "◫" },
  { id: "users", label: "Users", icon: "♙" },
  { id: "products", label: "Products", icon: "▦" },
  { id: "orders", label: "Orders", icon: "▤" },
  { id: "system", label: "System Status", icon: "⌁" },
];

function getItems(result) {
  if (Array.isArray(result)) return result;
  if (Array.isArray(result?.items)) return result.items;
  if (Array.isArray(result?.data)) return result.data;
  return [];
}

function formatCurrency(value) {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return "—";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount);
}

function displayValue(value) {
  return value === null || value === undefined || value === ""
    ? "—"
    : String(value);
}

function App() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deletingRecord, setDeletingRecord] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);

  const [userForm, setUserForm] = useState(emptyUser);
  const [productForm, setProductForm] = useState(emptyProduct);
  const [orderForm, setOrderForm] = useState(emptyOrder);

  async function request(path, options = {}) {
    const response = await fetch(`${API}${path}`, {
      ...options,
      headers: {
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        ...options.headers,
      },
    });

    const responseText = await response.text();
    let result = {};

    if (responseText) {
      try {
        result = JSON.parse(responseText);
      } catch {
        result = { message: responseText };
      }
    }

    if (!response.ok) {
      throw new Error(
        result?.message ||
          result?.error ||
          `Request failed: ${response.status}`
      );
    }

    return result;
  }

  async function loadData(showLoading = true) {
    if (showLoading) setLoading(true);
    setError("");

    try {
      const [userResult, productResult, orderResult] = await Promise.all([
        request("/users"),
        request("/products"),
        request("/orders"),
      ]);

      setUsers(getItems(userResult));
      setProducts(getItems(productResult));
      setOrders(getItems(orderResult));
      setLastUpdated(new Date());
    } catch (err) {
      setError(err.message || "Unable to load application data.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  const recentOrders = useMemo(() => {
    return [...orders].reverse().slice(0, 5);
  }, [orders]);

  const platformConnected = !loading && !error;

  function changeTab(tab) {
    setActiveTab(tab);
    setMessage("");
    setError("");
  }

  async function submitRecord(path, payload, resetForm, successMessage) {
    setSubmitting(true);
    setMessage("");
    setError("");

    try {
      await request(path, {
        method: "POST",
        body: JSON.stringify(payload),
      });

      resetForm();
      setMessage(successMessage);
      await loadData(false);
    } catch (err) {
      setError(err.message || "Unable to save the record.");
    } finally {
      setSubmitting(false);
    }
  }

  async function deleteRecord(path, recordId, recordType) {
    const confirmed = window.confirm(
      `Are you sure you want to permanently delete this ${recordType}?\n\nID: ${recordId}\n\nThis action cannot be undone.`
    );

    if (!confirmed) return;

    setDeletingRecord(`${recordType}:${recordId}`);
    setMessage("");
    setError("");

    try {
      await request(`${path}/${encodeURIComponent(recordId)}`, {
        method: "DELETE",
      });

      setMessage(`${recordType} deleted successfully. Record ID: ${recordId}`);
      await loadData(false);
    } catch (err) {
      setError(err.message || `Unable to delete this ${recordType}.`);
    } finally {
      setDeletingRecord("");
    }
  }

  function handleUserSubmit(event) {
    event.preventDefault();
    submitRecord(
      "/users",
      userForm,
      () => setUserForm(emptyUser),
      "User created successfully."
    );
  }

  function handleProductSubmit(event) {
    event.preventDefault();
    submitRecord(
      "/products",
      productForm,
      () => setProductForm(emptyProduct),
      "Product created successfully."
    );
  }

  function handleOrderSubmit(event) {
    event.preventDefault();
    submitRecord(
      "/orders",
      orderForm,
      () => setOrderForm(emptyOrder),
      "Order created successfully."
    );
  }

  function renderStatus(status) {
    const value = String(status || "UNKNOWN").toUpperCase();
    const className =
      value === "DELIVERED" || value === "COMPLETED"
        ? "status-badge status-success"
        : value === "CANCELLED" || value === "FAILED"
          ? "status-badge status-danger"
          : "status-badge status-pending";

    return <span className={className}>{value}</span>;
  }

  function renderDeleteButton(path, recordId, recordType) {
    const key = `${recordType}:${recordId}`;
    const isDeleting = deletingRecord === key;

    return (
      <button
        className="secondary-button"
        type="button"
        disabled={Boolean(deletingRecord)}
        onClick={() => deleteRecord(path, recordId, recordType)}
        aria-label={`Delete ${recordType} ${recordId}`}
      >
        {isDeleting ? "Deleting..." : "Delete"}
      </button>
    );
  }

  function renderOrdersTable(rows) {
    if (!rows.length) {
      return <div className="empty-state">No orders found yet.</div>;
    }

    return (
      <div className="table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              <th>Order ID</th>
              <th>User ID</th>
              <th>Product ID</th>
              <th>Status</th>
              <th>Amount</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((order, index) => (
              <tr key={order.orderId || index}>
                <td>{displayValue(order.orderId)}</td>
                <td>{displayValue(order.userId)}</td>
                <td>{displayValue(order.productId)}</td>
                <td>{renderStatus(order.status)}</td>
                <td>{formatCurrency(order.totalAmount)}</td>
                <td>
                  {order.orderId
                    ? renderDeleteButton("/orders", order.orderId, "Order")
                    : "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  function renderUsersTable() {
    if (!users.length) {
      return <div className="empty-state">No users found. Add your first user.</div>;
    }

    return (
      <div className="table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              <th>User ID</th>
              <th>Name</th>
              <th>Email</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user, index) => (
              <tr key={user.userId || index}>
                <td>{displayValue(user.userId)}</td>
                <td>{displayValue(user.name)}</td>
                <td>{displayValue(user.email)}</td>
                <td>
                  {user.userId
                    ? renderDeleteButton("/users", user.userId, "User")
                    : "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  function renderProductsTable() {
    if (!products.length) {
      return (
        <div className="empty-state">
          No products found. Add your first product.
        </div>
      );
    }

    return (
      <div className="table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              <th>Product ID</th>
              <th>Name</th>
              <th>Category</th>
              <th>Price</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product, index) => (
              <tr key={product.productId || index}>
                <td>{displayValue(product.productId)}</td>
                <td>{displayValue(product.name)}</td>
                <td>{displayValue(product.category)}</td>
                <td>{formatCurrency(product.price)}</td>
                <td>
                  {product.productId
                    ? renderDeleteButton(
                        "/products",
                        product.productId,
                        "Product"
                      )
                    : "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  function renderUserForm() {
    return (
      <form className="record-form" onSubmit={handleUserSubmit}>
        <div className="form-grid">
          <label className="form-field">
            <span>User ID</span>
            <input
              required
              value={userForm.userId}
              onChange={(event) =>
                setUserForm({ ...userForm, userId: event.target.value })
              }
              placeholder="e.g. USER-1001"
            />
          </label>
          <label className="form-field">
            <span>Full Name</span>
            <input
              required
              value={userForm.name}
              onChange={(event) =>
                setUserForm({ ...userForm, name: event.target.value })
              }
              placeholder="Enter full name"
            />
          </label>
          <label className="form-field">
            <span>Email Address</span>
            <input
              required
              type="email"
              value={userForm.email}
              onChange={(event) =>
                setUserForm({ ...userForm, email: event.target.value })
              }
              placeholder="name@example.com"
            />
          </label>
        </div>
        <div className="form-actions">
          <button className="primary-button" type="submit" disabled={submitting}>
            {submitting ? "Saving..." : "Add User"}
          </button>
        </div>
      </form>
    );
  }

  function renderProductForm() {
    return (
      <form className="record-form" onSubmit={handleProductSubmit}>
        <div className="form-grid">
          <label className="form-field">
            <span>Product ID</span>
            <input
              required
              value={productForm.productId}
              onChange={(event) =>
                setProductForm({ ...productForm, productId: event.target.value })
              }
              placeholder="e.g. PROD-1001"
            />
          </label>
          <label className="form-field">
            <span>Product Name</span>
            <input
              required
              value={productForm.name}
              onChange={(event) =>
                setProductForm({ ...productForm, name: event.target.value })
              }
              placeholder="Enter product name"
            />
          </label>
          <label className="form-field">
            <span>Category</span>
            <input
              required
              value={productForm.category}
              onChange={(event) =>
                setProductForm({ ...productForm, category: event.target.value })
              }
              placeholder="e.g. Electronics"
            />
          </label>
          <label className="form-field">
            <span>Price (INR)</span>
            <input
              required
              type="number"
              min="0"
              step="0.01"
              value={productForm.price}
              onChange={(event) =>
                setProductForm({ ...productForm, price: event.target.value })
              }
              placeholder="e.g. 1499"
            />
          </label>
        </div>
        <div className="form-actions">
          <button className="primary-button" type="submit" disabled={submitting}>
            {submitting ? "Saving..." : "Add Product"}
          </button>
        </div>
      </form>
    );
  }

  function renderOrderForm() {
    return (
      <form className="record-form" onSubmit={handleOrderSubmit}>
        <div className="form-grid">
          <label className="form-field">
            <span>Order ID</span>
            <input
              required
              value={orderForm.orderId}
              onChange={(event) =>
                setOrderForm({ ...orderForm, orderId: event.target.value })
              }
              placeholder="e.g. ORD-1001"
            />
          </label>
          <label className="form-field">
            <span>User ID</span>
            <input
              required
              value={orderForm.userId}
              onChange={(event) =>
                setOrderForm({ ...orderForm, userId: event.target.value })
              }
              placeholder="Enter existing user ID"
            />
          </label>
          <label className="form-field">
            <span>Product ID</span>
            <input
              required
              value={orderForm.productId}
              onChange={(event) =>
                setOrderForm({ ...orderForm, productId: event.target.value })
              }
              placeholder="Enter existing product ID"
            />
          </label>
          <label className="form-field">
            <span>Total Amount (INR)</span>
            <input
              required
              type="number"
              min="0"
              step="0.01"
              value={orderForm.totalAmount}
              onChange={(event) =>
                setOrderForm({ ...orderForm, totalAmount: event.target.value })
              }
              placeholder="e.g. 2499"
            />
          </label>
        </div>
        <div className="form-actions">
          <button className="primary-button" type="submit" disabled={submitting}>
            {submitting ? "Saving..." : "Create Order"}
          </button>
        </div>
      </form>
    );
  }

  function renderDashboard() {
    return (
      <>
        <section className="welcome-panel">
          <div>
            <p className="eyebrow">CLOUD OPERATIONS OVERVIEW</p>
            <h2>Dashboard Overview</h2>
            <p className="welcome-description">
              Monitor your AWS microservices platform and manage application data.
            </p>
          </div>
          <div className="region-chip">
            <span className="region-dot" />
            AWS Mumbai · ap-south-1
          </div>
        </section>

        <section className="stats-grid">
          <article className="stat-card">
            <div className="stat-icon users-icon">♙</div>
            <p>Total Users</p>
            <strong>{loading ? "—" : users.length}</strong>
            <span>Records in HAUsers</span>
          </article>
          <article className="stat-card">
            <div className="stat-icon products-icon">▦</div>
            <p>Total Products</p>
            <strong>{loading ? "—" : products.length}</strong>
            <span>Records in HAProducts</span>
          </article>
          <article className="stat-card">
            <div className="stat-icon orders-icon">▤</div>
            <p>Total Orders</p>
            <strong>{loading ? "—" : orders.length}</strong>
            <span>Records in HAOrders</span>
          </article>
          <article className="stat-card">
            <div className="stat-icon platform-icon">⌁</div>
            <p>Platform Status</p>
            <strong className={platformConnected ? "metric-online" : "metric-offline"}>
              {loading ? "Checking" : platformConnected ? "Connected" : "Attention"}
            </strong>
            <span>Frontend API connectivity</span>
          </article>
        </section>

        <section className="dashboard-grid">
          <article className="content-panel recent-orders-panel">
            <div className="section-heading">
              <div>
                <h3>Recent Orders</h3>
                <p>Latest records returned by the Orders API</p>
              </div>
              <button
                className="text-button"
                type="button"
                onClick={() => changeTab("orders")}
              >
                View all
              </button>
            </div>
            {loading ? (
              <div className="loading-message">Loading orders...</div>
            ) : (
              renderOrdersTable(recentOrders)
            )}
          </article>

          <article className="content-panel services-panel">
            <div className="section-heading">
              <div>
                <h3>Microservices</h3>
                <p>Application service integration</p>
              </div>
            </div>
            <div className="service-list">
              {[
                ["Frontend", "Nginx · Port 80"],
                ["Backend API", "Spring Boot · Port 8080"],
                ["User Service", "Spring Boot · Port 8081"],
                ["Product Service", "Spring Boot · Port 8082"],
                ["Order Service", "Spring Boot · Port 8083"],
              ].map(([name, detail]) => (
                <div className="service-row" key={name}>
                  <span className="service-indicator" />
                  <div>
                    <strong>{name}</strong>
                    <small>{detail}</small>
                  </div>
                  <span className="service-label">
                    {loading ? "Checking" : platformConnected ? "Integrated" : "Unverified"}
                  </span>
                </div>
              ))}
            </div>
            <p className="service-note">
              Integrated indicates the dashboard API data requests succeeded; it is
              not an independent Kubernetes pod health check.
            </p>
          </article>
        </section>
      </>
    );
  }

  function renderSystemStatus() {
    return (
      <section className="content-panel">
        <div className="section-heading">
          <div>
            <h3>System Status</h3>
            <p>Application connectivity overview</p>
          </div>
          <button
            className="secondary-button"
            type="button"
            onClick={() => loadData()}
            disabled={loading}
          >
            Refresh status
          </button>
        </div>
        <div className="system-status-list">
          {[
            ["Frontend", "Nginx", "Serves the React dashboard"],
            ["Backend API", "Port 8080", "Routes requests to microservices"],
            ["User Service", "Port 8081", "Connected through the Backend API"],
            ["Product Service", "Port 8082", "Connected through the Backend API"],
            ["Order Service", "Port 8083", "Connected through the Backend API"],
            ["AWS Region", "ap-south-1", "Mumbai region"],
            ["Data Layer", "Amazon DynamoDB", "HAUsers · HAProducts · HAOrders"],
          ].map(([name, value, detail]) => (
            <div className="system-status-row" key={name}>
              <div>
                <strong>{name}</strong>
                <small>{detail}</small>
              </div>
              <span>{value}</span>
            </div>
          ))}
        </div>
        <p className="service-note">
          API connectivity is verified by successful data loading. Individual
          Kubernetes and DynamoDB health checks will be displayed only when a
          dedicated health endpoint is available.
        </p>
      </section>
    );
  }

  function renderPage() {
    if (activeTab === "dashboard") return renderDashboard();

    if (activeTab === "users") {
      return (
        <section className="content-panel">
          <div className="section-heading">
            <div>
              <h3>User Management</h3>
              <p>Create users and view records stored through the User Service.</p>
            </div>
          </div>
          {renderUserForm()}
          <div className="table-section-heading">
            <h3>All Users</h3>
            <span>{users.length} records</span>
          </div>
          {loading ? <div className="loading-message">Loading users...</div> : renderUsersTable()}
        </section>
      );
    }

    if (activeTab === "products") {
      return (
        <section className="content-panel">
          <div className="section-heading">
            <div>
              <h3>Product Management</h3>
              <p>Create products and view records stored through the Product Service.</p>
            </div>
          </div>
          {renderProductForm()}
          <div className="table-section-heading">
            <h3>All Products</h3>
            <span>{products.length} records</span>
          </div>
          {loading ? <div className="loading-message">Loading products...</div> : renderProductsTable()}
        </section>
      );
    }

    if (activeTab === "orders") {
      return (
        <section className="content-panel">
          <div className="section-heading">
            <div>
              <h3>Order Management</h3>
              <p>Create orders and view records stored through the Order Service.</p>
            </div>
          </div>
          {renderOrderForm()}
          <div className="table-section-heading">
            <h3>All Orders</h3>
            <span>{orders.length} records</span>
          </div>
          {loading ? <div className="loading-message">Loading orders...</div> : renderOrdersTable(orders)}
        </section>
      );
    }

    return renderSystemStatus();
  }

  const activeLabel =
    navigation.find((item) => item.id === activeTab)?.label || "Dashboard";

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">C</div>
          <div>
            <h1>CloudOps</h1>
            <span>MICROSERVICES PLATFORM</span>
          </div>
        </div>

        <div className="nav-label">WORKSPACE</div>
        <nav className="sidebar-nav">
          {navigation.map((item) => (
            <button
              type="button"
              key={item.id}
              className={`nav-item ${activeTab === item.id ? "active" : ""}`}
              onClick={() => changeTab(item.id)}
            >
              <span className="nav-icon">{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-footer-mark">AWS</div>
          <div>
            <strong>AWS Infrastructure</strong>
            <span>ap-south-1 · Mumbai</span>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <span className="topbar-overline">CLOUDOPS PLATFORM</span>
            <h2>{activeLabel}</h2>
          </div>
          <div className="topbar-actions">
            <div className="connection-indicator">
              <span className={`connection-dot ${platformConnected ? "online" : ""}`} />
              {loading ? "Connecting" : platformConnected ? "API Connected" : "API Attention"}
            </div>
            <button
              className="refresh-button"
              type="button"
              onClick={() => loadData()}
              disabled={loading}
            >
              ↻ <span>Refresh</span>
            </button>
          </div>
        </header>

        <div className="page-content">
          {message && (
            <div className="success-message" role="status">
              {message}
            </div>
          )}
          {error && (
            <div className="error-message" role="alert">
              <strong>Request error:</strong> {error}
            </div>
          )}
          {renderPage()}
          <footer className="footer">
            <span>CloudOps Microservices Platform</span>
            <span>
              {lastUpdated
                ? `Last updated: ${lastUpdated.toLocaleTimeString()}`
                : "Waiting for API data"}
            </span>
          </footer>
        </div>
      </main>
    </div>
  );
}

export default App;
