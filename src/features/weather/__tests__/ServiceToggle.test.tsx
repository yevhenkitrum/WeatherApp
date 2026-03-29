import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react-native';
import { ServiceToggle } from '../components/ServiceToggle';
import { ThemeProvider } from '@/theme/ThemeContext';
import { useWeatherStore } from '@/store/weatherStore';

function Wrapper({ children }: { children: React.ReactNode }) {
  return <ThemeProvider>{children}</ThemeProvider>;
}

beforeEach(() => {
  useWeatherStore.getState().reset();
});

describe('ServiceToggle', () => {
  it('renders both service options', () => {
    render(
      <Wrapper>
        <ServiceToggle />
      </Wrapper>,
    );
    expect(screen.getByTestId('toggle-open-meteo')).toBeTruthy();
    expect(screen.getByTestId('toggle-openweathermap')).toBeTruthy();
  });

  it('pressing the inactive service calls setActiveService', () => {
    render(
      <Wrapper>
        <ServiceToggle />
      </Wrapper>,
    );
    // Default is open-meteo; press openweathermap
    fireEvent.press(screen.getByTestId('toggle-openweathermap'));
    expect(useWeatherStore.getState().activeServiceId).toBe('openweathermap');
  });

  it('pressing the active service does not change state', () => {
    render(
      <Wrapper>
        <ServiceToggle />
      </Wrapper>,
    );
    fireEvent.press(screen.getByTestId('toggle-open-meteo'));
    expect(useWeatherStore.getState().activeServiceId).toBe('open-meteo');
  });
});
