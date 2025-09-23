import React from "react";

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    // Log the error for debugging
    console.error("ErrorBoundary caught an error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            padding: "1rem",
            textAlign: "center",
            background: "#1e1e1e",
            color: "#fff",
            minHeight: "50px",
          }}
        >
          <p>⚠️ Something went wrong.</p>
          <p style={{ fontSize: "0.8rem", opacity: 0.7 }}>
            {this.state.error?.message || "Unexpected error"}
          </p>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
