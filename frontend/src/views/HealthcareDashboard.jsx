
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ScatterChart, Scatter, ZAxis } from 'recharts';
import { Activity, Users, AlertTriangle, Database, Dna, ArrowLeft } from 'lucide-react';
import PatientDetailsModal from '../components/PatientDetailsModal';
import SurvivalChart from '../components/SurvivalChart';
import SignalChart from '../components/SignalChart';

const HealthcareDashboard = () => {
    const [stats, setStats] = useState(null);
    const [patients, setPatients] = useState([]);
    const [clusters, setClusters] = useState([]);
    const [survivalData, setSurvivalData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [selectedPatient, setSelectedPatient] = useState(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                // Determine API base URL. Use 8001 if backend is on 8001, or relative if proxied.
                // Hardcoding 8001 based on current setup.
                const API_BASE = 'http://localhost:8001/api';

                const statsRes = await fetch(`${API_BASE}/dashboard/summary`);
                const statsData = await statsRes.json();
                setStats(statsData);

                const patientsRes = await fetch(`${API_BASE}/patients`);
                const patientsData = await patientsRes.json();
                setPatients(patientsData);

                const clusterRes = await fetch(`${API_BASE}/analysis/clustering`);
                const clusterData = await clusterRes.json();
                setClusters(clusterData);

                const survRes = await fetch(`${API_BASE}/analysis/survival`);
                const survData = await survRes.json();
                setSurvivalData(survData);

                setLoading(false);
            } catch (error) {
                console.error("Error fetching data:", error);
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    if (loading) return <div className="flex items-center justify-center h-screen text-matrix-blue text-xl">Loading MA-H Clinical Optimizer...</div>;

    return (
        <div className="min-h-screen bg-gray-50 font-sans text-matrix-dark">
            {/* Header */}
            <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-10">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
                    <div className="flex items-center gap-4">
                        <Link to="/" className="text-gray-400 hover:text-matrix-teal transition-colors">
                            <ArrowLeft size={24} />
                        </Link>
                        <div className="flex items-center gap-3">
                            <img src="/matrix-logo.png" alt="MATRiX" className="h-8 w-auto" />
                            <div className="h-8 w-px bg-gray-300"></div>
                            <div>
                                <h1 className="text-xl font-bold text-matrix-blue tracking-tight">MA-H Clinical</h1>
                                <p className="text-xs text-gray-500 font-medium">Outcome Optimizer</p>
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <span className="bg-teal-50 text-matrix-teal text-xs font-semibold px-2.5 py-0.5 rounded border border-teal-200">System Active</span>
                        <div className="h-8 w-8 rounded-full bg-matrix-blue text-white flex items-center justify-center font-bold">DR</div>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

                {/* Key Metrics */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    <StatCard icon={<Users />} title="Total Patients Analyzed" value={stats?.total_patients} color="text-blue-600" />
                    <StatCard icon={<AlertTriangle />} title="High Risk Readmission" value={stats?.high_risk_patients} color="text-red-600" alert />
                    <StatCard icon={<Dna />} title="Genomic Samples (LUAD)" value={stats?.luad_samples} color="text-purple-600" />
                    <StatCard icon={<Database />} title="Avg Survival (Days)" value={stats?.avg_survival_days?.toFixed(1)} color="text-green-600" />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                    {/* Risk Stratification Table */}
                    <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center bg-gray-50">
                            <div>
                                <h2 className="text-lg font-semibold text-gray-800">Real-time Risk Stratification</h2>
                                <p className="text-xs text-gray-500">Click row for XAI Analysis</p>
                            </div>
                            <button className="text-sm text-matrix-blue hover:text-matrix-check font-medium">Export Report</button>
                        </div>
                        <div className="overflow-x-auto max-h-[400px]">
                            <table className="w-full text-sm text-left">
                                <thead className="text-xs text-gray-700 uppercase bg-gray-50 sticky top-0">
                                    <tr>
                                        <th className="px-6 py-3">Patient ID</th>
                                        <th className="px-6 py-3">Age</th>
                                        <th className="px-6 py-3">Diagnoses</th>
                                        <th className="px-6 py-3">Risk Score</th>
                                        <th className="px-6 py-3">Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {patients.map((p) => (
                                        <tr
                                            key={p.PatientID}
                                            onClick={() => setSelectedPatient(p)}
                                            className="bg-white border-b hover:bg-blue-50 cursor-pointer transition-colors"
                                        >
                                            <td className="px-6 py-4 font-medium text-gray-900">{p.PatientID}</td>
                                            <td className="px-6 py-4">{p.Age}</td>
                                            <td className="px-6 py-4">
                                                {p.Diabetes ? <span className="m-1 px-2 py-0.5 rounded bg-yellow-100 text-yellow-800">Dia</span> : null}
                                                {p.HeartFailure ? <span className="m-1 px-2 py-0.5 rounded bg-red-100 text-red-800">HF</span> : null}
                                                {!p.Diabetes && !p.HeartFailure && <span className="text-gray-400">-</span>}
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="w-full bg-gray-200 rounded-full h-2.5">
                                                    <div className={`h-2.5 rounded-full ${p.RiskScore > 0.7 ? 'bg-red-600' : (p.RiskScore > 0.3 ? 'bg-yellow-400' : 'bg-green-500')}`} style={{ width: `${p.RiskScore * 100}%` }}></div>
                                                </div>
                                                <span className="text-xs text-gray-500 mt-1 inline-block">{(p.RiskScore * 100).toFixed(1)}%</span>
                                            </td>
                                            <td className="px-6 py-4">
                                                {p.RiskScore > 0.7
                                                    ? <span className="bg-red-100 text-red-800 text-xs font-medium px-2.5 py-0.5 rounded border border-red-400">High</span>
                                                    : (p.RiskScore > 0.3
                                                        ? <span className="bg-yellow-100 text-yellow-800 text-xs font-medium px-2.5 py-0.5 rounded border border-yellow-400">Medium</span>
                                                        : <span className="bg-green-100 text-green-800 text-xs font-medium px-2.5 py-0.5 rounded border border-green-400">Low</span>
                                                    )
                                                }
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <div className="flex flex-col gap-6">
                        {/* Signal Detection */}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 flex flex-col">
                            <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
                                <h2 className="text-lg font-semibold text-gray-800">Anomaly Detection</h2>
                                <p className="text-xs text-gray-500 mt-1">Real-time habit signal processing</p>
                            </div>
                            <div className="p-4 flex-1">
                                <SignalChart />
                                <div className="mt-2 p-2 bg-red-50 text-red-700 text-xs rounded border border-red-200">
                                    <strong>Alert:</strong> Anomalous spike detected on Jan 22.
                                </div>
                            </div>
                        </div>

                        {/* Genomic Clustering */}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 flex flex-col">
                            <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
                                <h2 className="text-lg font-semibold text-gray-800">Genomic Clustering</h2>
                                <p className="text-xs text-gray-500 mt-1">t-SNE Projection</p>
                            </div>
                            <div className="p-4 flex-1">
                                <ResponsiveContainer width="100%" height={200}>
                                    <ScatterChart margin={{ top: 10, right: 10, bottom: 0, left: 0 }}>
                                        <XAxis type="number" dataKey="x" hide />
                                        <YAxis type="number" dataKey="y" hide />
                                        <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                                        <Scatter name="Patients" data={clusters} fill="#0a9396" shape="circle" />
                                    </ScatterChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Survival Analysis Section */}
                <div className="mt-8 bg-white rounded-xl shadow-sm border border-gray-200">
                    <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
                        <h2 className="text-lg font-semibold text-gray-800">Survival Analysis (Kaplan-Meier)</h2>
                        <p className="text-xs text-gray-500 mt-1">Probability of survival over time by Cancer Stage</p>
                    </div>
                    <div className="p-6">
                        {survivalData && <SurvivalChart data={survivalData} />}
                    </div>
                </div>

            </main>

            <PatientDetailsModal patient={selectedPatient} onClose={() => setSelectedPatient(null)} />
        </div>
    );
};

const StatCard = ({ icon, title, value, color, alert }) => (
    <div className={`bg-white rounded-xl shadow-sm p-6 border border-gray-200 flex items-start justify-between ${alert ? 'border-red-200 ring-4 ring-red-50' : ''}`}>
        <div>
            <p className="text-sm font-medium text-gray-500 mb-1">{title}</p>
            <h3 className="text-3xl font-bold text-gray-800">{value}</h3>
        </div>
        <div className={`p-3 rounded-lg bg-gray-50 ${color}`}>
            {React.cloneElement(icon, { size: 24 })}
        </div>
    </div>
);

export default HealthcareDashboard;
