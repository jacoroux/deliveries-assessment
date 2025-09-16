// 1. Imports
import DeliveriesList from "./components/DeliveriesList";
import ErrorBoundary from "./components/ErrorBoundary";
import { sampleDeliveries } from "./data/sampleDeliveries";

// 2. Component
function App() {
  /* --------------------------------*/
  /* RENDER METHODS */
  /* --------------------------------*/
  
  function render() {
    return (
      <ErrorBoundary>
        <div className="max-w-4xl mx-auto p-6">
          <h1 className="text-2xl font-bold mb-2">Deliveries assessment</h1>
          <p className="text-sm text-slate-600 mb-4">
            Change the status of deliveries and see how the list updates.
          </p>
          <DeliveriesList initialDeliveries={sampleDeliveries} />
        </div>
      </ErrorBoundary>
    );
  }

  return render();
}

// 3. Exports
export default App;
