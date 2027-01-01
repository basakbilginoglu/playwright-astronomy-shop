T06 — Checkout Performans Doğrulaması ve CI Kararı

• Danışan: Başak Bilginoğlu
• Mentor: Recep Alıcı
• Dal / Pull Request: t06-checkout-performance-ci → main (PR #2)
• Yayın Kararı: Koşullu Onay

4. Tek Ödeme Kesintisi Deneyi ve Üçlü İstek Eşleştirmesi (Kriter 04)

Aynı 5 VU / 3m sabit yük profili altında (performance/checkout-fixed-load.js) yalnızca paymentUnreachable özellik bayrağı değiştirilerek üç ayrı koşu gerçekleştirilmiş ve ham çıktıları results/t06-outage/ dizininde saklanmıştır:

Koşul	paymentUnreachable	Ham Çıktı Dosyası	Checkout Deneme / Başarı	Checkout Hata Oranı	Başarılı Sipariş p95	Genel Checkout p95	Gözlem
Normal
	off	results/t06-outage/normal-summary.json	57 / 8	%85.96	13242.30 ms	15005.53 ms	Sistem geçerli orderId üretiyor; ancak 5 VU sabit yükte 504 upstream request timeout hataları mevcut.
Kesinti
	on	results/t06-outage/outage-summary.json	98 / 0	%100.00	ölçülemedi	11981.22 ms	Ödeme servisi DNS çözümlemesi kesildiği için hiç sipariş oluşmadı; tüm istekler HTTP 500 döndü.
Toparlanma
	off	results/t06-outage/recovery-summary.json	58 / 19	%67.24	14736.32 ms	15004.04 ms	Bayrak kapatıldıktan sonra geçerli orderId üretimi ve sipariş başarısı geri döndü.

4. Tek Ödeme Kesintisi Deneyi ve Üçlü İstek Eşleştirmesi (Kriter 04)E-Tablolar'a aktar

Süre Farkı Analizi

• Kesinti vs. Normal Süre Farkı: Kesinti koşusunda genel checkout_duration p95 süresi (11981.22 ms), Normal koşudaki (15005.53 ms) süreden daha kısa görünmektedir. Bu durum başarılı checkout süresinde bir iyileşme değildir; paymentUnreachable = on iken gRPC istemcisinin name resolver error hatasını upstream 15 saniyelik zaman aşımını beklemeden HTTP 500 ile erken (fail-fast) döndürmesinden kaynaklanmaktadır.
• Hata Türüne Göre Bekleme Süresi: Ödeme servisi açıkken yük altında oluşan hatalar (HTTP 504) proxy zaman aşımı sınırına (~15s) kadar beklediği için başarısız işlemlerin süresi hatanın kök nedenine göre farklılık göstermektedir (hızlı başarısız olma / HTTP 500 vs. zaman aşımı / HTTP 504).

Başarısız Tek İsteğin Üçlü Eşleştirmesi (Kesinti Koşulu)

• Ortak Trace ID (traceId): 83d5e82b19a97bbd55c37607101805a7
• Ortak İstek ID (x-request-id): fb5d144b-3aff-94d7-8d43-37c3370e9918
• 1. k6 Çıktısı:
time="2027-01-01T16:55:45Z" level=info msg="FAILED CHECKOUT | status=500 | body={\"error\":\"Failed to place order.\"}" (User-Agent: Grafana k6/2.4.0)
• 2. Servis Erişim Logu (results/t06-outage/evidence-opensearch-log.json):
	• UTC Zamanı: 2027-01-01T16:55:43.486962Z
	• İstek ve Durum: POST /api/checkout?currencyCode=USD → HTTP 500 (duration: 2246 ms)
	• Eşleşen traceId: 83d5e82b19a97bbd55c37607101805a7
• 3. Jaeger Trace Kaydı: http://localhost:8080/jaeger/trace/83d5e82b19a97bbd55c37607101805a7
	• oteldemo.CheckoutService/PlaceOrder span'ı içerisinde flagd sağlayıcısının paymentUnreachable = true (variant=on) döndürdüğü ve rpc error: code = Unavailable desc = name resolver error: produced zero addresses hatası nedeniyle kart çekme işleminin başarısız olduğu doğrulanmıştır.

5. CI Smoke Kontrolü Kanıtları (Kriter 05)

• Demo Çalışma Eşiği ve Gerekçesi: Tek kullanıcılı smoke ve baseline ölçümlerinde başarılı sipariş süreleri 5 saniyenin altında tamamlandığı için demo çalışma eşiği successful_checkout_duration: ['p(95)<5000'] ve checkout_error_rate: ['rate<0.01'] olarak belirlenmiştir.
• Geçen Koşu (Pass): GitHub Actions Run #53174900060
	• Çalışma eşikleri içinde Run k6 smoke test adımı yeşil tamamlandı ve ham çıktı k6-performance-results artifact'ı olarak saklandı.
• Kontrollü Başarısız Koşu (Fail): GitHub Actions Run #53175588677
	• Geçici olarak successful_checkout_duration: ['p(95)<1'] eşiği tanımlandığında Run k6 smoke test adımı eşik ihlali nedeniyle Process completed with exit code 99 ile durduruldu, ham çıktı k6-performance-results artifact'ı olarak saklandı ve deneme eşiği git revert ile geri alındı.

6. Yayın Kararı Notu ve Kanıt Bağlantıları (Kriter 06)

• Yayın Kararı: Koşullu Onay
• Karar Gerekçesi: Düşük yük ve CI smoke koşullarında checkout akışı beklenen HTTP 200 durumunu ve geçerli orderId değerini üretmekte, paymentUnreachable kesintisi ortadan kalktığında toparlanabilmekte ve CI smoke eşik kapısı regresyonları otomatik yakalayabilmektedir. Ancak 5 VU sabit yükte görülen %67.24 – %85.96 oranındaki HTTP 504 zaman aşımları nedeniyle yayına yalnızca eşzamanlı yük sınırlarının korunması ve CI smoke eşiklerinin aktif tutulması şartıyla onay verilmektedir.
• Dayanılan Doğrudan Kayıtlar:
	1. Kesinti ve toparlanma ham çıktıları (results/t06-outage/outage-summary.json, results/t06-outage/recovery-summary.json) ve traceId: 83d5e82b19a97bbd55c37607101805a7 eşleşmesi.
	2. CI smoke kontrolünün başarılı çalıştırması (Run #53174900060).
	3. Eşik ihlaliyle duran kontrollü başarısız CI çalıştırması (Run #53175588677).
• Kararı Değiştirecek Bulgu: Hedeflenen üretim eşzamanlı kullanıcı seviyesinde checkout hata oranının %1 sınırını aşması veya başarılı sipariş p95 süresinin 5000 ms üzerine çıkması durumunda karar Bekletme olarak değiştirilecektir.
• Gerçek Ortam (Production) İçin Ek Ölçüm İhtiyacı: Yerel Docker ortamı tek makine kaynaklarıyla sınırlı olduğundan, gerçek ortam öncesi harici ödeme ağ geçidi (payment gateway) gecikme dağılımı, veritabanı bağlantı havuzu (connection pool) limitleri ve uzun süreli dayanıklılık (soak) testi ölçümlerine ihtiyaç vardır.
• Tekrar Ölçüm Koşulu / Açık Kalan Nokta: Yerel ortamda 5 VU sabit yükte oluşan HTTP 504 zaman aşımlarının checkout ile downstream servisler arasındaki gRPC zaman aşımı/havuz ayarlarından mı yoksa yerel konteyner CPU darboğazından mı kaynaklandığının kaynak tüketimi metrikleriyle tekrar ölçülmesi açık kalan noktadır.