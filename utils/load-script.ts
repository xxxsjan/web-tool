const pending = new Map<string, Promise<void>>();

/** 按需注入外部脚本，同一地址在页面生命周期内只加载一次 */
export function loadScriptOnce(src: string): Promise<void> {
  if (import.meta.server) return Promise.resolve();

  const cached = pending.get(src);
  if (cached) return cached;

  const promise = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      `script[data-src="${src}"]`,
    );
    if (existing) {
      resolve();
      return;
    }
    const script = document.createElement('script');
    script.src = src;
    script.async = true;
    script.dataset.src = src;
    script.onload = () => resolve();
    script.onerror = () => {
      pending.delete(src);
      reject(new Error(`脚本加载失败：${src}`));
    };
    document.head.appendChild(script);
  });

  pending.set(src, promise);
  return promise;
}