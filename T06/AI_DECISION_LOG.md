T06 — Checkout Performans Doğrulaması ve CI Kararı

• Önce ne denedim: Yerel Astronomy Shop ortamında UI-01 ve k6 scriptlerini (checkout-baseline.js, checkout-fixed-load.js, checkout-smoke.js) çalıştırdım. paymentUnreachable kesinti ayarını açıp kapatarak ölçümleri aldım, Jaeger arayüzünde başarısız CheckoutService/PlaceOrder trace kaydını inceledim ve GitHub Actions üzerinde workflow çalıştırmasını başlattım.
• AI'a neden başvurdum:
	1. Jaeger trace kaydındaki name resolver error: produced zero addresses hatasının kök nedenini ve OpenSearch loglarıyla ortak traceId (83d5e82b19a97bbd55c37607101805a7) üzerinden nasıl eşleştirileceğini doğrulamak için.
	2. GitHub Actions'ta Start Astronomy Shop adımının quote servisi derlenirken PHP Composer güvenlik politikası (PKSA) nedeniyle hata vermesi üzerine çözüm üretmek için.
• AI ne önerdi:
	1. docker exec opensearch üzerinden User-Agent: Grafana k6/2.4.0 ve UTC zaman aralığı filtresiyle k6 isteğinin erişim logunu ve ortak traceId değerini çekmeyi önerdi.
	2. .github/workflows/playwright.yml dosyasında docker compose up -d --build yerine hazır ghcr.io imajlarını kullanmak için --build bayrağının kaldırılmasını önerdi.
• Öneriyle ne yaptım ve nasıl doğruladım:
	1. OpenSearch sorgusuyla k6 isteğine ait traceId: 83d5e82b19a97bbd55c37607101805a7 kaydını çekip results/t06-outage/evidence-opensearch-log.json dosyasına kaydettim ve Jaeger trace kaydıyla eşleştirdim.
	2. .github/workflows/playwright.yml dosyasından --build bayrağını kaldırarak CI smoke testinin yeşil geçmesini (Run #53174900060) sağladım; ardından geçici eşik ihlali (p(95)<1) ile kontrollü başarısız koşuyu (Run #53175588677) doğrulayıp git revert ile geri aldım.
	3. Nihai ölçüm yorumlarını ve Koşullu Onay kararını kendi bulgularıma dayanarak hazırladım.
• İlgili Dosyalar: performance/checkout-baseline.js, performance/checkout-fixed-load.js, performance/checkout-smoke.js, .github/workflows/playwright.yml, results/t06-outage/*, T06_DECISION_NOTE.md, AI_DECISION_LOG.md