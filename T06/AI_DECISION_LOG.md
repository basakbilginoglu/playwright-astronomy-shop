T06 — Checkout Performans Doğrulaması ve CI Kararı

• Önce ne denedim: Yerel Astronomy Shop ortamında UI-01 ve k6 scriptlerini (checkout-baseline.js, checkout-fixed-load.js, checkout-smoke.js) çalıştırdım. paymentUnreachable kesinti ayarını açıp kapatarak ölçümleri aldım, Jaeger arayüzünde başarısız CheckoutService/PlaceOrder trace kaydını inceledim ve GitHub Actions üzerinde workflow çalıştırmasını başlattım.
• AI'a neden başvurdum:
	1. Jaeger trace kaydındaki name resolver error: produced zero addresses hatasının kök nedenini ve OpenSearch loglarıyla ortak traceId (83d5e82b19a97bbd55c37607101805a7) üzerinden nasıl eşleştirileceğini doğrulamak için.
	2. GitHub Actions'ta Start Astronomy Shop adımının quote servisi derlenirken PHP Composer güvenlik politikası (PKSA) # T06 — Checkout Performans Doğrulaması ve CI Kararı

## 1. Yapılan Çalışmalar

Yerel Astronomy Shop ortamında UI-01 senaryosu ve aşağıdaki k6 test scriptleri çalıştırıldı:

- `performance/checkout-baseline.js`
- `performance/checkout-fixed-load.js`
- `performance/checkout-smoke.js`

`paymentUnreachable` feature flag'i açılıp kapatılarak checkout performans ölçümleri alındı. Jaeger arayüzünde başarısız `CheckoutService/PlaceOrder` trace kaydı incelendi. Ayrıca GitHub Actions üzerinde CI workflow çalıştırmaları gerçekleştirildi.

## 2. AI Desteğine Başvurma Nedenleri

İki teknik konuda AI desteğinden yararlanıldı:

1. Jaeger trace kaydında görülen `name resolver error: produced zero addresses` hatasının olası kök nedenini incelemek ve OpenSearch loglarını ortak `traceId` üzerinden eşleştirmek.
2. GitHub Actions ortamında `Start Astronomy Shop` adımında quote servisi derlenirken PHP Composer güvenlik politikası (PKSA) nedeniyle oluşan hataya çözüm bulmak.

## 3. AI Tarafından Önerilen Çözümler

### 3.1. Jaeger ve OpenSearch Loglarının Eşleştirilmesi

OpenSearch üzerinde `docker exec opensearch` kullanılarak aşağıdaki filtrelerle k6 isteğine ait erişim logunun bulunması önerildi:

- `User-Agent: Grafana k6/2.4.0`
- İlgili UTC zaman aralığı
- Ortak `traceId`

### 3.2. GitHub Actions Derleme Hatası

`.github/workflows/playwright.yml` dosyasındaki:

```bash
docker compose up -d --build
```

komutundan `--build` parametresinin kaldırılması önerildi. Böylece CI ortamında servislerin yerel olarak yeniden derlenmesi yerine hazır GHCR imajlarının kullanılması hedeflendi.

## 4. Yapılan Değişiklikler ve Doğrulamalar

### 4.1. OpenSearch ve Jaeger Eşleştirmesi

OpenSearch sorgusu sonucunda k6 isteğine ait aşağıdaki `traceId` elde edildi:

```text
83d5e82b19a97bbd55c37607101805a7
```

Bu kayıt Jaeger üzerindeki başarısız CheckoutService/PlaceOrder trace kaydıyla eşleştirildi.

Kanıt dosyası:

- `results/t06-outage/evidence-opensearch-log.json`

### 4.2. CI Workflow Düzeltmesi

`.github/workflows/playwright.yml` dosyasından `--build` parametresi kaldırıldı.

Değişiklik sonrasında:

- Başarılı CI smoke testi: [Run #53174900060](https://github.com/basakbilginoglu/playwright-astronomy-shop/actions/runs/53174900060)
- Kontrollü başarısız CI testi: [Run #53175588677](https://github.com/basakbilginoglu/playwright-astronomy-shop/actions/runs/53175588677)

Kontrollü başarısızlık testi için geçici olarak `p(95)<1` eşiği tanımlandı. Workflow'un eşik ihlalinde başarısız olduğu doğrulandı. Ardından geçici değişiklik `git revert` ile geri alındı.

### 4.3. Nihai Değerlendirme

Nihai performans ölçüm yorumları ve **Koşullu Onay** kararı, elde edilen test sonuçları ve teknik bulgular doğrultusunda hazırlandı.

## 5. İlgili Dosyalar

| Dosya | Açıklama |
|---|---|
| `performance/checkout-baseline.js` | Baseline performans testi |
| `performance/checkout-fixed-load.js` | Sabit yük ve checkout testi |
| `performance/checkout-smoke.js` | Smoke performans testi |
| `.github/workflows/playwright.yml` | GitHub Actions workflow yapılandırması |
| `results/t06-outage/*` | Kesinti senaryosu sonuçları ve kanıtları |
| `T06_DECISION_NOTE.md` | Nihai karar notu |
| `AI_DECISION_LOG.md` | AI desteği ve karar kayıtları |

## 6. Sonuç

T06 çalışması kapsamında checkout davranışı normal ve kesinti koşullarında test edildi, başarısız işlem trace kayıtları OpenSearch loglarıyla ilişkilendirildi ve CI workflow'un hem başarılı hem de kontrollü başarısızlık durumları doğrulandı.

Nihai değerlendirme ve **Koşullu Onay** kararı `T06_DECISION_NOTE.md` dosyasında sunulmuştur.nedeniyle hata vermesi üzerine çözüm üretmek için.
• AI ne önerdi:
	1. docker exec opensearch üzerinden User-Agent: Grafana k6/2.4.0 ve UTC zaman aralığı filtresiyle k6 isteğinin erişim logunu ve ortak traceId değerini çekmeyi önerdi.
	2. .github/workflows/playwright.yml dosyasında docker compose up -d --build yerine hazır ghcr.io imajlarını kullanmak için --build bayrağının kaldırılmasını önerdi.
• Öneriyle ne yaptım ve nasıl doğruladım:
	1. OpenSearch sorgusuyla k6 isteğine ait traceId: 83d5e82b19a97bbd55c37607101805a7 kaydını çekip results/t06-outage/evidence-opensearch-log.json dosyasına kaydettim ve Jaeger trace kaydıyla eşleştirdim.
	2. .github/workflows/playwright.yml dosyasından --build bayrağını kaldırarak CI smoke testinin yeşil geçmesini (Run #53174900060) sağladım; ardından geçici eşik ihlali (p(95)<1) ile kontrollü başarısız koşuyu (Run #53175588677) doğrulayıp git revert ile geri aldım.
	3. Nihai ölçüm yorumlarını ve Koşullu Onay kararını kendi bulgularıma dayanarak hazırladım.
• İlgili Dosyalar: performance/checkout-baseline.js, performance/checkout-fixed-load.js, performance/checkout-smoke.js, .github/workflows/playwright.yml, results/t06-outage/*, T06_DECISION_NOTE.md, AI_DECISION_LOG.md