import { AlertCircle } from 'lucide-react';

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';

type AiGenerationErrorProps = {
  message: string;
  onDismiss: () => void;
};

export function AiGenerationError({
  message,
  onDismiss,
}: AiGenerationErrorProps) {
  return (
    <Alert variant="destructive" role="alert" aria-live="assertive">
      <AlertCircle className="h-4 w-4" />

      <AlertTitle>Couldn't generate subtasks</AlertTitle>

      <AlertDescription className="space-y-4">
        <p>{message}</p>

        <div className="flex gap-2">
          <Button type="button" variant="outline" onClick={onDismiss}>
            Dismiss
          </Button>
        </div>
      </AlertDescription>
    </Alert>
  );
}
