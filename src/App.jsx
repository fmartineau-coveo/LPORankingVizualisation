import { useState, useCallback, Component } from 'react';
import { AlertTriangle } from 'lucide-react';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import RankingExplorer from './components/RankingExplorer';
import ComparisonView from './components/ComparisonView';
import WhatIfSimulator from './components/WhatIfSimulator';
import { plps } from './data/dataset';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error) {
    return { error };
  }
  render() {
    if (this.state.error) {
      return (
        <div className="flex flex-col items-center justify-center p-16 text-center">
          <AlertTriangle size={40} className="text-coral mb-4" />
          <h3 className="font-display text-lg text-slate-800">
            Something went wrong
          </h3>
          <p className="mt-2 text-sm text-slate-500 max-w-md">
            {this.state.error.message}
          </p>
          <button
            onClick={() => this.setState({ error: null })}
            className="btn-outline mt-4"
          >
            Try again
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  const [page, setPage] = useState('dashboard');
  const [selectedPLP, setSelectedPLP] = useState(plps[0].id);
  const [compareA, setCompareA] = useState('');
  const [compareB, setCompareB] = useState('');

  const handleSelectPLP = useCallback((plpId) => {
    setSelectedPLP(plpId);
    setPage('explorer');
    setCompareA('');
    setCompareB('');
  }, []);

  const handleCompare = useCallback((idA, idB) => {
    setCompareA(idA);
    setCompareB(idB);
    setPage('comparison');
  }, []);

  return (
    <Layout page={page} onNavigate={setPage}>
      <ErrorBoundary>
        {page === 'dashboard' && (
          <Dashboard onSelectPLP={handleSelectPLP} />
        )}
        {page === 'explorer' && (
          <RankingExplorer
            selectedPLP={selectedPLP}
            onSelectPLP={setSelectedPLP}
            onCompare={handleCompare}
          />
        )}
        {page === 'comparison' && (
          <ComparisonView
            selectedPLP={selectedPLP}
            onSelectPLP={setSelectedPLP}
            initialA={compareA}
            initialB={compareB}
          />
        )}
        {page === 'whatif' && (
          <WhatIfSimulator
            selectedPLP={selectedPLP}
            onSelectPLP={setSelectedPLP}
          />
        )}
      </ErrorBoundary>
    </Layout>
  );
}
