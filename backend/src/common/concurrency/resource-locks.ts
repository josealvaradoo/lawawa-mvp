export abstract class ResourceLocks {
  abstract withLocks<T>(keys: string[], work: () => Promise<T>): Promise<T>;
}
