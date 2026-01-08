import React from 'react';
import { Cpu, MemoryStick } from 'lucide-react';

const ResourceVisualizer = ({ cpuUsage, ramUsage }) => {
    return (
        <div className="grid grid-cols-2 gap-4">
            <div className="bg-slate-800 p-4 rounded-lg text-center">
                <Cpu className="w-8 h-8 mx-auto text-emerald-400" />
                <p className="text-gray-300 mt-2">CPU Usage</p>
                <p className="text-emerald-400 text-lg font-bold">{cpuUsage}%</p>
            </div>
            <div className="bg-slate-800 p-4 rounded-lg text-center">
                <MemoryStick className="w-8 h-8 mx-auto text-emerald-400" />
                <p className="text-gray-300 mt-2">RAM Usage</p>
                <p className="text-emerald-400 text-lg font-bold">{ramUsage}%</p>
            </div>
        </div>
    );
};

export default ResourceVisualizer;