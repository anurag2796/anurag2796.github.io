import React, { useState, useRef, KeyboardEvent } from 'react';

const subsystems = [
  {
    id: 'orchestrator',
    name: 'Spring Boot Orchestrator',
    description: 'Production coordinator that handles multi-tenant access control, project visibility, audit events, and database migrations. It orchestrates the training lifecycle and routes traffic.',
    tech: ['Java', 'Spring Boot', 'Flyway', 'STOMP/WebSocket'],
    connection: 'Central hub. Connects to the PyTorch runtime via gRPC and handles client traffic via WebSockets and REST.'
  },
  {
    id: 'runtime',
    name: 'PyTorch/gRPC Runtime',
    description: 'Custom Python FL framework executing strategies like FedAvg, FedProx, FedAdam, and DeComFL. Includes a pure-Python RDP accountant and secure aggregation.',
    tech: ['Python', 'PyTorch', 'gRPC', 'Safetensors'],
    connection: 'Serves gRPC endpoints consumed by the Spring Boot Orchestrator for heavy ML workloads and aggregation.'
  },
  {
    id: 'web',
    name: 'React Web Client',
    description: 'Browser-based training dashboard for project management and live STOMP/WebSocket log monitoring with cookie-based web auth.',
    tech: ['React', 'TypeScript', 'WebSockets'],
    connection: 'Connects to the Orchestrator via REST for state and STOMP over WebSockets for live telemetry.'
  },
  {
    id: 'electron',
    name: 'Electron Desktop Client',
    description: 'Desktop client for macOS and Windows, utilizing OS-keychain for secure authentication and orchestrating local compute.',
    tech: ['Electron', 'TypeScript', 'OS Keychain API'],
    connection: 'Connects to the Orchestrator via authenticated REST and WebSocket channels.'
  },
  {
    id: 'docker',
    name: 'Docker Client',
    description: 'Headless, multi-architecture training client capable of running on x86/NVIDIA and Jetson ARM64 environments.',
    tech: ['Docker', 'Python', 'NVIDIA Container Toolkit'],
    connection: 'Polls and receives training instructions from the Orchestrator over standard network protocols.'
  },
  {
    id: 'react-native',
    name: 'React Native Mobile Client',
    description: 'Mobile app enabling on-device training utilizing a TurboModule bridge to interface with native C++ execution environments.',
    tech: ['React Native', 'TypeScript', 'TurboModules'],
    connection: 'Communicates with the Orchestrator for model dispatch and secure aggregation.'
  },
  {
    id: 'cpp',
    name: 'C++ Native Client',
    description: 'Native on-device training engine utilizing ExecuTorch with a custom C++ mobile decoder for deterministic safetensors transfer.',
    tech: ['C++', 'ExecuTorch', 'Safetensors'],
    connection: 'Embedded within the mobile client; interfaces indirectly with the Orchestrator via the React Native bridge.'
  }
];

export const ArchitectureExplorer: React.FC = () => {
  const [activeTab, setActiveTab] = useState(0);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    let newIdx = idx;
    if (e.key === 'ArrowRight') {
      newIdx = (idx + 1) % subsystems.length;
    } else if (e.key === 'ArrowLeft') {
      newIdx = (idx - 1 + subsystems.length) % subsystems.length;
    }

    if (newIdx !== idx) {
      setActiveTab(newIdx);
      tabRefs.current[newIdx]?.focus();
    }
  };

  return (
    <div className="w-full border rounded p-4 shadow-sm" style={{ borderColor: 'var(--border-custom)', backgroundColor: 'var(--surface)' }}>
      <div 
        role="tablist" 
        aria-label="FedLearn Subsystems"
        className="flex flex-wrap border-b mb-4"
        style={{ borderColor: 'var(--border-custom)' }}
      >
        {subsystems.map((sys, idx) => (
          <button
            key={sys.id}
            ref={el => tabRefs.current[idx] = el}
            role="tab"
            aria-selected={activeTab === idx}
            aria-controls={`panel-${sys.id}`}
            id={`tab-${sys.id}`}
            tabIndex={activeTab === idx ? 0 : -1}
            onClick={() => setActiveTab(idx)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            className={`px-4 py-2 font-medium transition-opacity duration-150 outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 ${activeTab === idx ? 'border-b-2' : 'opacity-70 hover:opacity-100'}`}
            style={{ 
              borderColor: activeTab === idx ? 'var(--accent-teal)' : 'transparent',
              color: activeTab === idx ? 'var(--accent-teal)' : 'var(--text)'
            }}
          >
            {sys.name}
          </button>
        ))}
      </div>
      
      {subsystems.map((sys, idx) => (
        <div
          key={sys.id}
          role="tabpanel"
          id={`panel-${sys.id}`}
          aria-labelledby={`tab-${sys.id}`}
          hidden={activeTab !== idx}
          className="transition-opacity duration-150"
          style={{ 
            opacity: activeTab === idx ? 1 : 0,
            color: 'var(--text)'
          }}
        >
          {activeTab === idx && (
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-bold mb-1">What the surface does</h3>
                <p style={{ color: 'var(--muted-custom)' }}>{sys.description}</p>
              </div>
              <div>
                <h3 className="text-lg font-bold mb-1">Key Technologies</h3>
                <ul className="list-disc pl-5" style={{ color: 'var(--muted-custom)' }}>
                  {sys.tech.map((t, i) => <li key={i}>{t}</li>)}
                </ul>
              </div>
              <div>
                <h3 className="text-lg font-bold mb-1">Orchestrator Connection</h3>
                <p style={{ color: 'var(--muted-custom)' }}>{sys.connection}</p>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
};
