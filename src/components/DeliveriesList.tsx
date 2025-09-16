import { useState, useCallback } from "react";
import { IDelivery, Progress } from "../data/sampleDeliveries";

interface IProps {
  initialDeliveries: IDelivery[];
}

type FilterType = "all" | "pending" | "current" | "done";

export default function DeliveriesList(props: IProps) {
  const { initialDeliveries } = props;
  
  // Normalize initial data to handle invalid progress values
  const normalizeProgress = (progress: string): Progress => {
    if (progress === "pending" || progress === "current" || progress === "done") {
      return progress;
    }
    return "pending"; // Default fallback for invalid values
  };

  const normalizedInitialDeliveries = initialDeliveries.map(delivery => ({
    ...delivery,
    progress: normalizeProgress(delivery.progress as string)
  }));

  const [deliveries, setDeliveries] = useState<IDelivery[]>(normalizedInitialDeliveries);
  const [filter, setFilter] = useState<FilterType>("all");

  // Handle progress change with sequential constraints
  const handleProgressChange = useCallback((id: number, newProgress: Progress) => {
    setDeliveries(prevDeliveries => {
      const sortedDeliveries = [...prevDeliveries].sort((a, b) => a.step_number - b.step_number);
      const targetIndex = sortedDeliveries.findIndex(d => d.id === id);
      
      if (targetIndex === -1) return prevDeliveries;

      // Check if we can make this change (sequential constraint)
      if (newProgress === "current" || newProgress === "done") {
        // Check if previous steps are done
        for (let i = 0; i < targetIndex; i++) {
          if (sortedDeliveries[i].progress !== "done") {
            return prevDeliveries; // Cannot proceed if previous step isn't done
          }
        }
      }

      // Update the deliveries
      const updatedDeliveries = sortedDeliveries.map((delivery, index) => {
        if (delivery.id === id) {
          const updatedDelivery = { ...delivery, progress: newProgress };
          
          // Set time when marking as done
          if (newProgress === "done") {
            updatedDelivery.time = new Date().toISOString();
          } else if (newProgress === "current" || newProgress === "pending") {
            // Clear time when not done
            updatedDelivery.time = null;
          }
          
          return updatedDelivery;
        }
        
        // Reset later steps if current step is being changed back
        if (index > targetIndex && (newProgress === "pending" || newProgress === "current")) {
          return {
            ...delivery,
            progress: "pending" as Progress,
            time: null
          };
        }
        
        return delivery;
      });

      return updatedDeliveries;
    });
  }, []);

  // Filter deliveries based on current filter
  const filteredDeliveries = deliveries.filter(delivery => {
    if (filter === "all") return true;
    return delivery.progress === filter;
  });

  // Check if all steps are done
  const allStepsDone = deliveries.every(delivery => delivery.progress === "done");

  // Handle start over
  const handleStartOver = useCallback(() => {
    setDeliveries(normalizedInitialDeliveries);
  }, [normalizedInitialDeliveries]);

  return (
    <div className="w-full">
      {allStepsDone && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-green-800">🎉 Finished!</h3>
              <p className="text-green-700">All delivery steps have been completed successfully.</p>
            </div>
            <button
              onClick={handleStartOver}
              className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
            >
              Start Over
            </button>
          </div>
        </div>
      )}

      <div className="flex items-center gap-4 mb-4">
        <label htmlFor="filter" className="text-sm font-medium">
          Filter
        </label>
        <select
          id="filter"
          className="px-2 py-1 border rounded-md bg-white text-sm"
          value={filter}
          onChange={(e) => setFilter(e.target.value as FilterType)}
          aria-label="Filter deliveries"
        >
          <option value="all">All</option>
          <option value="pending">Pending</option>
          <option value="current">Current</option>
          <option value="done">Done</option>
        </select>
      </div>

      <ol aria-label="Deliveries list" className="space-y-3">
        {filteredDeliveries.map(item => {
          const sortedDeliveries = deliveries.sort((a, b) => a.step_number - b.step_number);
          const currentIndex = sortedDeliveries.findIndex(d => d.id === item.id);
          const isPreviousStepDone = currentIndex === 0 || sortedDeliveries[currentIndex - 1].progress === "done";
          
          return (
            <li key={item.id} className="flex items-center p-4 bg-white rounded-lg shadow-sm">
              <div className="flex-1">
                <div className="font-medium text-slate-900">{item.label}</div>
                <div className="text-sm text-slate-500">Step: {item.step_number}</div>
              </div>

              <div className="flex items-center gap-4 ml-4">
                <div className="text-center w-36">
                  <span
                    className={`inline-block w-4 h-4 rounded-full ${
                      item.progress === "done"
                        ? "bg-blue-500"
                        : item.progress === "current"
                        ? "bg-green-500"
                        : "bg-yellow-300"
                    }`}
                  />
                  {item.time && (
                    <div className="text-xs text-slate-700 mt-2">
                      {new Date(item.time).toLocaleString()}
                    </div>
                  )}
                </div>

                <div className="flex flex-col items-start gap-2 ml-2">
                  <div className="flex items-center gap-4">
                    <label className="text-xs">
                      <input 
                        type="radio" 
                        name={`progress-${item.id}`} 
                        className="mr-1"
                        checked={item.progress === "pending"}
                        onChange={() => handleProgressChange(item.id, "pending")}
                      />
                      Pending
                    </label>
                    <label className="text-xs">
                      <input 
                        type="radio" 
                        name={`progress-${item.id}`} 
                        className="mr-1"
                        checked={item.progress === "current"}
                        disabled={!isPreviousStepDone}
                        onChange={() => handleProgressChange(item.id, "current")}
                        title={!isPreviousStepDone ? "Complete previous step first" : ""}
                      />
                      Current
                    </label>
                    <label className="text-xs">
                      <input 
                        type="radio" 
                        name={`progress-${item.id}`} 
                        className="mr-1"
                        checked={item.progress === "done"}
                        disabled={!isPreviousStepDone}
                        onChange={() => handleProgressChange(item.id, "done")}
                        title={!isPreviousStepDone ? "Complete previous step first" : ""}
                      />
                      Done
                    </label>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
