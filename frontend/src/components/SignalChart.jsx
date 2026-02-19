
import React, { useEffect, useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';

const SignalChart = () => {
    const [data, setData] = useState([]);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const res = await fetch('http://localhost:8001/api/analysis/signal');
                const result = await res.json();
                setData(result);
            } catch (err) {
                console.error(err);
            }
        };
        fetchData();
    }, []);

    return (
        <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <defs>
                    <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#0a9396" stopOpacity={0.8} />
                        <stop offset="95%" stopColor="#0a9396" stopOpacity={0} />
                    </linearGradient>
                </defs>
                <XAxis dataKey="date" hide />
                <YAxis domain={[0, 'auto']} hide />
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <Tooltip />
                <ReferenceLine y={0.2} label="Threshold" stroke="red" strokeDasharray="3 3" />
                <Area type="monotone" dataKey="value" stroke="#0a9396" fillOpacity={1} fill="url(#colorValue)" />
            </AreaChart>
        </ResponsiveContainer>
    );
};

export default SignalChart;
