import React from "react";

export default class PageErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: "" };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || "Unexpected page error" };
  }
  componentDidCatch(error, info) {
    console.error("SmartAttend page render error:", error, info?.componentStack);
  }
  reset = () => this.setState({ hasError: false, message: "" });
  render() {
    if (this.state.hasError) {
      return (
        <main className="module-page" role="alert">
          <section className="module-card" style={{ maxWidth: 760, margin: "40px auto", padding: 28 }}>
            <h1>Something went wrong on this page</h1>
            <p>The rest of SmartAttend is still available. Try returning to the dashboard or reload this page.</p>
            <details style={{ margin: "12px 0" }}><summary>Technical details</summary><pre style={{ whiteSpace: "pre-wrap" }}>{this.state.message}</pre></details>
            <button className="primary-button" onClick={this.reset}>Try again</button>
            <button className="secondary-button" style={{ marginLeft: 8 }} onClick={() => window.location.assign("/dashboard")}>Dashboard</button>
          </section>
        </main>
      );
    }
    return this.props.children;
  }
}
