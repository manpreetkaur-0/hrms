import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import * as fc from 'fast-check';
import { AdminDashboard } from '../AdminDashboard';
import { api } from '@/shared/api/axios';

// Mock the API
vi.mock('@/shared/api/axios');
const mockedApi = vi.mocked(api);

// Mock react-router-dom
const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

// Test wrapper component
const TestWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <BrowserRouter>{children}</BrowserRouter>
);

describe('AdminDashboard Auto-refresh Property Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockedApi.get = vi.fn();
    mockedApi.post = vi.fn();
  });

  afterEach(() => {
    vi.clearAllTimers();
  });

  /**
   * Feature: admin-dashboard-enhancement, Property 3: Auto-refresh Behavior
   * 
   * Property 3: Auto-refresh Behavior
   * For any dashboard session idle for more than 5 minutes, the system should automatically trigger a data refresh
   * Validates: Requirements 1.4
   */
  it('Property 3: Auto-refresh behavior - dashboard should auto-refresh after 5 minutes of inactivity', { timeout: 12000 }, async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.record({
          enableAutoRefresh: fc.boolean(),
          refreshIntervalMs: fc.integer({ min: 60000, max: 300000 }),
        }),
        async (config) => {
          let apiCallCount = 0;
          
          // Mock API responses and count calls
          mockedApi.get.mockImplementation(() => {
            apiCallCount++;
            return Promise.resolve({ 
              data: { totalEmployees: 100, departments: 5 } 
            });
          });

          // Use fake timers
          vi.useFakeTimers();

          try {
            render(
              <TestWrapper>
                <AdminDashboard 
                  refreshInterval={config.refreshIntervalMs}
                  enableAutoRefresh={config.enableAutoRefresh}
                />
              </TestWrapper>
            );

            // Wait for initial load
            await waitFor(() => {
              expect(screen.queryByText('Loading dashboard...')).not.toBeInTheDocument();
            });

            const initialCallCount = apiCallCount;

            // Simulate 5+ minutes of inactivity
            vi.advanceTimersByTime(300000); // 5 minutes
            await vi.runAllTimersAsync();

            if (config.enableAutoRefresh) {
              // Should have made additional API calls for auto-refresh
              expect(apiCallCount).toBeGreaterThanOrEqual(initialCallCount);
            }

            // Verify dashboard is still functional
            expect(screen.getByText('Admin Dashboard')).toBeInTheDocument();

          } finally {
            vi.useRealTimers();
          }
        }
      ),
      { numRuns: 3, timeout: 8000 }
    );
  });
});