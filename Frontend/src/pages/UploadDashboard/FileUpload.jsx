import React, { useState } from 'react';
import { UploadCloud } from 'lucide-react';

const FileUpload = ({ onFileUpload }) => {
    const [dragging, setDragging] = useState(false);

    const handleDragOver = (e) => {
        e.preventDefault();
        setDragging(true);
    };

    const handleDragLeave = () => {
        setDragging(false);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setDragging(false);
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            onFileUpload(files[0]);
        }
    };

    return (
        <div
            className={`border-2 ${dragging ? 'border-emerald-500' : 'border-dashed border-gray-500'} rounded-lg p-6 text-center bg-slate-800 text-gray-300`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
        >
            <UploadCloud className="w-12 h-12 mx-auto text-emerald-400" />
            <p className="mt-4">Drag and drop your genomic file here, or click to upload.</p>
            <p className="text-sm text-gray-500">Supported formats: FASTQ, BAM, VCF</p>
        </div>
    );
};

export default FileUpload;