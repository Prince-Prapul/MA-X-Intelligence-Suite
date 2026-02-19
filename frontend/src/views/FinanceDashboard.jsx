
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, TrendingUp, DollarSign, Activity, PieChart, Sliders } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';

const FinanceDashboard = () => {
    const [activeTab, setActiveTab] = useState('underwriting');

    // Underwriting State
    const [formData, setFormData] = useState({
        CreditScore: 700,
        AnnualIncome: 60000,
        DebtToIncome: 0.3,
        CreditHistoryYears: 8,
        OpenAccounts: 5,
        DerogatoryMarks: 0
    });
    const [scoreResult, setScoreResult] = useState(null);
    const [loadingScore, setLoadingScore] = useState(false);

    // Simulation State
    const [threshold, setThreshold] = useState(600);
    const [simResult, setSimResult] = useState(null);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: parseFloat(value) });
    };

    const fetchScore = async () => {
        setLoadingScore(true);
        try {
            const res = await fetch('http://localhost:8001/api/finance/score', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });
            const data = await res.json();
            setScoreResult(data);
        } catch (err) {
            console.error(err);
        }
        setLoadingScore(false);
    };

    const fetchSimulation = async (thr) => {
        try {
            const res = await fetch(`http://localhost:8001/api/finance/simulate?threshold=${thr}`);
            const data = await res.json();
            setSimResult(data);
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => {
        if (activeTab === 'simulation') {
            fetchSimulation(threshold);
        }
    }, [activeTab, threshold]);

    return (
        <div className="min-h-screen bg-gray-50 font-sans text-matrix-dark">
            <header className="bg-white shadow-sm border-b border-gray-200">
                <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
                    <div className="flex items-center gap-4">
                        <Link to="/" className="text-gray-400 hover:text-matrix-teal transition-colors">
                            <ArrowLeft size={24} />
                        </Link>
                        <div className="flex items-center gap-3">
                            <img src="/matrix-logo.png" alt="MATRiX" className="h-8 w-auto" />
                            <div className="h-8 w-px bg-gray-300"></div>
                            <div>
                                <h1 className="text-xl font-bold text-matrix-blue tracking-tight">MA-F RiskSense</h1>
                                <p className="text-xs text-gray-500 font-medium">Powered by AutoX / MRM</p>
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <span className="bg-teal-50 text-matrix-teal text-xs font-bold px-3 py-1 rounded-full border border-teal-100">Live Model</span>
                        <div className="h-9 w-9 rounded-full bg-matrix-blue text-white flex items-center justify-center font-bold text-sm">JS</div>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-4 py-8">
                {/* Tabs */}
                <div className="flex gap-4 mb-8 border-b border-gray-200">
                    <button
                        onClick={() => setActiveTab('underwriting')}
                        className={`px-4 py-2 font-medium ${activeTab === 'underwriting' ? 'text-green-600 border-b-2 border-green-600' : 'text-gray-500'}`}
                    >
                        Predictive Underwriting
                    </button>
                    <button
                        onClick={() => setActiveTab('simulation')}
                        className={`px-4 py-2 font-medium ${activeTab === 'simulation' ? 'text-green-600 border-b-2 border-green-600' : 'text-gray-500'}`}
                    >
                        Strategy Simulator
                    </button>
                </div>

                {activeTab === 'underwriting' && (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Input Form */}
                        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
                            <h3 className="text-lg font-bold mb-4 flex items-center gap-2"><Activity size={20} /> Applicant Data</h3>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Credit Score (300-850)</label>
                                    <input type="number" name="CreditScore" value={formData.CreditScore} onChange={handleInputChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500 sm:text-sm p-2 border" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Annual Income ($)</label>
                                    <input type="number" name="AnnualIncome" value={formData.AnnualIncome} onChange={handleInputChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500 sm:text-sm p-2 border" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Debt to Income (0.0 - 1.0)</label>
                                    <input type="number" name="DebtToIncome" step="0.01" value={formData.DebtToIncome} onChange={handleInputChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500 sm:text-sm p-2 border" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Credit History (Years)</label>
                                    <input type="number" name="CreditHistoryYears" value={formData.CreditHistoryYears} onChange={handleInputChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500 sm:text-sm p-2 border" />
                                </div>
                                <button onClick={fetchScore} disabled={loadingScore} className="w-full bg-green-600 text-white font-bold py-2 px-4 rounded hover:bg-green-700 transition-colors">
                                    {loadingScore ? 'Analyzing...' : 'Generate Risk Score'}
                                </button>
                            </div>
                        </div>

                        {/* Result Dashboard */}
                        <div className="lg:col-span-2 space-y-6">
                            {scoreResult ? (
                                <>
                                    <div className="bg-white rounded-xl shadow-sm p-8 border border-gray-200 text-center">
                                        <h2 className="text-gray-500 uppercase tracking-widest text-sm font-semibold mb-2">MATRiX Credit Score</h2>
                                        <div className="text-6xl font-extrabold text-green-600 mb-2">{scoreResult.matrix_score}</div>
                                        <div className="inline-block px-4 py-1 rounded-full text-sm font-bold bg-gray-100 text-gray-700 mb-4">
                                            Rating: {scoreResult.rating} | Prob. Default: {(scoreResult.probability_of_default * 100).toFixed(2)}%
                                        </div>
                                        <div className="w-full bg-gray-200 rounded-full h-4 max-w-md mx-auto">
                                            <div
                                                className={`h-4 rounded-full transition-all duration-1000 ${scoreResult.matrix_score > 700 ? 'bg-green-500' : (scoreResult.matrix_score > 500 ? 'bg-yellow-400' : 'bg-red-500')}`}
                                                style={{ width: `${scoreResult.matrix_score / 10}%` }}
                                            ></div>
                                        </div>
                                    </div>

                                    <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
                                        <h3 className="text-lg font-bold mb-4">XAI: Key Risk Drivers</h3>
                                        <ResponsiveContainer width="100%" height={250}>
                                            <BarChart data={Object.entries(scoreResult.drivers).map(([k, v]) => ({ name: k, value: v }))} layout="vertical" margin={{ left: 40 }}>
                                                <XAxis type="number" hide />
                                                <YAxis type="category" dataKey="name" width={120} tick={{ fontSize: 12 }} />
                                                <Tooltip />
                                                <Bar dataKey="value" fill="#16a34a" radius={[0, 4, 4, 0]} />
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </div>
                                </>
                            ) : (
                                <div className="h-full flex items-center justify-center text-gray-400 border-2 border-dashed border-gray-200 rounded-xl">
                                    Enter applicant data to generate score...
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {activeTab === 'simulation' && (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
                            <h3 className="text-lg font-bold mb-4 flex items-center gap-2"><Sliders size={20} /> Strategy Controls</h3>
                            <div className="space-y-6">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Approval Threshold (MATRiX Score)</label>
                                    <input
                                        type="range" min="300" max="900" step="10"
                                        value={threshold} onChange={(e) => setThreshold(parseInt(e.target.value))}
                                        className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                                    />
                                    <div className="flex justify-between text-xs text-gray-500 mt-1">
                                        <span>Lenient (300)</span>
                                        <span className="font-bold text-green-600 text-lg">{threshold}</span>
                                        <span>Strict (900)</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
                            {simResult && (
                                <>
                                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                                        <div className="text-gray-500 text-sm">Projected Revenue</div>
                                        <div className="text-2xl font-bold text-green-600">${simResult.projected_revenue.toLocaleString()}</div>
                                    </div>
                                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                                        <div className="text-gray-500 text-sm">Projected Credit Loss</div>
                                        <div className="text-2xl font-bold text-red-600">${simResult.projected_loss.toLocaleString()}</div>
                                    </div>
                                    <div className="col-span-2 bg-white p-6 rounded-xl shadow-sm border-t-4 border-green-500">
                                        <div className="flex justify-between items-center">
                                            <div>
                                                <div className="text-gray-500 text-sm font-medium uppercase">Net Profit Projection</div>
                                                <div className="text-4xl font-extrabold text-gray-800">${simResult.net_profit.toLocaleString()}</div>
                                            </div>
                                            <div className="text-right">
                                                <div className="text-sm">Approval Rate: <span className="font-bold">{(simResult.approval_rate * 100).toFixed(1)}%</span></div>
                                                <div className="text-sm">Default Rate: <span className="font-bold text-red-500">{(simResult.default_rate_projected * 100).toFixed(2)}%</span></div>
                                            </div>
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
};

export default FinanceDashboard;
