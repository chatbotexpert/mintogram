// frontend/src/App.jsx
import { WagmiProvider }            from 'wagmi';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { wagmiConfig }              from './config/wagmi';
import Dashboard  from './pages/Dashboard';
import Bridge     from './pages/Bridge';
import CreateToken from './pages/CreateToken';
import Portfolio  from './pages/Portfolio';
import Layout     from './components/Layout';

const queryClient = new QueryClient();

export default function App() {
  return (
    <WagmiProvider config={wagmiConfig}>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <Routes>
            <Route element={<Layout />}>
              <Route path="/"        element={<Dashboard />} />
              <Route path="/bridge"  element={<Bridge />} />
              <Route path="/create"  element={<CreateToken />} />
              <Route path="/portfolio" element={<Portfolio />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </QueryClientProvider>
    </WagmiProvider>
  );
}
