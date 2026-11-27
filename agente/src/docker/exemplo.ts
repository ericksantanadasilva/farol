import type { ContainerDocker } from './tipos';

export const containersExemplo: ContainerDocker[] = [
  {
    Name: '/portal-web',
    State: {
      Status: 'running',
      StartedAt: '2026-11-15T10:20:31.482913771Z',
      Health: { Status: 'healthy' },
    },
  },
  {
    Name: '/portal-db',
    State: {
      Status: 'running',
      StartedAt: '2026-11-15T10:20:29.101554200Z',
    },
  },
  {
    Name: '/financas-api',
    State: {
      Status: 'running',
      StartedAt: '2026-11-22T18:02:11.990012345Z',
      Health: { Status: 'unhealthy' },
    },
  },
  {
    Name: '/n8n',
    State: {
      Status: 'exited',
      StartedAt: '0001-01-01T00:00:00Z',
    },
  },
];
