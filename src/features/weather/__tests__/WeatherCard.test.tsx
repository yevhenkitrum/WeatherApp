import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { WeatherCard } from '../components/WeatherCard';
import { ThemeProvider } from '@/theme/ThemeContext';

const mockData = {
  temperature: 15,
  feelsLike: 12,
  humidity: 65,
  windSpeed: 20,
  conditionCode: 0,
  conditionLabel: 'Clear sky',
  serviceId: 'open-meteo' as const,
  locationName: 'Berlin',
  fetchedAt: Date.now(),
};

function Wrapper({ children }: { children: React.ReactNode }) {
  return <ThemeProvider>{children}</ThemeProvider>;
}

describe('WeatherCard', () => {
  it('renders null when data is null and not loading', () => {
    const { toJSON } = render(
      <Wrapper>
        <WeatherCard data={null} isLoading={false} />
      </Wrapper>,
    );
    expect(toJSON()).toBeNull();
  });

  it('shows loading indicator when isLoading is true', () => {
    render(
      <Wrapper>
        <WeatherCard data={null} isLoading={true} />
      </Wrapper>,
    );
    expect(screen.getByTestId('weather-card-loading')).toBeTruthy();
  });

  it('renders all weather fields when data is provided', () => {
    render(
      <Wrapper>
        <WeatherCard data={mockData} isLoading={false} />
      </Wrapper>,
    );
    expect(screen.getByTestId('weather-card')).toBeTruthy();
    expect(screen.getByText('Berlin')).toBeTruthy();
    expect(screen.getByText('15°C')).toBeTruthy();
    expect(screen.getByText('Clear sky')).toBeTruthy();
    expect(screen.getByText('65%')).toBeTruthy();
    expect(screen.getByText('20 km/h')).toBeTruthy();
  });

  it('shows the weather icon', () => {
    render(
      <Wrapper>
        <WeatherCard data={mockData} isLoading={false} />
      </Wrapper>,
    );
    expect(screen.getByTestId('weather-icon')).toBeTruthy();
  });
});
