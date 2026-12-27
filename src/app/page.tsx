import { redirect } from 'next/navigation';
import {
  HydrationBoundary,
  QueryClient,
  dehydrate,
} from '@tanstack/react-query';

import { ROUTES } from '@/app/config/routes.config';
import TasksManager from '@/features/tasks/components/tasks-manager';
import { getUserClaims } from '@/features/auth/repository/auth.server.repository';
import { taskKeys } from '@/features/tasks/constants/query-keys';
import { fetchTasksServer } from '@/features/tasks/repository/tasks.server.repository';

export default async function Home() {
  const user = await getUserClaims();

  if (!user) {
    redirect(ROUTES.authLogin);
  }

  const queryClient = new QueryClient();

  await queryClient.prefetchQuery({
    queryKey: taskKeys.all,
    queryFn: fetchTasksServer,
  });

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <TasksManager />
    </HydrationBoundary>
  );
}
