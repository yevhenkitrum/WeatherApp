import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react-native';
import { ErrorMessage } from '../components/ErrorMessage';
import { ThemeProvider } from '@/theme/ThemeContext';

function Wrapper({ children }: { children: React.ReactNode }) {
  return <ThemeProvider>{children}</ThemeProvider>;
}

describe('ErrorMessage', () => {
  it('renders the error message', () => {
    render(
      <Wrapper>
        <ErrorMessage message="Something went wrong" onRetry={() => {}} />
      </Wrapper>,
    );
    expect(screen.getByText('Something went wrong')).toBeTruthy();
  });

  it('calls onRetry when the retry button is pressed', () => {
    const onRetry = jest.fn();
    render(
      <Wrapper>
        <ErrorMessage message="Error" onRetry={onRetry} />
      </Wrapper>,
    );
    fireEvent.press(screen.getByTestId('error-retry-button'));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
