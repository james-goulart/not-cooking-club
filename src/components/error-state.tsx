import { Button } from "@/components/ui/button";

export interface ErrorStateProps {
  title: string;
  description?: string;
  retryLabel?: string;
  onRetry?: () => void;
}

export function ErrorState({ title, description, retryLabel, onRetry }: ErrorStateProps) {
  return (
    <div role="alert" className="flex flex-col items-start gap-3 border border-destructive/40 bg-card px-4 py-8">
      <h2 className="text-xl font-medium text-destructive">{title}</h2>
      {description ? <p className="max-w-prose text-sm text-muted-foreground">{description}</p> : null}
      {onRetry && retryLabel ? (
        <Button type="button" variant="outline" className="min-h-tap" onClick={onRetry}>
          {retryLabel}
        </Button>
      ) : null}
    </div>
  );
}
