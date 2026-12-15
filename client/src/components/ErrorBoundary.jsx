import { RefreshCw, TriangleAlert } from "lucide-react";
import { Component } from "react";

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { broken: false };
  }

  static getDerivedStateFromError() {
    return { broken: true };
  }

  render() {
    if (!this.state.broken) return this.props.children;
    return (
      <div className="card mx-auto my-10 flex max-w-md flex-col items-center gap-3 py-10 text-center" role="alert">
        <TriangleAlert size={32} className="text-gold-600" />
        <p className="font-semibold text-brand-800">Something went wrong on this page</p>
        <p className="text-sm text-brand-500">Your records are safe. Try again, or open another page from the menu.</p>
        <button type="button" onClick={() => this.setState({ broken: false })} className="btn-primary"><RefreshCw size={16} /> Try again</button>
      </div>
    );
  }
}
