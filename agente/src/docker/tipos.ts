export interface ContainerDocker {
  Name: string;
  State: {
    Status: string;
    StartedAt: string;
    Health?: {
      Status: string;
    };
  };
  Config?: {
    Labels?: Record<string, string> | null;
  };
}
