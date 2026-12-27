import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import KpiCard from './KpiCard';
import { PeriodFilter } from './filters';

describe('KpiCard', () => {
  it('renders up, down and no-trend states', () => {
    const { rerender } = render(
      <KpiCard label="Total Blogs" value="18" trend={{ direction: 'up', percentChange: 100 }} />
    );
    expect(screen.getByText('Total Blogs')).toBeInTheDocument();
    expect(screen.getByText(/100\.0% vs previous period/)).toHaveClass('text-green-600');

    rerender(<KpiCard label="Total Blogs" value="18" trend={{ direction: 'down', percentChange: -25 }} />);
    expect(screen.getByText(/25\.0% vs previous period/)).toHaveClass('text-red-600');

    rerender(<KpiCard label="Total Blogs" value="18" trend={{ direction: 'unchanged', percentChange: 0 }} />);
    expect(screen.getByText('—')).toBeInTheDocument();
    expect(screen.queryByText(/vs previous period/)).not.toBeInTheDocument();
  });
});

describe('PeriodFilter', () => {
  it('marks the active period and calls onChange with the clicked value', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<PeriodFilter value="all" onChange={onChange} />);

    expect(screen.getByRole('button', { name: 'All' })).toHaveAttribute('aria-pressed', 'true');
    await user.click(screen.getByRole('button', { name: '30d' }));
    expect(onChange).toHaveBeenCalledWith('30');
  });
});
