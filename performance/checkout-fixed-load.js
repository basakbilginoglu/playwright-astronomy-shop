
import http from 'k6/http';
import { check } from 'k6';
import { Trend, Counter, Rate } from 'k6/metrics';

export const options = {
 stages: [
  
  { duration: '30s', target: 5 },
  { duration: '2m', target: 5 },
  { duration: '30s', target: 0 },

],

  summaryTrendStats: ['avg', 'min', 'med', 'max', 'p(90)', 'p(95)', 'p(99)'],

 thresholds: {
  checkout_duration: ['p(95)<5000'],
},
};

const BASE_URL = __ENV.BASE_URL || 'http://host.docker.internal:8080';
const RUN_ID = __ENV.RUN_ID || `load-${Date.now()}`;

const checkoutDuration = new Trend('checkout_duration');
const successfulCheckoutDuration = new Trend('successful_checkout_duration');

const cartPrepErrors = new Counter('cart_prep_errors');
const checkoutAttempts = new Counter('checkout_attempts');
const checkoutSuccesses = new Counter('checkout_successes');
const checkoutErrorRate = new Rate('checkout_error_rate');
let failedCheckoutSamples = 0;
export default function () {
  const userId = `k6-${RUN_ID}-${__VU}-${__ITER}`;

  const cartPayload = JSON.stringify({
    userId: userId,
    item: {
      productId: '6E92ZMYYFZ',
      quantity: 1,
    },
  });

  const cartResponse = http.post(
    `${BASE_URL}/api/cart?currencyCode=USD`,
    cartPayload,
    {
      headers: {
        'Content-Type': 'application/json',
      },
    }
  );

  const cartSuccess = check(cartResponse, {
    'Sepet başarıyla oluşturuldu': (res) => res.status === 200,
  });

  if (!cartSuccess) {
    cartPrepErrors.add(1);
    return;
  }

  const checkoutPayload = JSON.stringify({
    userId: userId,
    userCurrency: 'USD',
    address: {
      streetAddress: 'Yenişehir Bulvarı No:100',
      city: 'Ankara',
      state: 'Ankara',
      country: 'Turkey',
      zipCode: '06100',
    },
    email: `k6-${userId}@example.com`,
    creditCard: {
      creditCardNumber: '4432-8015-6152-0454',
      creditCardCvv: 672,
      creditCardExpirationYear: 2030,
      creditCardExpirationMonth: 1,
    },
  });

  const checkoutResponse = http.post(
    `${BASE_URL}/api/checkout?currencyCode=USD`,
    checkoutPayload,
    {
      headers: {
        'Content-Type': 'application/json',
      },
    }
  );

  checkoutAttempts.add(1);
  if (checkoutResponse.status !== 200 && failedCheckoutSamples < 10) {
  console.log(
    `FAILED CHECKOUT | status=${checkoutResponse.status} | body=${checkoutResponse.body}`
  );
  failedCheckoutSamples++;
}
  checkoutDuration.add(checkoutResponse.timings.duration);

  let orderId;

  try {
    orderId = JSON.parse(checkoutResponse.body).orderId;
  } catch (error) {
    orderId = null;
  }

  const checkoutSuccessful =
    checkoutResponse.status === 200 &&
    typeof orderId === 'string' &&
    orderId.length > 0;

  checkoutErrorRate.add(!checkoutSuccessful);

  if (checkoutSuccessful) {
    checkoutSuccesses.add(1);
    successfulCheckoutDuration.add(checkoutResponse.timings.duration);
  }

  check(checkoutResponse, {
    'Checkout HTTP 200 döndürdü': (res) => res.status === 200,
    'Sipariş geçerli orderId içeriyor': () =>
      typeof orderId === 'string' && orderId.length > 0,
  });
}
