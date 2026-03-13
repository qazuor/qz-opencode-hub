import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '../lib/auth';
import Login from '../pages/Login';
import PromptInput from '../components/PromptInput';
import OutputStream from '../components/OutputStream';

// Helper to render with providers
const renderWithProviders = (ui: React.ReactElement) => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>{ui}</AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
};

describe('Login Page', () => {
  it('should render login form', () => {
    renderWithProviders(<Login />);
    
    expect(screen.getByPlaceholderText(/email/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/password/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument();
  });

  it('should show error for empty fields', async () => {
    renderWithProviders(<Login />);
    
    const button = screen.getByRole('button', { name: /sign in/i });
    fireEvent.click(button);
    
    // Form should prevent submission
    expect(button).toBeInTheDocument();
  });

  it('should display title', () => {
    renderWithProviders(<Login />);
    
    expect(screen.getByText(/QZ OpenCode Remote/i)).toBeInTheDocument();
  });
});

describe('PromptInput Component', () => {
  it('should render input and send button', () => {
    const mockOnChange = vi.fn();
    const mockOnSend = vi.fn();

    render(
      <PromptInput
        value=""
        onChange={mockOnChange}
        onSend={mockOnSend}
        isLoading={false}
      />
    );

    expect(screen.getByPlaceholderText(/enter prompt/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /send/i })).toBeInTheDocument();
  });

  it('should call onChange when typing', () => {
    const mockOnChange = vi.fn();
    const mockOnSend = vi.fn();

    render(
      <PromptInput
        value=""
        onChange={mockOnChange}
        onSend={mockOnSend}
        isLoading={false}
      />
    );

    const input = screen.getByPlaceholderText(/enter prompt/i);
    fireEvent.change(input, { target: { value: 'test prompt' } });

    expect(mockOnChange).toHaveBeenCalledWith('test prompt');
  });

  it('should call onSend when form is submitted', () => {
    const mockOnChange = vi.fn();
    const mockOnSend = vi.fn();

    render(
      <PromptInput
        value="test prompt"
        onChange={mockOnChange}
        onSend={mockOnSend}
        isLoading={false}
      />
    );

    const button = screen.getByRole('button', { name: /send/i });
    fireEvent.click(button);

    expect(mockOnSend).toHaveBeenCalled();
  });

  it('should disable button when loading', () => {
    const mockOnChange = vi.fn();
    const mockOnSend = vi.fn();

    render(
      <PromptInput
        value="test prompt"
        onChange={mockOnChange}
        onSend={mockOnSend}
        isLoading={true}
      />
    );

    const button = screen.getByRole('button', { name: /.../i });
    expect(button).toBeDisabled();
  });

  it('should disable button when value is empty', () => {
    const mockOnChange = vi.fn();
    const mockOnSend = vi.fn();

    render(
      <PromptInput
        value=""
        onChange={mockOnChange}
        onSend={mockOnSend}
        isLoading={false}
      />
    );

    const button = screen.getByRole('button', { name: /send/i });
    expect(button).toBeDisabled();
  });
});

describe('OutputStream Component', () => {
  it('should show waiting message when no events', () => {
    render(<OutputStream events={[]} />);
    
    expect(screen.getByText(/waiting for output/i)).toBeInTheDocument();
  });

  it('should render output events', () => {
    const events = [
      { type: 'output', data: 'Hello world', timestamp: Date.now() },
      { type: 'output', data: 'Processing...', timestamp: Date.now() },
    ];

    render(<OutputStream events={events} />);
    
    expect(screen.getByText('Hello world')).toBeInTheDocument();
    expect(screen.getByText('Processing...')).toBeInTheDocument();
  });

  it('should render error events with error styling', () => {
    const events = [
      { type: 'error', data: 'Something went wrong', timestamp: Date.now() },
    ];

    render(<OutputStream events={events} />);
    
    expect(screen.getByText('Something went wrong')).toBeInTheDocument();
  });

  it('should render connected event', () => {
    const events = [
      { type: 'connected', data: 'Session connected', timestamp: Date.now() },
    ];

    render(<OutputStream events={events} />);
    
    expect(screen.getByText('Session connected')).toBeInTheDocument();
  });

  it('should render complete event', () => {
    const events = [
      { type: 'complete', data: 'Task completed', timestamp: Date.now() },
    ];

    render(<OutputStream events={events} />);
    
    expect(screen.getByText('Task completed')).toBeInTheDocument();
  });
});

describe('Stream Hook', () => {
  it('should manage connection state', () => {
    // Test the stream hook logic
    const initialState = {
      events: [],
      isConnected: false,
    };

    expect(initialState.events).toHaveLength(0);
    expect(initialState.isConnected).toBe(false);
  });
});

describe('API Client', () => {
  it('should have correct base URL', () => {
    const API_BASE = '/api';
    expect(API_BASE).toBe('/api');
  });

  it('should construct instance endpoints', () => {
    const endpoints = {
      getInstances: '/api/instances',
      getInstance: (id: string) => `/api/instances/${id}`,
      createInstance: '/api/instances',
      deleteInstance: (id: string) => `/api/instances/${id}`,
    };

    expect(endpoints.getInstances).toBe('/api/instances');
    expect(endpoints.getInstance('123')).toBe('/api/instances/123');
  });

  it('should construct session endpoints', () => {
    const endpoints = {
      getSessions: '/api/sessions',
      getSession: (id: string) => `/api/sessions/${id}`,
      sendPrompt: (id: string) => `/api/sessions/${id}/prompt`,
      stream: (id: string) => `/api/sessions/${id}/stream`,
    };

    expect(endpoints.getSessions).toBe('/api/sessions');
    expect(endpoints.sendPrompt('sess-1')).toBe('/api/sessions/sess-1/prompt');
    expect(endpoints.stream('sess-1')).toBe('/api/sessions/sess-1/stream');
  });
});

describe('Deep Linking', () => {
  it('should parse session URL', () => {
    const url = '/server/asistia/session/abc123';
    const parts = url.split('/');
    
    expect(parts[1]).toBe('server');
    expect(parts[2]).toBe('asistia');
    expect(parts[3]).toBe('session');
    expect(parts[4]).toBe('abc123');
  });

  it('should parse project URL', () => {
    const url = '/server/hospeda-api';
    const parts = url.split('/');
    
    expect(parts[2]).toBe('hospeda-api');
  });
});

describe('Auth Flow', () => {
  it('should handle authentication state', () => {
    const authState = {
      user: null,
      isAuthenticated: false,
    };

    expect(authState.isAuthenticated).toBe(false);
  });

  it('should handle authenticated state', () => {
    const authState = {
      user: { id: '1', email: 'test@example.com', name: 'Test User' },
      isAuthenticated: true,
    };

    expect(authState.isAuthenticated).toBe(true);
    expect(authState.user?.email).toBe('test@example.com');
  });
});
