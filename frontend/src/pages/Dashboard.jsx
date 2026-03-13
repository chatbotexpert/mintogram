// frontend/src/pages/Dashboard.jsx
import { useAccount, useBalance, useChainId, useBlockNumber } from 'wagmi';
import { useQuery } from '@tanstack/react-query';
import { getGasPrices, getPortfolio } from '../utils/api';

const CHAIN_NAMES  = { 1:'Ethereum', 5:'Goerli', 56:'BNB Chain', 137:'Polygon' };

function StatCard({ label, value, sub, accent }) {
  return (
    <div style={{ background:'#0c1120', border:'1px solid rgba(255,255,255,0.07)', borderRadius:14, padding:'18px 20px' }}>
      <div style={{ fontSize:'0.65rem', color:'#6b7a99', letterSpacing:'0.08em', textTransform:'uppercase', marginBottom:8 }}>{label}</div>
      <div style={{ fontFamily:'Syne,sans-serif', fontWeight:700, fontSize:'1.4rem', letterSpacing:'-0.03em', color: accent || '#f0f4ff', marginBottom:4 }}>{value}</div>
      {sub && <div style={{ fontSize:'0.65rem', color:'#6b7a99' }}>{sub}</div>}
    </div>
  );
}

export default function Dashboard() {
  const { address, isConnected } = useAccount();
  const chainId                  = useChainId();
  const { data: balance }        = useBalance({ address });
  const { data: blockNum }       = useBlockNumber({ watch: true });

  const { data: gas }       = useQuery({ queryKey:['gas'],       queryFn: getGasPrices,           refetchInterval: 30000 });
  const { data: portfolio } = useQuery({ queryKey:['portfolio', address], queryFn: () => getPortfolio(address), enabled: !!address, refetchInterval: 60000 });

  const currentChainGas = gas?.[Object.keys(gas || {}).find(k => gas[k].name === CHAIN_NAMES[chainId])]?.gasPrice || '—';

  if (!isConnected) return (
    <div style={{ textAlign:'center', padding:'100px 20px' }}>
      <div style={{ fontSize:'2rem', marginBottom:16 }}>⬡</div>
      <h2 style={{ fontFamily:'Syne,sans-serif', fontWeight:800, fontSize:'1.8rem', marginBottom:8 }}>Connect your wallet</h2>
      <p style={{ color:'#6b7a99', fontSize:'0.85rem' }}>Use the button in the sidebar to connect MetaMask, Phantom, or WalletConnect.</p>
    </div>
  );

  return (
    <div>
      {/* Balance card */}
      <div style={{ background:'linear-gradient(135deg,#111827,#161e30)', border:'1px solid rgba(255,255,255,0.12)', borderRadius:20, padding:'28px 32px', marginBottom:20, position:'relative', overflow:'hidden' }}>
        <div style={{ position:'absolute', top:-80, right:-80, width:280, height:280, background:'radial-gradient(circle,rgba(0,245,196,0.08) 0%,transparent 70%)', pointerEvents:'none' }} />
        <div style={{ fontSize:'0.68rem', color:'#6b7a99', letterSpacing:'0.08em', textTransform:'uppercase', marginBottom:8 }}>Wallet Balance</div>
        <div style={{ fontFamily:'Syne,sans-serif', fontWeight:800, fontSize:'2.8rem', letterSpacing:'-0.04em', marginBottom:4 }}>
          {balance ? `${parseFloat(balance.formatted).toFixed(6)} ${balance.symbol}` : '—'}
        </div>
        <div style={{ fontSize:'0.72rem', color:'#6b7a99', marginBottom:24 }}>
          {address}
        </div>
        <div style={{ display:'flex', gap:10, flexWrap:'wrap' }}>
          {[['⇄ Bridge', '/bridge'], ['✦ Create Token', '/create'], ['◎ Portfolio', '/portfolio']].map(([label, href]) => (
            <a key={href} href={href} style={{ display:'flex', alignItems:'center', gap:7, padding:'10px 18px', borderRadius:10, textDecoration:'none', fontFamily:'DM Mono,monospace', fontSize:'0.75rem', background: href==='/bridge' ? '#00f5c4' : '#111827', color: href==='/bridge' ? '#050810' : '#f0f4ff', border:'1px solid rgba(255,255,255,0.1)', transition:'all 0.2s' }}>
              {label}
            </a>
          ))}
        </div>
      </div>

      {/* Stats */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:14, marginBottom:20 }}>
        <StatCard label="Network"     value={CHAIN_NAMES[chainId] || `Chain ${chainId}`} sub={`Chain ID: ${chainId}`} />
        <StatCard label="Gas Price"   value={currentChainGas} sub="Updated every 30s" accent="#fbbf24" />
        <StatCard label="Block"       value={blockNum ? `#${blockNum.toLocaleString()}` : '—'} sub="Latest block" accent="#00f5c4" />
      </div>

      {/* Portfolio across chains */}
      {portfolio && (
        <div style={{ background:'#0c1120', border:'1px solid rgba(255,255,255,0.07)', borderRadius:16, overflow:'hidden' }}>
          <div style={{ padding:'16px 20px', borderBottom:'1px solid rgba(255,255,255,0.07)', fontFamily:'Syne,sans-serif', fontWeight:700, fontSize:'0.88rem' }}>
            Portfolio — All Chains
          </div>
          {Object.entries(portfolio.chains || {}).map(([key, chain]) => (
            <div key={key} style={{ display:'flex', alignItems:'center', gap:12, padding:'14px 20px', borderBottom:'1px solid rgba(255,255,255,0.07)' }}>
              <div style={{ flex:1 }}>
                <div style={{ fontSize:'0.8rem', marginBottom:2 }}>{chain.chain}</div>
                <div style={{ fontSize:'0.65rem', color:'#6b7a99' }}>{chain.currency}</div>
              </div>
              <div style={{ textAlign:'right' }}>
                <div style={{ fontSize:'0.8rem' }}>{chain.error ? '—' : parseFloat(chain.balance || 0).toFixed(6) + ' ' + chain.currency}</div>
                {chain.explorer && !chain.error && (
                  <a href={chain.explorer} target="_blank" rel="noreferrer" style={{ fontSize:'0.62rem', color:'#00f5c4', textDecoration:'none' }}>View ↗</a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
