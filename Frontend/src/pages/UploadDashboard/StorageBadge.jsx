import React from 'react';

const StorageBadge = ({ tier }) => {
    const tierColors = {
        Cloud: 'bg-blue-500',
        SSD: 'bg-orange-500',
        HDD: 'bg-teal-500',
    };

    return (
        <span
            className={`inline-block px-3 py-1 text-sm font-medium text-white rounded-full ${tierColors[tier]}`}
        >
            {tier}
        </span>
    );
};

export default StorageBadge;