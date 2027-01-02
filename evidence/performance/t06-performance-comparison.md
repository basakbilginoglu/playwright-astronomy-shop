# T06 – Checkout Performance Comparison

## 1. Test Configuration

| Setting | Value |
|---|---|
| Application | OpenTelemetry Astronomy Shop |
| Test tool | Grafana k6 v2.4.0 |
| Target | http://host.docker.internal:8080 |
| Product | Solar Filter |
| Product ID | 6E92ZMYYFZ |
| Baseline load | 1 VU, 3 iterations per run |
| Fixed load | 3 VU and 5 VU |
| Fixed-load duration | 3 minutes |
| Checkout success criteria | HTTP 200 and a valid orderId |
## 2. Baseline Results

| Metric | Run 01 | Run 02 | Run 03 |
|---|---:|---:|---:|
| Checkout attempts | 3 | 3 | 3 |
| Successful checkouts | 3 | 3 | 3 |
| Checkout error rate | 0% | 0% | 0% |
| Average checkout duration | 72.36 ms | 53.04 ms | 57.97 ms |
| Successful checkout p95 | 127.10 ms | 84.57 ms | 114.15 ms |
| Successful checkout p99 | 133.09 ms | 89.00 ms | 122.01 ms |

All three baseline runs completed successfully without checkout errors.

**Note:** Each baseline run contains only three checkout samples. Therefore, percentile values should be interpreted cautiously.

## 3. Fixed-load Results

| Metric | 3 VU | 5 VU |
|---|---:|---:|
| Test duration (configured) | 3 min | 3 min |
| Checkout attempts | 373 | 326 |
| Successful checkouts | 373 | 326 |
| Checkout error rate | 0% | 0% |
| Average checkout duration | 3157.34 ms | 2344.95 ms |
| Successful checkout p95 | 2127.84 ms | 3693.14 ms |
| Successful checkout p99 | 2536.32 ms | 4063.65 ms |
| Maximum checkout duration | 715957 ms | 4283 ms |
| Successful orders/sec | 0.417 | 1.803 |

### Observations

- Both fixed-load runs completed with a 0% checkout error rate.
- The 5 VU run achieved higher throughput than the 3 VU run.
- The 5 VU run had a higher successful checkout p95.
- The 3 VU run reported an anomalous maximum request duration of approximately 11 minutes 55 seconds, despite the configured 3-minute scenario.
- This anomaly has not been explained and should be investigated before drawing a definitive performance conclusion.

## 4. Measurement Notes

- Checkout attempts are counted only after the cart preparation request succeeds.
- A successful checkout requires HTTP 200 and a non-empty `orderId`.
- Checkout error rate is calculated using checkout attempts as the denominator.
- Cart preparation errors are tracked separately.
- Successful checkout p95 and p99 are calculated only from successful checkout samples.
- The 3 VU run contains an unexplained duration anomaly. Its maximum duration should not be treated as a representative measurement.

## 5. Raw Result Files

### Baseline
- `baseline-final-01.txt`
- `baseline-final-02.txt`
- `baseline-final-03.txt`

### Fixed load
- `fixed-load-3vu-01.txt`
- `fixed-load-5vu-final.txt`

### Additional diagnostic runs
- `fixed-load-01.txt`
- `fixed-load-02.txt`
- `fixed-load-diagnostic-01.txt`
- `smoke-validation-01.txt`