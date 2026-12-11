import { describe, expect, it, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { SimulationProvider } from '../context/SimulationContext';
import { AppRoutes } from '../App';

function renderAtRoute(initialRoute = '/') {
  return render(
    <SimulationProvider>
      <MemoryRouter initialEntries={[initialRoute]}>
        <AppRoutes />
      </MemoryRouter>
    </SimulationProvider>
  );
}

describe('Banker Algorithm Web Application UI', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('renders Dashboard with primary CTA and LocalStorage stats', () => {
    renderAtRoute('/');
    expect(screen.getByText("BANKER'S ALGORITHM")).toBeInTheDocument();
    expect(screen.getByText('CREATE MY OWN SIMULATION')).toBeInTheDocument();
    expect(screen.getByText('Total Simulations')).toBeInTheDocument();
  });

  it('navigates from Simulator Entry to Custom Configurator and validates Allocation <= Max', () => {
    renderAtRoute('/simulator');
    expect(screen.getByText('Create My Own Simulation')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Start Custom Simulation'));

    expect(screen.getByText('Custom Simulation Configuration')).toBeInTheDocument();

    // Enter Allocation = 5 when Max = 0 -> should trigger validation error and disable Run Simulation
    const allocInput = screen.getByLabelText(
      'Step 3: Allocation Matrix P0 Resource A'
    );
    fireEvent.change(allocInput, { target: { value: '5' } });

    expect(
      screen.getAllByText(/cannot exceed its maximum demand/i).length
    ).toBeGreaterThan(0);

    const runBtn = screen.getByRole('button', { name: /Run Simulation/i });
    expect(runBtn).toBeDisabled();
  });

  it('loads Classic Safe preset, runs simulation, and supports Next/Previous step rollback', () => {
    renderAtRoute('/simulator');
    const loadButtons = screen.getAllByRole('button', { name: /Load Example/i });
    fireEvent.click(loadButtons[0]); // Classic Safe State

    expect(screen.getByText('Custom Simulation Configuration')).toBeInTheDocument();
    const runBtn = screen.getByRole('button', { name: /Run Simulation/i });
    expect(runBtn).not.toBeDisabled();
    fireEvent.click(runBtn);

    expect(screen.getByText('Safety Algorithm Execution')).toBeInTheDocument();
    expect(screen.getByText('Initialize Safety Algorithm')).toBeInTheDocument();

    const nextBtn = screen.getByRole('button', { name: /Next Step/i });
    fireEvent.click(nextBtn); // Step 1: P0 ineligible
    expect(screen.getByText('P0 Cannot Execute (Need > Work)')).toBeInTheDocument();

    fireEvent.click(nextBtn); // Step 2: P1 executes
    expect(screen.getByText('P1 Can Execute & Releases Resources')).toBeInTheDocument();

    // Previous Step restores Step 1 exactly
    const prevBtn = screen.getByRole('button', { name: /Previous Step/i });
    fireEvent.click(prevBtn);
    expect(screen.getByText('P0 Cannot Execute (Need > Work)')).toBeInTheDocument();
  });

  it('renders Practice & Quiz module without showing answers before submission', () => {
    renderAtRoute('/quiz');
    expect(screen.getByText(/Practice & Quiz Module/i)).toBeInTheDocument();
    expect(screen.queryByText(/Correct!/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Incorrect — Correct Answer/i)).not.toBeInTheDocument();
  });

  it('evaluates Resource Request preset and demonstrates rollback on unsafe request', () => {
    renderAtRoute('/request');
    fireEvent.click(screen.getByRole('button', { name: /Load Classic Example/i }));

    // Select P0 and request [0, 0, 2] -> unsafe and rolled back
    const select = screen.getByLabelText(/Requesting Process/i);
    fireEvent.change(select, { target: { value: '0' } });

    fireEvent.change(screen.getByLabelText(/Request amount for Resource A/i), {
      target: { value: '0' },
    });
    fireEvent.change(screen.getByLabelText(/Request amount for Resource B/i), {
      target: { value: '0' },
    });
    fireEvent.change(screen.getByLabelText(/Request amount for Resource C/i), {
      target: { value: '2' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Evaluate Request/i }));
    expect(
      screen.getByText(/REQUEST NOT GRANTED – Temporary Allocation Produces Unsafe State/i)
    ).toBeInTheDocument();
  });
});
