from flask import Flask, jsonify, request
import requests
import time
import os

app = Flask(__name__)

# --- Cache Configuration ---
CACHE = {}
CACHE_EXPIRATION_SECONDS = 3600  # 1 hour

def is_cache_valid(cache_entry):
    """Check if a cache entry is still valid."""
    return (time.time() - cache_entry['timestamp']) < CACHE_EXPIRATION_SECONDS

# --- End Cache Configuration ---

@app.route('/')
def hello_world():
    return 'Hello, from Flask!'

# API Key is now read from an environment variable for security
ALPHA_VANTAGE_API_KEY = os.environ.get("ALPHA_VANTAGE_API_KEY")
ALPHA_VANTAGE_URL = 'https://www.alphavantage.co/query'

@app.route('/api/data')
def get_data():
    tickers_str = request.args.get('tickers')
    if not tickers_str:
        return jsonify({"error": "No tickers provided"}), 400

    tickers = tickers_str.split(',')
    all_data = {}

    for ticker in tickers:
        # Check cache first
        if ticker in CACHE and is_cache_valid(CACHE[ticker]):
            print(f"Serving '{ticker}' from cache.")
            all_data[ticker] = CACHE[ticker]['data']
            continue

        print(f"Fetching '{ticker}' from API.")
        params = {
            "function": "TIME_SERIES_DAILY_ADJUSTED",
            "symbol": ticker,
            "outputsize": "compact",
            "apikey": ALPHA_VANTAGE_API_KEY
        }
        try:
            response = requests.get(ALPHA_VANTAGE_URL, params=params)
            response.raise_for_status()
            data = response.json()

            # Don't cache API-level errors like invalid tickers
            if "Error Message" in data or "Note" in data:
                all_data[ticker] = data
            else:
                # Store successful responses in cache
                CACHE[ticker] = {
                    'timestamp': time.time(),
                    'data': data
                }
                all_data[ticker] = data

        except requests.exceptions.RequestException as e:
            return jsonify({"error": f"Failed to fetch data for {ticker}: {e}"}), 500
        except ValueError:
            return jsonify({"error": f"Failed to decode JSON for {ticker}"}), 500

    return jsonify(all_data)

if __name__ == '__main__':
    app.run(debug=True)
