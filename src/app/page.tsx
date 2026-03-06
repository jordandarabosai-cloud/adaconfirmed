'use client';

import { useState } from 'react';

export default function Home() {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<any>(null);
  const [error, setError] = useState('');

  const handleScan = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setReport(null);
    setError('');

    try {
      const res = await fetch('/api/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setReport(data);
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">ADA Compliance Scanner</h1>
          <p className="text-lg text-gray-600">Enter a website URL to scan for accessibility violations.</p>
        </div>

        <form onSubmit={handleScan} className="bg-white p-6 rounded-lg shadow-md mb-8">
          <div className="flex flex-col sm:flex-row gap-4">
            <input
              type="url"
              placeholder="https://example.com"
              required
              className="flex-grow p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 outline-none"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
            />
            <button
              type="submit"
              disabled={loading}
              className={`px-6 py-3 rounded-md text-white font-medium ${
                loading ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'
              }`}
            >
              {loading ? 'Scanning...' : 'Scan Website'}
            </button>
          </div>
          {error && <p className="mt-4 text-red-600 text-sm">{error}</p>}
        </form>

        {report && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div className="bg-white p-6 rounded-lg shadow-sm text-center">
                <p className="text-sm text-gray-500 uppercase font-semibold">Violations</p>
                <p className="text-3xl font-bold text-red-600">{report.violations.length}</p>
              </div>
              <div className="bg-white p-6 rounded-lg shadow-sm text-center">
                <p className="text-sm text-gray-500 uppercase font-semibold">Passes</p>
                <p className="text-3xl font-bold text-green-600">{report.passes.length}</p>
              </div>
              <div className="bg-white p-6 rounded-lg shadow-sm text-center">
                <p className="text-sm text-gray-500 uppercase font-semibold">Incomplete</p>
                <p className="text-3xl font-bold text-yellow-600">{report.incomplete.length}</p>
              </div>
            </div>

            {report.violations.length > 0 && (
              <div className="bg-white rounded-lg shadow-sm overflow-hidden">
                <div className="px-6 py-4 bg-red-50 border-b border-red-100">
                  <h2 className="text-lg font-bold text-red-800">Violations Found</h2>
                </div>
                <div className="divide-y divide-gray-200">
                  {report.violations.map((v: any, idx: number) => (
                    <div key={idx} className="p-6">
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="text-md font-bold text-gray-900">{v.help}</h3>
                        <span className={`px-2 py-1 text-xs rounded uppercase font-bold ${
                          v.impact === 'critical' ? 'bg-red-100 text-red-700' :
                          v.impact === 'serious' ? 'bg-orange-100 text-orange-700' : 'bg-yellow-100 text-yellow-700'
                        }`}>
                          {v.impact}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mb-4">{v.description}</p>
                      <div className="bg-gray-50 p-3 rounded text-xs font-mono text-gray-700 overflow-x-auto">
                        {v.nodes.map((node: any, nIdx: number) => (
                          <div key={nIdx} className="mb-2 last:mb-0">
                            <strong>Selector:</strong> {node.target.join(', ')}
                            <br />
                            <strong>Code:</strong> <code>{node.html}</code>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
