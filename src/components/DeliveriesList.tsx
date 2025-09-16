// 1. Imports
import { useState, useCallback, useMemo } from "react";
import { IDelivery, Progress } from "../data/sampleDeliveries";

// 2. Additional variables
type FilterType = "all" | "pending" | "current" | "done";

/** Configuration constants for the deliveries component */
const deliveriesConfig = {
  /** Maximum number of delivery steps allowed */
  maxSteps: 10,
  /** Default progress state for invalid values */
  defaultProgress: "pending" as Progress,
  /** Status indicator colors mapping */
  statusColors: {
    pending: "bg-yellow-300",
    current: "bg-green-500", 
    done: "bg-blue-500"
  },
  /** Filter options for the dropdown */
  filterOptions: [
    { value: "all", label: "All" },
    { value: "pending", label: "Pending" },
    { value: "current", label: "Current" },
    { value: "done", label: "Done" }
  ]
} as const;

// 3. Props interface
interface IProps {
  /** Array of initial delivery items to display and manage */
  initialDeliveries: IDelivery[];
}

// 4. Component
/**
 * DeliveriesList Component
 * 
 * Manages and displays a list of delivery steps with sequential progression logic.
 * Only allows users to mark steps as current/done when previous steps are completed.
 * Automatically handles time tracking and reset functionality.
 * 
 * @param props - Component props
 * @returns JSX element representing the deliveries list interface
 */
function DeliveriesList(props: IProps) {
  // Destructure all non-function properties
  const { initialDeliveries } = props;
  
  // Normalize initial data to handle invalid progress values
  function normalizeProgress(progress: string): Progress {
    if (progress === "pending" || progress === "current" || progress === "done") {
      return progress;
    }
    return deliveriesConfig.defaultProgress;
  }

  // Validate initial deliveries
  function validateDeliveries(deliveries: IDelivery[]): IDelivery[] {
    if (!Array.isArray(deliveries)) {
      return [];
    }
    
    if (deliveries.length > deliveriesConfig.maxSteps) {
      return deliveries.slice(0, deliveriesConfig.maxSteps);
    }
    
    return deliveries;
  }

  const normalizedInitialDeliveries = validateDeliveries(initialDeliveries).map(delivery => ({
    ...delivery,
    progress: normalizeProgress(delivery.progress as string)
  }));

  const [deliveries, setDeliveries] = useState<IDelivery[]>(normalizedInitialDeliveries);
  const [filter, setFilter] = useState<FilterType>("all");
  const [isUpdating, setIsUpdating] = useState<boolean>(false);

  // Check if all steps are done
  const isAllStepsDone = deliveries.every(delivery => delivery.progress === "done");

  // Handle progress change with sequential constraints
  const handleProgressChange = useCallback((id: number, newProgress: Progress) => {
    setIsUpdating(true);
    
    // Small delay to show loading state
    setTimeout(() => {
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
      
      setIsUpdating(false);
    }, 100);
  }, []);

  function handleFilterChange(newFilter: FilterType) {
    setFilter(newFilter);
  }

  function handleStartOver() {
    setDeliveries(normalizedInitialDeliveries);
  }

  // Filter deliveries based on current filter (memoized for performance)
  const filteredDeliveries = useMemo(() => {
    return deliveries.filter(delivery => {
      if (filter === "all") return true;
      return delivery.progress === filter;
    });
  }, [deliveries, filter]);

  // Sorted deliveries for validation logic (memoized for performance)
  const sortedDeliveries = useMemo(() => {
    return [...deliveries].sort((a, b) => a.step_number - b.step_number);
  }, [deliveries]);

  /* --------------------------------*/
  /* RENDER METHODS */
  /* --------------------------------*/
  
  function renderFinishedBanner() {
    if (!isAllStepsDone) return null;

    return (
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
            Start over
          </button>
        </div>
      </div>
    );
  }

  function renderFilterDropdown() {
    return (
      <div className="flex items-center gap-4 mb-4">
        <label htmlFor="filter" className="text-sm font-medium">
          Filter
        </label>
        <select
          id="filter"
          className="px-2 py-1 border rounded-md bg-white text-sm"
          value={filter}
          onChange={(e) => handleFilterChange(e.target.value as FilterType)}
          aria-label="Filter deliveries"
        >
          {deliveriesConfig.filterOptions.map(option => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
    );
  }

  function renderDeliveryItem(item: IDelivery) {
    const currentIndex = sortedDeliveries.findIndex(d => d.id === item.id);
    const isPreviousStepDone = currentIndex === 0 || sortedDeliveries[currentIndex - 1].progress === "done";
    
    return (
      <li key={item.id} className="flex items-center p-4 bg-white rounded-lg shadow-sm">
        <div className="flex-1">
          <div className="font-medium text-slate-900">{item.label}</div>
          <div className="text-sm text-slate-500">Step: {item.step_number}</div>
        </div>

        <div className="flex items-center gap-4 ml-4">
          <div className="text-center w-36 flex flex-col items-center">
            <span
              className={`inline-block w-4 h-4 rounded-full ${
                deliveriesConfig.statusColors[item.progress as keyof typeof deliveriesConfig.statusColors] || 
                deliveriesConfig.statusColors.pending
              }`}
            />
            {item.time && (
              <div className="text-xs text-slate-700 mt-2">
                {new Date(item.time).toLocaleString()}
              </div>
            )}
          </div>

          <div className="flex items-center gap-4 ml-2">
            <label className="flex items-center text-xs cursor-pointer">
              <input 
                type="radio" 
                name={`progress-${item.id}`} 
                className="mr-2"
                checked={item.progress === "pending"}
                onChange={() => handleProgressChange(item.id, "pending")}
              />
              <span>Pending</span>
            </label>
            <label className="flex items-center text-xs cursor-pointer">
              <input 
                type="radio" 
                name={`progress-${item.id}`} 
                className="mr-2"
                checked={item.progress === "current"}
                disabled={!isPreviousStepDone}
                onChange={() => handleProgressChange(item.id, "current")}
                title={!isPreviousStepDone ? "Complete previous step first" : ""}
              />
              <span className={!isPreviousStepDone ? "text-gray-400" : ""}>Current</span>
            </label>
            <label className="flex items-center text-xs cursor-pointer">
              <input 
                type="radio" 
                name={`progress-${item.id}`} 
                className="mr-2"
                checked={item.progress === "done"}
                disabled={!isPreviousStepDone}
                onChange={() => handleProgressChange(item.id, "done")}
                title={!isPreviousStepDone ? "Complete previous step first" : ""}
              />
              <span className={!isPreviousStepDone ? "text-gray-400" : ""}>Done</span>
            </label>
          </div>
        </div>
      </li>
    );
  }

  function renderDeliveriesList() {
    return (
      <ol aria-label="Deliveries list" className={`space-y-3 ${isUpdating ? 'opacity-70 pointer-events-none' : ''}`}>
        {filteredDeliveries.map(renderDeliveryItem)}
      </ol>
    );
  }

  function render() {
    return (
      <div className="w-full">
        {renderFinishedBanner()}
        {renderFilterDropdown()}
        {renderDeliveriesList()}
      </div>
    );
  }

  return render();
}

// 5. Exports
export default DeliveriesList;
