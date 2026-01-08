import React from 'react';

const AgentTerminal = ({ logs }) => {
    return (
        <div className="bg-slate-900 text-gray-300 rounded-lg p-4 h-64 overflow-y-auto">
            <h3 className="text-lg font-bold text-emerald-400 mb-2">Agent Activity</h3>
            <div className="space-y-2">
                {logs.map((log, index) => (
                    <p key={index} className="text-sm font-mono">
                        {log}
                    </p>
                ))}
            </div>
        </div>
    );
};

export default AgentTerminal;