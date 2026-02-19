
import React, { useEffect, useState } from 'react';
import { X, Activity, AlertTriangle, CheckCircle } from 'lucide-react';

const PatientDetailsModal = ({ patient, onClose }) => {
    const [details, setDetails] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDetails = async () => {
            try {
                const res = await fetch('http://localhost:8001/api/predict/severity', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(patient)
                });
                const data = await res.json();
                setDetails(data);
                setLoading(false);
            } catch (error) {
                console.error("Error fetching details", error);
                setLoading(false);
            }
        };

        if (patient) fetchDetails();
    }, [patient]);

    if (!patient) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full overflow-hidden animate-fadeIn">
                <div className="bg-matrix-blue px-6 py-4 flex justify-between items-center text-white">
                    <div className="flex items-center gap-3">
                        <Activity className="h-6 w-6" />
                        <div>
                            <h3 className="text-xl font-bold">Patient Analysis: {patient.PatientID}</h3>
                            <p className="text-xs opacity-80">AI-Driven Risk Factor Assessment</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="hover:bg-white/10 p-1 rounded-full"><X size={20} /></button>
                </div>

                <div className="p-6">
                    <div className="flex gap-6 mb-6">
                        <div className="flex-1 bg-gray-50 p-4 rounded-lg border border-gray-100">
                            <p className="text-sm text-gray-500">Demographics</p>
                            <div className="font-semibold text-gray-800">Age: {patient.Age}</div>
                            <div className="font-semibold text-gray-800">Gender: {patient.Gender}</div>
                        </div>
                        <div className="flex-1 bg-gray-50 p-4 rounded-lg border border-gray-100">
                            <p className="text-sm text-gray-500">Clinical History</p>
                            <div className="text-sm">Prev Admissions: {patient.PrevAdmissions}</div>
                            <div className="text-sm">LOS: {patient.LOS} days</div>
                        </div>
                    </div>

                    {loading ? (
                        <div className="text-center py-8 text-matrix-blue">Analyzing Clinical Factors...</div>
                    ) : (
                        <>
                            <div className="mb-6">
                                <h4 className="font-bold text-gray-800 mb-2 flex items-center gap-2">
                                    Risk Stratification
                                    <span className={`text-xs px-2 py-0.5 rounded border ${details?.risk_score > 0.7 ? 'bg-red-100 text-red-800 border-red-300' : 'bg-green-100 text-green-800 border-green-300'}`}>
                                        {details?.risk_level} ({(details?.risk_score * 100).toFixed(1)}%)
                                    </span>
                                </h4>
                                <div className="w-full bg-gray-200 rounded-full h-4">
                                    <div className={`h-4 rounded-full transition-all duration-1000 ${details?.risk_score > 0.7 ? 'bg-red-600' : 'bg-green-500'}`} style={{ width: `${details?.risk_score * 100}%` }}></div>
                                </div>
                            </div>

                            <div>
                                <h4 className="font-bold text-gray-800 mb-3">Explainable AI (XAI) Key Drivers</h4>
                                <div className="space-y-3">
                                    {details?.key_drivers && Object.entries(details.key_drivers).slice(0, 4).map(([key, impact], idx) => (
                                        <div key={key} className="flex items-center gap-3">
                                            <div className="w-8 text-xs font-bold text-gray-400">#{idx + 1}</div>
                                            <div className="flex-1">
                                                <div className="flex justify-between text-sm mb-1">
                                                    <span className="font-medium text-gray-700">{formatFeatureName(key)}</span>
                                                    <span className="text-gray-500">Impact: {(impact * 100).toFixed(1)}%</span>
                                                </div>
                                                <div className="w-full bg-gray-100 rounded-full h-1.5">
                                                    <div className="bg-matrix-check h-1.5 rounded-full" style={{ width: `${impact * 100 * 2}%` }}></div> {/* Scale for viz */}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

const formatFeatureName = (name) => {
    return name.replace(/_/g, ' ').replace(/([A-Z])/g, ' $1').trim();
};

export default PatientDetailsModal;
