import React, { useState } from 'react';
import FileUpload from './FileUpload';
import AgentTerminal from './AgentTerminal';
import ResourceVisualizer from './ResourceVisualizer';
import StorageBadge from './StorageBadge';

const UploadDashboard = () => {
    const [file, setFile] = useState(null);
    const [logs, setLogs] = useState([
        'MonitorAgent: Waiting for file upload...',
    ]);
    const [cpuUsage, setCpuUsage] = useState(0);
    const [ramUsage, setRamUsage] = useState(0);
    const [storageTier, setStorageTier] = useState('Cloud');

    const handleFileUpload = (uploadedFile) => {
        setFile(uploadedFile);
        setLogs((prevLogs) => [
            ...prevLogs,
            `MonitorAgent: New file detected (${uploadedFile.name})`,
        ]);
        // Simulate processing
        setTimeout(() => {
            setLogs((prevLogs) => [
                ...prevLogs,
                'RLStorageAgent: Calculating optimal tier... Result: SSD',
            ]);
            setStorageTier('SSD');
            setCpuUsage(45);
            setRamUsage(60);
        }, 2000);
    };

    return (
        <div className="p-8 bg-slate-900 text-white min-h-screen">
            <h1 className="text-3xl font-bold text-center mb-8">Data Ingestion & Analysis</h1>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2">
                    <FileUpload onFileUpload={handleFileUpload} />
                    {file && (
                        <div className="mt-4 bg-slate-800 p-4 rounded-lg">
                            <p className="text-gray-300">File Name: {file.name}</p>
                            <p className="text-gray-300">File Size: {(file.size / (1024 * 1024)).toFixed(2)} MB</p>
                        </div>
                    )}
                </div>
                <AgentTerminal logs={logs} />
            </div>
            <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
                <ResourceVisualizer cpuUsage={cpuUsage} ramUsage={ramUsage} />
                <div className="bg-slate-800 p-4 rounded-lg text-center">
                    <h3 className="text-lg font-bold text-gray-300 mb-2">Storage Tier</h3>
                    <StorageBadge tier={storageTier} />
                </div>
            </div>
        </div>
    );
};

export default UploadDashboard;