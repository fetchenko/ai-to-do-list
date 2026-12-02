import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { AiGenerationError } from '@/features/tasks/components/ai-generation-error';

describe('AiGenerationError', () => {
  it('renders the error message', () => {
    render(
      <AiGenerationError
        message="AI service unavailable"
        onDismiss={vi.fn()}
      />
    );

    expect(screen.getByText("Couldn't generate subtasks")).toBeInTheDocument();
    expect(screen.getByText('AI service unavailable')).toBeInTheDocument();
  });

  it('calls the dismiss handler', async () => {
    const user = userEvent.setup();
    const onDismiss = vi.fn();

    render(
      <AiGenerationError
        message="Failed"
        onDismiss={onDismiss}
      />
    );

    await user.click(screen.getByRole('button', { name: 'Dismiss' }));

    expect(onDismiss).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('button', { name: 'Retry' })).not.toBeInTheDocument();
  });

  it('has an accessible alert role', () => {
    render(
      <AiGenerationError
        message="Failed"
        onDismiss={vi.fn()}
      />
    );

    expect(screen.getByRole('alert')).toBeInTheDocument();
  });
});
