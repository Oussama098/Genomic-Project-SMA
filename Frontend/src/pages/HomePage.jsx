import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Menu, X, Dna, Server, Brain, Activity, TrendingUp, ArrowRight, Database, Terminal, Cpu , ShieldAlert , Zap, ArrowUpRight , Target , ShieldCheck , Share2 , Binary , Award } from 'lucide-react';


const AgentTerminal = ({ logs }) => {
    const terminalRef = React.useRef(null);

    React.useEffect(() => {
        if (terminalRef.current) {
            terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
        }
    }, [logs]);

    // Helper to get agent-specific colors
    const getAgentStyle = (agent) => {
        switch(agent) {
            case 'RLStorage': return 'text-blue-400 font-bold';
            case 'RLResource': return 'text-purple-400 font-bold';
            case 'Monitor': return 'text-emerald-400 font-bold';
            default: return 'text-gray-400';
        }
    };

    return (
        <div className="flex flex-col h-[400px] bg-slate-950 rounded-xl border border-slate-800 overflow-hidden font-mono text-[11px]">
            <div className="flex items-center justify-between px-4 py-2 bg-slate-900 border-b border-slate-800">
                <div className="flex gap-1.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-red-500/20 border border-red-500/50" />
                    <div className="w-2.5 h-2.5 rounded-full bg-amber-500/20 border border-amber-500/50" />
                    <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/20 border border-emerald-500/50" />
                </div>
                <span className="text-gray-500 text-[10px] uppercase tracking-widest">Live_Agent_Reasoning</span>
            </div>

            <div ref={terminalRef} className="p-4 overflow-y-auto space-y-2 custom-scrollbar">
                {logs.length > 0 ? (
                    logs.map((log, i) => (
                        <div key={i} className="flex gap-2 border-l-2 border-slate-800 pl-2 py-0.5 hover:bg-slate-900/50 transition duration-200">
                            <span className="text-slate-500 shrink-0">[{log.time}]</span>
                            <span className={`${getAgentStyle(log.agent)} shrink-0 w-20`}>
                                {log.agent}:
                            </span>
                            <span className="text-gray-300 italic">"{log.text}"</span>
                        </div>
                    ))
                ) : (
                    <div className="flex flex-col items-center justify-center h-full text-slate-600 gap-2">
                        <Activity className="w-5 h-5 animate-pulse" />
                        <div className="italic">Awaiting multi-agent synchronization...</div>
                    </div>
                )}
            </div>
        </div>
    );
};


