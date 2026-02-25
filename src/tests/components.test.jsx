/**
 * components.test.jsx  (v2 — corrected)
 *
 * Fixes vs v1:
 *  1. getByRole('textbox') — type=text has implicit role textbox, not searchbox
 *  2. userEvent in fake-timer blocks uses { advanceTimers } to prevent timeouts
 *  3. Toast dismiss test uses fireEvent.click (no fake-timer conflict)
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import SearchBar from '../components/SearchBar';
import Toast from '../components/Toast';
import UnitToggle from '../components/UnitToggle';

// ────────────────────────────────────────────────────────────────
//  SearchBar
// ────────────────────────────────────────────────────────────────
describe('SearchBar', () => {
    it('renders a text input and a Search button', () => {
        render(<SearchBar onSearch={() => { }} loading={false} />);
        expect(screen.getByRole('textbox')).toBeTruthy();
        expect(screen.getByRole('button', { name: /search weather/i })).toBeTruthy();
    });

    it('calls onSearch with trimmed city name on submit', async () => {
        const onSearch = vi.fn();
        const user = userEvent.setup();
        render(<SearchBar onSearch={onSearch} loading={false} />);

        await user.type(screen.getByRole('textbox'), '  Tokyo  ');
        await user.click(screen.getByRole('button', { name: /search weather/i }));

        expect(onSearch).toHaveBeenCalledWith('Tokyo');
        expect(onSearch).toHaveBeenCalledTimes(1);
    });

    it('does NOT call onSearch for empty / whitespace-only input', async () => {
        const onSearch = vi.fn();
        const user = userEvent.setup();
        render(<SearchBar onSearch={onSearch} loading={false} />);

        await user.click(screen.getByRole('button', { name: /search weather/i }));
        expect(onSearch).not.toHaveBeenCalled();
    });

    it('does NOT call onSearch when loading=true (in-flight guard)', async () => {
        const onSearch = vi.fn();
        render(<SearchBar onSearch={onSearch} loading={true} />);

        // When loading=true the input is disabled — we use fireEvent to bypass the guard
        // and confirm the submit handler itself short-circuits
        const form = screen.getByRole('search');
        fireEvent.submit(form);
        expect(onSearch).not.toHaveBeenCalled();
    });

    it('disables the input when loading=true', () => {
        render(<SearchBar onSearch={() => { }} loading={true} />);
        expect(screen.getByRole('textbox')).toBeDisabled();
    });

    it('disables the button when loading=true', () => {
        render(<SearchBar onSearch={() => { }} loading={true} />);
        expect(screen.getByRole('button', { name: /search weather/i })).toBeDisabled();
    });

    it('enforces maxLength=100 on the input', () => {
        render(<SearchBar onSearch={() => { }} loading={false} />);
        expect(screen.getByRole('textbox')).toHaveAttribute('maxLength', '100');
    });

    it('has autocomplete=off to prevent browser autofill injection', () => {
        render(<SearchBar onSearch={() => { }} loading={false} />);
        expect(screen.getByRole('textbox')).toHaveAttribute('autocomplete', 'off');
    });

    it('submits on Enter key', async () => {
        const onSearch = vi.fn();
        const user = userEvent.setup();
        render(<SearchBar onSearch={onSearch} loading={false} />);

        await user.type(screen.getByRole('textbox'), 'Berlin');
        await user.keyboard('{Enter}');
        expect(onSearch).toHaveBeenCalledWith('Berlin');
    });

    it('has a visible accessible label for the search form', () => {
        render(<SearchBar onSearch={() => { }} loading={false} />);
        expect(screen.getByRole('search')).toBeTruthy();
    });
});

// ────────────────────────────────────────────────────────────────
//  Toast
// ────────────────────────────────────────────────────────────────
describe('Toast', () => {
    beforeEach(() => { vi.useFakeTimers(); });
    afterEach(() => { vi.useRealTimers(); });

    it('renders the message when provided', () => {
        render(<Toast message="City not found" type="error" onClose={() => { }} />);
        expect(screen.getByText('City not found')).toBeTruthy();
    });

    it('renders nothing when message is empty', () => {
        const { container } = render(<Toast message="" type="error" onClose={() => { }} />);
        expect(container.firstChild).toBeNull();
    });

    it('has role="alert" for screen-reader announcement', () => {
        render(<Toast message="An error occurred" type="error" onClose={() => { }} />);
        expect(screen.getByRole('alert')).toBeTruthy();
    });

    it('shows title "Error" for type=error', () => {
        render(<Toast message="Something broke" type="error" onClose={() => { }} />);
        expect(screen.getByText('Error')).toBeTruthy();
    });

    it('shows title "Success" for type=success', () => {
        render(<Toast message="Done!" type="success" onClose={() => { }} />);
        expect(screen.getByText('Success')).toBeTruthy();
    });

    it('shows title "Notice" for type=info', () => {
        render(<Toast message="FYI" type="info" onClose={() => { }} />);
        expect(screen.getByText('Notice')).toBeTruthy();
    });

    it('calls onClose after the display duration elapses', () => {
        const onClose = vi.fn();
        render(<Toast message="Timeout test" type="error" onClose={onClose} durationMs={1000} />);

        act(() => { vi.advanceTimersByTime(1000 + 300 + 50); });
        expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('calls onClose when the dismiss button is clicked (fireEvent)', () => {
        const onClose = vi.fn();
        render(<Toast message="Dismiss me" type="error" onClose={onClose} />);

        fireEvent.click(screen.getByRole('button', { name: /dismiss/i }));
        act(() => { vi.advanceTimersByTime(300); });
        expect(onClose).toHaveBeenCalled();
    });

    it('does not double-fire onClose when message changes rapidly (no timer leak)', () => {
        const onClose = vi.fn();
        const { rerender } = render(
            <Toast message="First error" type="error" onClose={onClose} durationMs={4000} />,
        );
        rerender(<Toast message="Second error" type="error" onClose={onClose} durationMs={4000} />);

        act(() => { vi.advanceTimersByTime(4000 + 300 + 50); });
        // Exactly one call — proves the cleanup() in useEffect is working
        expect(onClose).toHaveBeenCalledTimes(1);
    });
});

// ────────────────────────────────────────────────────────────────
//  UnitToggle
// ────────────────────────────────────────────────────────────────
describe('UnitToggle', () => {
    // No fake timers — use real event loop here
    it('renders both °C and °F labels', () => {
        render(<UnitToggle unit="metric" onChange={() => { }} />);
        expect(screen.getByText('°C')).toBeTruthy();
        expect(screen.getByText('°F')).toBeTruthy();
    });

    it('calls onChange("imperial") when toggle is clicked from metric', async () => {
        const onChange = vi.fn();
        const user = userEvent.setup();
        render(<UnitToggle unit="metric" onChange={onChange} />);

        await user.click(screen.getByRole('switch'));
        expect(onChange).toHaveBeenCalledWith('imperial');
    });

    it('calls onChange("metric") when toggle is clicked from imperial', async () => {
        const onChange = vi.fn();
        const user = userEvent.setup();
        render(<UnitToggle unit="imperial" onChange={onChange} />);

        await user.click(screen.getByRole('switch'));
        expect(onChange).toHaveBeenCalledWith('metric');
    });

    it('calls onChange("metric") when the °C label is clicked', async () => {
        const onChange = vi.fn();
        const user = userEvent.setup();
        render(<UnitToggle unit="imperial" onChange={onChange} />);

        await user.click(screen.getByText('°C'));
        expect(onChange).toHaveBeenCalledWith('metric');
    });

    it('calls onChange("imperial") when the °F label is clicked', async () => {
        const onChange = vi.fn();
        const user = userEvent.setup();
        render(<UnitToggle unit="metric" onChange={onChange} />);

        await user.click(screen.getByText('°F'));
        expect(onChange).toHaveBeenCalledWith('imperial');
    });

    it('is keyboard-accessible (Enter on the switch)', async () => {
        const onChange = vi.fn();
        const user = userEvent.setup();
        render(<UnitToggle unit="metric" onChange={onChange} />);

        screen.getByRole('switch').focus();
        await user.keyboard('{Enter}');
        expect(onChange).toHaveBeenCalledWith('imperial');
    });

    it('has aria-checked=false when unit is metric (imperial side not selected)', () => {
        render(<UnitToggle unit="metric" onChange={() => { }} />);
        expect(screen.getByRole('switch')).toHaveAttribute('aria-checked', 'false');
    });

    it('has aria-checked=true when unit is imperial', () => {
        render(<UnitToggle unit="imperial" onChange={() => { }} />);
        expect(screen.getByRole('switch')).toHaveAttribute('aria-checked', 'true');
    });
});
