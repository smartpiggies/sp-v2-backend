export interface WatcherState {
  chainId: number;
  lastIndexedBlock: number;
  safeBlock: number;
  isRunning: boolean;
  errorCount: number;
}
