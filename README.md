# LSTM Crypto Trading Bot — BTC/USDT

Educational paper trading only. No real funds, exchange accounts, testnet accounts or API keys are used.

## Overview
This implementation follows the architecture of the [MSU-IIT BZUI-LSTM-BTCUSDT reference](https://github.com/msuiit-ph/BZUI-LSTM-BTCUSDT). The reference repository and its forecasting/model source were inspected online, but direct cloning was unavailable. The four named components were independently implemented with a matching card-based layout rather than importing the original bzUI library. The unrolled graph uses a pannable, zoomable sequential layout rather than a force-directed layout.

- `tiny-lstm.js`: scalar 14-parameter LSTM with four gates, linear output and BPTT.
- `forecast.js`: fixed z-score normalization of returns, sliding windows, incremental training and recursive forecasting.
- `app.js`: closed-candle public Binance feed, prediction tracking, MAPE, dashboard and automated wallet integration.
- `wallet.js`: in-memory dummy account, signal evaluation and order history.
- `index.html`, `style.css`, `unroll-graph.js`: dashboard, charts, live gates and unrolled states.

## Strategy and parameters
| Parameter | Value |
|---|---|
| Symbol | BTCUSDT |
| Default interval | 1s |
| Data | 100 candles (configurable) |
| Window / horizon | 20 / 20 |
| Epochs / learning rate | 30 / 0.005 |
| Initial wallet | 10,000 USDT / 0 BTC |
| Threshold | ±0.05% (configurable) |
| BUY sizing | 25% of remaining USDT |
| SELL sizing | All available BTC |

Expected change = 100 × (20th forecast price / latest closed price − 1). BUY when above the positive threshold and cash is available; SELL when below the negative threshold and BTC is held; HOLD otherwise. Orders use the latest closed price, with no fees or slippage. Equity = USDT + BTC × latest close; PnL = equity − 10,000. The bot evaluates only new closed candles while running. Stop preserves balances; Reset restores initial balances, clears history and stops the bot. Changing timeframe or source resets the wallet to avoid mixing incompatible runs. Model settings rebuild the model. Predictions are stored against the next candle's open time and compared to actual close and naive baseline once that candle closes.

## How to run
1. Clone your public repository or extract the ZIP. Open the project folder in VS Code.
2. In the terminal run `python -m http.server 8000` (Windows may use `py -m http.server 8000`; macOS may use `python3 -m http.server 8000`). Alternatively use VS Code Live Server.
3. Open http://localhost:8000 in Chrome or Edge. No npm installation required.
4. Choose Live Binance and 1s or 1m. Wait for the live feed and forecast. Start the bot and observe new closed candles. If no orders occur, lower the threshold to 0.001% for testing and record the actual setting used. Do not use zero.
5. If the API is inaccessible, the explicitly labeled Synthetic test source allows offline functional practice. It is NOT live evidence and must not be represented as such.

## Test results
Run `node test.js` using Node.js 18+ to repeat the automated checks. The included `test-results.txt` records successful checks of initial balance, stopped state, BUY, HOLD, SELL, duplicate-candle protection, PnL, reset and finite 20-step model output. The deterministic wallet test bought 25 BTC at a fixture price of 100 and sold at 110, producing 250 dummy USDT PnL. These are unit-test fixtures, not market trades. The automated checks were rerun successfully when preparing this submission. The screenshots below document a local browser run with the dashboard reporting Live Binance public candles; the endpoint response was not independently captured.

### Live test evidence — December 6, 2026
The browser dashboard was tested with Live Binance selected, a 1-second candle interval, 100 requested candles, a 20-candle lookback, a 20-step forecast and a ±0.05% signal threshold. All orders used dummy funds only.

#### 1A. Initial dummy account
![Initial dummy account](screenshots/01-initial.png)

The stopped bot displayed 10,000.00 USDT, 0 BTC, 10,000.00 USDT equity and zero net PnL.

#### 1B. Updated dummy account
![Updated dummy account](screenshots/01-updated.png)

After the bot executed simulated trades, the running dashboard showed 10,005.72 USDT, 0 BTC and a positive net PnL of 5.72 USDT (0.0572% of starting capital). The position was holding cash. The forecast change of −0.03296% was inside the threshold band, and the bot displayed HOLD.

#### 2. Simulated trade execution log
![Trade execution log](screenshots/02-trades.png)

Selected orders from the visible trade log (local time):

| Time | Side | Execution price (USDT) | BTC quantity | Forecast change | Remaining USDT | BTC balance | Equity (USDT) |
|---|---|---:|---:|---:|---:|---:|---:|
| 4:38:26 PM | BUY | 43,883.88 | 0.00240607 | +0.06227% | 316.76 | 0.22060939 | 9,997.96 |
| 4:38:46 PM | SELL | 43,919.04 | 0.22060939 | −0.06302% | 10,005.72 | 0.00000000 | 10,005.72 |
| 4:39:27 PM | BUY | 43,958.13 | 0.05690481 | +0.28115% | 7,504.29 | 0.05690481 | 10,005.72 |
| 4:39:41 PM | BUY | 43,986.84 | 0.02399105 | +0.34518% | 3,165.87 | 0.15558233 | 10,009.45 |

The BUY orders exceeded the positive threshold and used 25% of remaining cash. The SELL order crossed the negative threshold and liquidated the held BTC. At the latest visible order, marked-to-market equity was 10,009.45 USDT, corresponding to net PnL of 9.45 USDT (0.0945%). This is an observed snapshot, not a final realized return.

#### 3A. LSTM forecast chart
![LSTM forecast chart](screenshots/03-forecast.png)

The chart shows a last close of 43,972.25 USDT and a 20-step forecast of 44,127.27 USDT, corresponding to an expected increase of 0.35255%. The displayed one-step prediction check covered 100 candles: LSTM MAPE was 0.01248%, compared with 0.00905% for the repeat-last-close baseline. The LSTM had a higher error than the baseline in this snapshot; the low absolute error does not establish superior predictive performance or profitability.

#### 3B. Live LSTM cell and unrolled network visualizations
![Live LSTM cell and unrolled network](screenshots/03-network.png)

The live cell displays the input, forget, input and output gates, candidate state, cell state, hidden state and prediction. The captured forget gate is 0.900, input gate is 1.000, candidate is 1.000, output gate is 0.734, cell state is 2.490 and hidden state is 0.724. The unrolled view displays sequential cells and their hidden and cell states, illustrating how information flows across time steps. The chart and network panels are documented in separate screenshots rather than a single simultaneous capture.

### Test conclusion
The captured browser run demonstrates initial and updated account state, automated BUY and SELL execution, a HOLD decision, and forecast rendering. The automated tests also cover reset and duplicate-candle protection. The additional network screenshot documents the live gate and unrolled-cell visualizations. All three requested evidence categories are covered, although the forecast and network panels are shown separately. The observed simulated gain is specific to the test interval and excludes fees and slippage.

## Limitations
The small LSTM is not a reliable market predictor; random initialization and market noise affect forecasts. The simulation ignores transaction fees, liquidity and slippage. Browser timers and public endpoint availability affect data updates. The network diagram is a simplified visualization. This is not financial advice.

## Submission
Create a public GitHub repository, upload all project files including real screenshots and updated README, verify embedded images render, then submit the public repository URL on MOLE (course 9867, section 2). The ZIP alone is not the required final submission.
