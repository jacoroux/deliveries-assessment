# Deliveries — React + TypeScript Assessment

A React TypeScript application for managing delivery progress with sequential step constraints.

## Features

- **Sequential Progress Management**: Only allows marking steps as current/done when previous steps are completed
- **Time Tracking**: Automatically timestamps completed steps
- **Filtering**: View all, pending, current, or completed deliveries
- **Reset Logic**: Changing earlier steps automatically resets later ones
- **Finished State**: Shows completion banner with start-over option when all steps are done
- **Accessibility**: Tooltips and proper ARIA labels for better UX

## Tech Stack

- React 19.1.1 with TypeScript
- Tailwind CSS for styling
- Create React App for development setup
- Yarn for package management

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- Yarn package manager

### Installation and Running

```bash
# Install dependencies
yarn install

# Start development server
yarn start
```

The application will open at `http://localhost:3000`.

### Available Scripts

```bash
yarn start    # Run development server
yarn build    # Build for production
yarn test     # Run tests
```

## Design Decisions

### State Management

- Used React's built-in `useState` for component state
- Maintained original data structure while adding business logic
- Handled invalid progress values through normalization

### Sequential Logic

- Steps can only progress when previous step is "done"
- Disabled radio buttons with tooltips for better UX
- Automatic cascade reset when earlier steps are modified

### Performance Considerations

- Used `useCallback` for handlers to prevent unnecessary re-renders
- Implemented `useMemo` for filtered and sorted data operations
- Efficient state management with individual state variables
- Optimized rendering with minimal re-computation

### Code Quality & Reliability

- **Error Boundary**: Graceful error handling with fallback UI
- **Input Validation**: Robust handling of invalid data and edge cases
- **TypeScript**: Full type safety with comprehensive interfaces
- **JSDoc**: Complete documentation for all public APIs
- **Constants**: Centralized configuration for maintainability

### Architecture Decisions

- **Component Structure**: Follows Bob Group coding standards
- **State Management**: Local state for simplicity, easily scalable to Redux
- **Render Organization**: Separated render methods for better maintainability
- **Accessibility**: ARIA labels, keyboard navigation, and screen reader support

## AI Usage

This implementation was developed with assistance from GitHub Copilot for:

- Code completion and TypeScript type suggestions
- Tailwind CSS class recommendations
- Component structure organization
- Code formatting and best practices

All core logic, business rules, and architecture decisions were human-designed.
