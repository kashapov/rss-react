import { useState } from 'react';

export function ThrowErrorButton() {
  const [shouldThrow, setShouldThrow] = useState(false);

  if (shouldThrow) {
    throw new Error('Test error: Error Boundary demo');
  }

  return (
    <details className="throw-error">
      <summary className="throw-error__summary">Developer demo</summary>
      <button
        type="button"
        className="throw-error__button"
        onClick={() => {
          setShouldThrow(true);
        }}
      >
        Throw test error
      </button>
    </details>
  );
}
