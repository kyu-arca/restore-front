export const DEFAULT_PORTONE_SDK_URL =
  "https://cdn.portone.io/v2/browser-sdk.js";

let sdkLoadPromise = null;

export function resetPortOneBrowserSdkLoaderForTest() {
  sdkLoadPromise = null;
}

export async function loadPortOneBrowserSdk({
  document: targetDocument = globalThis.document,
  sdkUrl = DEFAULT_PORTONE_SDK_URL,
  window: targetWindow = globalThis.window,
} = {}) {
  if (targetWindow?.PortOne) {
    return targetWindow.PortOne;
  }

  if (!targetDocument?.createElement || !targetDocument?.head) {
    throw new Error("PortOne browser SDK can only be loaded in a browser.");
  }

  if (sdkLoadPromise) {
    return sdkLoadPromise;
  }

  sdkLoadPromise = new Promise((resolve, reject) => {
    const existingScript = targetDocument.querySelector?.(
      'script[data-portone-sdk="true"]',
    );
    const script = existingScript || targetDocument.createElement("script");

    script.dataset.portoneSdk = "true";
    script.async = true;
    script.src = sdkUrl || DEFAULT_PORTONE_SDK_URL;
    script.onload = () => {
      if (targetWindow?.PortOne) {
        resolve(targetWindow.PortOne);
        return;
      }
      reject(new Error("PortOne browser SDK loaded without PortOne global."));
    };
    script.onerror = () => {
      sdkLoadPromise = null;
      reject(new Error("Failed to load PortOne browser SDK."));
    };

    if (!existingScript) {
      targetDocument.head.appendChild(script);
    }
  });

  return sdkLoadPromise;
}

export async function requestPortOnePayment(paymentRequest, dependencies = {}) {
  const PortOne = await loadPortOneBrowserSdk({
    ...dependencies,
    sdkUrl: paymentRequest.sdkUrl,
  });

  return PortOne.requestPayment({
    storeId: paymentRequest.storeId,
    channelKey: paymentRequest.channelKey,
    paymentId: paymentRequest.paymentId,
    orderName: paymentRequest.orderName,
    totalAmount: paymentRequest.totalAmount,
    currency: paymentRequest.currency,
    payMethod: paymentRequest.payMethod,
    customer: paymentRequest.customer,
    products: paymentRequest.products,
    productType: paymentRequest.productType,
  });
}
