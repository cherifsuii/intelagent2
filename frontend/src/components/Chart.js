import React from 'react';
import Plot from 'react-plotly.js';

const METRIC_CONFIG = {
  '4. close': { name: 'Closing Price', unit: 'USD' },
  '5. adjusted close': { name: 'Adjusted Close', unit: 'USD' },
  '6. volume': { name: 'Volume', unit: '' },
};

const Chart = ({ data, metric, normalize }) => {
  if (!data) {
    return <div style={{textAlign: 'center', padding: '20px'}}>Select tickers and click Compare to see the chart.</div>;
  }

  const selectedMetric = METRIC_CONFIG[metric] || { name: 'Selected Metric', unit: ''};
  const shouldNormalize = normalize && metric !== '6. volume';

  const plotData = Object.keys(data)
    .filter(ticker => data[ticker] && data[ticker]['Time Series (Daily)'])
    .map(ticker => {
      const timeSeries = data[ticker]['Time Series (Daily)'];
      const dates = Object.keys(timeSeries).reverse(); // Reverse once for chronological order
      let values = dates.map(date => parseFloat(timeSeries[date][metric]));

      if (shouldNormalize && values.length > 0) {
        const firstValue = values[0];
        values = values.map(v => (v / firstValue) * 100);
      }

      return {
        x: dates,
        y: values,
        type: 'scatter',
        mode: 'lines',
        name: ticker,
      };
    });

  const hasError = Object.keys(data).some(ticker => data[ticker].error);
  if (plotData.length === 0 && hasError) {
      const errorMessages = Object.keys(data)
                                .filter(ticker => data[ticker].error)
                                .map(ticker => `${ticker}: ${data[ticker].error}`)
                                .join(', ');
      return <div style={{color: 'red', textAlign: 'center'}}>Error fetching data: {errorMessages}</div>
  }

  if (plotData.length === 0) {
      return <div style={{color: 'red', textAlign: 'center'}}>Could not find valid time series data to plot. Check if the tickers are correct.</div>
  }

  const yAxisTitle = shouldNormalize
    ? `Normalized Performance (Base 100)`
    : `${selectedMetric.name} ${selectedMetric.unit ? `(${selectedMetric.unit})` : ''}`;

  return (
    <Plot
      data={plotData}
      layout={{
        title: `Stock ${selectedMetric.name} Comparison`,
        xaxis: {
          title: 'Date',
          type: 'date',
          tickformat: '%Y-%m-%d',
          autorange: true,
        },
        yaxis: {
          title: yAxisTitle,
          autorange: true,
        },
        autosize: true,
        legend: {
          x: 0.5,
          xanchor: 'center',
          y: -0.2,
          orientation: 'h'
        },
        margin: {
          l: 70,
          r: 50,
          b: 100,
          t: 50,
        }
      }}
      style={{ width: '100%', minHeight: '450px' }}
      useResizeHandler={true}
    />
  );
};

export default Chart;
