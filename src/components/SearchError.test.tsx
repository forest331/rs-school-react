import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SearchError } from './SearchError';

describe('SearchError', () => {
  it('renders nothing when message is null', () => {
    const { container } = render(<SearchError message={null} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('renders an alert with the message', () => {
    render(<SearchError message="City not found" />);
    expect(screen.getByRole('alert')).toHaveTextContent('City not found');
  });
});
