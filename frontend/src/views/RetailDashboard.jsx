
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ShoppingBag, AlertOctagon, TrendingUp, Package, Truck, Database } from 'lucide-react';
import { ComposedChart, Line, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const RetailDashboard = () => {
    const [forecast, setForecast] = useState([]);
    const [inventory, setInventory] = useState([]);
    const [vendors, setVendors] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const API_BASE = 'http://localhost:8001/api/retail';

                const fRes = await fetch(`${API_BASE}/forecast`);
                setForecast(await fRes.json());

                const iRes = await fetch(`${API_BASE}/inventory`);
                setInventory(await iRes.json());

                const vRes = await fetch(`${API_BASE}/vendors`);
                setVendors(await vRes.json());

                setLoading(false);
            } catch (err) {
                console.error(err);
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const lowStockCount = inventory.filter(i => i.status === 'Low Stock').length;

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
                                <h1 className="text-xl font-bold text-matrix-blue tracking-tight">MA-R eTerrazzo</h1>
                                <p className="text-xs text-gray-500 font-medium">Inventory & Supply Chain</p>
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <button className="text-sm font-semibold text-matrix-teal hover:text-teal-700">Vendor Portal</button>
                        <div className="h-9 w-9 rounded-full bg-purple-600 text-white flex items-center justify-center font-bold text-sm">RM</div>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-4 py-8">

                {/* Stats Row */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 flex items-center justify-between">
                        <div>
                            <div className="text-sm text-gray-500">Predicted Sales (Next Month)</div>
                            <div className="text-2xl font-bold text-gray-800">
                                ${forecast.length > 0 ? forecast[forecast.length - 1].sales.toLocaleString() : '-'}
                            </div>
                        </div>
                        <div className="p-3 bg-blue-50 text-blue-600 rounded-lg"><TrendingUp /></div>
                    </div>
                    <div className={`bg-white p-6 rounded-xl shadow-sm border flex items-center justify-between ${lowStockCount > 0 ? 'border-red-200 ring-2 ring-red-50' : 'border-gray-200'}`}>
                        <div>
                            <div className="text-sm text-gray-500">Low Stock Alerts</div>
                            <div className="text-2xl font-bold text-red-600">{lowStockCount} Items</div>
                        </div>
                        <div className="p-3 bg-red-50 text-red-600 rounded-lg"><AlertOctagon /></div>
                    </div>
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 flex items-center justify-between">
                        <div>
                            <div className="text-sm text-gray-500">Active Vendors</div>
                            <div className="text-2xl font-bold text-gray-800">{vendors.length} Partners</div>
                        </div>
                        <div className="p-3 bg-purple-50 text-purple-600 rounded-lg"><Truck /></div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

                    {/* Forecast Chart */}
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                        <h3 className="text-lg font-bold mb-4">Sales Analytics & Forecast</h3>
                        <ResponsiveContainer width="100%" height={300}>
                            <ComposedChart data={forecast}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="date" />
                                <YAxis />
                                <Tooltip />
                                <Legend />
                                <Bar dataKey="sales" fill="#8884d8" name="Sales Volume" />
                                <Line type="monotone" dataKey="sales" stroke="#ff7300" name="Trend" />
                            </ComposedChart>
                        </ResponsiveContainer>
                    </div>

                    {/* Inventory Table */}
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-bold">Dynamic Inventory Alerts</h3>
                            <button className="text-sm text-purple-600 font-medium">Auto-Reorder All</button>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left">
                                <thead className="bg-gray-50 text-gray-500">
                                    <tr>
                                        <th className="px-3 py-2">Product</th>
                                        <th className="px-3 py-2">Stock</th>
                                        <th className="px-3 py-2">Status</th>
                                        <th className="px-3 py-2">Rec. Order</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {inventory.map((item, idx) => (
                                        <tr key={idx} className="border-b last:border-0 hover:bg-gray-50">
                                            <td className="px-3 py-3">
                                                <div className="font-medium text-gray-900">{item.name}</div>
                                                <div className="text-xs text-gray-500">{item.sku}</div>
                                            </td>
                                            <td className="px-3 py-3">{item.stock}</td>
                                            <td className="px-3 py-3">
                                                {item.status === 'Low Stock'
                                                    ? <span className="bg-red-100 text-red-800 px-2 py-1 rounded-full text-xs font-bold">Low Stock</span>
                                                    : <span className="text-green-600 flex items-center gap-1"><Package size={12} /> OK</span>
                                                }
                                            </td>
                                            <td className="px-3 py-3 font-medium">
                                                {item.recommended_order > 0 ? <span className="text-purple-600 font-bold">+{item.recommended_order}</span> : '-'}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Vendor Matrix */}
                    <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                        <h3 className="text-lg font-bold mb-4">Vendor Performance Matrix</h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            {vendors.map((v, idx) => (
                                <div key={idx} className="border border-gray-100 rounded-lg p-4 bg-gray-50">
                                    <div className="font-bold text-gray-900 mb-2">{v.name}</div>
                                    <div className="space-y-1 text-sm">
                                        <div className="flex justify-between">
                                            <span className="text-gray-500">Fulfillment Speed</span>
                                            <span className="font-medium">{v.fulfillment_speed}/10</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-500">Reliability</span>
                                            <span className="font-medium">{v.reliability}%</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-500">Quality Score</span>
                                            <span className="font-medium text-green-600">{v.quality}/5.0</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                </div>
            </main>
        </div>
    );
};

export default RetailDashboard;
