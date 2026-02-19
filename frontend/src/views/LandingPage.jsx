import React from 'react';
import { Link } from 'react-router-dom';
import { Activity, TrendingUp, ShoppingBag, ArrowRight } from 'lucide-react';

const LandingPage = () => {
    return (
        <div className="min-h-screen bg-gray-50/50 font-sans text-matrix-dark flex flex-col">
            {/* Minimal Header */}
            <header className="bg-white border-b border-gray-200">
                <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <img src="/matrix-logo.png" alt="MATRiX" className="h-8 w-auto" />
                        <div className="h-6 w-px bg-gray-300"></div>
                        <span className="text-lg font-semibold text-matrix-blue tracking-wide">Intelligence Suite</span>
                    </div>
                    <div className="text-sm font-medium text-gray-500">
                        Enterprise Portal
                    </div>
                </div>
            </header>

            {/* Main Content - Centered App Grid */}
            <main className="flex-1 flex items-center justify-center p-6">
                <div className="max-w-7xl w-full">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {/* Finance App Card */}
                        <AppCard
                            to="/finance"
                            title="MA-F RiskSense"
                            subtitle="Financial Risk & Strategy"
                            icon={<TrendingUp className="h-8 w-8 text-white" />}
                            iconBg="bg-matrix-teal"
                            description="Credit risk modeling and automated decisioning engine."
                        />

                        {/* Retail App Card */}
                        <AppCard
                            to="/retail"
                            title="MA-R eTerrazzo"
                            subtitle="Supply Chain Intelligence"
                            icon={<ShoppingBag className="h-8 w-8 text-white" />}
                            iconBg="bg-purple-600"
                            description="Inventory optimization and demand forecasting system."
                        />

                        {/* Healthcare App Card */}
                        <AppCard
                            to="/healthcare"
                            title="MA-H Clinical"
                            subtitle="Outcome Optimization"
                            icon={<Activity className="h-8 w-8 text-white" />}
                            iconBg="bg-blue-600"
                            description="Patient outcome analysis and survival prediction models."
                        />
                    </div>
                </div>
            </main>

            {/* Simple Footer */}
            <footer className="text-center py-6 text-xs text-gray-400">
                &copy; 2026 MATRiX Analytics Corporation. Authorized Access Only.
            </footer>
        </div>
    );
};

const AppCard = ({ to, title, subtitle, icon, iconBg, description }) => (
    <Link to={to} className="group bg-white rounded-2xl p-8 shadow-sm border border-gray-100 hover:shadow-xl hover:border-matrix-teal/20 hover:-translate-y-1 transition-all duration-300 flex flex-col items-start h-full">
        <div className={`h-16 w-16 rounded-2xl ${iconBg} flex items-center justify-center shadow-md mb-6 group-hover:scale-105 transition-transform`}>
            {icon}
        </div>

        <h3 className="text-2xl font-bold text-gray-900 mb-2 group-hover:text-matrix-teal transition-colors">{title}</h3>
        <p className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-4">{subtitle}</p>
        <p className="text-gray-600 leading-relaxed mb-8">
            {description}
        </p>

        <div className="mt-auto flex items-center gap-2 text-matrix-blue font-bold group-hover:text-matrix-teal transition-colors">
            Launch Application <ArrowRight size={18} />
        </div>
    </Link>
);

export default LandingPage;
