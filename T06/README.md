T06 — Checkout Performans ve Kesinti Testleri


Kullanılan Parametreler ve Ortam Koşulları

• Arka Plan Trafiği (load-generator): Açık (Tüm ölçümler boyunca sabit tutuldu)
• Temel Hedef URL: http://host.docker.internal:8080 (CI ortamında http://localhost:8080)
• Ölçüm Profilleri:
	• performance/checkout-baseline.js: 1 VU, 3 iterations
	• performance/checkout-fixed-load.js: 5 VU sabit yük, 3 dakika süre
	• performance/checkout-smoke.js: 1 VU, 1 iteration (successful_checkout_duration p(95)<5000, checkout_error_rate < 0.01)

Tekrar Çalıştırma Komutları

bash
# 1. Fonksiyonel başlangıç kontrolü (UI-01)
npx playwright test tests/checkout.spec.ts -g UI-01

# 2. Sabit yük ve kesinti deneyleri (Normal / Kesinti / Toparlanma)
docker run --rm -i -e RUN_ID=t06-normal-01 -v "$(pwd):/work" -w /work grafana/k6 run --summary-export=results/t06-outage/normal-summary.json performance/checkout-fixed-load.js

# 3. CI Smoke kontrolü
docker run --rm -i -e RUN_ID=t06-smoke-01 -v "$(pwd):/work" -w /work grafana/k6 run performance/checkout-smoke.js
Kodu dikkatli kullanın.