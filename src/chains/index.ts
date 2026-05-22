import { chains } from '../lib/chains';
import { ChainWatcher } from './watcher';
import logger from '../lib/logger';
import type { Server as SocketIOServer } from 'socket.io';

const watchers = new Map<number, ChainWatcher>();

export async function startAllWatchers(io?: SocketIOServer): Promise<void> {
  for (const chain of chains) {
    const watcher = new ChainWatcher(chain, io);
    watchers.set(chain.id, watcher);
    await watcher.start().catch((err) => {
      logger.error({ chainId: chain.id, error: err.message }, 'Failed to start watcher');
    });
  }
}

export const startChainWatchers = startAllWatchers;

export function stopAllWatchers(): void {
  for (const [chainId, watcher] of watchers) {
    watcher.stop();
    watchers.delete(chainId);
  }
}

export function getWatcherState(chainId: number) {
  return watchers.get(chainId)?.getState();
}

export function getAllWatcherStates() {
  const result: Record<number, ReturnType<ChainWatcher['getState']>> = {};
  for (const [chainId, watcher] of watchers) {
    result[chainId] = watcher.getState();
  }
  return result;
}
