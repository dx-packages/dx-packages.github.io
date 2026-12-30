import { onBeforeUnmount, ref, shallowRef } from 'vue';

// Each run gets a fresh Web Worker, so the libraries start from zero every time
// ($Settings, the registry, DATAX...) and an endless loop can be stopped.
const TIME_LIMIT = 10_000;
const IDLE_LIMIT = 30_000;

export function useRunner() {
  const logs = ref([]);
  const status = shallowRef('idle'); // idle | running | done
  let worker = null;
  let limit = 0;
  let idle = 0;
  let runs = 0;

  function stop() {
    worker?.terminate();
    worker = null;
    clearTimeout(limit);
    clearTimeout(idle);
    if (status.value === 'running') status.value = 'done';
  }

  async function run(code) {
    stop();
    const current = ++runs;
    logs.value = [];
    status.value = 'running';
    const { default: Runner } = await import('../playground/runner.worker.js?worker');
    if (current !== runs) return; // Run was pressed again meanwhile.

    worker = new Runner();
    worker.onmessage = ({ data }) => {
      if (data.type === 'log') {
        logs.value.push({ level: data.level, text: data.text });
      } else if (data.type === 'done') {
        status.value = 'done';
        clearTimeout(limit);
        // Timers may still print (e.g. a debounced save): keep listening for a while.
        idle = setTimeout(stop, IDLE_LIMIT);
      }
    };
    worker.onerror = (event) => {
      logs.value.push({ level: 'error', text: event.message || 'The example could not be started.' });
      stop();
    };
    limit = setTimeout(() => {
      logs.value.push({ level: 'error', text: `Stopped: it ran for more than ${TIME_LIMIT / 1000} s.` });
      stop();
    }, TIME_LIMIT);
    worker.postMessage({ code });
  }

  function clear() {
    stop();
    runs++;
    logs.value = [];
    status.value = 'idle';
  }

  onBeforeUnmount(() => {
    runs++;
    stop();
  });

  return { logs, status, run, stop, clear };
}
