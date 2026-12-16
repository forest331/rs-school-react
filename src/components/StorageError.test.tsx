import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { StorageError } from './StorageError';

describe('StorageError', () => {
  it('renders nothing when storageError is null', () => {
    const { container } = render(<StorageError storageError={null} />);

    expect(container).toBeEmptyDOMElement();
  });

  it('renders an alert with the error message', () => {
    render(<StorageError storageError={new Error('Quota exceeded')} />);

    expect(screen.getByRole('alert')).toHaveTextContent('Quota exceeded');
  });
});
