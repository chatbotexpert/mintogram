// frontend/src/components/Layout.jsx
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAccount, useDisconnect, useBalance, useChainId } from 'wagmi';
import { useConnect } from 'wagmi';
import { injected, walletConnect, coinbaseWallet } from 'wagmi/connectors';

const CHAIN_NAMES = { 1: 'Ethereum', 5: 'Goerli', 56: 'BNB Chain', 137: 'Polygon' };
const CHAIN_COLORS = { 1: '#627eea', 5: '#627eea', 56: '#f0b90b', 137: '#8247e5' };

function shortAddr(addr) {
  if (!addr) return '';
  return addr.slice(0, 6) + '…' + addr.slice(-4);
}

function ConnectModal({ onClose }) {
  const { connect, isPending } = useConnect();
  return (
    <div style={{
      position:'fixed',inset:0,background:'rgba(0,0,0,0.7)',
      display:'flex',alignItems:'center',justifyContent:'center',zIndex:999,
    }} onClick={onClose}>
      <div style={{
        background:'#0c1120',border:'1px solid rgba(255,255,255,0.12)',
        borderRadius:20,padding:32,width:400,
      }} onClick={e => e.stopPropagation()}>
        <h2 style={{fontFamily:'Syne,sans-serif',fontWeight:800,marginBottom:8}}>Connect Wallet</h2>
        <p style={{fontSize:'0.78rem',color:'#6b7a99',marginBottom:24}}>Choose your wallet to get started</p>
        {[
          { label:'MetaMask', emoji:'🦊', connector: injected() },
          { label:'Coinbase Wallet', emoji:'🔵', connector: coinbaseWallet({ appName:'Mintogram' }) },
          { label:'WalletConnect',  emoji:'⬡',  connector: walletConnect({ projectId: import.meta.env.VITE_WALLETCONNECT_PROJECT_ID }) },
        ].map(({ label, emoji, connector }) => (
          <button key={label}
            onClick={() => { connect({ connector }); onClose(); }}
            disabled={isPending}
            style={{
              width:'100%',display:'flex',alignItems:'center',gap:12,
              background:'#111827',border:'1px solid rgba(255,255,255,0.07)',
              borderRadius:12,padding:'13px 16px',marginBottom:10,
              cursor:'pointer',color:'#f0f4ff',fontFamily:'DM Mono,monospace',fontSize:'0.85rem',
              transition:'all 0.15s',
            }}>
            <span style={{fontSize:'1.1rem'}}>{emoji}</span> {label}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function Layout() {
  const { address, isConnected } = useAccount();
  const { disconnect }           = useDisconnect();
  const chainId                  = useChainId();
  const { data: balance }        = useBalance({ address });
  const [showModal, setShowModal] = window.React?.useState
    ? window.React.useState(false)
    : [false, () => {}];

  const navStyle = (active) => ({
    display:'flex', alignItems:'center', gap:10, padding:'10px 12px',
    borderRadius:10, cursor:'pointer', fontSize:'0.8rem', marginBottom:2,
    textDecoration:'none', border:'1px solid transparent',
    background: active ? 'rgba(0,245,196,0.08)' : 'transparent',
    color: active ? '#00f5c4' : '#6b7a99',
    borderColor: active ? 'rgba(0,245,196,0.15)' : 'transparent',
    transition:'all 0.15s',
  });

  return (
    <div style={{ display:'flex', minHeight:'100vh', background:'#050810', color:'#f0f4ff', fontFamily:'DM Mono,monospace' }}>
      {showModal && <ConnectModal onClose={() => setShowModal(false)} />}

      {/* SIDEBAR */}
      <aside style={{ width:240, flexShrink:0, background:'#0c1120', borderRight:'1px solid rgba(255,255,255,0.07)', display:'flex', flexDirection:'column', position:'fixed', top:0, left:0, bottom:0, zIndex:50 }}>
        <div style={{ padding:'22px 18px', display:'flex', alignItems:'center', gap:10, borderBottom:'1px solid rgba(255,255,255,0.07)' }}>
          <div style={{ width:30, height:30, background:'linear-gradient(135deg,#00f5c4,#7c6fff)', borderRadius:8, display:'flex', alignItems:'center', justifyContent:'center' }}>⬡</div>
          <span style={{ fontFamily:'Syne,sans-serif', fontWeight:800, fontSize:'1.1rem' }}>Mintogram</span>
        </div>

        {isConnected && (
          <div style={{ margin:14, background:'#111827', border:'1px solid rgba(255,255,255,0.07)', borderRadius:12, padding:'11px 13px', display:'flex', alignItems:'center', gap:10 }}>
            <div style={{ width:30, height:30, borderRadius:'50%', background:'linear-gradient(135deg,#00f5c4,#7c6fff)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'0.7rem', fontWeight:700, color:'#050810' }}>
              {address?.slice(2,4).toUpperCase()}
            </div>
            <div style={{ flex:1, overflow:'hidden' }}>
              <div style={{ fontSize:'0.7rem', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{shortAddr(address)}</div>
              <div style={{ fontSize:'0.62rem', color:'#00f5c4' }}>{CHAIN_NAMES[chainId] || `Chain ${chainId}`}</div>
            </div>
            <div style={{ width:8, height:8, borderRadius:'50%', background:'#4ade80', boxShadow:'0 0 6px #4ade80' }} />
          </div>
        )}

        <nav style={{ flex:1, padding:'8px 12px', overflowY:'auto' }}>
          <div style={{ fontSize:'0.6rem', color:'#6b7a99', letterSpacing:'0.12em', textTransform:'uppercase', padding:'16px 8px 6px' }}>Main</div>
          {[
            { to:'/',        icon:'◈', label:'Dashboard'    },
            { to:'/bridge',  icon:'⇄', label:'Bridge'       },
            { to:'/create',  icon:'✦', label:'Create Token'  },
            { to:'/portfolio', icon:'◎', label:'Portfolio'  },
          ].map(({ to, icon, label }) => (
            <NavLink key={to} to={to} end={to==='/'} style={({ isActive }) => navStyle(isActive)}>
              <span style={{ width:20, textAlign:'center' }}>{icon}</span>
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div style={{ padding:14, borderTop:'1px solid rgba(255,255,255,0.07)' }}>
          {isConnected ? (
            <button onClick={() => disconnect()} style={{ width:'100%', background:'transparent', border:'1px solid rgba(255,255,255,0.07)', color:'#6b7a99', padding:10, borderRadius:10, fontFamily:'DM Mono,monospace', fontSize:'0.72rem', cursor:'pointer', transition:'all 0.2s' }}>
              ⊘ Disconnect
            </button>
          ) : (
            <button onClick={() => setShowModal(true)} style={{ width:'100%', background:'#00f5c4', border:'none', color:'#050810', padding:10, borderRadius:10, fontFamily:'Syne,sans-serif', fontWeight:700, fontSize:'0.82rem', cursor:'pointer' }}>
              Connect Wallet
            </button>
          )}
        </div>
      </aside>

      {/* MAIN */}
      <main style={{ flex:1, marginLeft:240, minHeight:'100vh' }}>
        <header style={{ height:62, borderBottom:'1px solid rgba(255,255,255,0.07)', padding:'0 28px', display:'flex', alignItems:'center', justifyContent:'space-between', background:'rgba(5,8,16,0.85)', backdropFilter:'blur(16px)', position:'sticky', top:0, zIndex:40 }}>
          <div style={{ display:'flex', alignItems:'center', gap:12 }}>
            <div style={{ fontFamily:'Syne,sans-serif', fontWeight:700, fontSize:'1rem' }}>Mintogram</div>
            <div style={{ display:'flex', alignItems:'center', gap:6, fontSize:'0.68rem', background:'#111827', border:'1px solid rgba(255,255,255,0.07)', borderRadius:100, padding:'4px 12px', color:'#6b7a99' }}>
              <div style={{ width:7, height:7, borderRadius:'50%', background: CHAIN_COLORS[chainId] || '#627eea' }} />
              {CHAIN_NAMES[chainId] || 'Unknown Network'}
            </div>
          </div>
          <div style={{ fontSize:'0.75rem', color:'#6b7a99' }}>
            {isConnected && balance && `${parseFloat(balance.formatted).toFixed(4)} ${balance.symbol}`}
          </div>
        </header>
        <div style={{ padding:32 }}>
          <Outlet />
        </div>
      </main>
    </div>
  );
}