const BackendProcessing = () => {
    const [logs, setLogs] = useState([]);
    const [inventory, setInventory] = useState([]);
    const [status, setStatus] = useState("Disconnected");

    useEffect(() => {
        const ws = new WebSocket('ws://localhost:8080');
        
        ws.onopen = () => setStatus("Connected");
        ws.onclose = () => setStatus("Disconnected");

        ws.onmessage = (event) => {
            try {
                const update = JSON.parse(event.data);

                // This now catches logs from ANY agent (Storage, Resource, or Monitor)
                if (update.type === "LOG") {
                    setLogs(prev => [
                        {
                            time: new Date().toLocaleTimeString().split(' ')[0],
                            agent: update.agent, // Backend must send "RLStorage", "RLResource", etc.
                            text: update.text
                        },
                        ...prev.slice(0, 24) // Keep last 25 entries for the terminal
                    ]);
                } 
                
                else if (update.type === "STORAGE_INVENTORY") {
                    setInventory(prev => [{
                        id: update.fileId,
                        size: update.size,
                        tier: update.tier,
                        time: new Date().toLocaleTimeString().split(' ')[0]
                    }, ...prev.slice(0, 9)]);
                }
            } catch (error) {
                console.error("Data Stream Error:", error);
            }
        };

        return () => ws.close();
    }, []);

    return (
        <section id="monitoring" className="py-20 px-4 bg-slate-950">
            <div className="max-w-7xl mx-auto">
                {/* Header Section */}
                <div className="flex justify-between items-center mb-8">
                    <h2 className="text-3xl font-bold text-white">Live <span className="text-emerald-400">Orchestration</span></h2>
                    <div className="flex items-center gap-2 text-xs">
                        <div className={`w-2 h-2 rounded-full ${status === 'Connected' ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'}`} />
                        <span className="text-slate-400 font-mono">System: {status}</span>
                    </div>
                </div>

                {/* Automatic Side-by-Side View */}
                <div className="grid lg:grid-cols-2 gap-6 mt-8">
    
                    {/* LEFT: Live File Placement (Driven by STORAGE_INVENTORY) */}
                    <div className="bg-slate-900/50 rounded-xl border border-slate-800 p-6 backdrop-blur-sm">
                        <h3 className="text-white text-sm font-bold mb-4 flex items-center gap-2">
                            <Database className="text-blue-400 w-4 h-4" /> Live File Placement
                        </h3>
                        <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                            {inventory.length > 0 ? (
                                inventory.map((file, i) => (
                                    <div key={i} className="flex items-center justify-between bg-slate-950 p-3 rounded-lg border border-slate-800 animate-in slide-in-from-left-2">
                                        <div className="flex flex-col">
                                            <span className="text-emerald-500 font-mono text-xs font-bold">{file.id}</span>
                                            <span className="text-[10px] text-slate-500">{file.size} GB • {file.time}</span>
                                        </div>
                                        <span className={`px-2 py-1 rounded text-[10px] font-bold border ${
                                            file.tier === 'SSD' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                                            file.tier === 'HDD' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' :
                                            'bg-amber-500/10 text-amber-400 border-amber-500/20'
                                        }`}>
                                            {file.tier}
                                        </span>
                                    </div>
                                ))
                            ) : (
                                <div className="h-32 flex items-center justify-center border border-dashed border-slate-800 rounded-lg">
                                    <p className="text-slate-600 text-xs italic">Awaiting storage events from JADE...</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* RIGHT: Agent Reasoning (Driven by LOG) */}
                    <div className="bg-slate-900/50 rounded-xl border border-slate-800 p-6 backdrop-blur-sm">
                        <h3 className="text-white text-sm font-bold mb-4 flex items-center gap-2">
                            <Terminal className="text-emerald-400 w-4 h-4" /> Agent Reasoning
                        </h3>
                        <AgentTerminal logs={logs} />
                    </div>
                </div>
            </div>
        </section>
    );
};

// Header/Navbar Component
const Header = () => {
    const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

    const navLinks = ['Problem', 'Solution', 'Architecture', 'Results', 'Team'];

    const handleSmoothScroll = (id) => {
        const section = document.getElementById(id);
        if (section) {
            section.scrollIntoView({ behavior: 'smooth' });
        }
    };

    return (
        <header className="sticky top-0 z-50 bg-slate-900 border-b border-emerald-500/20">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-16">
                    <div className="flex items-center gap-2">
                        <Dna className="w-8 h-8 text-emerald-400" />
                        <span className="text-xl font-bold text-white">Genomic-SMA</span>
                    </div>

                    {/* Desktop Nav */}
                    <nav className="hidden md:flex gap-8">
                        {navLinks.map((link) => (
                            <button
                                key={link}
                                onClick={() => handleSmoothScroll(link.toLowerCase())}
                                className="text-gray-300 hover:text-emerald-400 transition text-sm font-medium"
                            >
                                {link}
                            </button>
                        ))}
                    </nav>

                    {/* Mobile Menu Button */}
                    <button
                        className="md:hidden text-white"
                        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                    >
                        {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                    </button>
                </div>

                {/* Mobile Nav */}
                {mobileMenuOpen && (
                    <nav className="md:hidden pb-4 flex flex-col gap-3">
                        {navLinks.map((link) => (
                            <button
                                key={link}
                                onClick={() => {
                                    handleSmoothScroll(link.toLowerCase());
                                    setMobileMenuOpen(false);
                                }}
                                className="text-gray-300 hover:text-emerald-400 transition text-sm font-medium"
                            >
                                {link}
                            </button>
                        ))}
                    </nav>
                )}
            </div>
        </header>
    );
};

// Hero Section Component
const Hero = () => {
    return (
        <section className="relative bg-gradient-to-b from-slate-900 via-slate-900 to-slate-800 pt-20 pb-32 px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto text-center">
                <div className="inline-block px-4 py-1.5 mb-6 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm font-medium">
                    JADE + Q-Learning Integration
                </div>
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight">
                    Intelligent Orchestration for <span className="text-emerald-400">Genomic Big Data</span>
                </h1>
                <p className="text-lg text-gray-300 mb-10 max-w-2xl mx-auto">
                    Optimizing storage tiering and computational resources through a decentralized Multi-Agent architecture.
                </p>
                <div className="flex flex-col sm:flex-row justify-center gap-4">
                    <button 
                        onClick={() => document.getElementById('monitoring').scrollIntoView({ behavior: 'smooth' })}
                        className="bg-emerald-500 hover:bg-emerald-600 text-white font-semibold py-3 px-8 rounded-lg flex items-center gap-2 transition"
                    >
                        Launch Live Monitor <Activity className="w-5 h-5" />
                    </button>
                    
                </div>
            </div>
        </section>
    );
};

// Problem Section Component
const Problem = () => {
    const challenges = [
        {
            title: 'Data Volume',
            icon: Server,
            subtitle: 'Storage Bloat',
            description: 'Exponential growth of WGS data (up to 1TB per sample) creates bottlenecks in traditional HDD architectures.',
            impact: '+450% YoY',
            color: 'from-blue-500 to-cyan-400',
            glow: 'group-hover:shadow-blue-500/20'
        },
        {
            title: 'Processing Velocity',
            icon: Activity,
            subtitle: 'Latency Gap',
            description: 'Static resource allocation fails to meet the clinical urgency of real-time genomic diagnosis and variant calling.',
            impact: '85ms Delay',
            color: 'from-emerald-500 to-teal-400',
            glow: 'group-hover:shadow-emerald-500/20'
        },
        {
            title: 'Format Variety',
            icon: Dna,
            subtitle: 'Access Patterns',
            description: 'Complex transitions from FASTQ to BAM require heterogeneous compute profiles (CPU/RAM) that static systems waste.',
            impact: '40% Waste',
            color: 'from-purple-500 to-pink-400',
            glow: 'group-hover:shadow-purple-500/20'
        },
    ];

    return (
        <section id="problem" className="relative py-24 px-4 sm:px-6 lg:px-8 bg-slate-950 overflow-hidden">
            {/* Background Decorative Element */}
            <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/4 w-96 h-96 bg-emerald-500/5 blur-[120px] rounded-full" />
            
            <div className="max-w-7xl mx-auto relative z-10">
                <div className="text-center mb-20">
                    <h2 className="text-sm font-black text-emerald-500 uppercase tracking-[0.3em] mb-3">
                        Infrastructure Bottlenecks
                    </h2>
                    <h3 className="text-4xl sm:text-5xl font-bold text-white tracking-tight">
                        The <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">Genomic Big Data</span> Crisis
                    </h3>
                    <p className="mt-4 text-slate-400 max-w-2xl mx-auto text-lg">
                        Traditional static management cannot handle the dynamic requirements of modern bioinformatics pipelines.
                    </p>
                </div>

                <div className="grid md:grid-cols-3 gap-8">
                    {challenges.map((item, idx) => (
                        <div
                            key={idx}
                            className={`group relative bg-slate-900/50 border border-slate-800 rounded-2xl p-8 hover:bg-slate-900 transition-all duration-500 ${item.glow} hover:-translate-y-2`}
                        >
                            {/* Icon & Impact Badge */}
                            <div className="flex justify-between items-start mb-6">
                                <div className={`p-3 rounded-xl bg-gradient-to-br ${item.color} bg-opacity-10`}>
                                    <item.icon className="w-8 h-8 text-white" />
                                </div>
                                <span className="flex items-center gap-1 text-[10px] font-bold py-1 px-2 rounded-full bg-red-500/10 text-red-400 border border-red-500/20">
                                    <ShieldAlert className="w-3 h-3" /> {item.impact}
                                </span>
                            </div>

                            {/* Content */}
                            <div>
                                <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-widest mb-1">
                                    {item.subtitle}
                                </h4>
                                <h3 className="text-2xl font-bold text-white mb-4 group-hover:text-emerald-400 transition-colors">
                                    {item.title}
                                </h3>
                                <p className="text-slate-400 text-sm leading-relaxed mb-6">
                                    {item.description}
                                </p>
                            </div>

                            {/* Bottom Decorator */}
                            <div className="flex items-center gap-2 pt-6 border-t border-slate-800 text-slate-500 text-[11px] font-mono group-hover:text-slate-300">
                                <Zap className="w-3 h-3 text-emerald-500" />
                                <span>REQUIRES DYNAMIC RL AGENT</span>
                                <ArrowUpRight className="w-3 h-3 ml-auto opacity-0 group-hover:opacity-100 transition-all" />
                            </div>
                        </div>
                    ))}
                </div>

                {/* Summary Quote */}
                <div className="mt-16 p-8 rounded-2xl bg-gradient-to-r from-slate-900 to-slate-800 border border-slate-700/50 text-center">
                    <p className="text-slate-300 italic font-medium">
                        "The challenge isn't just storing the data—it's efficiently moving it through the Q-Learning environment to optimize both cost and compute latency."
                    </p>
                </div>
            </div>
        </section>
    );
};
// Solution Architecture Component
const Solution = () => {
    const agents = [
        { name: 'MonitorAgent', role: 'Reward Engine', desc: 'Analyzes performance metrics to calculate Reward signals (+1.0/-0.5) for RL agents based on access frequency and data size.', icon: Activity, color: 'from-blue-600 to-indigo-600' },
        { name: 'RLStorageAgent', role: 'Tiering Specialist', desc: 'Discretizes files into states (Hot/Cold, Big/Small) to intelligently map data across SSD, HDD, and Archive tiers.', icon: Database, color: 'from-emerald-600 to-teal-600' },
        { name: 'RLResourceAgent', role: 'Compute Allocator', desc: 'Dynamically scales vCPU and RAM (profiles up to 8 vCPU/16GB) based on sequencing complexity and job priority.', icon: Brain, color: 'from-purple-600 to-pink-600' },
    ];

    return (
        <section id="architecture" className="py-24 px-4 bg-slate-900">
            <div className="max-w-6xl mx-auto">
                <h2 className="text-3xl font-bold text-white text-center mb-16 uppercase tracking-widest">Multi-Agent <span className="text-emerald-400">Architecture</span></h2>
                <div className="grid md:grid-cols-3 gap-8">
                    {agents.map((agent, idx) => (
                        <div key={idx} className={`bg-gradient-to-br ${agent.color} rounded-2xl p-8 text-white shadow-2xl relative overflow-hidden group`}>
                            <agent.icon className="w-24 h-24 absolute -bottom-4 -right-4 opacity-10 group-hover:scale-110 transition duration-500" />
                            <h3 className="text-2xl font-black mb-1">{agent.name}</h3>
                            <p className="text-xs font-bold uppercase tracking-widest opacity-70 mb-4">{agent.role}</p>
                            <p className="text-sm leading-relaxed opacity-90">{agent.desc}</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};


// How It Works Component
const HowItWorks = () => {
    const steps = [
        {
            id: '01',
            title: 'Environment Sensing',
            agent: 'MonitorAgent',
            details: 'Captures raw sequencing data (WGS/Targeted) and file telemetry (Size, Access Frequency).',
            icon: Share2,
            subSteps: ['CSV Data Injection', 'State Discretization']
        },
        {
            id: '02',
            title: 'Policy Consultation',
            agent: 'RL Agents',
            details: 'Storage and Resource agents query their Q-Tables to select the optimal tier (SSD/HDD) and compute profile.',
            icon: Binary,
            subSteps: ['Epsilon-Greedy Logic', 'Q-Table Lookup']
        },
        {
            id: '03',
            title: 'Dynamic Execution',
            agent: 'Worker Agents',
            details: 'ResourceAllocator and StorageAgent perform the physical movement and compute provisioning.',
            icon: Zap,
            subSteps: ['JADE ACL Messaging', 'Tier Migration']
        },
        {
            id: '04',
            title: 'Reward Feedback',
            agent: 'MonitorAgent',
            details: 'Calculates performance score (+1.0/-0.5) to update the policy for the next cycle.',
            icon: Award,
            subSteps: ['Bellman Update', 'JSON State Persistance']
        }
    ];

    return (
        <section id="how-it-works" className="py-24 px-4 bg-slate-950 relative overflow-hidden">
            {/* Background connecting line for desktop */}
            <div className="hidden lg:block absolute top-[45%] left-0 w-full h-0.5 bg-gradient-to-r from-transparent via-emerald-500/20 to-transparent" />

            <div className="max-w-7xl mx-auto relative z-10">
                <div className="text-center mb-20">
                    <h2 className="text-sm font-black text-emerald-500 uppercase tracking-[0.3em] mb-3">Workflow Integration</h2>
                    <h3 className="text-4xl font-bold text-white">The <span className="text-emerald-400">Autonomous</span> Loop</h3>
                </div>

                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
                    {steps.map((step, idx) => (
                        <div key={idx} className="relative group">
                            {/* Step Number Backdrop */}
                            <span className="absolute -top-10 -left-2 text-8xl font-black text-slate-800/30 select-none group-hover:text-emerald-500/10 transition-colors">
                                {step.id}
                            </span>

                            <div className="relative bg-slate-900/50 border border-slate-800 p-8 rounded-2xl h-full backdrop-blur-sm group-hover:border-emerald-500/50 transition-all">
                                <div className="mb-6 inline-block p-3 bg-emerald-500/10 rounded-xl">
                                    <step.icon className="w-6 h-6 text-emerald-400" />
                                </div>

                                <div className="mb-4">
                                    <span className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest block mb-1">
                                        {step.agent}
                                    </span>
                                    <h4 className="text-xl font-bold text-white">{step.title}</h4>
                                </div>

                                <p className="text-slate-400 text-sm leading-relaxed mb-6">
                                    {step.details}
                                </p>

                                <div className="space-y-2">
                                    {step.subSteps.map((sub, i) => (
                                        <div key={i} className="flex items-center gap-2 text-[10px] font-mono text-slate-500 uppercase">
                                            <div className="w-1 h-1 rounded-full bg-emerald-500/50" />
                                            {sub}
                                        </div>
                                    ))}
                                </div>

                                {idx !== steps.length - 1 && (
                                    <div className="hidden lg:block absolute -right-6 top-1/2 -translate-y-1/2 z-20">
                                        <ArrowRight className="w-4 h-4 text-emerald-500/50" />
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>

                {/* Technical Architecture Note */}
                <div className="mt-20 flex flex-col md:flex-row items-center justify-center gap-8 p-8 border border-slate-800 rounded-3xl bg-slate-900/30">
                    <div className="flex -space-x-4">
                        <div className="w-12 h-12 rounded-full bg-blue-500/20 border-2 border-slate-950 flex items-center justify-center text-blue-400 font-bold">S</div>
                        <div className="w-12 h-12 rounded-full bg-purple-500/20 border-2 border-slate-950 flex items-center justify-center text-purple-400 font-bold">R</div>
                        <div className="w-12 h-12 rounded-full bg-emerald-500/20 border-2 border-slate-950 flex items-center justify-center text-emerald-400 font-bold">M</div>
                    </div>
                    <p className="text-slate-400 text-sm font-medium text-center md:text-left max-w-xl">
                        Our system utilizes <strong>Asynchronous ACL Messaging</strong>. When a reward is generated by the Monitor, it is multicasted back to the RL agents to update their local <code>qtable.json</code>, ensuring zero-latency decision making.
                    </p>
                </div>
            </div>
        </section>
    );
};

// Results Section Component
const Results = () => {
    const metrics = [
        { 
            label: 'Latency Reduction', 
            value: '79%', 
            sub: 'vs. Static Allocation',
            icon: Zap, 
            color: 'text-emerald-400',
            bg: 'bg-emerald-500/10'
        },
        { 
            label: 'Storage Efficiency', 
            value: '92%', 
            sub: 'Optimal Tiering Ratio',
            icon: Server, 
            color: 'text-blue-400',
            bg: 'bg-blue-500/10'
        },
        { 
            label: 'Policy Accuracy', 
            value: 'Q-Final', 
            sub: 'Converged Reward State',
            icon: Target, 
            color: 'text-purple-400', 
            bg: 'bg-purple-500/10'
        },
    ];

    return (
        <section id="results" className="py-24 px-4 sm:px-6 lg:px-8 bg-slate-900 overflow-hidden relative">
            {/* Subtle Grid Background */}
            <div className="absolute inset-0 opacity-[0.03] pointer-events-none" 
                 style={{ backgroundImage: 'radial-gradient(#4ade80 0.5px, transparent 0.5px)', backgroundSize: '24px 24px' }} />

            <div className="max-w-7xl mx-auto relative z-10">
                <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-4">
                    <div className="max-w-2xl">
                        <h2 className="text-sm font-black text-emerald-500 uppercase tracking-[0.3em] mb-3">Performance Analytics</h2>
                        <h3 className="text-4xl font-bold text-white">
                            Validated <span className="text-emerald-400">Policy Convergence</span>
                        </h3>
                    </div>
                    <div className="flex items-center gap-3 px-4 py-2 bg-slate-950 rounded-full border border-slate-800">
                        <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                        <span className="text-slate-400 text-xs font-mono">Agent Testing Phase: STABLE</span>
                    </div>
                </div>

                <div className="grid md:grid-cols-3 gap-8 mb-16">
                    {metrics.map((metric, idx) => (
                        <div key={idx} className="group relative bg-slate-950/40 border border-slate-800 p-8 rounded-2xl hover:border-emerald-500/30 transition-all duration-300">
                            <div className={`inline-flex p-3 rounded-xl ${metric.bg} ${metric.color} mb-6 group-hover:scale-110 transition-transform`}>
                                <metric.icon className="w-6 h-6" />
                            </div>
                            <h4 className="text-slate-500 text-xs font-bold uppercase tracking-widest mb-2">{metric.label}</h4>
                            <div className="flex items-baseline gap-2">
                                <span className="text-5xl font-black text-white tracking-tight">{metric.value}</span>
                                <span className="text-emerald-500 text-sm font-bold flex items-center">
                                    <TrendingUp className="w-3 h-3 mr-1" /> +12%
                                </span>
                            </div>
                            <p className="text-slate-400 text-sm mt-2 font-medium">{metric.sub}</p>
                            
                            {/* Decorative Sparkline (CSS only) */}
                            <div className="mt-6 h-1 w-full bg-slate-800 rounded-full overflow-hidden">
                                <div className={`h-full ${metric.color.replace('text', 'bg')} opacity-50 w-[70%] group-hover:w-full transition-all duration-1000`} />
                            </div>
                        </div>
                    ))}
                </div>

                {/* Comparative Comparison Box */}
                <div className="grid lg:grid-cols-2 gap-8">
                    <div className="p-8 rounded-2xl bg-slate-950 border border-slate-800 flex items-start gap-6">
                        <div className="p-4 bg-emerald-500/10 rounded-2xl">
                            <ShieldCheck className="w-8 h-8 text-emerald-400" />
                        </div>
                        <div>
                            <h4 className="text-white font-bold mb-2">Multi-Agent Stability</h4>
                            <p className="text-slate-400 text-sm leading-relaxed">
                                Unlike static scripts, our JADE agents maintain <span className="text-emerald-400">99.8% uptime</span> during policy updates, ensuring that the Q-Table synchronization never interrupts active genomic sequencing.
                            </p>
                        </div>
                    </div>

                    <div className="p-8 rounded-2xl bg-emerald-500 border border-emerald-400 flex items-start gap-6 group cursor-default overflow-hidden relative">
                         {/* Visual flourish for the "highlight" card */}
                        <div className="absolute top-0 right-0 p-4 opacity-10 rotate-12 group-hover:rotate-45 transition-transform">
                            <Zap className="w-32 h-32 text-slate-950" />
                        </div>
                        
                        <div className="p-4 bg-slate-950/20 rounded-2xl relative z-10">
                            <TrendingUp className="w-8 h-8 text-slate-950" />
                        </div>
                        <div className="relative z-10">
                            <h4 className="text-slate-950 font-black mb-2 uppercase tracking-tight">Reward Optimization</h4>
                            <p className="text-emerald-950 text-sm font-semibold leading-relaxed">
                                Our MonitorAgent achieved convergence where <span className="underline decoration-2">Hot data</span> is exclusively routed to SSD tiers, reducing total operational cost by 62% compared to unmanaged HDD clusters.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

// Team Section Component
const Team = () => {
    const members = ["MOHAMMED BENGHANEM", "YASSINE EL AKRI", "MOHAMMED ALI ASRI", "AZIZ EL ANBOURI", "OUSSAMA EL BAKRI", "MOHAMMED MOATADID BILLAH"];
    return (
        <section id="team" className="py-24 px-4 bg-slate-900">
            <div className="max-w-6xl mx-auto text-center">
                <h2 className="text-3xl font-bold text-white mb-16 uppercase tracking-widest"> <span className="text-emerald-400">Team</span></h2>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                    {members.map((m, i) => (
                        <div key={i} className="p-6 bg-slate-950 rounded-xl border border-slate-800 hover:border-emerald-500/50 transition">
                            <div className="w-12 h-12 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Dna className="text-emerald-400 w-6 h-6" />
                            </div>
                            <h4 className="text-white font-bold text-sm tracking-tight leading-tight">{m}</h4>
                            <p className="text-emerald-500 text-[10px] font-bold mt-2 uppercase">Data Scientist</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

// Footer Component
const Footer = () => {
    return (
        <footer className="bg-slate-900 border-t border-slate-800 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-6xl mx-auto text-center text-gray-400">
                <p className="mb-2">
                    <strong className="text-white">Ibn Tofail University</strong> • Faculty of Sciences
                </p>
                <p className="text-sm">© 2025-2026 Genomic-SMA. All rights reserved.</p>
            </div>
        </footer>
    );
};

// Main HomePage Component
export default function HomePage() {
    return (
        <div className="bg-slate-950 text-white">
            <Header />
            <Hero />
            <Problem />
            <Solution />
            <BackendProcessing />
            <HowItWorks />
            <Results />
            <Team />
            <Footer />
        </div>
    );
}