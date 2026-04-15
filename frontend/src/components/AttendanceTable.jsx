import React from 'react';

const AttendanceTable = ({ data, loading }) => {
    if (loading) {
        return <div className="loader">Loading Records...</div>;
    }

    if (!data || data.length === 0) {
        return <div className="no-data">No attendance records found.</div>;
    }

    return (
        <div className="table-container">
            <table className="attendance-table">
                <thead>
                    <tr>
                        <th>Name</th>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Status</th>
                    </tr>
                </thead>
                <tbody>
                    {data.map((record, index) => (
                        <tr key={index} className="table-row fade-in">
                            <td>{record.Name}</td>
                            <td>{record.Date}</td>
                            <td>{record.Time}</td>
                            <td>
                                <span className={`status-pill ${record.Status === 'In' ? 'status-in' : 'status-out'}`}>
                                    {record.Status === 'In' ? '✅ In' : '🚪 Out'}
                                </span>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default AttendanceTable;
