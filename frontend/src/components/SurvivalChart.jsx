
import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const SurvivalChart = ({ data }) => {
    // Transform data for chart if needed, or assume data is passed correctly by stage
    // data structure: { "I": [{time: 0, prob: 1}, ...], "II": ... }

    // Need to merge into a single array for Recharts if we want multiple lines, 
    // or use multiple line components. Recharts prefers array of objects with keys for each line.

    // Let's normalize the data. Get all unique time points, then interpolate or just plotting separate lines requires a bit of data massaging for Recharts if times don't align.
    // For simplicity mock: We will just take the longest Stage I time series and map others if possible, or just plot one representative stage for demo if complexity is high.
    // Better approach for Recharts:
    // [ { time: 10, stage1: 0.9, stage2: 0.8 }, { time: 20, ... } ]

    // Simplified transformation
    const stages = Object.keys(data);
    const colors = ["#0a9396", "#ee9b00", "#ae2012", "#94d2bd"];

    // Flatten for simple Line chart? No, specific structure needed.
    // We will map the first stage effectively and try to overlay.
    // Actually, Recharts allows multiple data sources if we compose carefully, but standard is one data array.

    // Let's create a unified timeline from Stage 1 for the X axis, and lookup other stages. 
    // This is a naive KM plot implementation for the demo.

    const baseStage = data['I'] || [];
    const chartData = baseStage.map((point, index) => {
        const entry = { time: point.time, Stage_I: point.prob };
        stages.forEach(stage => {
            if (stage !== 'I' && data[stage][index]) {
                entry[`Stage_${stage}`] = data[stage][index].prob;
            }
        });
        return entry;
    });

    return (
        <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eee" />
                <XAxis dataKey="time" type="number" label={{ value: 'Days', position: 'insideBottomRight', offset: -5 }} />
                <YAxis label={{ value: 'Survival Prob', angle: -90, position: 'insideLeft' }} domain={[0, 1]} />
                <Tooltip contentStyle={{ fontSize: '12px' }} />
                <Legend />
                {stages.map((stage, idx) => (
                    <Line
                        key={stage}
                        type="stepAfter"
                        dataKey={`Stage_${stage}`}
                        stroke={colors[idx % colors.length]}
                        dot={false}
                        strokeWidth={2}
                        name={`Stage ${stage}`}
                    />
                ))}
            </LineChart>
        </ResponsiveContainer>
    );
};

export default SurvivalChart;
