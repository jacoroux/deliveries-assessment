/** Valid progress states for delivery steps */
export type Progress = "pending" | "current" | "done";

/** Interface representing a single delivery step */
export interface IDelivery {
  /** Unique identifier for the delivery step */
  id: number;
  /** Sequential order number (determines progression logic) */
  step_number: number;
  /** Human-readable description of the delivery step */
  label: string;
  /** Current progress state of the delivery step */
  progress: Progress | string; // intentionally loose to test robustness
  /** ISO timestamp when step was marked as done (null if not completed) */
  time?: string | null;
}

export const sampleDeliveries: IDelivery[] = [
  { id: 1, step_number: 1, label: "Order placed", progress: "pending", time: null },
  { id: 2, step_number: 2, label: "Packed", progress: "pending", time: null },
  { id: 3, step_number: 3, label: "Out for delivery", progress: "pending", time: null },
  { id: 4, step_number: 4, label: "Delivered", progress: "pending", time: null } // Fixed: was "in-progress"
];
