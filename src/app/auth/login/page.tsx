import { LoginForm } from '@/features/auth/components/login-form';

const features = [
  {
    title: 'Organize your tasks',
    description: 'Create, manage, and prioritize tasks in one focused workspace.',
  },
  {
    title: 'Break work into smaller steps',
    description: 'Generate practical subtasks with AI instead of starting from a blank page.',
  },
  {
    title: 'Stay in control',
    description: 'Review and edit generated subtasks before adding them to your task list.',
  },
];

export default function Page() {
  return (
    <div className="grid w-full overflow-hidden rounded-2xl border bg-card shadow-sm md:grid-cols-2">
      <section className="flex flex-col justify-center bg-muted/50 p-6 sm:p-10 lg:p-12">
        <div className="mb-10">
          <p className="text-sm font-semibold tracking-wide text-primary">
            AI TO-DO LIST
          </p>
          <h1 className="mt-4 max-w-md text-3xl font-bold tracking-tight sm:text-4xl">
            Turn your plans into actionable steps.
          </h1>
          <p className="mt-4 max-w-md leading-7 text-muted-foreground">
            A task manager that helps you organize your work and use AI to break
            bigger tasks into smaller, manageable steps.
          </p>
        </div>

        <ul className="space-y-6">
          {features.map((feature) => (
            <li key={feature.title}>
              <h2 className="font-semibold">{feature.title}</h2>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                {feature.description}
              </p>
            </li>
          ))}
        </ul>

        <p className="mt-10 text-xs leading-5 text-muted-foreground">
          AI-generated suggestions are editable. You decide what becomes part
          of your task list.
        </p>
      </section>

      <section className="flex items-center justify-center p-5 sm:p-8 lg:p-12">
        <div className="w-full max-w-md">
          <LoginForm />
        </div>
      </section>
    </div>
  );
}
