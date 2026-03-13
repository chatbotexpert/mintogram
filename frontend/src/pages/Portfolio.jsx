// frontend/src/pages/Portfolio.jsx
import { useAccount } from 'wagmi';
import { useQuery }   from '@tanstack/react-query';
import { getPortfolio } from '../utils/api';

const CHAIN_ICONS = { ethereum:'⟠', goerli:'⟠', bnb:'🔶', polygon:'⬡' };

export default function Portfolio() {
  const { address, isConnected } = useAccount();
  const { data, isLoading } = useQuery({
    queryKey: ['portfolio', address],
    queryFn:  () => getPortfolio(address),
    enabled:  !!address,
    refetchInterval: 30000,
  });

  if (!isConnected) return <div style={{ textAlign:'center', padding:'80px 0', color:'#6b7a99' }}>Connect your wallet to view your portfolio.</div>;
  if (isLoading)    return <div style={{ textAlign:'center', padding:'80px 0', color:'#6b7a99' }}>Loading balances across all chains…</div>;

  return (
    <div style={{ maxWidth:700 }}>
      <h1 style={{ fontFamily:'Syne,sans-serif', fontWeight:800, fontSize:'1.5rem', letterSpacing:'-0.03em', marginBottom:4 }}>Portfolio</h1>
      <p style={{ color:'#6b7a99', fontSize:'0.77rem', marginBottom:24 }}>Live native balances across all supported chains.</p>

      <div style={{ background:'#0c1120', border:'1px solid rgba(255,255,255,0.07)', borderRadius:16, overflow:'hidden' }}>
        <div style={{ padding:'14px 20px', borderBottom:'1px solid rgba(255,255,255,0.07)', display:'grid', gridTemplateColumns:'2fr 1fr 1fr 1fr', fontSize:'0.62rem', color:'#6b7a99', letterSpacing:'0.1em', textTransform:'uppercase' }}>
          <div>Chain</div><div>Currency</div><div>Balance</div><div>Explorer</div>
        </div>
        {Object.entries(data?.chains || {}).map(([key, chain]) => (
          <div key={key} style={{ padding:'16px 20px', borderBottom:'1px solid rgba(255,255,255,0.07)', display:'grid', gridTemplateColumns:'2fr 1fr 1fr 1fr', alignItems:'center' }}>
            <div style={{ display:'flex', alignItems:'center', gap:10 }}>
              <div style={{ width:34, height:34, borderRadius:'50%', background:'rgba(255,255,255,0.05)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1rem' }}>{CHAIN_ICONS[key] || '⬡'}</div>
              <div>
                <div style={{ fontSize:'0.8rem' }}>{chain.chain}</div>
                <div style={{ fontSize:'0.63rem', color:'#6b7a99' }}>{key}</div>
              </div>
            </div>
            <div style={{ fontSize:'0.8rem' }}>{chain.currency || '—'}</div>
            <div style={{ fontSize:'0.8rem', color: chain.error ? '#6b7a99' : '#f0f4ff' }}>
              {chain.error ? 'RPC error' : parseFloat(chain.balance || 0).toFixed(6)}
            </div>
            <div>
              {chain.explorer && !chain.error
                ? <a href={chain.explorer} target="_blank" rel="noreferrer" style={{ fontSize:'0.68rem', color:'#00f5c4', textDecoration:'none' }}>View ↗</a>
                : <span style={{ color:'#6b7a99', fontSize:'0.68rem' }}>—</span>}
            </div>
          </div>
        ))}
      </div>

      <div style={{ marginTop:16, fontSize:'0.68rem', color:'#6b7a99', textAlign:'center' }}>
        Balances refresh every 30 seconds. Token balances coming in Phase 5.
      </div>
    </div>
  );
}
