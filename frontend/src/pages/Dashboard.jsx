import React, { useState, useEffect } from 'react';
import StatsCard from '../components/StatsCard';
import AttendanceTable from '../components/AttendanceTable';
import { getAttendance, getStats, downloadCSV, resetAttendance } from '../services/api';
import toast, { Toaster } from 'react-hot-toast';
import { motion } from 'framer-motion';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const Dashboard = () => {
    const [attendanceData, setAttendanceData] = useState([]);
    const [stats, setStats] = useState({ total_entered: 0, currently_inside: 0 });
    const [chartData, setChartData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const fetchData = async () => {
        try {
            setRefreshing(true);
            const [records, statsData] = await Promise.all([
                getAttendance(),
                getStats()
            ]);
            
            // Notification logic for new scans
            if (attendanceData.length > 0 && records.length > attendanceData.length) {
                const newRecord = records[0]; // Assuming newest is first
                toast.success(`Welcome, ${newRecord.Name}!`, { icon: '👋' });
            }
            
            // Build chart data: Group records by hour for today's scans
            const hourlyCounts = {};
            records.forEach(r => {
                if (r.Status === 'In') {
                    const hour = r.Time.split(':')[0] + ':00';
                    hourlyCounts[hour] = (hourlyCounts[hour] || 0) + 1;
                }
            });
            
            // Format for strictly chronological order 08:00 to 20:00 or dynamic based on data
            const formattedChart = Object.keys(hourlyCounts).sort().map(hour => ({
                time: hour,
                entries: hourlyCounts[hour]
            }));
            
            setChartData(formattedChart.length ? formattedChart : [{time: '00:00', entries: 0}]);
            setAttendanceData(records);
            setStats(statsData);
        } catch (error) {
            console.error("Failed to load data", error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchData();
        
        // Auto-refresh every 10 seconds
        const interval = setInterval(fetchData, 10000);
        return () => clearInterval(interval);
    }, []);

    const handleRefresh = () => {
        fetchData();
    };

    const handleReset = async () => {
        if (window.confirm("Are you sure you want to clear all attendance data? This is useful for resetting the demo.")) {
            try {
                await resetAttendance();
                toast.success("Demo Data Reset!");
                fetchData();
            } catch (e) {
                toast.error("Failed to reset data");
            }
        }
    }

    return (
        <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="dashboard-container"
        >
            <Toaster position="top-right" />
            <header className="dashboard-header">
                <h1>🏆 Technofest Hub</h1>
                <div className="header-actions">
                    <button onClick={handleReset} className="btn-danger">
                        🗑️ Reset Demo
                    </button>
                    <button 
                        onClick={handleRefresh} 
                        className={`btn-refresh ${refreshing ? 'spinning' : ''}`}
                        disabled={refreshing}
                    >
                        🔄 Refresh
                    </button>
                    <button onClick={downloadCSV} className="btn-download">
                        ⬇️ Download CSV
                    </button>
                </div>
            </header>

            <div className="stats-grid">
                <StatsCard 
                    title="Currently Inside" 
                    value={stats.currently_inside} 
                    icon="🏠" 
                />
                <StatsCard 
                    title="Total Entered Today" 
                    value={stats.total_entered} 
                    icon="👥" 
                />
            </div>

            <section className="chart-section" style={{ marginBottom: '2.5rem', background: 'var(--bg-surface)', padding: '2rem', borderRadius: '20px', border: '1px solid var(--border-color)', boxShadow: '0 10px 30px rgba(0,0,0,0.2)' }}>
                <h2 style={{ fontSize: '1.4rem', marginBottom: '1.5rem', color: 'var(--text-main)' }}>📈 Live Entry Traffic</h2>
                <div style={{ width: '100%', height: 300 }}>
                    <ResponsiveContainer>
                        <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                            <defs>
                                <linearGradient id="colorEntries" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.5}/>
                                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#262E3D" vertical={false} />
                            <XAxis dataKey="time" stroke="#94A3B8" />
                            <YAxis stroke="#94A3B8" allowDecimals={false} />
                            <Tooltip contentStyle={{ backgroundColor: '#151A22', borderColor: '#262E3D', color: '#F8FAFC' }} />
                            <Area type="monotone" dataKey="entries" stroke="#3B82F6" strokeWidth={3} fillOpacity={1} fill="url(#colorEntries)" />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </section>

            <section className="attendance-section">
                <h2>📋 Recent Attendance</h2>
                <AttendanceTable data={attendanceData} loading={loading} />
            </section>
        </motion.div>
    );
};

export default Dashboard;
