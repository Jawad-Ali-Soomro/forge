import cluster from 'node:cluster'
import { availableParallelism } from 'node:os'

export interface ClusterListenOptions {
  workers?: number
}

export async function runClustered(
  start: () => Promise<void> | void,
  options: ClusterListenOptions = {}
): Promise<void> {
  const workerCount =
    options.workers ??
    (typeof availableParallelism === 'function'
      ? availableParallelism()
      : 1)

  if (
    !Number.isSafeInteger(workerCount) ||
    workerCount <= 0
  ) {
    throw new Error('workers must be a positive safe integer')
  }

  if (cluster.isPrimary) {
    for (let i = 0; i < workerCount; i++) {
      cluster.fork()
    }

    cluster.on('exit', (worker, code, signal) => {
      if (signal) {
        console.error(
          `Forge worker ${worker.process.pid} killed by ${signal}, restarting`
        )
      } else if (code !== 0) {
        console.error(
          `Forge worker ${worker.process.pid} exited with code ${code}, restarting`
        )
      } else {
        return
      }
      cluster.fork()
    })

    return
  }

  await start()
}
