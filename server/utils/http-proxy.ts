import { EnvHttpProxyAgent, setGlobalDispatcher } from 'undici';

let initialized = false;

/**
 * 让服务端 fetch 走 HTTPS_PROXY / HTTP_PROXY。
 * 本地网络需要代理时在 .env 配置代理地址即可；未配置时保持直连（如 Vercel 等海外环境无需配置）。
 */
export function ensureHttpProxy() {
  if (initialized) return;
  initialized = true;

  const httpsProxy =
    process.env.HTTPS_PROXY || process.env.https_proxy || '';
  const httpProxy = process.env.HTTP_PROXY || process.env.http_proxy || '';
  const proxy = httpsProxy || httpProxy;
  if (!proxy) return;

  try {
    setGlobalDispatcher(
      new EnvHttpProxyAgent({
        httpsProxy: httpsProxy || proxy,
        httpProxy: httpProxy || proxy,
        noProxy:
          process.env.NO_PROXY || process.env.no_proxy || 'localhost,127.0.0.1',
      }),
    );
  } catch {
    /* 代理地址无效时退回直连 */
  }
}
