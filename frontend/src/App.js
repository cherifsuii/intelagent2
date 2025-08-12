import React, { useState } from 'react';
import Chart from './components/Chart';

function App() {
  const [tickerInput, setTickerInput] = useState('');
  const [tickers, setTickers] = useState(['AAPL', 'MSFT']); // Default tickers for easier testing
  const [startDate, setStartDate] = useState('2023-01-01');
  const [endDate, setEndDate] = useState('2023-12-31');

  const addTicker = () => {
    const newTicker = tickerInput.toUpperCase();
    if (newTicker && !tickers.includes(newTicker)) {
      setTickers([...tickers, newTicker]);
      setTickerInput('');
    }
  };

  const removeTicker = (tickerToRemove) => {
    setTickers(tickers.filter(ticker => ticker !== tickerToRemove));
  };

  const [metric, setMetric] = useState('5. adjusted close'); // Default to adjusted close
  const [normalize, setNormalize] = useState(false);
  const [chartData, setChartData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleCompare = async () => {
    if (tickers.length === 0) {
      setError('Please add at least one ticker.');
      return;
    }
    setError('');
    setLoading(true);
    setChartData(null);

    try {
      const tickerString = tickers.join(',');
      const API_URL = process.env.REACT_APP_API_URL || ''; // Fallback for local dev proxy
      const response = await fetch(`${API_URL}/api/data?tickers=${tickerString}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();

      // You might want to add more sophisticated error checking here
      // For example, checking if the API key limit is reached
      if (data.Note) {
          setError('API call frequency limit reached. Please wait a minute and try again.');
          setChartData(null);
      } else {
          setChartData(data);
      }

    } catch (e) {
      setError('Failed to fetch data. Is the backend server running?');
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ fontFamily: 'Arial, sans-serif', padding: '20px', maxWidth: '800px', margin: 'auto' }}>
      <header style={{ textAlign: 'center', marginBottom: '40px' }}>
        <h1>Financial Market Data Comparator</h1>
        <p>Enter stock tickers to compare their historical performance.</p>
      </header>

      <div style={{ marginBottom: '20px', display: 'flex', gap: '10px' }}>
        <input
          type="text"
          value={tickerInput}
          onChange={(e) => setTickerInput(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && addTicker()}
          placeholder="e.g., GOOGL"
          style={{ padding: '10px', flexGrow: 1, border: '1px solid #ccc', borderRadius: '4px' }}
        />
        <button onClick={addTicker} style={{ padding: '10px 20px', border: 'none', backgroundColor: '#007bff', color: 'white', borderRadius: '4px', cursor: 'pointer' }}>
          Add Ticker
        </button>
      </div>

      <div style={{ marginBottom: '30px' }}>
        <strong>Selected Tickers:</strong>
        <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '10px' }}>
          {tickers.map((ticker) => (
            <li key={ticker} style={{ display: 'flex', alignItems: 'center', backgroundColor: '#f0f0f0', padding: '5px 10px', borderRadius: '4px' }}>
              {ticker}
              <button onClick={() => removeTicker(ticker)} style={{ marginLeft: '10px', border: 'none', background: 'transparent', color: '#ff4d4d', cursor: 'pointer', fontSize: '16px' }}>
                &times;
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div style={{ marginBottom: '30px', display: 'flex', gap: '20px', alignItems: 'center' }}>
        <label>
          Start Date:
          <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} style={{ marginLeft: '10px', padding: '8px', border: '1px solid #ccc', borderRadius: '4px' }}/>
        </label>
        <label>
          End Date:
          <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} style={{ marginLeft: '10px', padding: '8px', border: '1px solid #ccc', borderRadius: '4px' }}/>
        </label>
      </div>

      <div style={{ marginBottom: '20px', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '40px', flexWrap: 'wrap' }}>
        <div>
          <strong>Select Metric:</strong>
          <div style={{ marginTop: '10px', display: 'flex', gap: '15px' }}>
            <label><input type="radio" value="5. adjusted close" checked={metric === '5. adjusted close'} onChange={(e) => setMetric(e.target.value)} /> Adj. Close</label>
            <label><input type="radio" value="4. close" checked={metric === '4. close'} onChange={(e) => setMetric(e.target.value)} /> Close</label>
            <label><input type="radio" value="6. volume" checked={metric === '6. volume'} onChange={(e) => setMetric(e.target.value)} /> Volume</label>
          </div>
        </div>
        <div>
          <strong>Options:</strong>
          <div style={{ marginTop: '10px' }}>
            <label>
              <input type="checkbox" checked={normalize} onChange={(e) => setNormalize(e.target.checked)} />
              Normalize Data (Show % Change)
            </label>
          </div>
        </div>
      </div>

      <div style={{ textAlign: 'center', marginTop: '20px' }}>
        <button onClick={handleCompare} disabled={loading} style={{ padding: '12px 30px', border: 'none', backgroundColor: '#28a745', color: 'white', borderRadius: '4px', cursor: 'pointer', fontSize: '18px', opacity: loading ? 0.6 : 1 }}>
          {loading ? 'Loading...' : 'Compare'}
        </button>
      </div>

      <div style={{ marginTop: '40px' }}>
        {error && (
          <div style={{ color: 'red', textAlign: 'center', marginBottom: '20px' }}>
            <p>{error}</p>
          </div>
        )}
        {loading && <div style={{textAlign: 'center'}}><p>Loading chart...</p></div>}
        {chartData && !loading && (
          <div style={{border: '1px solid #ddd', borderRadius: '5px', padding: '10px'}}>
            <Chart data={chartData} metric={metric} normalize={normalize} />
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
